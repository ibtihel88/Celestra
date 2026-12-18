from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404

from apps.catalog.models import Product, ProductVariant
from .serializers import CartSerializer
from .services import CartService


class CurrentCartView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        cart = CartService.get_or_create_active_cart(user)
        return Response(CartSerializer(cart).data)


class AddToCartView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        product = get_object_or_404(Product, pk=request.data.get("product_id"))

        variant = None
        variant_id = request.data.get("variant_id")
        if variant_id:
            variant = get_object_or_404(ProductVariant, pk=variant_id)

        quantity = int(request.data.get("quantity", 1))

        cart = CartService.add_item(
            user=user,
            product=product,
            variant=variant,
            quantity=quantity,
        )

        return Response(CartSerializer(cart).data)


class UpdateCartItemView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        item_id = request.data.get("item_id")
        quantity = int(request.data.get("quantity", 1))

        cart = CartService.update_item_quantity(
            user=user,
            item_id=item_id,
            quantity=quantity,
        )

        return Response(CartSerializer(cart).data)


class RemoveCartItemView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        item_id = request.data.get("item_id")

        cart = CartService.remove_item(
            user=user,
            item_id=item_id,
        )

        return Response(CartSerializer(cart).data)