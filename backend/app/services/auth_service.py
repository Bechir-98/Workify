# backend/app/services/auth_service.py
from app.models.user_model import UserModel
from app.extensions import bcrypt

class AuthService:
    @staticmethod
    def register(email, password):
        if UserModel.find_by_email(email):
            return {"error": "User already exists"}, 400

        hashed_pw = bcrypt.generate_password_hash(password).decode('utf-8')
        user = UserModel.create_user(email, hashed_pw)
        return {"message": "User created", "id": str(user["_id"])}, 201

    @staticmethod
    def login(email, password):
        user = UserModel.find_by_email(email)
        if not user or not bcrypt.check_password_hash(user["password"], password):
            return {"error": "Invalid credentials"}, 401
        return {"message": "Login successful", "email": user["email"]}, 200