
import re
from collections import Counter
from functools import lru_cache
from dotenv import load_dotenv
from sie_sdk import SIEClient
from sie_sdk.types import Item
from .quantities import parse_quantity_entity

load_dotenv()


@lru_cache(maxsize=1)
def get_sie_client():
    return SIEClient()


def extract_order(message):
    result = get_sie_client().extract(
        "fastino/gliner2-large-v1",
        Item(text=message),
        labels=["product", "quantity", "unit"]
    )

    entities = sorted(
        result["entities"],
        key=lambda e: e["start"]
    )

    items = []
    pending_quantity = 1
    pending_unit = ""

    for entity in entities:
        label = entity["label"]
        value = entity["text"]

        if label == "quantity":
            pending_quantity, pending_unit = parse_quantity_entity(value)

        elif label == "product":
            items.append({
                "product": value,
                "quantity": pending_quantity,
                "unit": pending_unit
            })
            pending_quantity = 1
            pending_unit = ""

        elif label == "unit" and items:
            items[-1]["unit"] = value

    return {
        "language": "Hindi" if re.search(r"[\u0900-\u097F]", message) else "English",
        "items": items
    }
from orders.models import Product
from difflib import SequenceMatcher


def match_products(business_id, extracted_items):
    products = Product.objects.filter(business_id=business_id, is_active=True)
    matches = []

    for item in extracted_items:
        best_match = None
        best_score = 0

        for product in products:
            score = SequenceMatcher(
                None,
                item["product"].lower(),
                product.name.lower()
            ).ratio()

            if score > best_score:
                best_score = score
                best_match = product

        matches.append({
            "requested_product": item["product"],
            "matched_product": best_match.name if best_match else None,
            "product_id": best_match.id if best_match else None,
            "confidence": round(best_score, 2),
            "quantity": item["quantity"],
            "unit": item["unit"]
        })

    return matches


def check_stock(order):
    """Check each line against the total demand for its catalogue product."""
    items = list(order.items.select_related("product").all())
    required = Counter()
    for item in items:
        if (item.product_id and item.product.business_id == order.business_id
                and item.product.is_active and item.quantity > 0):
            required[item.product_id] += item.quantity

    results = []
    for item in items:
        product = item.product
        if product and product.business_id != order.business_id:
            product = None
        total_requested = required.get(product.id) if product else None
        if product is None or not product.is_active or item.quantity <= 0:
            stock_status = "NEEDS_REVIEW"
            available_quantity = product.stock_quantity if product else None
            detail = "A valid active catalogue product and quantity are required."
        else:
            available_quantity = product.stock_quantity
            if available_quantity >= total_requested:
                stock_status = "AVAILABLE"
                detail = "Stock covers the total requested for this product."
            else:
                stock_status = "INSUFFICIENT_STOCK"
                detail = "Stock is less than the total requested for this product."

        results.append({
            "order_item_id": item.id,
            "requested_product": item.extracted_product_name,
            "matched_product": product.name if product else None,
            "product_id": product.id if product else None,
            "requested_quantity": item.quantity,
            "total_requested_quantity": total_requested,
            "available_quantity": available_quantity,
            "status": stock_status,
            "detail": detail,
        })

    return results


class StockValidationError(ValueError):
    pass


def deduct_approved_stock(order):
    """Lock and deduct stock for an approval inside the caller's transaction."""
    items = list(order.items.all())
    if not items:
        raise StockValidationError("An order must have items before approval.")

    required = Counter()
    for item in items:
        if not item.product_id or item.quantity <= 0:
            raise StockValidationError("Every item needs a matched product and positive quantity.")
        required[item.product_id] += item.quantity

    products = list(
        Product.objects.select_for_update()
        .filter(business_id=order.business_id, is_active=True, pk__in=required)
        .order_by("pk")
    )
    if len(products) != len(required):
        raise StockValidationError("Every item needs an active product in this business.")
    if any(product.stock_quantity < required[product.id] for product in products):
        raise StockValidationError("Insufficient stock for this order.")

    for product in products:
        product.stock_quantity -= required[product.id]
    Product.objects.bulk_update(products, ["stock_quantity"])
