import re
from functools import lru_cache
from pathlib import Path
from typing import Optional
from django.db.models import Count, F, IntegerField, Value
from django.db.models import Q
from django.db.models.functions import Coalesce

from apps.catalog.models import Product
from apps.promotions.models import FeaturedProduct


STYLE_HINTS = {
    "luxury": ["luxury", "premium", "crystal", "marble", "velvet", "gold"],
    "minimalist": ["minimal", "simple", "clean", "modern"],
    "modern": ["modern", "contemporary"],
    "cheap": ["budget", "affordable", "cheap", "value"],
    "premium": ["premium", "luxury", "high-end"],
}

ROOM_KEYWORDS = {
    "living room": ["living", "sofa", "tv", "lounge"],
    "bedroom": ["bedroom", "bed", "nightstand"],
    "office": ["office", "desk", "work"],
    "dining room": ["dining", "table", "chair"],
}

CATEGORY_TOKENS = ["sofa", "table", "chair", "storage", "mirror", "chandelier", "decoration", "bedroom", "office"]

SITE_TOPIC_KEYWORDS = [
    "celestra", "furniture", "product", "catalog", "collection", "category",
    "price", "order", "checkout", "cart", "wishlist", "delivery", "shipping",
    "payment", "address", "account", "profile", "support", "contact", "promotion",
    "discount", "ar", "preview", "stock", "availability", "return", "policy",
]

INTENT_KEYWORDS = {
    "greeting": ["hello", "hi", "hey", "good morning", "good evening"],
    "product_discovery": ["recommend", "suggest", "best", "furniture", "sofa", "table", "chair", "bed"],
    "pricing": ["price", "cost", "budget", "cheap", "affordable", "expensive"],
    "stock": ["stock", "available", "availability", "in stock", "out of stock"],
    "checkout": ["checkout", "pay", "payment", "complete order", "buy now"],
    "orders": ["order", "my order", "history", "tracking", "delivery status"],
    "addresses": ["address", "shipping address", "edit address", "delete address"],
    "account": ["account", "profile", "login", "signup", "register", "password"],
    "support": ["help", "support", "contact", "problem", "issue"],
}

PRODUCT_CARD_INTENTS = {
    "product_discovery",
    "pricing",
    "stock",
}


def is_site_related_message(message: str) -> bool:
    text = (message or "").lower()
    return any(token in text for token in SITE_TOPIC_KEYWORDS)


def detect_intent(message: str) -> str:
    text = (message or "").lower()
    best_intent = "general_site"
    best_score = 0
    for intent, words in INTENT_KEYWORDS.items():
        score = sum(1 for w in words if w in text)
        if score > best_score:
            best_intent = intent
            best_score = score
    return best_intent


def should_show_product_cards(intent: str, message: str) -> bool:
    if intent in PRODUCT_CARD_INTENTS:
        return True
    text = (message or "").lower()
    trigger_words = [
        "recommend",
        "suggest",
        "show me",
        "best",
        "price",
        "budget",
        "under",
        "sofa",
        "table",
        "chair",
        "bed",
        "furniture",
    ]
    return any(w in text for w in trigger_words)


def detect_suggestion_depth(message: str) -> str:
    text = (message or "").lower()
    deep_triggers = [
        "show more",
        "more options",
        "more products",
        "more suggestions",
        "give me more",
        "another options",
        "expand",
    ]
    return "deep" if any(t in text for t in deep_triggers) else "quick"


def detect_language(message: str) -> str:
    text = (message or "").lower()
    if re.search(r"[\u0600-\u06FF]", text):
        return "ar"
    fr_tokens = ["bonjour", "prix", "livraison", "commande", "adresse", "produit", "catalogue", "salon"]
    if any(t in text for t in fr_tokens):
        return "fr"
    return "en"


def build_actionable_replies(intent: str):
    actions_by_intent = {
        "product_discovery": [
            {"label": "Open Catalog", "url": "catalog.html"},
            {"label": "View Collections", "url": "collections.html"},
            {"label": "Show Cart", "url": "cart.html"},
        ],
        "pricing": [
            {"label": "Open Catalog", "url": "catalog.html"},
            {"label": "Show Cart", "url": "cart.html"},
            {"label": "Checkout", "url": "checkout.html"},
        ],
        "checkout": [
            {"label": "Go to Checkout", "url": "checkout.html"},
            {"label": "Manage Addresses", "url": "addresses.html"},
            {"label": "View Cart", "url": "cart.html"},
        ],
        "orders": [
            {"label": "My Orders", "url": "orders.html"},
            {"label": "My Profile", "url": "profile.html"},
            {"label": "Contact Support", "url": "contact.html"},
        ],
        "addresses": [
            {"label": "My Addresses", "url": "addresses.html"},
            {"label": "My Profile", "url": "profile.html"},
            {"label": "Checkout", "url": "checkout.html"},
        ],
        "account": [
            {"label": "My Profile", "url": "profile.html"},
            {"label": "Login", "url": "login.html"},
            {"label": "Sign Up", "url": "signup.html"},
        ],
        "support": [
            {"label": "Contact Page", "url": "contact.html"},
            {"label": "About Us", "url": "about.html"},
            {"label": "Home", "url": "index.html"},
        ],
    }
    return actions_by_intent.get(intent, [{"label": "Home", "url": "index.html"}, {"label": "Catalog", "url": "catalog.html"}])


def extract_memory_from_message(message: str, memory: Optional[dict] = None):
    memory = dict(memory or {})
    filters = parse_user_filters(message)
    if filters.get("min_price") is not None:
        memory["min_price"] = filters["min_price"]
    if filters.get("max_price") is not None:
        memory["max_price"] = filters["max_price"]
    if filters.get("room"):
        memory["room"] = filters["room"]
    if filters.get("category_hint"):
        memory["category_hint"] = filters["category_hint"]
    if filters.get("style_tokens"):
        memory["style_tokens"] = filters["style_tokens"][:6]
    return memory


def needs_clarification(intent: str, filters: dict, memory: Optional[dict] = None) -> bool:
    memo = memory or {}
    effective = {**memo, **filters}
    if intent not in {"product_discovery", "pricing"}:
        return False
    has_budget = effective.get("min_price") is not None or effective.get("max_price") is not None
    has_category = bool(effective.get("category_hint"))
    has_room = bool(effective.get("room"))
    return not (has_budget or has_category or has_room)


def clarification_prompt(language: str) -> str:
    if language == "fr":
        return "Pour mieux vous recommander, dites-moi votre budget approximatif et la piece (salon, chambre, bureau)."
    if language == "ar":
        return "باش نقدر نرشح لك بدقة، قولي الميزانية التقريبية والغرفة المطلوبة (صالون، غرفة نوم، مكتب)."
    return "To recommend better, tell me your budget range and room (living room, bedroom, office)."


def _strip_html(html: str) -> str:
    text = re.sub(r"<script[\s\S]*?</script>", " ", html, flags=re.IGNORECASE)
    text = re.sub(r"<style[\s\S]*?</style>", " ", text, flags=re.IGNORECASE)
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


@lru_cache(maxsize=1)
def get_site_documents():
    """
    Build a small searchable knowledge base from frontend pages.
    Cached to keep chatbot responses fast.
    """
    base_dir = Path(__file__).resolve().parents[3] / "Frontend"
    page_files = [
        "index.html", "about.html", "contact.html", "catalog.html", "collections.html",
        "collection-detail.html", "product-details.html", "cart.html", "checkout.html",
        "profile.html", "orders.html", "addresses.html", "wishlist.html",
        "login.html", "signup.html",
    ]

    docs = []
    for filename in page_files:
        path = base_dir / filename
        if not path.exists():
            continue
        try:
            raw = path.read_text(encoding="utf-8", errors="ignore")
            clean = _strip_html(raw)
            docs.append({
                "source": filename,
                "text": clean[:7000],
            })
        except Exception:
            continue
    return docs


def get_relevant_site_context(message: str, max_docs: int = 4):
    text = (message or "").lower().strip()
    if not text:
        return []

    tokens = [t for t in re.split(r"[^a-z0-9]+", text) if len(t) > 2]
    if not tokens:
        return []

    scored = []
    for doc in get_site_documents():
        body = doc["text"].lower()
        score = 0
        for token in tokens:
            if token in body:
                score += min(body.count(token), 6)
        if score > 0:
            scored.append((score, doc))

    scored.sort(key=lambda x: x[0], reverse=True)
    return [d for _, d in scored[:max_docs]]


def build_catalog_snapshot():
    """
    Create a compact snapshot of categories and price ranges
    so the assistant can answer broad catalog questions better.
    """
    qs = (
        Product.objects.filter(status=Product.Status.ACTIVE)
        .select_related("category")
        .annotate(
            available_quantity=Coalesce(
                F("inventory__quantity_on_hand") - F("inventory__reserved_quantity"),
                Value(0),
                output_field=IntegerField(),
            )
        )
    )

    products = list(qs[:300])
    categories = {}
    in_stock_count = 0
    for p in products:
        cat = p.category.name if p.category else "Uncategorized"
        bucket = categories.setdefault(cat, {"count": 0, "min": None, "max": None})
        bucket["count"] += 1
        price = float(p.base_price or 0)
        bucket["min"] = price if bucket["min"] is None else min(bucket["min"], price)
        bucket["max"] = price if bucket["max"] is None else max(bucket["max"], price)
        if (p.available_quantity or 0) > 0:
            in_stock_count += 1

    summary = []
    for cat, data in sorted(categories.items()):
        summary.append({
            "category": cat,
            "products": data["count"],
            "min_price": int(data["min"] or 0),
            "max_price": int(data["max"] or 0),
        })

    return {
        "total_active_products": len(products),
        "in_stock_products": in_stock_count,
        "categories": summary[:20],
    }


def build_user_snapshot(user):
    """
    Build lightweight personalized context for authenticated users.
    """
    if not user or not getattr(user, "is_authenticated", False):
        return {"authenticated": False}

    try:
        from apps.cart.models import Cart
        from apps.orders.models import Order
        from apps.users.models import Address

        active_cart = Cart.objects.filter(user=user, status=Cart.Status.ACTIVE).first()
        cart_items = active_cart.items.count() if active_cart else 0
        recent_orders = Order.objects.filter(user=user).order_by("-created_at")[:3]

        return {
            "authenticated": True,
            "user_email": user.email,
            "addresses_count": Address.objects.filter(user=user).count(),
            "cart_items_count": cart_items,
            "orders_count": Order.objects.filter(user=user).count(),
            "recent_orders": [
                {
                    "id": str(o.id),
                    "status": o.status,
                    "total": str(o.total),
                    "created_at": o.created_at.isoformat(),
                }
                for o in recent_orders
            ],
        }
    except Exception:
        return {"authenticated": True}


def _extract_budget(message: str):
    text = message.lower()
    under = re.search(r"(under|below|less than)\s*\$?\s*(\d+)", text)
    if under:
        return {"max_price": float(under.group(2))}

    between = re.search(r"(between)\s*\$?\s*(\d+)\s*(and|-)\s*\$?\s*(\d+)", text)
    if between:
        a = float(between.group(2))
        b = float(between.group(4))
        return {"min_price": min(a, b), "max_price": max(a, b)}

    return {}


def parse_user_filters(message: str):
    text = message.lower()
    filters = _extract_budget(message)

    style_tokens = []
    for style, tokens in STYLE_HINTS.items():
        if style in text:
            style_tokens.extend(tokens)
    if style_tokens:
        filters["style_tokens"] = list(dict.fromkeys(style_tokens))

    for room, tokens in ROOM_KEYWORDS.items():
        if any(token in text for token in tokens):
            filters["room"] = room
            break

    category_match = re.search(
        r"(sofa|table|chair|storage|mirror|chandelier|decoration|bedroom|office)",
        text,
    )
    if category_match:
        filters["category_hint"] = category_match.group(1)

    return filters


def _base_queryset():
    return (
        Product.objects.filter(status=Product.Status.ACTIVE)
        .select_related("category", "inventory")
        .prefetch_related("images", "variants")
        .annotate(
            order_count=Coalesce(Count("orderitem"), Value(0), output_field=IntegerField()),
            available_quantity=Coalesce(
                F("inventory__quantity_on_hand") - F("inventory__reserved_quantity"),
                Value(0),
                output_field=IntegerField(),
            ),
        )
    )


def _apply_filters(queryset, filters):
    original_queryset = queryset

    if filters.get("min_price") is not None:
        queryset = queryset.filter(base_price__gte=filters["min_price"])
    if filters.get("max_price") is not None:
        queryset = queryset.filter(base_price__lte=filters["max_price"])

    category_hint = filters.get("category_hint")
    if category_hint:
        queryset = queryset.filter(category__name__icontains=category_hint)

    room = filters.get("room")
    if room:
        room_token = room.split()[0]
        queryset = queryset.filter(
            Q(category__name__icontains=room_token)
            | Q(description__icontains=room_token)
            | Q(name__icontains=room_token)
        )

    style_tokens = filters.get("style_tokens") or []
    if style_tokens:
        style_q = Q()
        for token in style_tokens:
            style_q |= (
                Q(description__icontains=token)
                | Q(name__icontains=token)
                | Q(category__name__icontains=token)
            )
        queryset = queryset.filter(style_q)

    # Avoid empty chatbot suggestions by progressively relaxing filters.
    if not queryset.exists():
        queryset = original_queryset
        if filters.get("max_price") is not None:
            queryset = queryset.filter(base_price__lte=filters["max_price"])
        if category_hint:
            queryset = queryset.filter(category__name__icontains=category_hint)

    if not queryset.exists():
        queryset = original_queryset

    return queryset


def _score_product(product, featured_ids, user_message="", memory=None):
    score = 0
    if product.available_quantity > 0:
        score += 40
    if product.id in featured_ids:
        score += 20
    score += min(int(product.order_count or 0), 20)
    if product.available_quantity <= 2:
        score -= 5
    text = f"{(product.name or '').lower()} {(product.description or '').lower()} {((product.category.name if product.category else '') or '').lower()}"
    for token in re.split(r"[^a-z0-9]+", (user_message or "").lower()):
        if len(token) > 2 and token in text:
            score += 3
    memo = memory or {}
    category_hint = memo.get("category_hint")
    if category_hint and category_hint in text:
        score += 12
    room = memo.get("room")
    if room and room.split()[0] in text:
        score += 10
    return score


def build_recommendations(user_message: str, limit: int = 6, memory: Optional[dict] = None):
    memory = memory or {}
    filters = parse_user_filters(user_message)
    merged_filters = {**memory, **filters}
    queryset = _apply_filters(_base_queryset(), filters)
    featured_ids = set(
        FeaturedProduct.objects.filter(active=True).values_list("product_id", flat=True)
    )

    candidates = list(queryset[:60])
    in_stock = [p for p in candidates if (p.available_quantity or 0) > 0]
    ranked_pool = in_stock if in_stock else candidates
    ranked_pool.sort(key=lambda p: _score_product(p, featured_ids, user_message=user_message, memory=merged_filters), reverse=True)

    top_products = ranked_pool[:limit]
    products_payload = []
    for p in top_products:
        first_image = p.images.first()
        products_payload.append(
            {
                "id": str(p.id),
                "name": p.name,
                "description": (p.description or "")[:220],
                "base_price": str(p.base_price),
                "category": p.category.name if p.category else "",
                "image_url": first_image.url if first_image else "",
                "available_quantity": int(p.available_quantity or 0),
                "in_stock": (p.available_quantity or 0) > 0,
                "popularity": int(p.order_count or 0),
            }
        )

    categories = sorted({p["category"] for p in products_payload if p["category"]})
    return {
        "filters": filters,
        "merged_filters": merged_filters,
        "products": products_payload,
        "categories": categories,
    }
