from django.urls import path
from .views import (
    MarketingManagerDashboardView,
    PromotionListCreateView,
    PromotionDetailView,
    CouponListCreateView,
    FeaturedProductView,
    BannerListCreateView,
    RecommendationStrategyView,
    CustomerBehaviorView,
    MarketingReportView,
    MarketingNotificationView,
)

urlpatterns = [
    path("dashboard/", MarketingManagerDashboardView.as_view(), name="marketing-dashboard"),

    path("promotions/", PromotionListCreateView.as_view(), name="marketing-promotions"),
    path("promotions/<uuid:promotion_id>/", PromotionDetailView.as_view(), name="marketing-promotion-detail"),

    path("coupons/", CouponListCreateView.as_view(), name="marketing-coupons"),

    path("featured-products/", FeaturedProductView.as_view(), name="marketing-featured-products"),
    path("banners/", BannerListCreateView.as_view(), name="marketing-banners"),
    path("recommendation-strategy/", RecommendationStrategyView.as_view(), name="marketing-recommendation-strategy"),
    path("customer-behavior/", CustomerBehaviorView.as_view(), name="marketing-customer-behavior"),
    path("report/", MarketingReportView.as_view(), name="marketing-report"),
    path("notifications/", MarketingNotificationView.as_view(), name="marketing-notifications"),
]