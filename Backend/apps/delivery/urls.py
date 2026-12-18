from django.urls import path
from .views import DeliveryManagerDashboardView, ShipmentListView, ShipmentDetailView, TrackingEventListCreateView

urlpatterns = [
    path("dashboard/", DeliveryManagerDashboardView.as_view(), name="delivery-dashboard"),
    path("shipments/", ShipmentListView.as_view(), name="delivery-shipments"),
    path("shipments/<uuid:shipment_id>/", ShipmentDetailView.as_view(), name="delivery-shipment-detail"),
    path("tracking-events/", TrackingEventListCreateView.as_view(), name="delivery-tracking-events"),
]