from rest_framework import viewsets, filters
from rest_framework.permissions import AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from .models import Product, Category, Collection
from .serializers import ProductSerializer, CategorySerializer, CollectionSerializer
from .filters import ProductFilter
from .selectors import get_products_queryset

class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = get_products_queryset()
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]
    filterset_class = ProductFilter
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["name", "description"]
    ordering_fields = ["base_price", "created_at"]


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]


class CollectionViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet للمجموعات (Collections) يدعم التصفية حسب الستايل (Tags).
    مثال للطلب: /api/catalog/collections/?tag=Minimalist
    """
    serializer_class = CollectionSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["name", "tags"]
    ordering_fields = ["created_at"]

    def get_queryset(self):
        queryset = Collection.objects.all().order_by("-created_at")
        
        # استخراج الـ tag من رابط الطلب (URL Parameter)
        # هذا الجزء هو المحرك الأساسي لربط البوت بالكتالوج
        tag = self.request.query_params.get('tag')
        
        if tag:
            # البحث في حقل الـ tags عن الكلمة المطلوبة (مثلاً: Modern)
            queryset = queryset.filter(tags__icontains=tag)
            
        return queryset