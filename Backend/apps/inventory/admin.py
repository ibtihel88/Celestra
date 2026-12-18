from django.contrib import admin
from .models import InventoryItem, StockMovement


@admin.register(InventoryItem)
class InventoryItemAdmin(admin.ModelAdmin):
    list_display = (
        "product",
        "quantity_on_hand",
        "reserved_quantity",
        "available_quantity",
        "min_threshold",
        "is_low_stock",
        "updated_at",
    )
    search_fields = ("product__name",)


@admin.register(StockMovement)
class StockMovementAdmin(admin.ModelAdmin):
    list_display = (
        "inventory_item",
        "movement_type",
        "quantity",
        "reason",
        "created_by",
        "created_at",
    )
    list_filter = ("movement_type", "created_at")