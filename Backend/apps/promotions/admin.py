from django.contrib import admin
from .models import (
    Promotion,
    Coupon,
    FeaturedProduct,
    MarketingBanner,
    RecommendationStrategy,
    MarketingNotification,
)

admin.site.register(Promotion)
admin.site.register(Coupon)
admin.site.register(FeaturedProduct)
admin.site.register(MarketingBanner)
admin.site.register(RecommendationStrategy)
admin.site.register(MarketingNotification)