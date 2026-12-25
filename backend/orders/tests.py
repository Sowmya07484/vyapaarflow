from decimal import Decimal
from unittest.mock import patch

from django.contrib.auth.models import User
from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import TestCase
from io import BytesIO, StringIO
from tempfile import TemporaryDirectory
from PIL import Image
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APITestCase
from django.test import override_settings

from .models import Business, Order, OrderItem, Product
from .services.extraction import match_products


class RegistrationAndCatalogueTests(APITestCase):
    def test_registration_hashes_password_and_does_not_create_business(self):
        response = self.client.post(
            "/api/auth/register/",
            {
                "name": "Asha Rao",
                "username": "asha-rao",
                "email": "asha@example.com",
                "password": "Sparrow-Fern-84!",
                "business": {"name": "Unrequested business"},
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        user = User.objects.get(username="asha-rao")
        self.assertEqual(user.first_name, "Asha Rao")
        self.assertTrue(user.check_password("Sparrow-Fern-84!"))
        self.assertNotIn("password", response.data)
        self.assertEqual(Business.objects.count(), 0)

    def test_business_owner_is_taken_from_authenticated_user(self):
        owner = User.objects.create_user(username="business-owner", password="test-password")
        other_user = User.objects.create_user(username="different-user", password="test-password")
        self.client.force_authenticate(user=owner)

        response = self.client.post(
            "/api/businesses/",
            {
                "name": "Asha Foods",
                "category": "Grocery & Staples",
                "contact_name": "Asha Rao",
                "phone": "+91 98765 43210",
                "email": "store@example.com",
                "address": "12 Market Road",
                "owner": other_user.id,
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        business = Business.objects.get(pk=response.data["id"])
        self.assertEqual(business.owner, owner)
        self.assertEqual(business.category, "Grocery & Staples")
        self.assertEqual(business.address, "12 Market Road")

    def test_business_and_product_apis_only_expose_owner_records(self):
        owner = User.objects.create_user(username="catalogue-owner", password="test-password")
        other_user = User.objects.create_user(username="catalogue-other", password="test-password")
        own_business = Business.objects.create(owner=owner, name="Own")
        other_business = Business.objects.create(owner=other_user, name="Other")
        own_product = Product.objects.create(
            business=own_business, name="Rice", price="100.00", category="Grocery",
            stock_quantity=10, unit="kg",
        )
        Product.objects.create(
            business=other_business, name="Private product", price="200.00",
        )
        self.client.force_authenticate(user=owner)

        self.assertEqual(
            [item["id"] for item in self.client.get("/api/products/").data],
            [own_product.id],
        )
        self.assertEqual(self.client.get(f"/api/businesses/{other_business.id}/").status_code, 404)
        denied = self.client.post(
            "/api/products/",
            {"business": other_business.id, "name": "Attempted leak", "price": "1.00"},
            format="json",
        )
        self.assertEqual(denied.status_code, 400)
        self.assertEqual(Product.objects.filter(business=other_business).count(), 1)

    def test_product_catalogue_accepts_fields_and_optional_image_upload(self):
        owner = User.objects.create_user(username="product-owner", password="test-password")
        business = Business.objects.create(owner=owner, name="Product Business")
        self.client.force_authenticate(user=owner)
        image_data = BytesIO()
        Image.new("RGB", (2, 2), color="yellow").save(image_data, format="PNG")
        image_data.seek(0)

        with TemporaryDirectory() as media_root, override_settings(MEDIA_ROOT=media_root):
            response = self.client.post(
                "/api/products/",
                {
                    "business": business.id,
                    "name": "Basmati rice",
                    "sku": "RICE-01",
                    "category": "Grocery & Staples",
                    "description": "Long grain rice",
                    "price": "120.00",
                    "stock_quantity": 12,
                    "unit": "kg",
                    "is_active": "false",
                    "image": SimpleUploadedFile("rice.png", image_data.getvalue(), content_type="image/png"),
                },
                format="multipart",
            )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["category"], "Grocery & Staples")
        self.assertEqual(response.data["unit"], "kg")
        self.assertFalse(response.data["is_active"])
        self.assertIn("rice", response.data["image"])

    def test_matching_stays_with_business_and_skips_inactive_products(self):
        owner = User.objects.create_user(username="matching-owner", password="test-password")
        other = User.objects.create_user(username="matching-other", password="test-password")
        own_business = Business.objects.create(owner=owner, name="Own")
        other_business = Business.objects.create(owner=other, name="Other")
        Product.objects.create(
            business=own_business, name="Rice", price="100.00", is_active=False,
        )
        Product.objects.create(
            business=other_business, name="Rice", price="90.00", is_active=True,
        )

        match = match_products(own_business.id, [{"product": "Rice", "quantity": 1, "unit": "kg"}])[0]

        self.assertIsNone(match["product_id"])
        self.assertIsNone(match["matched_product"])


class DemoCatalogueCommandTests(TestCase):
    def test_seed_is_repeatable_and_preserves_existing_product_data(self):
        user = User.objects.create_user(username="demo-owner", password="test-password")
        business = Business.objects.create(owner=user, name="Demo Store")
        existing = Product.objects.create(
            business=business,
            name="My custom rice listing",
            sku="VF-GRO-001",
            price="777.00",
            stock_quantity=9,
        )

        first_output = StringIO()
        call_command("seed_demo_catalogue", business_id=business.id, stdout=first_output)
        first_count = Product.objects.filter(business=business).count()
        second_output = StringIO()
        call_command("seed_demo_catalogue", business_id=business.id, stdout=second_output)

        self.assertEqual(Product.objects.filter(business=business).count(), first_count)
        existing.refresh_from_db()
        self.assertEqual(existing.name, "My custom rice listing")
        self.assertEqual(existing.price, 777)
        self.assertIn("27 added", first_output.getvalue())
        self.assertIn("28 already present", second_output.getvalue())

    def test_seed_requires_a_valid_business_id(self):
        with self.assertRaises(CommandError):
            call_command("seed_demo_catalogue", business_id=999999)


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


class ProcessOrderReliabilityTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="process-owner", password="test-password")
        self.business = Business.objects.create(owner=self.user, name="Owned store")
        self.client.force_authenticate(user=self.user)

    @patch("orders.views.extract_order")
    def test_invalid_requests_are_rejected_before_extraction(self, extract_order):
        invalid_requests = [
            {},
            {"message": "   ", "business_id": self.business.id},
            {"message": 123, "business_id": self.business.id},
            {"message": None, "business_id": self.business.id},
            {"message": "x" * 5001, "business_id": self.business.id},
            {"message": "tea", "business_id": "invalid"},
            {"message": "tea", "business_id": -1},
            ["tea"],
        ]
        for payload in invalid_requests:
            with self.subTest(payload_type=type(payload).__name__):
                response = self.client.post("/api/orders/process/", payload, format="json")
                self.assertEqual(response.status_code, 400)

        extract_order.assert_not_called()
        self.assertFalse(Order.objects.exists())

    @patch("orders.views.extract_order")
    def test_other_users_business_is_not_processed(self, extract_order):
        other = User.objects.create_user(username="other-owner", password="test-password")
        business = Business.objects.create(owner=other, name="Private store")
        response = self.client.post(
            "/api/orders/process/",
            {"message": "tea", "business_id": business.id},
            format="json",
        )
        self.assertEqual(response.status_code, 404)
        extract_order.assert_not_called()
        self.assertFalse(Order.objects.exists())

    @patch("orders.views.extract_order", side_effect=RuntimeError("private SDK details"))
    def test_extraction_failure_is_safe_and_creates_no_order(self, extract_order):
        response = self.client.post(
            "/api/orders/process/",
            {"message": "tea", "business_id": self.business.id},
            format="json",
        )
        self.assertEqual(response.status_code, 503)
        self.assertNotIn("private SDK details", str(response.data))
        self.assertFalse(Order.objects.exists())

    @patch("orders.views.extract_order")
    def test_invalid_and_empty_extraction_results_create_no_order(self, extract_order):
        for result, expected_status in (({"unexpected": []}, 502), ({"items": []}, 422)):
            with self.subTest(result=result):
                extract_order.return_value = result
                response = self.client.post(
                    "/api/orders/process/",
                    {"message": "hello", "business_id": self.business.id},
                    format="json",
                )
                self.assertEqual(response.status_code, expected_status)
                self.assertFalse(Order.objects.exists())

    @patch("orders.views.check_stock", side_effect=RuntimeError("private database details"))
    @patch("orders.views.match_products")
    @patch("orders.views.extract_order")
    def test_failure_after_item_creation_rolls_back_entire_order(
        self, extract_order, match_products, check_stock
    ):
        extract_order.return_value = {"items": [{"product": "tea", "quantity": 1, "unit": "box"}]}
        match_products.return_value = [{
            "requested_product": "tea", "product_id": None, "confidence": 0,
            "quantity": 1, "unit": "box",
        }]

        response = self.client.post(
            "/api/orders/process/",
            {"message": "tea", "business_id": self.business.id},
            format="json",
        )

        self.assertEqual(response.status_code, 500)
        self.assertNotIn("private database details", str(response.data))
        self.assertFalse(Order.objects.exists())
        self.assertFalse(OrderItem.objects.exists())
