from django.urls import path
from .views import (
    AdminDashboardView,
    AdminCategoryListCreateView,
    AdminCategoryDetailView,
    AdminUserListView,
    AdminUserUpdateView,
    AdminAssignGroupView,
    AdminRemoveGroupView,
    AdminProductListCreateView,
    AdminProductDetailView,
    AdminProductVariantListCreateView,
    AdminProductVariantDetailView,
    AdminProductImageListCreateView,
    AdminProductImageDetailView,
    AdminOrderListView,
    AdminOrderDetailView,
    AdminCollectionListCreateView,
    AdminCollectionDetailView,
    AdminFileUploadView,
    ImageUploadView,
)

urlpatterns = [
    path("dashboard/", AdminDashboardView.as_view(), name="admin-dashboard"),

    path("categories/", AdminCategoryListCreateView.as_view(), name="admin-categories"),
    path("categories/<uuid:category_id>/", AdminCategoryDetailView.as_view(), name="admin-category-detail"),

    path("collections/", AdminCollectionListCreateView.as_view(), name="admin-collections"),
    path("collections/<uuid:collection_id>/", AdminCollectionDetailView.as_view(), name="admin-collection-detail"),

    path("users/", AdminUserListView.as_view(), name="admin-users"),
    path("users/<uuid:user_id>/", AdminUserUpdateView.as_view(), name="admin-user-update"),
    path("users/<uuid:user_id>/assign-group/", AdminAssignGroupView.as_view(), name="admin-assign-group"),
    path("users/<uuid:user_id>/remove-group/", AdminRemoveGroupView.as_view(), name="admin-remove-group"),

    path("products/", AdminProductListCreateView.as_view(), name="admin-products"),
    path("products/<uuid:product_id>/", AdminProductDetailView.as_view(), name="admin-product-detail"),

    path("product-variants/", AdminProductVariantListCreateView.as_view(), name="admin-product-variants"),
    path("product-variants/<uuid:variant_id>/", AdminProductVariantDetailView.as_view(), name="admin-product-variant-detail"),

    path("product-images/", AdminProductImageListCreateView.as_view(), name="admin-product-images"),
    path("product-images/<uuid:image_id>/", AdminProductImageDetailView.as_view(), name="admin-product-image-detail"),

    path("orders/", AdminOrderListView.as_view(), name="admin-orders"),
    path("orders/<uuid:order_id>/", AdminOrderDetailView.as_view(), name="admin-order-detail"),

    path("upload-image/", ImageUploadView.as_view(), name="admin-upload-image"),
    path("upload-file/", AdminFileUploadView.as_view(), name="admin-upload-file"),
]
