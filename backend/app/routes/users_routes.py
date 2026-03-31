from flask import Blueprint, jsonify, request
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
        'profile': user.get('profile', {}),
    }
    return jsonify({'user': profile}), 200


@users_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    user_id = get_jwt_identity()
    data = request.get_json() or {}

    allowed = {
        'first_name', 'last_name', 'bio', 'skills', 'cv_url',
        'portfolio', 'hourly_rate', 'availability', 'title', 'location',
        'category', 'education'
    }

    profile_updates = {k: v for k, v in data.items() if k in allowed}

    if not profile_updates:
        return jsonify({'error': 'No valid profile fields provided'}), 400

    UserModel.update_profile(user_id, profile_updates)

    updated_user = UserModel.find_by_id(user_id)
    return jsonify({'message': 'Profile updated', 'user': updated_user}), 200
    }
    return jsonify({'user': profile}), 200
