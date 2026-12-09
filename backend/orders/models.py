
from django.db import models
from django.contrib.auth.models import User


class Business(models.Model):
    owner = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="businesses"
    )
    name = models.CharField(max_length=200)
    category = models.CharField(max_length=100, blank=True, default="")
    contact_name = models.CharField(max_length=200, blank=True, default="")
    phone = models.CharField(max_length=30, blank=True, default="")
    email = models.EmailField(blank=True, default="")
    address = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class Customer(models.Model):
    business = models.ForeignKey(
        Business, on_delete=models.CASCADE, related_name="customers"
    )
    name = models.CharField(max_length=200)
    phone = models.CharField(max_length=20, blank=True)
    preferred_language = models.CharField(max_length=20, default="English")
    credit_limit = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    outstanding_balance = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    def __str__(self):
        return self.name


class Product(models.Model):
    business = models.ForeignKey(
        Business, on_delete=models.CASCADE, related_name="products"
    )
    name = models.CharField(max_length=200)
    sku = models.CharField(max_length=100, blank=True)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=100, blank=True, default="")
    price = models.DecimalField(max_digits=12, decimal_places=2)
    stock_quantity = models.PositiveIntegerField(default=0)
    unit = models.CharField(max_length=30, blank=True, default="pcs")
    image = models.ImageField(upload_to="products/", null=True, blank=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.name


class Order(models.Model):
    STATUS_CHOICES = [
        ("RECEIVED", "Received"),
        ("PROCESSING", "Processing"),
        ("NEEDS_CLARIFICATION", "Needs clarification"),
        ("PENDING_APPROVAL", "Pending approval"),
        ("APPROVED", "Approved"),
        ("REJECTED", "Rejected"),
    ]

    INPUT_TYPES = [
        ("TEXT", "Text"),
        ("IMAGE", "Image"),
        ("PDF", "PDF"),
        ("AUDIO", "Audio"),
    ]

    business = models.ForeignKey(
        Business, on_delete=models.CASCADE, related_name="orders"
    )
    customer = models.ForeignKey(
        Customer, on_delete=models.SET_NULL, null=True, blank=True
    )
    input_type = models.CharField(max_length=10, choices=INPUT_TYPES, default="TEXT")
    original_message = models.TextField(blank=True)
    attachment = models.FileField(upload_to="orders/", null=True, blank=True)
    language = models.CharField(max_length=30, blank=True)
    extracted_data = models.JSONField(default=dict, blank=True)
    confidence_score = models.FloatField(null=True, blank=True)
    status = models.CharField(
        max_length=30, choices=STATUS_CHOICES, default="RECEIVED"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order #{self.id} - {self.status}"


class OrderItem(models.Model):
    order = models.ForeignKey(
        Order, on_delete=models.CASCADE, related_name="items"
    )
    product = models.ForeignKey(
        Product, on_delete=models.SET_NULL, null=True, blank=True
    )
    unit = models.CharField(max_length=30, blank=True, default="")
    extracted_product_name = models.CharField(max_length=200)
    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)

    def __str__(self):
        return f"{self.extracted_product_name} x {self.quantity}"
