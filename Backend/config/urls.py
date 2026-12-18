from django.contrib import admin
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
from django.urls import path, include

def home(request):
    return JsonResponse({
        "message": "Furniture Backend API is running",
        "available_routes": [
            "/admin/",
            "/api/auth/",
            "/api/users/",
            "/api/catalog/",
            "/api/cart/",
            "/api/orders/",
        ]
    })


urlpatterns = [
    path("", home),
    path("admin/", admin.site.urls),
    path("api/auth/", include("apps.auth_app.urls")),
    path("api/users/", include("apps.users.urls")),
    path("api/catalog/", include("apps.catalog.urls")),
    path("api/cart/", include("apps.cart.urls")),
    path("api/orders/", include("apps.orders.urls")),
    path("api/admin/", include("apps.admin_panel.urls")),
    path("api/inventory/", include("apps.inventory.urls")),
    path("api/marketing/", include("apps.promotions.urls")),
    path("api/delivery/", include("apps.delivery.urls")),
    path("api/chatbot/", include("apps.chatbot.urls")),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)