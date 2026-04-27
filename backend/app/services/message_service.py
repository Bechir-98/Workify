from bson import ObjectId
from bson.errors import InvalidId
from app.models.message_model import MessageModel
from app.models.user_model import UserModel


class MessageService:
    """Service for handling messaging operations."""

    @staticmethod
    def _is_valid_object_id(id_str):
        """Check if string is a valid MongoDB ObjectId."""
        try:
            ObjectId(id_str)
            return True
        except (InvalidId, TypeError):
            return False

    @staticmethod
    def send_message(sender_id, recipient_id, text, attachment_url=None):
        """Send a message from one user to another."""
        normalized_text = (text or "").strip()
        normalized_attachment = (attachment_url or "").strip() or None

        if not normalized_text and not normalized_attachment:
            return {"error": "Message cannot be empty"}, 400

        sender_id = str(sender_id)
        recipient_id = str(recipient_id)

        if sender_id == recipient_id:
            return {"error": "You cannot send a message to yourself"}, 400

        # Validate sender and recipient IDs
        if not MessageService._is_valid_object_id(sender_id):
            return {"error": "Invalid sender_id. Must be a valid MongoDB ObjectId"}, 400
        if not MessageService._is_valid_object_id(recipient_id):
            return {"error": "Invalid recipient_id. Must be a valid MongoDB ObjectId"}, 400

        sender = UserModel.find_by_id(sender_id)
        recipient = UserModel.find_by_id(recipient_id)
        if not sender or not recipient:
            return {"error": "Sender or recipient not found"}, 404

        # Get or create conversation
        conversation = MessageModel.get_or_create_conversation(sender_id, recipient_id)
        
        # Create the message
        message = MessageModel.create_message(
            str(conversation["_id"]),
            sender_id,
            normalized_text,
            normalized_attachment
        )

        # Update conversation with last message
        MessageModel.update_conversation_last_message(
            str(conversation["_id"]),
            text.strip(),
            message["created_at"]
        )

        return {
            "message": "Message sent successfully",
            "message_id": str(message["_id"]),
            "conversation_id": str(conversation["_id"]),
            "sender_id": sender_id,
            "recipient_id": recipient_id,
            "text": message["text"],
            "attachment_url": message.get("attachment_url"),
            "status": message["status"],
            "timestamp": message["created_at"].isoformat()
        }, 201

    @staticmethod
    def get_conversations(user_id, filter_mode="all"):
        """Get all conversations for a user with last message and unread count."""
        user_id = str(user_id)
        
        # Validate user ID
        if not MessageService._is_valid_object_id(user_id):
            return {"error": "Invalid user_id. Must be a valid MongoDB ObjectId"}, 400
        
        user = UserModel.find_by_id(user_id)
        
        if not user:
            return {"error": "User not found"}, 404

        include_archived = filter_mode != "archived"
        archived_only = filter_mode == "archived"
        conversations_data = MessageModel.get_user_conversations(
            user_id,
            include_archived=include_archived,
            archived_only=archived_only
        )
        
        result = []
        for conv in conversations_data:
            # Get other participants
            participant_ids = [str(pid) for pid in conv["participants"]]
            other_participants = [
                pid for pid in participant_ids if pid != user_id
            ]

            # Get unread count
            unread_count = MessageModel.get_unread_count(user_id, str(conv["_id"]))

            # Get other user info for private conversations
            other_user_info = None
            if conv["type"] == "private" and other_participants:
                other_user = UserModel.find_by_id(other_participants[0])
                if other_user:
                    other_user_info = {
                        "id": str(other_user["_id"]),
                        "email": other_user.get("email", ""),
                        "first_name": other_user.get("first_name", ""),
                        "last_name": other_user.get("last_name", ""),
                        "avatar": other_user.get("profile", {}).get("avatar"),
                    }

            result.append({
                "id": str(conv["_id"]),
                "type": conv["type"],
                "participants": participant_ids,
                "other_user": other_user_info,
                "last_message": conv.get("last_message"),
                "last_message_timestamp": conv.get("last_message_timestamp").isoformat() if conv.get("last_message_timestamp") else None,
                "unread_count": unread_count,
                "archived": MessageModel.is_conversation_archived_for_user(conv, user_id),
                "created_at": conv["created_at"].isoformat(),
                "updated_at": conv["updated_at"].isoformat(),
            })

        return {"conversations": result}, 200

    @staticmethod
    def archive_conversation(conversation_id, user_id):
        """Archive a conversation for the current user."""
        user_id = str(user_id)
        conversation_id = str(conversation_id)

        if not MessageService._is_valid_object_id(conversation_id) or not MessageService._is_valid_object_id(user_id):
            return {"error": "Invalid conversation or user id"}, 400

        conversation = MessageModel.get_conversation_by_id(conversation_id)
        if not conversation:
            return {"error": "Conversation not found"}, 404

        if user_id not in [str(pid) for pid in conversation["participants"]]:
            return {"error": "Unauthorized"}, 403

        MessageModel.archive_conversation_for_user(conversation_id, user_id)
        return {"message": "Conversation archived"}, 200

    @staticmethod
    def unarchive_conversation(conversation_id, user_id):
        """Unarchive a conversation for the current user."""
        user_id = str(user_id)
        conversation_id = str(conversation_id)

        if not MessageService._is_valid_object_id(conversation_id) or not MessageService._is_valid_object_id(user_id):
            return {"error": "Invalid conversation or user id"}, 400

        conversation = MessageModel.get_conversation_by_id(conversation_id)
        if not conversation:
            return {"error": "Conversation not found"}, 404

        if user_id not in [str(pid) for pid in conversation["participants"]]:
            return {"error": "Unauthorized"}, 403

        MessageModel.unarchive_conversation_for_user(conversation_id, user_id)
        return {"message": "Conversation unarchived"}, 200

    @staticmethod
    def get_messages(conversation_id, user_id):
        """Get all messages in a conversation and mark as read."""
        conversation_id = str(conversation_id)
        user_id = str(user_id)

        # Validate IDs
        if not MessageService._is_valid_object_id(conversation_id):
            return {"error": "Invalid conversation_id. Must be a valid MongoDB ObjectId"}, 400
        if not MessageService._is_valid_object_id(user_id):
            return {"error": "Invalid user_id. Must be a valid MongoDB ObjectId"}, 400

        # Verify user is part of this conversation
        conversation = MessageModel.get_conversation_by_id(conversation_id)
        if not conversation:
            return {"error": "Conversation not found"}, 404

        user_ids = [str(pid) for pid in conversation["participants"]]
        if user_id not in user_ids:
            return {"error": "Unauthorized"}, 403

        # Mark messages as read
        MessageModel.mark_conversation_messages_as_read(conversation_id, user_id)

        # Get messages
        messages_data = MessageModel.get_messages_by_conversation(conversation_id)

        result = []
        for msg in messages_data:
            result.append({
                "id": str(msg["_id"]),
                "sender_id": str(msg["sender_id"]),
                "text": msg["text"],
                "attachment_url": msg.get("attachment_url"),
                "status": msg["status"],
                "timestamp": msg["created_at"].isoformat(),
            })

        return {"messages": result}, 200

    @staticmethod
    def get_or_create_direct_conversation(user_id_1, user_id_2):
        """Get or create a direct conversation between two users."""
        user_id_1 = str(user_id_1)
        user_id_2 = str(user_id_2)

        if user_id_1 == user_id_2:
            return {"error": "Cannot create a direct conversation with the same user"}, 400

        if not MessageService._is_valid_object_id(user_id_1) or not MessageService._is_valid_object_id(user_id_2):
            return {"error": "Invalid user id"}, 400

        conversation = MessageModel.get_or_create_conversation(user_id_1, user_id_2)

        other_user = UserModel.find_by_id(user_id_2)
        
        return {
            "conversation_id": str(conversation["_id"]),
            "other_user": {
                "id": str(other_user["_id"]),
                "email": other_user.get("email", ""),
                "first_name": other_user.get("first_name", ""),
                "last_name": other_user.get("last_name", ""),
                "avatar": other_user.get("profile", {}).get("avatar"),
            } if other_user else None
        }, 200
