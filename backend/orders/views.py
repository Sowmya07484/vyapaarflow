
import logging

from django.db import transaction
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.decorators import action
from rest_framework.generics import CreateAPIView
from rest_framework.response import Response
from rest_framework import status

from .services.extraction import extract_order, match_products, check_stock
from .models import Business, Customer, Product, Order, OrderItem
from .serializers import (
    BusinessSerializer,
    CustomerSerializer,
    ProductSerializer,
    OrderSerializer,
    ProcessOrderSerializer,
    UserRegistrationSerializer,
)

logger = logging.getLogger(__name__)


class RegisterView(CreateAPIView):
    serializer_class = UserRegistrationSerializer
    permission_classes = [AllowAny]


class BusinessViewSet(viewsets.ModelViewSet):
    serializer_class = BusinessSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Business.objects.filter(owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class CustomerViewSet(viewsets.ModelViewSet):
    serializer_class = CustomerSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Customer.objects.filter(
            business__owner=self.request.user
        )


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Product.objects.filter(
            business__owner=self.request.user
        )


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(
            business__owner=self.request.user
        )

    @action(detail=False, methods=["post"], url_path="process")
    def process_message(self, request):
        request_serializer = ProcessOrderSerializer(data=request.data)
        request_serializer.is_valid(raise_exception=True)
        message = request_serializer.validated_data["message"]
        business_id = request_serializer.validated_data["business_id"]

        business = Business.objects.filter(
            id=business_id,
            owner=request.user
        ).first()

        if not business:
            return Response(
                {"error": "Business not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        try:
            extracted_data = extract_order(message)
        except Exception as exc:
            logger.warning("Order extraction failed (%s)", type(exc).__name__)
            return Response(
                {"error": "Order extraction is temporarily unavailable. Please try again."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        if not isinstance(extracted_data, dict) or not isinstance(extracted_data.get("items"), list):
            logger.warning("Order extraction returned an invalid result")
            return Response(
                {"error": "Order extraction returned an invalid result. Please try again."},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        if not extracted_data["items"]:
            return Response(
                {"error": "No order items could be extracted from the message."},
                status=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )

        try:
            matched_items = match_products(
                business.id,
                extracted_data["items"]
            )

            with transaction.atomic():
                order = Order.objects.create(
                    business=business,
                    original_message=message,
                    extracted_data=extracted_data,
                    status="PENDING_APPROVAL"
                )

                for item in matched_items:
                    product = (
                        Product.objects.filter(
                            id=item["product_id"], business=business
                        ).first()
                        if item["confidence"] >= 0.65 and item["product_id"]
                        else None
                    )

                    OrderItem.objects.create(
                        order=order,
                        product=product,
                        extracted_product_name=item["requested_product"],
                        quantity=int(item["quantity"]),
                        unit=item["unit"],
                        unit_price=product.price if product else None
                    )

                stock_check = check_stock(order)

            return Response({
                "order_id": order.id,
                "extracted_data": order.extracted_data,
                "status": order.status,
                "stock_check": stock_check,
            }, status=status.HTTP_201_CREATED)

        except Exception as exc:
            logger.error("Order processing failed (%s)", type(exc).__name__)
            return Response(
                {"error": "Unable to process the order. Please try again."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
