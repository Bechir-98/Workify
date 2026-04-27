from datetime import datetime
from bson import ObjectId
from app.extensions import mongo


class MessageModel:
    """MongoDB model for messages and conversations."""

    @staticmethod
    def _messages_collection():
        if mongo.db is None:
            raise RuntimeError("MongoDB is not initialized. Ensure create_app() has run.")
        return mongo.db.messages

    @staticmethod
    def _conversations_collection():
        if mongo.db is None:
            raise RuntimeError("MongoDB is not initialized. Ensure create_app() has run.")
        return mongo.db.conversations

    # ==================== MESSAGES ====================
    
    @staticmethod
    def create_message(conversation_id, sender_id, text, attachment_url=None):
        """Create a new message in a conversation."""
        message = {
            "_id": ObjectId(),
            "conversation_id": ObjectId(conversation_id),
            "sender_id": ObjectId(sender_id),
            "text": text,
            "attachment_url": attachment_url,
            "status": "sent",  # sent | delivered | read
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }
        MessageModel._messages_collection().insert_one(message)
        return message

    @staticmethod
    def get_messages_by_conversation(conversation_id, limit=50, skip=0):
        """Get messages for a specific conversation."""
        messages = list(
            MessageModel._messages_collection()
            .find({"conversation_id": ObjectId(conversation_id)})
            .sort("created_at", -1)
            .skip(skip)
            .limit(limit)
        )
        # Reverse to get chronological order
        return messages[::-1]

    @staticmethod
    def mark_message_as_read(message_id):
        """Mark a message as read."""
        MessageModel._messages_collection().update_one(
            {"_id": ObjectId(message_id)},
            {"$set": {"status": "read", "updated_at": datetime.utcnow()}}
        )

    @staticmethod
    def mark_conversation_messages_as_read(conversation_id, user_id):
        """Mark all unread messages in a conversation as read for the user."""
        MessageModel._messages_collection().update_many(
            {
                "conversation_id": ObjectId(conversation_id),
                "sender_id": {"$ne": ObjectId(user_id)},  # Not sent by this user
                "status": {"$in": ["sent", "delivered"]}
            },
            {"$set": {"status": "read", "updated_at": datetime.utcnow()}}
        )

    @staticmethod
    def delete_message(message_id):
        """Delete a message."""
        MessageModel._messages_collection().delete_one({"_id": ObjectId(message_id)})

    # ==================== CONVERSATIONS ====================

    @staticmethod
    def create_conversation(participant_ids, conversation_type="private"):
        """
        Create a new conversation.
        participant_ids: list of user ObjectIds
        conversation_type: "private" (1-to-1) or "group"
        """
        participant_ids = [ObjectId(pid) if isinstance(pid, str) else pid for pid in participant_ids]
        
        conversation = {
            "_id": ObjectId(),
            "participants": participant_ids,
            "type": conversation_type,
            "last_message": None,
            "last_message_timestamp": None,
            "archived_by": [],
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }
        MessageModel._conversations_collection().insert_one(conversation)
        return conversation

    @staticmethod
    def get_or_create_conversation(user_id_1, user_id_2):
        """Get or create a private conversation between two users."""
        user_id_1 = ObjectId(user_id_1) if isinstance(user_id_1, str) else user_id_1
        user_id_2 = ObjectId(user_id_2) if isinstance(user_id_2, str) else user_id_2
        
        # Find existing conversation
        conv = MessageModel._conversations_collection().find_one({
            "type": "private",
            "participants": {"$all": [user_id_1, user_id_2]}
        })
        
        if not conv:
            # Create new conversation
            conv = MessageModel.create_conversation([user_id_1, user_id_2], "private")
        
        return conv

    @staticmethod
    def get_user_conversations(user_id, limit=50, skip=0, include_archived=True, archived_only=False):
        """Get conversations for a user with archive filtering."""
        user_id = ObjectId(user_id) if isinstance(user_id, str) else user_id

        query = {"participants": user_id}
        if archived_only:
            query["archived_by"] = user_id
        elif not include_archived:
            query["archived_by"] = {"$ne": user_id}

        conversations = list(
            MessageModel._conversations_collection()
            .find(query)
            .sort("updated_at", -1)
            .skip(skip)
            .limit(limit)
        )
        return conversations

    @staticmethod
    def update_conversation_last_message(conversation_id, message_text, timestamp=None):
        """Update the last message preview in a conversation."""
        if timestamp is None:
            timestamp = datetime.utcnow()
        
        MessageModel._conversations_collection().update_one(
            {"_id": ObjectId(conversation_id)},
            {
                "$set": {
                    "last_message": message_text[:100],  # First 100 chars
                    "last_message_timestamp": timestamp,
                    "updated_at": datetime.utcnow()
                }
            }
        )

    @staticmethod
    def get_conversation_by_id(conversation_id):
        """Get a conversation by ID."""
        return MessageModel._conversations_collection().find_one({
            "_id": ObjectId(conversation_id)
        })

    @staticmethod
    def get_unread_count(user_id, conversation_id):
        """Count unread messages in a conversation for a user."""
        user_id = ObjectId(user_id) if isinstance(user_id, str) else user_id
        
        count = MessageModel._messages_collection().count_documents({
            "conversation_id": ObjectId(conversation_id),
            "sender_id": {"$ne": user_id},  # Not sent by this user
            "status": {"$in": ["sent", "delivered"]}
        })
        return count

    @staticmethod
    def delete_conversation(conversation_id):
        """Delete a conversation and all its messages."""
        conv_id = ObjectId(conversation_id)
        MessageModel._messages_collection().delete_many({"conversation_id": conv_id})
        MessageModel._conversations_collection().delete_one({"_id": conv_id})

    @staticmethod
    def archive_conversation_for_user(conversation_id, user_id):
        """Archive a conversation for one user."""
        MessageModel._conversations_collection().update_one(
            {"_id": ObjectId(conversation_id)},
            {
                "$addToSet": {"archived_by": ObjectId(user_id)},
                "$set": {"updated_at": datetime.utcnow()},
            }
        )

    @staticmethod
    def unarchive_conversation_for_user(conversation_id, user_id):
        """Remove a conversation from one user's archived list."""
        MessageModel._conversations_collection().update_one(
            {"_id": ObjectId(conversation_id)},
            {
                "$pull": {"archived_by": ObjectId(user_id)},
                "$set": {"updated_at": datetime.utcnow()},
            }
        )

    @staticmethod
    def is_conversation_archived_for_user(conversation, user_id):
        """Check whether a conversation is archived for a user."""
        archived_by = conversation.get("archived_by", [])
        user_object_id = ObjectId(user_id) if isinstance(user_id, str) else user_id
        return any(str(pid) == str(user_object_id) for pid in archived_by)
