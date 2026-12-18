from .models import Product


def get_products_queryset():
    return Product.objects.prefetch_related("images", "variants").select_related("category")