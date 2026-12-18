from django.urls import path
from .views import (
    CurrentCartView,
    AddToCartView,
    UpdateCartItemView,
    RemoveCartItemView,
)

urlpatterns = [
    path("current/", CurrentCartView.as_view(), name="current-cart"),
    path("add/", AddToCartView.as_view(), name="add-to-cart"),
    path("update/", UpdateCartItemView.as_view(), name="update-cart-item"),
    path("remove/", RemoveCartItemView.as_view(), name="remove-cart-item"),
]