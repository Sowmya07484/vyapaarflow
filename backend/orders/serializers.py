
from rest_framework import serializers
from .models import Business, Customer, Product, Order, OrderItem


class BusinessSerializer(serializers.ModelSerializer):
    class Meta:
        model = Business
        fields = "__all__"
        read_only_fields = ["owner", "created_at"]


class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = "__all__"

    def validate_business(self, business):
        if business.owner != self.context["request"].user:
            raise serializers.ValidationError("You cannot access this business.")
        return business


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = "__all__"

    def validate_business(self, business):
        if business.owner != self.context["request"].user:
            raise serializers.ValidationError("You cannot access this business.")
        return business


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = "__all__"


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = "__all__"

    def validate(self, attrs):
        user = self.context["request"].user

        business = attrs.get(
            "business",
            self.instance.business if self.instance else None
        )

        customer = attrs.get(
            "customer",
            self.instance.customer if self.instance else None
        )

        if business and business.owner != user:
            raise serializers.ValidationError(
                "You cannot access this business."
            )

        if customer and customer.business_id != business.id:
            raise serializers.ValidationError(
                "Customer does not belong to this business."
            )

        return attrs
