
import re
from dotenv import load_dotenv
from sie_sdk import SIEClient
from sie_sdk.types import Item

load_dotenv()
client = SIEClient()


def extract_order(message):
    result = client.extract(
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
            match = re.match(r"(\d+(?:\.\d+)?)\s*(.*)", value)
            if match:
                pending_quantity = float(match.group(1))
                pending_unit = match.group(2).strip()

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
    products = Product.objects.filter(business_id=business_id)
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