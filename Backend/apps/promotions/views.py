from django.shortcuts import get_object_or_404
from django.db.models import Sum
from rest_framework.views import APIView
from rest_framework.response import Response

from common.permissions import IsMarketingManager
from apps.orders.models import Order
from apps.catalog.models import Product, Category
from .models import (
    Promotion,
    Coupon,
    FeaturedProduct,
    MarketingBanner,
    RecommendationStrategy,
    MarketingNotification,
)


class MarketingManagerDashboardView(APIView):
    permission_classes = [IsMarketingManager]

    def get(self, request):
        return Response({
            "dashboard": "Marketing Manager",
            "total_promotions": Promotion.objects.count(),
            "active_promotions": Promotion.objects.filter(active=True).count(),
            "total_coupons": Coupon.objects.count(),
            "active_coupons": Coupon.objects.filter(active=True).count(),
            "total_orders": Order.objects.count(),
            "total_products": Product.objects.count(),
            "featured_products": FeaturedProduct.objects.filter(active=True).count(),
            "active_banners": MarketingBanner.objects.filter(active=True).count(),
        })


class PromotionListCreateView(APIView):
    permission_classes = [IsMarketingManager]

    def get(self, request):
        promotions = Promotion.objects.all().order_by("-created_at")
        return Response([
            {
                "id": str(p.id),
                "name": p.name,
                "description": p.description,
                "promo_type": p.promo_type,
                "value": str(p.value),
                "active": p.active,
                "used_count": p.used_count,
                "revenue_generated": str(p.revenue_generated),
            }
            for p in promotions
        ])

    def post(self, request):
        promo = Promotion.objects.create(
            name=request.data.get("name"),
            description=request.data.get("description", ""),
            promo_type=request.data.get("promo_type", "PERCENTAGE"),
            value=request.data.get("value", 0),
            active=request.data.get("active", True),
        )
        return Response({"id": str(promo.id), "name": promo.name}, status=201)


class PromotionDetailView(APIView):
    permission_classes = [IsMarketingManager]

    def put(self, request, promotion_id):
        promo = get_object_or_404(Promotion, id=promotion_id)

        promo.name = request.data.get("name", promo.name)
        promo.description = request.data.get("description", promo.description)
        promo.promo_type = request.data.get("promo_type", promo.promo_type)
        promo.value = request.data.get("value", promo.value)
        promo.active = request.data.get("active", promo.active)
        promo.save()

        return Response({"detail": "Promotion updated successfully."})

    def delete(self, request, promotion_id):
        promo = get_object_or_404(Promotion, id=promotion_id)
        promo.delete()
        return Response({"detail": "Promotion deleted successfully."})


class CouponListCreateView(APIView):
    permission_classes = [IsMarketingManager]

    def get(self, request):
        coupons = Coupon.objects.select_related("promotion").all()
        return Response([
            {
                "id": str(c.id),
                "code": c.code,
                "promotion": c.promotion.name,
                "usage_limit": c.usage_limit,
                "used_count": c.used_count,
                "active": c.active,
            }
            for c in coupons
        ])

    def post(self, request):
        promotion = get_object_or_404(Promotion, id=request.data.get("promotion_id"))

        coupon = Coupon.objects.create(
            promotion=promotion,
            code=request.data.get("code"),
            usage_limit=request.data.get("usage_limit", 1),
            active=request.data.get("active", True),
        )

        return Response({"id": str(coupon.id), "code": coupon.code}, status=201)


class FeaturedProductView(APIView):
    permission_classes = [IsMarketingManager]

    def get(self, request):
        items = FeaturedProduct.objects.select_related("product").all()
        return Response([
            {
                "id": str(item.id),
                "product_id": str(item.product.id),
                "product_name": item.product.name,
                "title": item.title,
                "active": item.active,
            }
            for item in items
        ])

    def post(self, request):
        product = get_object_or_404(Product, id=request.data.get("product_id"))

        item, created = FeaturedProduct.objects.get_or_create(
            product=product,
            defaults={
                "title": request.data.get("title", product.name),
                "active": request.data.get("active", True),
            }
        )

        return Response({
            "created": created,
            "id": str(item.id),
            "product": item.product.name,
        })


class BannerListCreateView(APIView):
    permission_classes = [IsMarketingManager]

    def get(self, request):
        banners = MarketingBanner.objects.all().order_by("-created_at")
        return Response([
            {
                "id": str(b.id),
                "title": b.title,
                "subtitle": b.subtitle,
                "image_url": b.image_url,
                "link_url": b.link_url,
                "active": b.active,
            }
            for b in banners
        ])

    def post(self, request):
        banner = MarketingBanner.objects.create(
            title=request.data.get("title"),
            subtitle=request.data.get("subtitle", ""),
            image_url=request.data.get("image_url", ""),
            link_url=request.data.get("link_url", ""),
            active=request.data.get("active", True),
        )

        return Response({"id": str(banner.id), "title": banner.title}, status=201)


class RecommendationStrategyView(APIView):
    permission_classes = [IsMarketingManager]

    def get(self, request):
        strategy = RecommendationStrategy.objects.first()
        if not strategy:
            strategy = RecommendationStrategy.objects.create()

        return Response({
            "id": str(strategy.id),
            "strategy_name": strategy.strategy_name,
            "description": strategy.description,
            "active": strategy.active,
        })

    def put(self, request):
        strategy = RecommendationStrategy.objects.first()
        if not strategy:
            strategy = RecommendationStrategy.objects.create()

        strategy.strategy_name = request.data.get("strategy_name", strategy.strategy_name)
        strategy.description = request.data.get("description", strategy.description)
        strategy.active = request.data.get("active", strategy.active)
        strategy.save()

        return Response({"detail": "Recommendation strategy updated."})


class CustomerBehaviorView(APIView):
    permission_classes = [IsMarketingManager]

    def get(self, request):
        return Response({
            "total_customers": Order.objects.values("user").distinct().count(),
            "total_orders": Order.objects.count(),
            "popular_categories": [
                {
                    "category": category.name,
                    "products_count": category.products.count() if hasattr(category, "products") else 0,
                }
                for category in Category.objects.all()
            ],
            "note": "Advanced product views, AR usage, and cart abandonment need analytics tracking later."
        })


class MarketingReportView(APIView):
    permission_classes = [IsMarketingManager]

    def get(self, request):
        revenue = Order.objects.aggregate(total=Sum("total"))["total"] or 0

        return Response({
            "report": "Marketing Report",
            "total_revenue": str(revenue),
            "total_orders": Order.objects.count(),
            "total_promotions": Promotion.objects.count(),
            "active_promotions": Promotion.objects.filter(active=True).count(),
            "total_coupons": Coupon.objects.count(),
            "coupon_usage": sum(c.used_count for c in Coupon.objects.all()),
            "featured_products": FeaturedProduct.objects.filter(active=True).count(),
            "active_banners": MarketingBanner.objects.filter(active=True).count(),
        })


class MarketingNotificationView(APIView):
    permission_classes = [IsMarketingManager]

    def get(self, request):
        notifications = MarketingNotification.objects.all().order_by("-created_at")
        return Response([
            {
                "id": str(n.id),
                "subject": n.subject,
                "message": n.message,
                "target": n.target,
                "sent": n.sent,
            }
            for n in notifications
        ])

    def post(self, request):
        notification = MarketingNotification.objects.create(
            subject=request.data.get("subject"),
            message=request.data.get("message"),
            target=request.data.get("target", "All Customers"),
            sent=True,
        )

        return Response({
            "detail": "Marketing notification created/simulated successfully.",
            "id": str(notification.id),
        }, status=201)