import os
from django.conf import settings
from django.db.models import Sum
from django.shortcuts import get_object_or_404
from django.contrib.auth.models import Group

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser

from apps.users.models import User
from apps.catalog.models import Product, Category, ProductVariant, ProductImage, Collection
from apps.cart.models import Cart
from apps.orders.models import Order
from .serializers import (
    RecentOrderSerializer, 
    AdminProductSerializer, 
    AdminOrderSerializer,
    AdminProductVariantSerializer,
    AdminProductImageSerializer,
    AdminCollectionSerializer
)


# =========================
# IMAGE UPLOAD
# =========================
class ImageUploadView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        if not request.user.is_staff:
            return Response({"detail": "Admin access required."}, status=403)

        file = request.FILES.get("image")
        if not file:
            return Response({"detail": "No file uploaded."}, status=400)

        # Save to media/uploads/
        upload_dir = os.path.join(settings.BASE_DIR, "media", "uploads")
        os.makedirs(upload_dir, exist_ok=True)

        # Sanitize filename
        filename = file.name.replace(" ", "_")
        filepath = os.path.join(upload_dir, filename)
        with open(filepath, "wb+") as dest:
            for chunk in file.chunks():
                dest.write(chunk)

        host = request.get_host()
        protocol = "https" if request.is_secure() else "http"
        url = f"{protocol}://{host}/media/uploads/{filename}"
        
        return Response({"url": url}, status=201)
        

class AdminFileUploadView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        if not request.user.is_staff:
            return Response({"detail": "Admin access required."}, status=403)

        file = request.FILES.get("file")
        if not file:
            return Response({"detail": "No file uploaded."}, status=400)

        # Save to media/models/ or generic uploads
        upload_dir = os.path.join(settings.BASE_DIR, "media", "uploads")
        os.makedirs(upload_dir, exist_ok=True)

        filename = file.name.replace(" ", "_")
        filepath = os.path.join(upload_dir, filename)
        with open(filepath, "wb+") as dest:
            for chunk in file.chunks():
                dest.write(chunk)

        host = request.get_host()
        protocol = "https" if request.is_secure() else "http"
        url = f"{protocol}://{host}/media/uploads/{filename}"
        
        return Response({"url": url}, status=201)


# =========================
# PERMISSION HELPERS
# =========================
def is_principal_admin(user):
    return user.is_superuser

def is_stock_manager(user):
    return user.is_superuser or user.groups.filter(name="Stock Manager").exists()

def is_delivery_manager(user):
    return user.is_superuser or user.groups.filter(name="Delivery Manager").exists()

def is_any_admin(user):
    return user.is_superuser or user.is_staff


# =========================
# ADMIN DASHBOARD
# =========================
class AdminDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not request.user.is_staff:
            return Response({"detail": "Admin access required."}, status=403)

        total_users = User.objects.count()
        total_products = Product.objects.count()
        total_orders = Order.objects.count()
        total_carts = Cart.objects.count()

        revenue = Order.objects.filter(
            status__in=["CREATED", "PAID", "PREPARING", "SHIPPED", "DELIVERED"]
        ).aggregate(total=Sum("total"))["total"] or 0

        recent_orders = Order.objects.order_by("-created_at")[:5]

        return Response({
            "total_users": total_users,
            "total_products": total_products,
            "total_orders": total_orders,
            "total_carts": total_carts,
            "total_revenue": str(revenue),
            "recent_orders": RecentOrderSerializer(recent_orders, many=True).data,
        })


# =========================
# CATEGORY MANAGEMENT
# =========================
class AdminCategoryListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_principal_admin(request.user):
            return Response({"detail": "Principal Admin access required."}, status=403)

        categories = Category.objects.all().order_by("name")

        return Response([
            {
                "id": str(category.id),
                "name": category.name,
                "image_url": category.image_url,
            }
            for category in categories
        ])


    def post(self, request):
        if not is_principal_admin(request.user):
            return Response({"detail": "Principal Admin access required."}, status=403)

        category = Category.objects.create(
    name=request.data.get("name"),
    description=request.data.get("description", ""),
    image_url=request.data.get("image_url", "")
)

        return Response({
            "id": str(category.id),
            "name": category.name,
            "image_url": category.image_url,
        }, status=201)


class AdminCategoryDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, category_id):
        if not is_principal_admin(request.user):
            return Response({"detail": "Principal Admin access required."}, status=403)

        category = get_object_or_404(Category, id=category_id)

        category.name = request.data.get("name", category.name)
        category.image_url = request.data.get("image_url", category.image_url)
        category.save()

        return Response({
            "id": str(category.id),
            "name": category.name,
            "image_url": category.image_url,
        })


    def delete(self, request, category_id):
        if not is_principal_admin(request.user):
            return Response({"detail": "Principal Admin access required."}, status=403)

        category = get_object_or_404(Category, id=category_id)
        category.delete()

        return Response({"detail": "Category deleted successfully."})


# =========================
# USER MANAGEMENT
# =========================
class AdminUserListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_principal_admin(request.user):
            return Response({"detail": "Principal Admin access required."}, status=403)

        users = User.objects.all().order_by("email")
        from apps.users.serializers import UserSerializer
        return Response(UserSerializer(users, many=True).data)

    def post(self, request):
        if not is_principal_admin(request.user):
            return Response({"detail": "Principal Admin access required."}, status=403)
        
        email = request.data.get("email")
        username = request.data.get("username")
        password = request.data.get("password")
        full_name = request.data.get("full_name", "")
        phone = request.data.get("phone", "")

        if not email or not username or not password:
            return Response({"detail": "Email, username and password are required."}, status=400)

        if User.objects.filter(email=email).exists():
            return Response({"detail": "User with this email already exists."}, status=400)

        if User.objects.filter(username=username).exists():
            return Response({"detail": "User with this username already exists."}, status=400)

        user = User.objects.create_user(
            email=email,
            username=username,
            password=password,
            full_name=full_name,
            phone=phone,
            is_staff=True,
            is_active=True
        )

        return Response({
            "id": str(user.id),
            "email": user.email,
            "username": user.username,
        }, status=201)


class AdminUserUpdateView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, user_id):
        if not is_principal_admin(request.user):
            return Response({"detail": "Principal Admin access required."}, status=403)

        user = get_object_or_404(User, id=user_id)

        if "is_staff" in request.data:
            user.is_staff = request.data.get("is_staff")

        if "is_active" in request.data:
            user.is_active = request.data.get("is_active")

        user.save()

        return Response({
            "id": str(user.id),
            "email": user.email,
            "is_staff": user.is_staff,
            "is_active": user.is_active,
        })


class AdminAssignGroupView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, user_id):
        if not is_principal_admin(request.user):
            return Response({"detail": "Principal Admin access required."}, status=403)

        user = get_object_or_404(User, id=user_id)
        group_name = request.data.get("group")

        group, _ = Group.objects.get_or_create(name=group_name)
        user.groups.add(group)

        return Response({
            "detail": f"{group_name} assigned successfully.",
            "user": user.email,
            "groups": [group.name for group in user.groups.all()],
        })


class AdminRemoveGroupView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, user_id):
        if not is_principal_admin(request.user):
            return Response({"detail": "Principal Admin access required."}, status=403)

        user = get_object_or_404(User, id=user_id)
        group_name = request.data.get("group")

        group = get_object_or_404(Group, name=group_name)
        user.groups.remove(group)

        return Response({
            "detail": f"{group_name} removed successfully.",
            "user": user.email,
            "groups": [group.name for group in user.groups.all()],
        })


# =========================
# PRODUCT MANAGEMENT
# =========================
class AdminProductListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_stock_manager(request.user):
            return Response({"detail": "Stock Manager access required."}, status=403)
        products = Product.objects.all().order_by("-created_at")
        serializer = AdminProductSerializer(products, many=True)
        return Response(serializer.data)

    def post(self, request):
        if not is_stock_manager(request.user):
            return Response({"detail": "Stock Manager access required."}, status=403)
        serializer = AdminProductSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)


class AdminProductDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, product_id):
        if not is_stock_manager(request.user):
            return Response({"detail": "Stock Manager access required."}, status=403)
        product = get_object_or_404(Product, id=product_id)
        serializer = AdminProductSerializer(product, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    def delete(self, request, product_id):
        if not is_stock_manager(request.user):
            return Response({"detail": "Stock Manager access required."}, status=403)
        product = get_object_or_404(Product, id=product_id)
        product.delete()
        return Response({"detail": "Product deleted successfully."})


# =========================
# PRODUCT VARIANT MANAGEMENT
# =========================
class AdminProductVariantListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not is_stock_manager(request.user):
            return Response({"detail": "Stock Manager access required."}, status=403)
        serializer = AdminProductVariantSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)


class AdminProductVariantDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, variant_id):
        if not is_stock_manager(request.user):
            return Response({"detail": "Stock Manager access required."}, status=403)
        variant = get_object_or_404(ProductVariant, id=variant_id)
        serializer = AdminProductVariantSerializer(variant, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    def delete(self, request, variant_id):
        if not is_stock_manager(request.user):
            return Response({"detail": "Stock Manager access required."}, status=403)
        variant = get_object_or_404(ProductVariant, id=variant_id)
        variant.delete()
        return Response({"detail": "Product variant deleted successfully."})


# =========================
# PRODUCT IMAGE MANAGEMENT
# =========================
class AdminProductImageListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not is_stock_manager(request.user):
            return Response({"detail": "Stock Manager access required."}, status=403)
        serializer = AdminProductImageSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)


class AdminProductImageDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, image_id):
        if not is_stock_manager(request.user):
            return Response({"detail": "Stock Manager access required."}, status=403)
        image = get_object_or_404(ProductImage, id=image_id)
        image.delete()
        return Response({"detail": "Product image deleted successfully."})


# =========================
# ORDER MANAGEMENT
# =========================
#from this
class AdminOrderListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not request.user.is_staff:
            return Response({"detail": "Admin access required."}, status=403)
        
        # نستخدمو select_related و prefetch_related باش السيستيم يكون خفيف وما يتبلوكااش
        orders = Order.objects.select_related('user', 'shipping_address').prefetch_related('items__product').all().order_by("-created_at")
        serializer = AdminOrderSerializer(orders, many=True)
        return Response(serializer.data)

class AdminOrderDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, order_id):
        return get_object_or_404(Order, id=order_id)

    # This handles the "GET" request for details
    def get(self, request, order_id):
        if not request.user.is_staff:
            return Response({"detail": "Admin access required."}, status=403)
        
        order = self.get_object(order_id)
        # Use the serializer we updated earlier
        serializer = AdminOrderSerializer(order)
        return Response(serializer.data)

    # This handles the "PUT" request to update Status
    def put(self, request, order_id):
        if not request.user.is_staff:
            return Response({"detail": "Admin access required."}, status=403)
            
        order = self.get_object(order_id)
        # We only want to update the status field
        status_value = request.data.get("status")
        if status_value:
            order.status = status_value
            order.save()
            return Response(AdminOrderSerializer(order).data)
        return Response({"detail": "Status field is required"}, status=400)

#to this

class AdminCollectionListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_principal_admin(request.user):
            return Response({"detail": "Principal Admin access required."}, status=403)
        collections = Collection.objects.all().order_by("-created_at")
        serializer = AdminCollectionSerializer(collections, many=True)
        return Response(serializer.data)

    def post(self, request):
        if not is_principal_admin(request.user):
            return Response({"detail": "Principal Admin access required."}, status=403)
        serializer = AdminCollectionSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)


class AdminCollectionDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, collection_id):
        if not is_principal_admin(request.user):
            return Response({"detail": "Principal Admin access required."}, status=403)
        collection = get_object_or_404(Collection, id=collection_id)
        serializer = AdminCollectionSerializer(collection, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    def delete(self, request, collection_id):
        if not is_principal_admin(request.user):
            return Response({"detail": "Principal Admin access required."}, status=403)
        collection = get_object_or_404(Collection, id=collection_id)
        collection.delete()
        return Response({"detail": "Collection deleted successfully."})
