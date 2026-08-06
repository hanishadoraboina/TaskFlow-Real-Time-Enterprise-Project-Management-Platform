from flask import request
from flask_jwt_extended import get_jwt_identity
from services import activity_service
from utils.response import success_response, error_response
from middleware.auth_middleware import jwt_required

@jwt_required()
def get_activities():
    """GET /api/activity"""
    task_id = request.args.get("taskId") or request.args.get("task_id")
    board_id = request.args.get("boardId") or request.args.get("board_id")
    
    if not task_id and not board_id:
        return error_response("Either Task ID or Board ID query parameter is required.", 400)

    try:
        user_id = int(get_jwt_identity())
        if board_id:
            activities = activity_service.get_board_activities(int(board_id), user_id)
        else:
            activities = activity_service.get_activities(int(task_id), user_id)
        return success_response("Activity history logs retrieved.", activities, 200)
    except ValueError as e:
        return error_response(str(e), 404)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] activity_controller.get_activities(): {e}")
        return error_response("Failed to retrieve activity history.", 500)

@jwt_required()
def create():
    """POST /api/activity"""
    data = request.get_json(silent=True) or {}
    task_id = data.get("taskId") or data.get("task_id")
    text = data.get("text")
    type_str = data.get("type", "system")

    if not task_id:
        return error_response("Task ID is required.", 400)
    if not text:
        return error_response("Activity text cannot be empty.", 400)

    try:
        user_id = int(get_jwt_identity())
        activity = activity_service.create_activity(
            task_id=int(task_id),
            text=text,
            type_str=type_str,
            user_id=user_id
        )
        return success_response("Activity log entry added.", activity, 201)
    except ValueError as e:
        return error_response(str(e), 400)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] activity_controller.create(): {e}")
        return error_response("Failed to write activity log entry.", 500)
