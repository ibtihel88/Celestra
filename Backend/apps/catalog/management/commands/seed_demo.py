from decimal import Decimal
from django.core.management.base import BaseCommand
from django.contrib.auth.models import Group

from apps.users.models import User
from apps.catalog.models import Category, Product
from apps.inventory.models import InventoryItem


class Command(BaseCommand):
    help = "Seed demo data for CELESTRA"

    def handle(self, *args, **kwargs):
        # Groups
        groups = ["Stock Manager", "Marketing Manager", "Delivery Manager"]
        for name in groups:
            Group.objects.get_or_create(name=name)

        # Users
        admin, _ = User.objects.get_or_create(
            email="admin@celestra.com",
            defaults={
                "username": "admin",
                "is_staff": True,
                "is_superuser": True,
                "is_active": True,
            },
        )
        admin.set_password("admin123")
        admin.is_staff = True
        admin.is_superuser = True
        admin.save()

        stock, _ = User.objects.get_or_create(
            email="stock@celestra.com",
            defaults={"username": "stock", "is_active": True},
        )
        stock.set_password("stock123")
        stock.save()
        stock.groups.add(Group.objects.get(name="Stock Manager"))

        marketing, _ = User.objects.get_or_create(
            email="marketing@celestra.com",
            defaults={"username": "marketing", "is_active": True},
        )
        marketing.set_password("marketing123")
        marketing.save()
        marketing.groups.add(Group.objects.get(name="Marketing Manager"))

        delivery, _ = User.objects.get_or_create(
            email="delivery@celestra.com",
            defaults={"username": "delivery", "is_active": True},
        )
        delivery.set_password("delivery123")
        delivery.save()
        delivery.groups.add(Group.objects.get(name="Delivery Manager"))

        customer, _ = User.objects.get_or_create(
            email="customer@celestra.com",
            defaults={"username": "customer", "is_active": True},
        )
        customer.set_password("customer123")
        customer.save()

        # Categories
        category_names = [
            "Chandeliers",
            "Sofas",
            "Tables",
            "Storage",
            "Decoration",
        ]

        categories = {}
        for name in category_names:
            category, _ = Category.objects.get_or_create(
                name=name,
                defaults={"description": f"Luxury {name.lower()} collection"},
            )
            categories[name] = category

        # Products
        demo_products = [
            {
                "name": "Luxury Crystal Chandelier",
                "category": "Chandeliers",
                "description": "Premium crystal chandelier with AR preview.",
                "base_price": Decimal("1200.00"),
                "quantity": 10,
                "threshold": 3,
            },
            {
                "name": "Premium Velvet Sofa",
                "category": "Sofas",
                "description": "Elegant velvet sofa for luxury interiors.",
                "base_price": Decimal("2500.00"),
                "quantity": 5,
                "threshold": 2,
            },
            {
                "name": "Modern Marble Table",
                "category": "Tables",
                "description": "Marble table with premium finish.",
                "base_price": Decimal("1800.00"),
                "quantity": 8,
                "threshold": 3,
            },
            {
                "name": "Gold Accent Cabinet",
                "category": "Storage",
                "description": "Luxury storage cabinet with gold details.",
                "base_price": Decimal("1600.00"),
                "quantity": 2,
                "threshold": 3,
            },
            {
                "name": "Decorative Wall Mirror",
                "category": "Decoration",
                "description": "Elegant wall mirror for modern interiors.",
                "base_price": Decimal("700.00"),
                "quantity": 0,
                "threshold": 2,
            },
        ]

        for item in demo_products:
            product, _ = Product.objects.get_or_create(
                name=item["name"],
                defaults={
                    "category": categories[item["category"]],
                    "description": item["description"],
                    "base_price": item["base_price"],
                    "status": "ACTIVE",
                    "ar_model_url": "",
                },
            )

            InventoryItem.objects.get_or_create(
                product=product,
                defaults={
                    "quantity_on_hand": item["quantity"],
                    "reserved_quantity": 0,
                    "min_threshold": item["threshold"],
                },
            )

        self.stdout.write(self.style.SUCCESS("Demo data created successfully."))
        self.stdout.write("Admin: admin@celestra.com / admin123")
        self.stdout.write("Stock: stock@celestra.com / stock123")
        self.stdout.write("Marketing: marketing@celestra.com / marketing123")
        self.stdout.write("Delivery: delivery@celestra.com / delivery123")
        self.stdout.write("Customer: customer@celestra.com / customer123")