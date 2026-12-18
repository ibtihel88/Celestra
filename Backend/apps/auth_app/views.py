import os
import re
import json
import base64

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from django.db import IntegrityError

from apps.users.models import User
from .serializers import AuthTokenSerializer


from rest_framework.permissions import AllowAny

class LoginView(TokenObtainPairView):
    serializer_class = AuthTokenSerializer
    permission_classes = [AllowAny]

class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get("username")
        email = request.data.get("email")
        password = request.data.get("password")

        if not username or not email or not password:
            return Response({"detail": "Missing fields"}, status=400)

        if User.objects.filter(username=username).exists():
            return Response({"detail": "Username already exists"}, status=400)

        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            phone=request.data.get("phone", "")
        )

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": {
                    "id": str(user.id),
                    "username": user.username,
                    "email": user.email,
                    "phone": getattr(user, "phone", ""),
                    "full_name": getattr(user, "full_name", ""),
                },
            },
            status=status.HTTP_201_CREATED,
        )
class GoogleLoginView(APIView):
    permission_classes = [AllowAny]

    def _build_unique_username(self, email: str) -> str:
        base = email.split("@")[0].strip().lower() or "user"
        base = re.sub(r"[^a-z0-9_]", "_", base)[:20] or "user"
        candidate = base
        idx = 1
        while User.objects.filter(username=candidate).exists():
            idx += 1
            candidate = f"{base}_{idx}"
        return candidate

    def post(self, request):
        token = request.data.get("credential") or request.data.get("id_token")

        if not token:
            return Response({"detail": "Google credential is required."}, status=400)

        try:
            try:
                from google.oauth2 import id_token
                from google.auth.transport import requests
            except Exception:
                return Response({"detail": "google-auth package is missing."}, status=500)

            raw_client_ids = os.getenv("GOOGLE_CLIENT_IDS") or os.getenv("GOOGLE_CLIENT_ID") or ""
            allowed_client_ids = [x.strip() for x in raw_client_ids.split(",") if x.strip()]
            if not allowed_client_ids:
                return Response({"detail": "Google auth is not configured."}, status=500)

            idinfo = id_token.verify_oauth2_token(
                token,
                requests.Request(),
                None,  # we validate audience manually for clearer diagnostics
            )

            audience = idinfo.get("aud")
            issuer = idinfo.get("iss")
            if audience not in allowed_client_ids:
                return Response(
                    {
                        "detail": (
                            f"Google token audience mismatch. Token aud='{audience}', "
                            f"allowed={allowed_client_ids}"
                        )
                    },
                    status=400,
                )
            if issuer not in {"accounts.google.com", "https://accounts.google.com"}:
                return Response({"detail": f"Invalid token issuer: {issuer}"}, status=400)

            email = (idinfo.get("email") or "").strip().lower()
            email_verified = idinfo.get("email_verified")
            if not email or not email_verified:
                return Response({"detail": "Google email is not verified."}, status=400)

            user = User.objects.filter(email=email).first()
            created = False
            if not user:
                created = True
                user = User(
                    email=email,
                    username=self._build_unique_username(email),
                    is_active=True,
                )
                try:
                    user.save()
                except IntegrityError:
                    # Retry once with another generated username
                    user.username = self._build_unique_username(f"{email}.1")
                    user.save()

            if created:
                user.set_unusable_password()
                user.save()

            refresh = RefreshToken.for_user(user)

            return Response({
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": {
                    "id": str(user.id),
                    "email": user.email,
                    "username": user.username,
                    "phone": getattr(user, "phone", ""),
                    "full_name": getattr(user, "full_name", ""),
                }
            })

        except ValueError:
            token_aud = None
            try:
                parts = token.split(".")
                if len(parts) >= 2:
                    padded = parts[1] + "=" * (-len(parts[1]) % 4)
                    payload = json.loads(base64.urlsafe_b64decode(padded.encode("utf-8")).decode("utf-8"))
                    token_aud = payload.get("aud")
            except Exception:
                token_aud = None
            if token_aud:
                return Response({"detail": f"Invalid Google token for aud='{token_aud}'."}, status=400)
            return Response({"detail": "Invalid Google token."}, status=400)
        except Exception as e:
            print("Google login error:", str(e))
            return Response({"detail": f"Google login failed: {str(e)}"}, status=500)