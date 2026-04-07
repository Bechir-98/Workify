from flask import request
from flask_jwt_extended import decode_token
from flask_socketio import disconnect, emit, join_room

from app.extensions import socketio
from app.models.message_model import MessageModel
from app.services.message_service import MessageService


def _user_room(user_id: str) -> str:
    return f"user:{user_id}"


def _conversation_room(conversation_id: str) -> str:
    return f"conversation:{conversation_id}"


def _current_user_id() -> str | None:
    return request.environ.get("authenticated_user_id")


def _build_message_payload(result: dict, client_message_id: str | None = None) -> dict:
    return {
        "id": result["message_id"],
        "conversation_id": result["conversation_id"],
        "sender_id": result["sender_id"],
        "text": result["text"],
        "status": result["status"],
        "timestamp": result["timestamp"],
        "client_message_id": client_message_id,
    }


def register_socket_events() -> None:
    @socketio.on("connect")
    def handle_connect(auth):
        token = None
        if isinstance(auth, dict):
            token = auth.get("token")

        if not token:
            disconnect()
            return False

        try:
            decoded = decode_token(token)
        except Exception:
            disconnect()
            return False

        user_id = str(decoded["sub"])
        request.environ["authenticated_user_id"] = user_id
        join_room(_user_room(user_id))
        emit("socket:ready", {"user_id": user_id})
        return True

    @socketio.on("join_conversation")
    def handle_join_conversation(data):
        user_id = _current_user_id()
        conversation_id = str((data or {}).get("conversation_id") or "")

        if not user_id or not MessageService._is_valid_object_id(conversation_id):
            emit("chat:error", {"error": "Invalid conversation"})
            return

        conversation = MessageModel.get_conversation_by_id(conversation_id)
        if not conversation:
            emit("chat:error", {"error": "Conversation not found"})
            return

        participants = [str(pid) for pid in conversation["participants"]]
        if user_id not in participants:
            emit("chat:error", {"error": "Unauthorized"})
            return

        join_room(_conversation_room(conversation_id))
        emit("conversation:joined", {"conversation_id": conversation_id})

    @socketio.on("send_message")
    def handle_send_message(data):
        user_id = _current_user_id()
        recipient_id = str((data or {}).get("recipient_id") or "")
        text = (data or {}).get("text") or ""
        client_message_id = str((data or {}).get("client_message_id") or "") or None

        if not user_id:
            emit("chat:error", {"error": "Unauthorized"})
            return

        result, status = MessageService.send_message(user_id, recipient_id, text)
        if status != 201:
            emit("chat:error", result)
            return

        message_payload = _build_message_payload(result, client_message_id)
        conversation = MessageModel.get_conversation_by_id(result["conversation_id"])
        participants = [str(pid) for pid in conversation["participants"]] if conversation else [user_id, recipient_id]

        socketio.emit("message:new", message_payload, room=_conversation_room(result["conversation_id"]))

        conversation_payload = {
            "conversation_id": result["conversation_id"],
            "last_message": result["text"],
            "last_message_timestamp": result["timestamp"],
            "participants": participants,
        }
        for participant_id in participants:
            socketio.emit("conversation:updated", conversation_payload, room=_user_room(participant_id))

    @socketio.on("mark_read")
    def handle_mark_read(data):
        user_id = _current_user_id()
        conversation_id = str((data or {}).get("conversation_id") or "")

        if not user_id or not MessageService._is_valid_object_id(conversation_id):
            emit("chat:error", {"error": "Invalid conversation"})
            return

        conversation = MessageModel.get_conversation_by_id(conversation_id)
        if not conversation:
            emit("chat:error", {"error": "Conversation not found"})
            return

        participants = [str(pid) for pid in conversation["participants"]]
        if user_id not in participants:
            emit("chat:error", {"error": "Unauthorized"})
            return

        MessageModel.mark_conversation_messages_as_read(conversation_id, user_id)
        socketio.emit(
            "message:read",
            {
                "conversation_id": conversation_id,
                "reader_id": user_id,
            },
            room=_conversation_room(conversation_id),
        )
