import os
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from apps.catalog.models import Collection

from .services import (
    build_recommendations,
    get_relevant_site_context,
    detect_intent,
    build_user_snapshot,
    should_show_product_cards,
    detect_language,
    build_actionable_replies,
    extract_memory_from_message,
)

class ChatbotView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        message = request.data.get("message", "").strip()
        history = request.data.get("history", [])
        memory = request.data.get("memory", {}) or {}

        if not message:
            return Response({"bot_reply": "Please enter a message."}, status=400)

        intent = detect_intent(message)
        message_lower = message.lower()

        # --- 1. قائمة الستايلات والمجموعات ---
        styles_list = ["Minimalist", "Modern", "Natural", "Earthy", "Organic", "Bohemian", "Vintage", "Warm", "Industrial", "Rustic"]
        filtered_actions = []
        collection_links_text = ""
        selected_style = None

        # البحث عن الستايل في رسالة المستخدم
        for s in styles_list:
            if s.lower() in message_lower:
                selected_style = s
                db_collections = Collection.objects.filter(tags__icontains=s)
                
                if db_collections.exists():
                    collection_links_text = f"I found these {s} collections for you:"
                    for col in db_collections:
                        filtered_actions.append({
                            "id": f"col_{col.id}",
                            "label": f"✨ View {col.name}",
                            # التعديل هنا: توجيه الرابط لصفحة التفاصيل (collection-details.html)
                            "link": f"collection-detail.html?name={col.name.replace(' ', '%20')}"
                        })
                else:
                    collection_links_text = f"I found the {s} style interesting! Check our catalog for latest items."
                break

        # --- 2. تحديد الأزرار (Actions) ---
        if not filtered_actions:
            if "style" in message_lower or intent == "show_styles":
                for s in styles_list:
                    filtered_actions.append({
                        "id": f"style_{s.lower()}",
                        "label": s,
                        "query": f"I like the {s} style. Show me the collections."
                    })
            else:
                filtered_actions = [
                    {"id": "my_orders", "label": "My Orders", "link": "/Frontend/orders.html"},
                    {"id": "contact_support", "label": "Contact Support", "link": "/Frontend/contact.html"}
                ]

        # --- 3. محاولة الاتصال بـ Gemini ---
        try:
            api_key = os.getenv("GEMINI_API_KEY")
            from google import genai
            client = genai.Client(api_key=api_key)
            
            MODEL_ID = "gemini-1.5-flash" 
            
            site_docs = get_relevant_site_context(message, max_docs=2)
            site_context = "\n".join([f"{doc['text'][:500]}" for doc in site_docs])
            
            system_prompt = f"You are the CELESTRA Assistant. Keep answers short. User interest: {selected_style if selected_style else 'General'}."
            final_prompt = f"{system_prompt}\nContext: {site_context}\nMessage: {message}"
            
            response = client.models.generate_content(
                model=MODEL_ID,
                contents=final_prompt
            )

            bot_msg = response.text if response and response.text else "How can I help you today?"
            
            clean_bot_msg = bot_msg.replace("Direct Answer:", "").strip()
            final_reply = f"Direct Answer: {collection_links_text} {clean_bot_msg}" if collection_links_text else f"Direct Answer: {clean_bot_msg}"

            return Response({
                "bot_reply": final_reply,
                "actions": filtered_actions,
                "intent": intent,
                "memory": extract_memory_from_message(message, memory),
            }, status=200)

        except Exception as e:
            print(f"Error logic: {e}") 
            # التعديل هنا: تغيير الرسالة الاحتياطية لتكون أكثر مرونة
            fallback_msg = "I've found some options for you below. How else can I assist you with your Celestra experience?"
            return Response({
                "bot_reply": f"Direct Answer: {collection_links_text} {fallback_msg}" if collection_links_text else f"Direct Answer: {fallback_msg}",
                "actions": filtered_actions,
                "memory": memory
            }, status=200)