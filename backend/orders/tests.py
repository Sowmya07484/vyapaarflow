from decimal import Decimal
from unittest.mock import patch

from django.contrib.auth.models import User
from rest_framework.test import APITestCase

from .models import Business, Order, Product


class ProcessOrderStockCheckTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="stock-check-user", password="test-password")
        self.business = Business.objects.create(owner=self.user, name="Stock Check Business")
        self.client.force_authenticate(user=self.user)

    @patch("orders.views.match_products")
    @patch("orders.views.extract_order")
    def test_process_response_reports_available_insufficient_and_unmatched_items(
        self, extract_order, match_products
    ):
        enough_stock = Product.objects.create(
            business=self.business,
            name="Available tea",
            price=Decimal("10.00"),
            stock_quantity=5,
        )
        low_stock = Product.objects.create(
            business=self.business,
            name="Limited coffee",
            price=Decimal("20.00"),
            stock_quantity=1,
        )
        extracted_items = [
            {"product": "tea", "quantity": 3, "unit": "box"},
            {"product": "coffee", "quantity": 4, "unit": "bag"},
            {"product": "unknown", "quantity": 2, "unit": "piece"},
        ]
        extract_order.return_value = {"language": "English", "items": extracted_items}
        match_products.return_value = [
            {
                "requested_product": "tea",
                "matched_product": enough_stock.name,
                "product_id": enough_stock.id,
                "confidence": 0.9,
                "quantity": 3,
                "unit": "box",
            },
            {
                "requested_product": "coffee",
                "matched_product": low_stock.name,
                "product_id": low_stock.id,
                "confidence": 0.9,
                "quantity": 4,
                "unit": "bag",
            },
            {
                "requested_product": "unknown",
                "matched_product": None,
                "product_id": None,
                "confidence": 0.0,
                "quantity": 2,
                "unit": "piece",
            },
        ]

        response = self.client.post(
            "/api/orders/process/",
            {"message": "3 boxes tea, 4 bags coffee, 2 unknown pieces", "business_id": self.business.id},
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["status"], "PENDING_APPROVAL")
        results = response.data["stock_check"]
        self.assertEqual([item["status"] for item in results], [
            "AVAILABLE", "INSUFFICIENT_STOCK", "NEEDS_REVIEW"
        ])
        self.assertEqual(results[0]["available_quantity"], 5)
        self.assertEqual(results[0]["requested_quantity"], 3)
        self.assertEqual(results[1]["available_quantity"], 1)
        self.assertIsNone(results[2]["product_id"])

        order = Order.objects.get(pk=response.data["order_id"])
        enough_stock.refresh_from_db()
        low_stock.refresh_from_db()
        self.assertEqual(order.status, "PENDING_APPROVAL")
        self.assertEqual(enough_stock.stock_quantity, 5)
        self.assertEqual(low_stock.stock_quantity, 1)

    def test_process_still_requires_authentication(self):
        self.client.force_authenticate(user=None)
        response = self.client.post(
            "/api/orders/process/",
            {"message": "tea", "business_id": self.business.id},
            format="json",
        )
        self.assertEqual(response.status_code, 401)
