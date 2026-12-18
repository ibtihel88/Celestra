from rest_framework.views import APIView
from rest_framework.response import Response

from django.shortcuts import get_object_or_404
from django.shortcuts import get_object_or_404
from common.permissions import IsDeliveryManager
from apps.orders.models import Order
from .models import Shipment, TrackingEvent
from .serializers import ShipmentSerializer, TrackingEventSerializer


class DeliveryManagerDashboardView(APIView):
    permission_classes = [IsDeliveryManager]

    def get(self, request):
        return Response({
            "dashboard": "Delivery Manager",
            "total_orders": Order.objects.count(),
            "total_shipments": Shipment.objects.count(),
            "pending_shipments": Shipment.objects.filter(status="PENDING").count(),
            "in_transit_shipments": Shipment.objects.filter(status="IN_TRANSIT").count(),
            "delivered_shipments": Shipment.objects.filter(status="DELIVERED").count(),
        })


class ShipmentListView(APIView):
    permission_classes = [IsDeliveryManager]

    def get(self, request):
        shipments = Shipment.objects.all().order_by("-order__created_at")
        serializer = ShipmentSerializer(shipments, many=True)
        return Response(serializer.data)


class ShipmentDetailView(APIView):
    permission_classes = [IsDeliveryManager]

    def put(self, request, shipment_id):
        shipment = get_object_or_404(Shipment, id=shipment_id)
        serializer = ShipmentSerializer(shipment, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)


class TrackingEventListCreateView(APIView):
    permission_classes = [IsDeliveryManager]

    def post(self, request):
        serializer = TrackingEventSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)