from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView # أضيفي هذا السطر
from .views import ProfileView, AddressListCreateView, AddressDetailView

urlpatterns = [
    path("login/", TokenObtainPairView.as_view(), name="token_obtain_pair"), # هذا هو السطر الناقص!
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("me/", ProfileView.as_view(), name="profile"),
    path("addresses/", AddressListCreateView.as_view(), name="address-list-create"),
    path("addresses/<uuid:address_id>/", AddressDetailView.as_view(), name="address-detail"),
]