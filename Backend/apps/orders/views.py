from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status

from apps.users.models import Address
from apps.cart.services import CartService
from .models import Order
from .serializers import OrderSerializer
from .services import OrderService


class CheckoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        cart = CartService.get_or_create_active_cart(user)

        address_id = request.data.get("address_id")
        if address_id:
            address = get_object_or_404(Address, pk=address_id, user=user)
        else:
            city = request.data.get("city")
            street = request.data.get("street")
            zip_code = request.data.get("zip")
            country = request.data.get("country", "Algeria")

            if not city or not street or not zip_code:
                return Response(
                    {"detail": "Provide address_id or city/street/zip fields."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            address = Address.objects.create(
                user=user,
                label=request.data.get("label", "Checkout Address"),
                city=city,
                street=street,
                zip=zip_code,
                country=country,
            )

        try:
            order = OrderService.checkout(cart, address)
        except ValueError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(OrderSerializer(order).data)


class OrderListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        orders = Order.objects.filter(user=request.user).order_by("-created_at")
        return Response(OrderSerializer(orders, many=True).data)


class OrderDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, order_id):
        order = get_object_or_404(
            Order,
            pk=order_id,
            user=request.user
        )
        return Response(OrderSerializer(order).data)

    def put(self, request, order_id):
        order = get_object_or_404(
            Order,
            pk=order_id,
            user=request.user
        )
        # Allow cancellation if it's not yet preparing or shipped
        if order.status in ["CREATED", "PAID"]:
            order.status = "CANCELED"
            order.save()
            return Response(OrderSerializer(order).data)
        
        return Response(
            {"detail": f"Order cannot be canceled because it is already {order.status.lower()}."},
            status=status.HTTP_400_BAD_REQUEST
        )