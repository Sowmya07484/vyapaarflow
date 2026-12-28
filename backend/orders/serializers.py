
from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from .models import Business, Customer, Product, Order, OrderItem


class UserRegistrationSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=150, write_only=True)
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate_username(self, value):
        value = value.strip()
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("A user with this username already exists.")
        return value

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value

    def validate(self, attrs):
        user = User(
            username=attrs.get("username", ""),
            email=attrs.get("email", ""),
            first_name=attrs.get("name", "")[:150],
        )
        validate_password(attrs["password"], user=user)
        return attrs

    def create(self, validated_data):
        name = validated_data.pop("name").strip()
        return User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"],
            first_name=name,
        )


class BusinessSerializer(serializers.ModelSerializer):
    class Meta:
        model = Business
        fields = "__all__"
        read_only_fields = ["owner", "created_at"]


class ProcessOrderSerializer(serializers.Serializer):
    message = serializers.CharField(max_length=5000, trim_whitespace=False)
    business_id = serializers.IntegerField(min_value=1, max_value=9223372036854775807)

    def validate_message(self, value):
        if not isinstance(self.initial_data.get("message"), str) or not value.strip():
            raise serializers.ValidationError("Enter a non-empty text message.")
        return value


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


ORDER_TRANSITIONS = {
    "RECEIVED": {"PROCESSING", "NEEDS_CLARIFICATION", "PENDING_APPROVAL", "REJECTED"},
    "PROCESSING": {"NEEDS_CLARIFICATION", "PENDING_APPROVAL", "REJECTED"},
    "NEEDS_CLARIFICATION": {"PENDING_APPROVAL", "REJECTED"},
    "PENDING_APPROVAL": {"NEEDS_CLARIFICATION", "APPROVED", "REJECTED"},
    "APPROVED": set(),
    "REJECTED": set(),
}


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

        if self.instance and business and business.id != self.instance.business_id:
            raise serializers.ValidationError({"business": "An order cannot be moved to another business."})

        if customer and (business is None or customer.business_id != business.id):
            raise serializers.ValidationError(
                "Customer does not belong to this business."
            )

        new_status = attrs.get("status")
        if self.instance:
            current = self.instance.status
            if current in {"APPROVED", "REJECTED"} and set(attrs) - {"status"}:
                raise serializers.ValidationError("Completed orders cannot be edited.")
            if new_status and new_status != current and new_status not in ORDER_TRANSITIONS.get(current, set()):
                raise serializers.ValidationError({"status": f"Cannot change {current} to {new_status}."})
        elif new_status in {"APPROVED", "REJECTED"}:
            raise serializers.ValidationError({"status": "New orders cannot be completed directly."})

        return attrs
