from rest_framework import serializers
from .models import Category, Product, ProductVariant, ProductImage, Collection


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ["id", "url", "alt", "sort_order"]


class ProductVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = ["id", "sku", "color", "size", "extra_price", "is_active"]


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "parent", "description", "image_url", "created_at"]


class CollectionSerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Collection
        fields = ["id", "name", "description", "image_url", "material", "tags", "created_at", "product_count"]

    def get_product_count(self, obj):
        return obj.products.count()



class ProductSerializer(serializers.ModelSerializer):
    images        = ProductImageSerializer(many=True, read_only=True)
    variants      = ProductVariantSerializer(many=True, read_only=True)
    category_name = serializers.SerializerMethodField()
    category_id   = serializers.SerializerMethodField()
    collection_name = serializers.CharField(source="collection.name", read_only=True)

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "description",
            "base_price",
            "status",
            "category",
            "category_name",
            "category_id",
            "collection",
            "collection_name",
            "ar_model_url",
            "qr_code_url",
            "dimensions",
            "dimension_image_url",
            "stock_quantity",
            "options",
            "images",
            "variants",
            "created_at",
            "updated_at",
        ]

    def get_category_name(self, obj):
        try:
            return obj.category.name
        except Exception:
            return ""

    def get_category_id(self, obj):
        try:
            return str(obj.category.id)
        except Exception:
            return None