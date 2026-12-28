from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from unittest.mock import patch

from django.contrib.auth.models import User
from django.db import close_old_connections, connections
from django.test import TransactionTestCase
from django.test import skipUnlessDBFeature
from rest_framework.test import APIClient, APITestCase

from .models import Business, Order, OrderItem, Product
from .services.extraction import check_stock


class OrderLifecycleTests(APITestCase):
    def setUp(self):
        self.owner = User.objects.create_user(username="owner")
        self.business = Business.objects.create(owner=self.owner, name="Owned store")
        self.product = Product.objects.create(
            business=self.business, name="Rice", price="100.00", stock_quantity=10,
        )
        self.order = Order.objects.create(business=self.business, status="PENDING_APPROVAL")
        self.client.force_authenticate(user=self.owner)

    def add_item(self, quantity, product=None):
        return OrderItem.objects.create(
            order=self.order, product=product or self.product,
            extracted_product_name="Rice", quantity=quantity, unit="kg",
        )

    def set_status(self, status):
        return self.client.patch(
            f"/api/orders/{self.order.id}/", {"status": status}, format="json",
        )

    def test_repeated_products_are_checked_together_without_deducting(self):
        self.add_item(6)
        self.add_item(5)
        results = check_stock(self.order)
        self.assertEqual([item["status"] for item in results], ["INSUFFICIENT_STOCK"] * 2)
        self.assertEqual([item["total_requested_quantity"] for item in results], [11, 11])
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 10)

    def test_insufficient_aggregate_stock_prevents_approval(self):
        self.add_item(6)
        self.add_item(5)
        response = self.set_status("APPROVED")
        self.assertEqual(response.status_code, 400)
        self.order.refresh_from_db()
        self.product.refresh_from_db()
        self.assertEqual(self.order.status, "PENDING_APPROVAL")
        self.assertEqual(self.product.stock_quantity, 10)

    def test_approval_deducts_aggregate_once_and_rejection_does_not_deduct(self):
        self.add_item(6)
        self.add_item(4)
        self.assertEqual([item["status"] for item in check_stock(self.order)], ["AVAILABLE"] * 2)
        self.assertEqual(self.set_status("APPROVED").status_code, 200)
        self.assertEqual(self.set_status("APPROVED").status_code, 200)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 0)

        rejected = Order.objects.create(business=self.business, status="PENDING_APPROVAL")
        OrderItem.objects.create(
            order=rejected, product=self.product, extracted_product_name="Rice", quantity=1,
        )
        response = self.client.patch(
            f"/api/orders/{rejected.id}/", {"status": "REJECTED"}, format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 0)

    def test_invalid_transitions_and_direct_approval_are_rejected(self):
        self.add_item(1)
        self.assertEqual(self.set_status("RECEIVED").status_code, 400)
        self.assertEqual(self.set_status("REJECTED").status_code, 200)
        self.assertEqual(self.set_status("APPROVED").status_code, 400)
        self.assertEqual(self.set_status("PENDING_APPROVAL").status_code, 400)
        response = self.client.post(
            "/api/orders/", {"business": self.business.id, "status": "APPROVED"}, format="json",
        )
        self.assertEqual(response.status_code, 400)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 10)

    def test_only_pending_orders_with_active_owned_products_can_be_approved(self):
        self.assertEqual(self.set_status("APPROVED").status_code, 400)
        self.add_item(2)
        self.product.is_active = False
        self.product.save(update_fields=["is_active"])
        self.assertEqual(check_stock(self.order)[0]["status"], "NEEDS_REVIEW")
        self.assertEqual(self.set_status("APPROVED").status_code, 400)
        self.order.status = "NEEDS_CLARIFICATION"
        self.order.save(update_fields=["status"])
        self.assertEqual(self.set_status("APPROVED").status_code, 400)

    def test_approval_cannot_delete_or_edit_completed_order(self):
        self.add_item(1)
        self.assertEqual(self.set_status("APPROVED").status_code, 200)
        self.assertEqual(self.set_status("REJECTED").status_code, 400)
        response = self.client.delete(f"/api/orders/{self.order.id}/")
        self.assertEqual(response.status_code, 400)
        response = self.client.patch(
            f"/api/orders/{self.order.id}/", {"original_message": "changed"}, format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_other_owner_cannot_read_modify_or_delete_order(self):
        other = User.objects.create_user(username="other")
        other_business = Business.objects.create(owner=other, name="Private store")
        other_order = Order.objects.create(business=other_business, status="PENDING_APPROVAL")
        self.client.force_authenticate(user=other)
        url = f"/api/orders/{self.order.id}/"
        self.assertEqual(self.client.get(url).status_code, 404)
        self.assertEqual(self.client.patch(url, {"status": "APPROVED"}, format="json").status_code, 404)
        self.assertEqual(self.client.delete(url).status_code, 404)
        self.assertEqual([row["id"] for row in self.client.get("/api/orders/").data], [other_order.id])
        self.assertEqual(self.client.post(
            "/api/orders/", {"business": self.business.id}, format="json",
        ).status_code, 400)
        self.assertEqual(self.client.patch(
            f"/api/orders/{other_order.id}/", {"business": self.business.id}, format="json",
        ).status_code, 400)

    @patch("orders.serializers.OrderSerializer.update", side_effect=RuntimeError("save failed"))
    def test_approval_rolls_back_stock_if_order_save_fails(self, update):
        self.add_item(3)
        with self.assertRaises(RuntimeError):
            self.set_status("APPROVED")
        self.product.refresh_from_db()
        self.order.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 10)
        self.assertEqual(self.order.status, "PENDING_APPROVAL")


@skipUnlessDBFeature("has_select_for_update", "has_select_for_update_of")
class ConcurrentApprovalTests(TransactionTestCase):
    def test_two_approvals_cannot_consume_the_same_stock(self):
        owner = User.objects.create_user(username="concurrent-owner")
        business = Business.objects.create(owner=owner, name="Store")
        product = Product.objects.create(
            business=business, name="Rice", price="100.00", stock_quantity=10,
        )
        orders = [
            Order.objects.create(business=business, status="PENDING_APPROVAL")
            for _ in range(2)
        ]
        for order in orders:
            OrderItem.objects.create(
                order=order, product=product, extracted_product_name="Rice", quantity=7,
            )
        barrier = Barrier(2)

        def approve(order_id):
            close_old_connections()
            try:
                client = APIClient()
                client.force_authenticate(user=owner)
                barrier.wait(timeout=10)
                return client.patch(
                    f"/api/orders/{order_id}/", {"status": "APPROVED"}, format="json",
                ).status_code
            finally:
                connections.close_all()

        with ThreadPoolExecutor(max_workers=2) as executor:
            statuses = list(executor.map(approve, [order.id for order in orders]))

        self.assertCountEqual(statuses, [200, 400])
        product.refresh_from_db()
        self.assertEqual(product.stock_quantity, 3)
        self.assertCountEqual(
            list(Order.objects.values_list("status", flat=True)),
            ["APPROVED", "PENDING_APPROVAL"],
        )
