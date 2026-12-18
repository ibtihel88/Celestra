from django.db import transaction
from apps.cart.models import Cart
from .models import Order, OrderItem


class OrderService:
    @staticmethod
    @transaction.atomic
    def checkout(cart: Cart, shipping_address):
        if not cart.items.exists():
            raise ValueError("Cart is empty")

        subtotal = sum(item.quantity * item.unit_price_snapshot for item in cart.items.all())

        order = Order.objects.create(
            user=cart.user,
            shipping_address=shipping_address,
            subtotal=subtotal,
            discount_total=0,
            shipping_fee=0,
            total=subtotal,
            currency="USD",
        )

        for item in cart.items.all():
            OrderItem.objects.create(
                order=order,
                product=item.product,
                variant=item.variant,
                quantity=item.quantity,
                unit_price_snapshot=item.unit_price_snapshot,
                line_total=item.quantity * item.unit_price_snapshot,
            )

        cart.status = Cart.Status.CONVERTED
        cart.save(update_fields=["status"])

        # Create Shipment for the new order
        from apps.delivery.models import Shipment
        Shipment.objects.create(order=order)

        return order