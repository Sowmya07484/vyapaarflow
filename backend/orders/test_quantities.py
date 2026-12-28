from unittest.mock import patch

from django.contrib.auth.models import User
from django.test import SimpleTestCase
from rest_framework.test import APITestCase

from .models import Business, Order
from .services.extraction import extract_order
from .services.quantities import (
    QuantityValidationError,
    parse_quantity,
    parse_quantity_entity,
    validate_extracted_quantities,
)


class QuantityValidationTests(SimpleTestCase):
    def test_positive_whole_quantities_and_units(self):
        for value in (1, 20.0, "003", "2.00"):
            with self.subTest(value=value):
                self.assertEqual(parse_quantity(value), int(float(value)))
        self.assertEqual(parse_quantity_entity("20 kg"), (20, "kg"))
        self.assertEqual(parse_quantity_entity("3 boxes"), (3, "boxes"))
        self.assertEqual(parse_quantity_entity("5"), (5, ""))

    def test_invalid_quantities_are_rejected(self):
        for value in (0, -2, 1.5, None, True, float("nan"), float("inf"), "two", "2x", 2147483648):
            with self.subTest(value=value), self.assertRaises(QuantityValidationError):
                parse_quantity(value)
        for value in ("-2 kg", "0 kg", "1.5 kg", "2.3.4 kg", "1e3", "", None):
            with self.subTest(entity=value), self.assertRaises(QuantityValidationError):
                parse_quantity_entity(value)

    def test_missing_quantity_defaults_to_one_but_explicit_null_fails(self):
        self.assertEqual(validate_extracted_quantities([{"product": "tea"}])[0]["quantity"], 1)
        with self.assertRaises(QuantityValidationError):
            validate_extracted_quantities([{"product": "tea", "quantity": None}])

    @patch("orders.services.extraction.get_sie_client")
    def test_extraction_rejects_malformed_quantity_entity(self, get_client):
        get_client.return_value.extract.return_value = {
            "entities": [{"label": "quantity", "text": "-2 kg", "start": 0}]
        }
        with self.assertRaises(QuantityValidationError):
            extract_order("-2 kg rice")


class QuantityAPITests(APITestCase):
    def setUp(self):
        user = User.objects.create_user(username="quantity-owner")
        self.business = Business.objects.create(owner=user, name="Store")
        self.client.force_authenticate(user=user)

    @patch("orders.views.extract_order")
    def test_invalid_extracted_quantity_does_not_create_an_order(self, extract):
        extract.return_value = {"items": [{"product": "rice", "quantity": 1.5, "unit": "kg"}]}
        response = self.client.post(
            "/api/orders/process/",
            {"message": "1.5 kg rice", "business_id": self.business.id},
            format="json",
        )
        self.assertEqual(response.status_code, 422)
        self.assertFalse(Order.objects.exists())

    @patch("orders.views.extract_order")
    def test_missing_quantity_is_saved_as_one(self, extract):
        extract.return_value = {"items": [{"product": "rice", "unit": ""}]}
        response = self.client.post(
            "/api/orders/process/",
            {"message": "rice", "business_id": self.business.id},
            format="json",
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(Order.objects.get(pk=response.data["order_id"]).items.get().quantity, 1)
