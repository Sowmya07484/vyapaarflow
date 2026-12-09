from django.core.management.base import BaseCommand, CommandError

from orders.models import Business, Product


DEMO_PRODUCTS = [
    ("Grocery & Staples", "Basmati rice", "VF-GRO-001", "Premium long-grain rice", "kg", "118.00", 120),
    ("Grocery & Staples", "Toor dal", "VF-GRO-002", "Polished split pigeon peas", "kg", "148.00", 75),
    ("Grocery & Staples", "Cooking oil", "VF-GRO-003", "Refined sunflower oil", "litre", "142.00", 64),
    ("Grocery & Staples", "Tea", "VF-GRO-004", "Assam black tea", "packet", "86.00", 90),
    ("Fruits & Vegetables", "Tomatoes", "VF-FRV-001", "Fresh local tomatoes", "kg", "32.00", 45),
    ("Fruits & Vegetables", "Onions", "VF-FRV-002", "Medium red onions", "kg", "38.00", 70),
    ("Fruits & Vegetables", "Bananas", "VF-FRV-003", "Ripe bananas", "dozen", "48.00", 32),
    ("Dairy & Bakery", "Milk", "VF-DAB-001", "Toned dairy milk", "litre", "58.00", 40),
    ("Dairy & Bakery", "Paneer", "VF-DAB-002", "Fresh cottage cheese", "kg", "360.00", 18),
    ("Dairy & Bakery", "Bread", "VF-DAB-003", "Whole wheat sandwich loaf", "packet", "42.00", 25),
    ("Beverages", "Packaged water", "VF-BEV-001", "Sealed drinking water", "bottle", "20.00", 100),
    ("Beverages", "Orange juice", "VF-BEV-002", "Packaged fruit juice", "litre", "110.00", 22),
    ("Personal Care", "Bath soap", "VF-PCA-001", "Moisturising bathing bar", "piece", "38.00", 85),
    ("Personal Care", "Toothpaste", "VF-PCA-002", "Mint toothpaste", "piece", "95.00", 48),
    ("Household & Cleaning", "Laundry detergent", "VF-HCL-001", "Front and top load detergent", "kg", "125.00", 55),
    ("Household & Cleaning", "Dishwashing liquid", "VF-HCL-002", "Lemon dish cleaner", "bottle", "99.00", 34),
    ("Electronics & Accessories", "USB-C cable", "VF-ELE-001", "Braided charging cable", "piece", "249.00", 26),
    ("Electronics & Accessories", "Power bank", "VF-ELE-002", "10000 mAh portable charger", "piece", "1199.00", 12),
    ("Stationery & Office Supplies", "Notebook", "VF-STA-001", "A4 ruled notebook", "piece", "65.00", 80),
    ("Stationery & Office Supplies", "Ball pen", "VF-STA-002", "Blue ink ballpoint pen", "piece", "12.00", 150),
    ("Clothing & Fashion", "Cotton T-shirt", "VF-CLF-001", "Basic crew neck T-shirt", "piece", "399.00", 20),
    ("Clothing & Fashion", "Ankle socks", "VF-CLF-002", "Cotton ankle socks", "pair", "99.00", 40),
    ("Hardware & Construction", "Wall screws", "VF-HAR-001", "Galvanised assorted screws", "packet", "75.00", 30),
    ("Hardware & Construction", "Electrical wire", "VF-HAR-002", "Copper wire, 1.5 mm", "metre", "24.00", 200),
    ("Pharmacy & General Wellness", "Digital thermometer", "VF-PHA-001", "Reusable digital thermometer", "piece", "199.00", 14),
    ("Pharmacy & General Wellness", "Adhesive bandages", "VF-PHA-002", "General first aid strips", "box", "65.00", 28),
    ("Restaurant & Food Supplies", "Tomato ketchup", "VF-RES-001", "Food service tomato sauce", "bottle", "145.00", 18),
    ("Restaurant & Food Supplies", "Paper food boxes", "VF-RES-002", "Compostable takeaway containers", "box", "220.00", 16),
]


class Command(BaseCommand):
    help = "Add a repeatable demo catalogue to one specified business."

    def add_arguments(self, parser):
        parser.add_argument("--business-id", type=int, required=True)

    def handle(self, *args, **options):
        try:
            business = Business.objects.get(pk=options["business_id"])
        except Business.DoesNotExist as exc:
            raise CommandError("The specified business does not exist.") from exc

        created_count = 0
        skipped_count = 0
        for category, name, sku, description, unit, price, stock in DEMO_PRODUCTS:
            _, created = Product.objects.get_or_create(
                business=business,
                sku=sku,
                defaults={
                    "name": name,
                    "category": category,
                    "description": description,
                    "unit": unit,
                    "price": price,
                    "stock_quantity": stock,
                    "is_active": True,
                },
            )
            created_count += int(created)
            skipped_count += int(not created)

        self.stdout.write(self.style.SUCCESS(
            f"Demo catalogue for {business.name}: {created_count} added, "
            f"{skipped_count} already present."
        ))
