# backend/app/routes/auth_routes.py
from flask import Blueprint, jsonify, request
from app.services.auth_service import AuthService

auth_bp = Blueprint('auth_bp', __name__)


# ----------------------
# Registration endpoint
# ----------------------
@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    if not data or "email" not in data or "password" not in data or "role" not in data:
        return jsonify({"error": "Email, password, and role are required"}), 400

    email = data["email"]
    password = data["password"]
    role = data["role"]  # 'freelancer' or 'client'

    # Optional fields
    first_name = data.get("first_name")
    last_name = data.get("last_name")

    result, status = AuthService.register(email, password, role, first_name, last_name)
    return jsonify(result), status


# ----------------------
# Login endpoint
# ----------------------
@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data or "email" not in data or "password" not in data:
        return jsonify({"error": "Email and password required"}), 400

    email = data["email"]
    password = data["password"]

    result, status = AuthService.login(email, password)
    return jsonify(result), status