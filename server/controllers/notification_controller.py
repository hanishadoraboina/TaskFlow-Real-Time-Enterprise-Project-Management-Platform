from flask import request
from flask_jwt_extended import get_jwt_identity
from services import notification_service
from utils.response import success_response, error_response
from middleware.auth_middleware import jwt_required

@jwt_required()
def get_all():
    """GET /api/notifications"""
    try:
        user_id = int(get_jwt_identity())
        notifs = notification_service.get_notifications(user_id)
        return success_response("Notifications retrieved successfully.", notifs, 200)
    except Exception as e:
        print(f"[ERROR] notification_controller.get_all(): {e}")
        return error_response("Failed to retrieve notifications.", 500)

@jwt_required()
def mark_read():
    """PATCH /api/notifications/read"""
    data = request.get_json(silent=True) or {}
    notif_id = data.get("id")

    if not notif_id:
        return error_response("Notification ID is required.", 400)

    try:
        user_id = int(get_jwt_identity())
        notif = notification_service.mark_read(int(notif_id), user_id)
        return success_response("Notification marked as read.", notif, 200)
    except ValueError as e:
        return error_response(str(e), 404)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] notification_controller.mark_read(): {e}")
        return error_response("Failed to update notification.", 500)

@jwt_required()
def mark_all_read():
    """PATCH /api/notifications/read/all"""
    try:
        user_id = int(get_jwt_identity())
        notification_service.mark_all_read(user_id)
        return success_response("All notifications marked as read.", {}, 200)
    except Exception as e:
        print(f"[ERROR] notification_controller.mark_all_read(): {e}")
        return error_response("Failed to update notifications.", 500)

@jwt_required()
def create():
    """POST /api/notifications"""
    data = request.get_json(silent=True) or {}
    title = data.get("title")
    message = data.get("message")
    type_str = data.get("type", "info")

    if not title or not message:
        return error_response("Title and message are required.", 400)

    try:
        user_id = int(get_jwt_identity())
        notif = notification_service.create_notification(user_id, title, message, type_str)
        return success_response("Notification created successfully.", notif, 201)
    except Exception as e:
        print(f"[ERROR] notification_controller.create(): {e}")
        return error_response("Failed to create notification.", 500)
