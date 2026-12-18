from rest_framework.permissions import BasePermission


class IsStockManager(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and (
            request.user.is_staff
            or request.user.groups.filter(name="Stock Manager").exists()
        )


class IsMarketingManager(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and (
            request.user.is_staff
            or request.user.groups.filter(name="Marketing Manager").exists()
        )


class IsDeliveryManager(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and (
            request.user.is_staff
            or request.user.groups.filter(name="Delivery Manager").exists()
        )