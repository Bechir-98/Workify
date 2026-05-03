import bcrypt
import secrets
import hashlib
from datetime import datetime, timedelta
from flask import current_app
from flask_jwt_extended import create_access_token
from app.models.user_model import UserModel


class AuthService:

    @staticmethod
    def register(email, password, role='client', first_name=None, last_name=None, admin_code=None):
        if role not in {"freelancer", "client", "admin"}:
            return {"error": "Invalid role"}, 400

        if role == "admin":
            expected_code = current_app.config.get("ADMIN_REGISTRATION_CODE")
            if not expected_code or admin_code != expected_code:
                return {"error": "Admin registration requires a valid invite code"}, 403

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

    @staticmethod
    def request_password_reset(email: str):
        user = UserModel.find_by_email(email)
        # Do not reveal whether the email exists.
        if not user:
            return {"message": "If that email exists, a reset link was generated."}, 200

        token = secrets.token_urlsafe(24)
        token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
        expires_at = datetime.utcnow() + timedelta(hours=1)

        UserModel.update_user(str(user["_id"]), {
            "password_reset": {
                "token_hash": token_hash,
                "expires_at": expires_at,
            }
        })

        # For now we return the token so the app can complete the flow without email integration.
        return {"message": "Password reset token generated.", "reset_token": token}, 200

    @staticmethod
    def confirm_password_reset(token: str, new_password: str):
        if not token or not new_password:
            return {"error": "token and new_password are required"}, 400

        if len(new_password) < 8:
            return {"error": "Password must be at least 8 characters"}, 400

        token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
        user = UserModel._collection().find_one({"password_reset.token_hash": token_hash})
        if not user:
            return {"error": "Invalid or expired token"}, 400

        reset = user.get("password_reset") or {}
        expires_at = reset.get("expires_at")
        if not expires_at or datetime.utcnow() > expires_at:
            return {"error": "Invalid or expired token"}, 400

        hashed_password = bcrypt.hashpw(new_password.encode("utf-8"), bcrypt.gensalt())
        UserModel.set_password(str(user["_id"]), hashed_password.decode("utf-8"))
        UserModel.update_user(str(user["_id"]), {"password_reset": None})
        return {"message": "Password updated successfully"}, 200
