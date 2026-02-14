from flask import Blueprint, jsonify, request

# Create a blueprint
auth_bp = Blueprint('auth', __name__)

# Example route
@auth_bp.route('/signup', methods=['POST'])
def signup():
    data = request.json

    return jsonify({"message": "User signed up!", "user": data})
