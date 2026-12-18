from .models import Product


class CatalogService:
    @staticmethod
    def get_active_products():
        return Product.objects.filter(status=Product.Status.ACTIVE)