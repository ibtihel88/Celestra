from django.db import models
from django.db.models import Sum, F
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response

from common.permissions import IsStockManager
from apps.catalog.models import Product
from .models import InventoryItem, StockMovement


class StockManagerDashboardView(APIView):
    permission_classes = [IsStockManager]

    def get(self, request):
        total_products = Product.objects.count()
        total_inventory_items = InventoryItem.objects.count()

        total_stock = InventoryItem.objects.aggregate(
            total=Sum("quantity_on_hand")
        )["total"] or 0

        low_stock_items = InventoryItem.objects.filter(
            quantity_on_hand__lte=F("min_threshold")
        )

        out_of_stock_items = InventoryItem.objects.filter(quantity_on_hand=0)

        recent_movements = StockMovement.objects.select_related(
            "inventory_item__product", "created_by"
        ).order_by("-created_at")[:10]

        return Response({
            "dashboard": "Stock Manager",
            "total_products": total_products,
            "total_inventory_items": total_inventory_items,
            "total_stock": total_stock,
            "low_stock_count": low_stock_items.count(),
            "out_of_stock_count": out_of_stock_items.count(),
            "low_stock_items": [
                {
                    "inventory_id": str(item.id),
                    "product": item.product.name,
                    "quantity": item.quantity_on_hand,
                    "min_threshold": item.min_threshold,
                    "alert": "LOW STOCK"
                }
                for item in low_stock_items
            ],
            "recent_movements": [
                {
                    "id": str(move.id),
                    "product": move.inventory_item.product.name,
                    "type": move.movement_type,
                    "quantity": move.quantity,
                    "reason": move.reason,
                    "created_by": move.created_by.email if move.created_by else None,
                    "created_at": move.created_at,
                }
                for move in recent_movements
            ]
        })


class InventoryListView(APIView):
    permission_classes = [IsStockManager]

    def get(self, request):
        items = InventoryItem.objects.select_related("product").all()

        return Response([
            {
                "id": str(item.id),
                "product_id": str(item.product.id),
                "product_name": item.product.name,
                "quantity_on_hand": item.quantity_on_hand,
                "reserved_quantity": item.reserved_quantity,
                "available_quantity": item.available_quantity,
                "min_threshold": item.min_threshold,
                "is_low_stock": item.is_low_stock,
            }
            for item in items
        ])


class InventoryCreateLinkView(APIView):
    permission_classes = [IsStockManager]

    def post(self, request):
        product = get_object_or_404(Product, id=request.data.get("product_id"))

        item, created = InventoryItem.objects.get_or_create(
            product=product,
            defaults={
                "quantity_on_hand": request.data.get("quantity_on_hand", 0),
                "min_threshold": request.data.get("min_threshold", 5),
            }
        )

        return Response({
            "created": created,
            "id": str(item.id),
            "product": item.product.name,
            "quantity_on_hand": item.quantity_on_hand,
            "min_threshold": item.min_threshold,
        })


class InventoryActionView(APIView):
    permission_classes = [IsStockManager]

    def post(self, request, inventory_id):
        item = get_object_or_404(InventoryItem, id=inventory_id)

        action = request.data.get("action")
        quantity = int(request.data.get("quantity", 0))
        reason = request.data.get("reason", "")

        if quantity <= 0:
            return Response({"detail": "Quantity must be greater than 0."}, status=400)

        if action == "IN":
            item.quantity_on_hand += quantity
            movement_type = StockMovement.MovementType.IN

        elif action == "OUT":
            if item.quantity_on_hand < quantity:
                return Response({"detail": "Not enough stock."}, status=400)

            item.quantity_on_hand -= quantity
            movement_type = StockMovement.MovementType.OUT

        elif action == "ADJUSTMENT":
            item.quantity_on_hand = quantity
            movement_type = StockMovement.MovementType.ADJUSTMENT

        else:
            return Response({"detail": "Invalid action. Use IN, OUT, or ADJUSTMENT."}, status=400)

        item.save()

        StockMovement.objects.create(
            inventory_item=item,
            movement_type=movement_type,
            quantity=quantity,
            reason=reason,
            created_by=request.user,
        )

        return Response({
            "detail": "Inventory updated successfully.",
            "inventory_id": str(item.id),
            "product": item.product.name,
            "new_quantity": item.quantity_on_hand,
            "is_low_stock": item.is_low_stock,
        })


class StockMovementListView(APIView):
    permission_classes = [IsStockManager]

    def get(self, request):
        movements = StockMovement.objects.select_related(
            "inventory_item__product", "created_by"
        ).order_by("-created_at")[:50]

        return Response([
            {
                "id": str(move.id),
                "product": move.inventory_item.product.name,
                "movement_type": move.movement_type,
                "quantity": move.quantity,
                "reason": move.reason,
                "created_by": move.created_by.email if move.created_by else None,
                "created_at": move.created_at,
            }
            for move in movements
        ])


class InventoryReportView(APIView):
    permission_classes = [IsStockManager]

    def get(self, request):
        total_stock = InventoryItem.objects.aggregate(
            total=Sum("quantity_on_hand")
        )["total"] or 0

        low_stock = InventoryItem.objects.filter(
            quantity_on_hand__lte=F("min_threshold")
        )

        out_of_stock = InventoryItem.objects.filter(quantity_on_hand=0)

        return Response({
            "report": "Inventory Report",
            "total_stock": total_stock,
            "total_inventory_items": InventoryItem.objects.count(),
            "low_stock_count": low_stock.count(),
            "out_of_stock_count": out_of_stock.count(),
            "low_stock_items": [
                {
                    "product": item.product.name,
                    "quantity": item.quantity_on_hand,
                    "min_threshold": item.min_threshold,
                }
                for item in low_stock
            ],
            "out_of_stock_items": [
                {
                    "product": item.product.name,
                    "quantity": item.quantity_on_hand,
                }
                for item in out_of_stock
            ],
        })