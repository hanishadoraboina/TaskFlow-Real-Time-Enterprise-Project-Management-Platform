from flask import request
from flask_jwt_extended import get_jwt_identity
from services import comment_service
from utils.response import success_response, error_response
from middleware.auth_middleware import jwt_required

@jwt_required()
def get_comments():
    """GET /api/comments"""
    task_id = request.args.get("taskId") or request.args.get("task_id")
    if not task_id:
        return error_response("Task ID query parameter is required.", 400)

    try:
        user_id = int(get_jwt_identity())
        comments = comment_service.get_comments(int(task_id), user_id)
        return success_response("Comments retrieved successfully.", comments, 200)
    except ValueError as e:
        return error_response(str(e), 404)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] comment_controller.get_comments(): {e}")
        return error_response("Failed to retrieve comments.", 500)

@jwt_required()
def create():
    """POST /api/comments"""
    data = request.get_json(silent=True) or {}
    task_id = data.get("taskId") or data.get("task_id")
    user_name = data.get("userName") or "Anonymous"
    user_avatar = data.get("userAvatar")
    text = data.get("text")

    if not task_id:
        return error_response("Task ID is required.", 400)
    if not text:
        return error_response("Comment text cannot be empty.", 400)

    try:
        user_id = int(get_jwt_identity())
        comment = comment_service.create_comment(
            task_id=int(task_id),
            user_name=user_name,
            user_avatar=user_avatar,
            text=text,
            user_id=user_id
        )
        return success_response("Comment posted successfully.", comment, 201)
    except ValueError as e:
        return error_response(str(e), 400)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] comment_controller.create(): {e}")
        return error_response("Failed to post comment.", 500)

@jwt_required()
def update(id):
    """PUT /api/comments/<id>"""
    data = request.get_json(silent=True) or {}
    text = data.get("text")

    if not text:
        return error_response("Comment text cannot be empty.", 400)

    try:
        user_id = int(get_jwt_identity())
        comment = comment_service.update_comment(int(id), text, user_id)
        return success_response("Comment updated successfully.", comment, 200)
    except ValueError as e:
        return error_response(str(e), 404)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] comment_controller.update(): {e}")
        return error_response("Failed to update comment.", 500)

@jwt_required()
def delete(id):
    """DELETE /api/comments/<id>"""
    try:
        user_id = int(get_jwt_identity())
        comment_service.delete_comment(int(id), user_id)
        return success_response("Comment deleted successfully.", {}, 200)
    except ValueError as e:
        return error_response(str(e), 404)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] comment_controller.delete(): {e}")
        return error_response("Failed to delete comment.", 500)
