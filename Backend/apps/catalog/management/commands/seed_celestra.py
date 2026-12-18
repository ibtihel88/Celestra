"""
Seed the Celestra1 frontend products into the Django DB
matching exactly the product.js data, with image URLs pointing
to the local static files served at http://localhost:5501
"""
from decimal import Decimal
from django.core.management.base import BaseCommand
from apps.catalog.models import Category, Product, ProductImage, ProductVariant

FRONTEND_BASE = 'http://localhost:5501'

PRODUCTS = [
    {
        "name": "Armchair, Djurmo gray-white",
        "category": "Living Room",
        "description": "A tribute to modern Scandinavian design. This armchair has a stylish expression that is also generous. Legs in solid oak, soft enveloping shapes and teddy-like upholstery make it feel warm and cozy.",
        "base_price": Decimal("39900"),
        "ar_model_url": f"{FRONTEND_BASE}/Products/3D_model/Armchair, Djurmo gray-white.glb",
        "images": [
            "Products/Images/Armchair, Djurmo gray-white 1.avif",
            "Products/Images/Armchair, Djurmo gray-white 2.avif",
            "Products/Images/Armchair, Djurmo gray-white 3.avif",
            "Products/Images/Armchair, Djurmo gray-white 4.avif",
            "Products/Images/Armchair, Djurmo gray-white 5.avif",
        ],
    },
    {
        "name": "3-seat sofa, Djurmo gray-white",
        "category": "Living Room",
        "description": "Long-lasting quality, tactile materials and comfort with geometric shapes and well-balanced proportions – this sofa has it all!",
        "base_price": Decimal("169900"),
        "ar_model_url": f"{FRONTEND_BASE}/Products/3D_model/3-seat sofa, Djurmo gray-white.glb",
        "images": [
            "Products/Images/3-seat sofa, Djurmo gray-white 1.avif",
            "Products/Images/3-seat sofa, Djurmo gray-white 2.avif",
            "Products/Images/3-seat sofa, Djurmo gray-white 3.avif",
        ],
    },
    {
        "name": "Table, oak veneer-oak veneer",
        "category": "Dining Room",
        "description": "This oval dining table combines elegance, durability and easy assembly. Made of high-quality oak veneer with clear acrylic lacquer.",
        "base_price": Decimal("999.99"),
        "ar_model_url": f"{FRONTEND_BASE}/Products/3D_model/Table, oak veneer-oak veneer (8).glb",
        "images": [
            "Products/Images/Table, oak veneer-oak veneer 1.jpg",
            "Products/Images/Table, oak veneer-oak veneer 2.avif",
            "Products/Images/Table, oak veneer-oak veneer 3.avif",
            "Products/Images/Table, oak veneer-oak veneer 4.avif",
            "Products/Images/Table, oak veneer-oak veneer 5.avif",
        ],
    },
    {
        "name": "Cabinet with sliding doors, rattan-pine",
        "category": "Storage",
        "description": "A stylish tribute to Scandinavian design. STOCKHOLM 2025 rattan cabinet has a beautiful finish that brings a natural beauty to any space.",
        "base_price": Decimal("39900"),
        "ar_model_url": f"{FRONTEND_BASE}/Products/3D_model/Cabinet with sliding doors, rattan-pine.glb",
        "images": [
            "Products/Images/Cabinet with sliding doors, rattan-pine 1.avif",
            "Products/Images/Cabinet with sliding doors, rattan-pine 2.avif",
            "Products/Images/Cabinet with sliding doors, rattan-pine 3.avif",
            "Products/Images/Cabinet with sliding doors, rattan-pine 4.avif",
            "Products/Images/Cabinet with sliding doors, rattan-pine 5.avif",
        ],
    },
    {
        "name": "Table lamp, yellow-textile",
        "category": "Chandelier",
        "description": "Light bulb sold separately. IKEA recommends LED bulb E26 globe opal white.",
        "base_price": Decimal("79.99"),
        "ar_model_url": f"{FRONTEND_BASE}/Products/3D_model/Table lamp, yellow-textile.glb",
        "images": [
            "Products/Images/Table lamp, yellow-textile 1.avif",
            "Products/Images/Table lamp, yellow-textile 2.avif",
            "Products/Images/Table lamp, yellow-textile 3.avif",
            "Products/Images/Table lamp, yellow-textile 4.avif",
            "Products/Images/Table lamp, yellow-textile 5.avif",
        ],
    },
    {
        "name": "Chair, oak-rattan",
        "category": "Dining Room",
        "description": "Timeless elegance featuring a solid oak frame, genuine grain leather seat, and natural rattan backrest.",
        "base_price": Decimal("39900"),
        "ar_model_url": f"{FRONTEND_BASE}/Products/3D_model/Chair, oak-rattan.glb",
        "images": [
            "Products/Images/Chair, oak-rattan 1.jpg",
            "Products/Images/Chair, oak-rattan 2.avif",
            "Products/Images/Chair, oak-rattan 3.avif",
        ],
        "variants": [
            {"color": None, "size": "4 Seats", "sku": "CHAIR-OAK-4S", "extra_price": Decimal("0")},
            {"color": None, "size": "6 Seats", "sku": "CHAIR-OAK-6S", "extra_price": Decimal("5000")},
            {"color": None, "size": "8 Seats", "sku": "CHAIR-OAK-8S", "extra_price": Decimal("10000")},
        ]
    },
    {
        "name": "Mirror, oak veneer",
        "category": "Mirrors",
        "description": "Elegant square mirror with visible brass-colored fittings and a clean-lined frame in oak veneer.",
        "base_price": Decimal("39900"),
        "ar_model_url": f"{FRONTEND_BASE}/Products/3D_model/Mirror, oak veneer.glb",
        "images": [
            "Products/Images/Mirror, oak veneer 1.avif",
            "Products/Images/Mirror, oak veneer 2.avif",
            "Products/Images/Mirror, oak veneer 3.avif",
            "Products/Images/Mirror, oak veneer 4.avif",
        ],
    },
    {
        "name": "Coffee table, oak veneer glass",
        "category": "Living Room",
        "description": "A tribute to modern Scandinavian design. This large round glass table has a natural yet elegant look.",
        "base_price": Decimal("299.99"),
        "ar_model_url": f"{FRONTEND_BASE}/Products/3D_model/Coffee table, oak veneer glass.glb",
        "images": [
            "Products/Images/Coffee table oak veneer glass 1.jpg",
            "Products/Images/Coffee table oak veneer glass 2.avif",
            "Products/Images/Coffee table oak veneer glass 3.avif",
            "Products/Images/Coffee table oak veneer glass 4.avif",
            "Products/Images/Coffee table oak veneer glass 5.avif",
        ],
    },
]

CATEGORY_IMAGES = {
    "Living Room":  "http://localhost:5501/img/Interface/Living Room.png",
    "Dining Room":  "http://localhost:5501/img/Interface/Dining Room.png",
    "Storage":      "http://localhost:5501/img/Interface/Storage.png",
    "Chandelier":   "http://localhost:5501/img/Interface/Chandelier.png",
    "Mirrors":      "http://localhost:5501/img/Interface/Mirrors.png",
    "Bedroom":      "http://localhost:5501/img/Interface/Bedroom.png",
    "Home Office":  "http://localhost:5501/img/Interface/Home Office.png",
}


class Command(BaseCommand):
    help = "Seed Celestra1 frontend products into Django DB"

    def handle(self, *args, **kwargs):
        self.stdout.write("Seeding Celestra1 products...")

        # Ensure all categories exist
        for cat_name, img_url in CATEGORY_IMAGES.items():
            cat, created = Category.objects.get_or_create(
                name=cat_name,
                defaults={"image_url": img_url, "description": f"{cat_name} furniture collection"}
            )
            if not created and not cat.image_url:
                cat.image_url = img_url
                cat.save()

        seeded = 0
        for pdata in PRODUCTS:
            cat = Category.objects.get(name=pdata["category"])

            product, created = Product.objects.get_or_create(
                name=pdata["name"],
                defaults={
                    "category":    cat,
                    "description": pdata["description"],
                    "base_price":  pdata["base_price"],
                    "status":      "ACTIVE",
                    "ar_model_url": pdata.get("ar_model_url", ""),
                }
            )

            if not created:
                # Update category & price in case it changed
                product.category    = cat
                product.base_price  = pdata["base_price"]
                product.ar_model_url= pdata.get("ar_model_url", "")
                product.save()

            # Seed images
            if not product.images.exists():
                for i, img_path in enumerate(pdata.get("images", [])):
                    ProductImage.objects.create(
                        product=product,
                        url=f"{FRONTEND_BASE}/{img_path}",
                        alt=pdata["name"],
                        sort_order=i,
                    )

            # Seed variants
            for vdata in pdata.get("variants", []):
                ProductVariant.objects.get_or_create(
                    product=product,
                    sku=vdata["sku"],
                    defaults={
                        "color":       vdata.get("color"),
                        "size":        vdata.get("size"),
                        "extra_price": vdata.get("extra_price", Decimal("0")),
                        "is_active":   True,
                    }
                )

            seeded += 1
            self.stdout.write(f"  OK: {product.name}")

        self.stdout.write(self.style.SUCCESS(f"\nDONE! Seeded {seeded} products successfully!"))
