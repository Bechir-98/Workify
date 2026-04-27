# backend/app/routes/messages_routes.py
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.services.message_service import MessageService

messages_bp = Blueprint('messages_bp', __name__)


# ==================== SEND MESSAGE ====================
@messages_bp.route('/send', methods=['POST'])
@jwt_required()
def send_message():
    """
    Send a message from one user to another.
    Expected payload:
    {
        "recipient_id": "user_id",
        "text": "message text",
        "attachment_url": "optional file url"
    }
    """
    data = request.get_json()
    
    if not data or "recipient_id" not in data:
        return jsonify({"error": "recipient_id is required"}), 400

    sender_id = get_jwt_identity()
    recipient_id = data["recipient_id"]
    text = data.get("text", "")
    attachment_url = data.get("attachment_url")

    result, status = MessageService.send_message(sender_id, recipient_id, text, attachment_url)
    return jsonify(result), status


# ==================== GET CONVERSATIONS ====================
@messages_bp.route('/conversations/<user_id>', methods=['GET'])
@jwt_required()
def get_conversations(user_id):
    """
    Get all conversations for a user.
    """
    identity = get_jwt_identity()
    if str(identity) != str(user_id):
        return jsonify({"error": "Unauthorized"}), 403

    filter_mode = request.args.get("filter", "all")
    result, status = MessageService.get_conversations(user_id, filter_mode=filter_mode)
    return jsonify(result), status


# ==================== GET MESSAGES ====================
@messages_bp.route('/conversations/<conversation_id>/messages/<user_id>', methods=['GET'])
@jwt_required()
def get_messages(conversation_id, user_id):
    """
    Get all messages in a conversation.
    Messages will be automatically marked as read.
    """
    identity = get_jwt_identity()
    if str(identity) != str(user_id):
        return jsonify({"error": "Unauthorized"}), 403

    result, status = MessageService.get_messages(conversation_id, user_id)
    return jsonify(result), status


# ==================== GET OR CREATE DIRECT CONVERSATION ====================
@messages_bp.route('/start/<user_id_1>/<user_id_2>', methods=['GET'])
@jwt_required()
def start_conversation(user_id_1, user_id_2):
    """
    Get or create a direct conversation between two users.
    """
    identity = get_jwt_identity()
    if str(identity) not in [str(user_id_1), str(user_id_2)]:
        return jsonify({"error": "Unauthorized"}), 403

    result, status = MessageService.get_or_create_direct_conversation(user_id_1, user_id_2)
    return jsonify(result), status


# ==================== ARCHIVE CONVERSATION ====================
@messages_bp.route('/conversations/<conversation_id>/archive/<user_id>', methods=['POST'])
@jwt_required()
def archive_conversation(conversation_id, user_id):
    identity = get_jwt_identity()
    if str(identity) != str(user_id):
        return jsonify({"error": "Unauthorized"}), 403

    result, status = MessageService.archive_conversation(conversation_id, user_id)
    return jsonify(result), status


# ==================== UNARCHIVE CONVERSATION ====================
@messages_bp.route('/conversations/<conversation_id>/unarchive/<user_id>', methods=['POST'])
@jwt_required()
def unarchive_conversation(conversation_id, user_id):
    identity = get_jwt_identity()
    if str(identity) != str(user_id):
        return jsonify({"error": "Unauthorized"}), 403

    result, status = MessageService.unarchive_conversation(conversation_id, user_id)
    return jsonify(result), status
