from rest_framework import serializers
from .models import Cart, CartItem


class CartItemSerializer(serializers.ModelSerializer):
    product_name  = serializers.CharField(source="product.name", read_only=True)
    product_price = serializers.DecimalField(source="product.base_price", max_digits=10, decimal_places=2, read_only=True)
    product_image = serializers.SerializerMethodField()
    variant_sku   = serializers.CharField(source="variant.sku", read_only=True, default=None)
    variant_size  = serializers.CharField(source="variant.size", read_only=True, default=None)
    variant_color = serializers.CharField(source="variant.color", read_only=True, default=None)

    class Meta:
        model = CartItem
        fields = [
            "id",
            "product",
            "product_name",
            "product_price",
            "product_image",
            "variant",
            "variant_sku",
            "variant_size",
            "variant_color",
            "quantity",
            "unit_price_snapshot",
        ]

    def get_product_image(self, obj):
        first = obj.product.images.order_by("sort_order").first()
        return first.url if first else None


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)

    class Meta:
        model = Cart
        fields = ["id", "status", "items", "created_at", "updated_at"]