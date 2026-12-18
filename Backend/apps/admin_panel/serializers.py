from rest_framework import serializers
from apps.orders.models import Order, OrderItem
from apps.catalog.models import Product, ProductVariant, ProductImage, Collection


class AdminCollectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Collection
        fields = "__all__"


class RecentOrderSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source="user.email", read_only=True)

    class Meta:
        model = Order
        fields = ["id", "user_email", "status", "total", "currency", "created_at"]


class AdminProductVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = "__all__"


class AdminProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = "__all__"


class AdminProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    collection_name = serializers.CharField(source="collection.name", read_only=True)
    variants = AdminProductVariantSerializer(many=True, read_only=True)
    images = AdminProductImageSerializer(many=True, read_only=True)

    class Meta:
        model = Product
        fields = [
            "id", "category", "category_name", "collection", "collection_name",
            "name", "description", "base_price", "status", "ar_model_url", 
            "qr_code_url", "dimensions", "dimension_image_url", "stock_quantity",
            "options", "created_at", "updated_at", "variants", "images"]

class AdminOrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    
    class Meta:
        model = OrderItem
        fields = ["product_name", "quantity", "line_total"]

class AdminOrderSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source="user.email", read_only=True)
    full_name = serializers.SerializerMethodField()
    phone = serializers.CharField(source="user.phone", read_only=True)
    items = AdminOrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            "id", 
            "user_email", 
            "full_name", 
            "phone", 
            "status", 
            "total", 
            "currency", 
            "created_at",
            "items"
        ]

    def get_full_name(self, obj):
        name = f"{obj.user.first_name} {obj.user.last_name}".strip()
        if not name or name == "":
            return obj.user.username
        return name