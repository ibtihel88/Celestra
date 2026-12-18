from django.urls import path
from .views import (
    StockManagerDashboardView,
    InventoryListView,
    InventoryCreateLinkView,
    InventoryActionView,
    StockMovementListView,
    InventoryReportView,
)

urlpatterns = [
    path("dashboard/", StockManagerDashboardView.as_view(), name="stock-dashboard"),
    path("items/", InventoryListView.as_view(), name="inventory-items"),
    path("link-product/", InventoryCreateLinkView.as_view(), name="inventory-link-product"),
    path("items/<uuid:inventory_id>/action/", InventoryActionView.as_view(), name="inventory-action"),
    path("movements/", StockMovementListView.as_view(), name="stock-movements"),
    path("report/", InventoryReportView.as_view(), name="inventory-report"),
]