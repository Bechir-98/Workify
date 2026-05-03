from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.user_model import UserModel
from app.services.verification_service import VerificationService

users_bp = Blueprint('users_bp', __name__)


def serialize_user(user):
    return {
        'id': str(user.get('_id')) if user.get('_id') else None,
        'email': user.get('email'),
        'first_name': user.get('first_name'),
        'last_name': user.get('last_name'),
        'role': user.get('role'),
        'status': user.get('status'),
        'profile_status': user.get('profile_status'),
        'profile_review_notes': user.get('profile_review_notes'),
        'profile': user.get('profile', {}),
    }


@users_bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    user_id = get_jwt_identity()
    user = UserModel.find_by_id(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    return jsonify({'user': serialize_user(user)}), 200


@users_bp.route('', methods=['GET'])
@jwt_required()
def list_users():
    user_id = get_jwt_identity()
    current_user = UserModel.find_by_id(user_id)
    if not current_user or current_user.get("role") != "admin":
        return jsonify({"error": "Admin access required"}), 403

    users = UserModel.find_all()
    return jsonify({'users': [serialize_user(user) for user in users]}), 200


@users_bp.route('/directory', methods=['GET'])
@jwt_required()
def directory_users():
    """Authenticated directory of active users (non-admin safe)."""
    users = UserModel.find_all()
    return jsonify({'users': [serialize_user(user) for user in users]}), 200


@users_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    user_id = get_jwt_identity()
    data = request.get_json() or {}

    allowed = {
        'first_name', 'last_name', 'bio', 'skills', 'cv_url',
        'portfolio', 'hourly_rate', 'availability', 'title', 'location',
        'category', 'education', 'avatar', 'currency', 'min_budget',
        'company_name', 'industry', 'company_size', 'website_url',
        'public_email', 'phone'
    }

    profile_updates = {k: v for k, v in data.items() if k in allowed}

    if not profile_updates:
        return jsonify({'error': 'No valid profile fields provided'}), 400

    UserModel.update_profile(user_id, profile_updates)

    updated_user = UserModel.find_by_id(user_id)
    VerificationService.create_request_for_user(updated_user)
    return jsonify({'message': 'Profile updated', 'user': serialize_user(updated_user)}), 200
