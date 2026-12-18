from .models import User


class UserService:
    @staticmethod
    def get_user_by_email(email: str):
        return User.objects.filter(email=email).first()