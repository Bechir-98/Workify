import bcrypt
from flask_jwt_extended import create_access_token
from app.models.user_model import UserModel
from app.services.verification_service import VerificationService


class AuthService:

    @staticmethod
    def register(email, password, role='client', first_name=None, last_name=None):
        # Check if user exists
        if UserModel.find_by_email(email):
            return {"error": "Email already exists"}, 400

        # Hash password with bcrypt
        hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())

        user = None
        try:
            user = UserModel.create_user(
                email=email,
                password_hash=hashed_password.decode('utf-8'),  # store as string
                role=role,
                first_name=first_name,
                last_name=last_name
            )
            VerificationService.create_request_for_user(user)
        except Exception:
            if user and user.get("_id"):
                UserModel.delete_user(str(user["_id"]))
            return {"error": "Unable to create account right now"}, 500

        access_token = create_access_token(identity=str(user["_id"]))

        return {
            "message": "User registered successfully",
            "access_token": access_token,
            "user": {
                "id": str(user["_id"]),
                "email": user["email"],
                "first_name": user.get("first_name"),
                "last_name": user.get("last_name"),
                "role": user["role"],
                "status": user["status"]
            }
        }, 201

    @staticmethod
    def login(email, password):
        user = UserModel.find_by_email(email)
        if not user:
            return {"error": "Invalid email or password"}, 401

        if user.get('status') == 'blocked':
            return {"error": "Your account is blocked. Contact support for help."}, 403

        # Verify password
        if not bcrypt.checkpw(password.encode('utf-8'), user['password'].encode('utf-8')):
            return {"error": "Invalid email or password"}, 401

        access_token = create_access_token(identity=str(user["_id"]))

        return {
            "message": "Login successful",
            "access_token": access_token,
            "user": {
                "id": str(user["_id"]),
                "email": user["email"],
                "first_name": user.get("first_name"),
                "last_name": user.get("last_name"),
                "role": user["role"],
                "status": user["status"],
            },
        }, 200
