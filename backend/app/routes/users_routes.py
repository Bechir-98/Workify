from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.user_model import UserModel

users_bp = Blueprint('users_bp', __name__)


@users_bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    user_id = get_jwt_identity()
    user = UserModel.find_by_id(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    # Convert ObjectId to string when needed
    profile = {
        'id': str(user.get('_id')) if user.get('_id') else None,
        'email': user.get('email'),
        'first_name': user.get('first_name'),
        'last_name': user.get('last_name'),
        'role': user.get('role'),
        'status': user.get('status'),
    }
    return jsonify({'user': profile}), 200
