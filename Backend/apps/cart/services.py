from decimal import Decimal
from django.shortcuts import get_object_or_404
from apps.catalog.models import Product, ProductVariant
from .models import Cart, CartItem


class CartService:
    @staticmethod
    def get_or_create_active_cart(user):
        cart, _ = Cart.objects.get_or_create(
            user=user,
            status=Cart.Status.ACTIVE,
        )
        return cart

    @staticmethod
    def add_item(user, product: Product, variant: ProductVariant = None, quantity: int = 1):
        cart = CartService.get_or_create_active_cart(user)

        extra_price = variant.extra_price if variant else Decimal("0")
        unit_price = product.base_price + extra_price

        item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            variant=variant,
            defaults={
                "quantity": quantity,
                "unit_price_snapshot": unit_price,
            },
        )

        if not created:
            item.quantity += quantity
            item.save(update_fields=["quantity"])

        return cart

    @staticmethod
    def update_item_quantity(user, item_id, quantity):
        cart = CartService.get_or_create_active_cart(user)
        item = get_object_or_404(CartItem, pk=item_id, cart=cart)

        if quantity <= 0:
            item.delete()
        else:
            item.quantity = quantity
            item.save(update_fields=["quantity"])

        return cart

    @staticmethod
    def remove_item(user, item_id):
        cart = CartService.get_or_create_active_cart(user)
        item = get_object_or_404(CartItem, pk=item_id, cart=cart)
        item.delete()
        return cart