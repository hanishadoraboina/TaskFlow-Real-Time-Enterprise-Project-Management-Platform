from flask import request
from flask_jwt_extended import get_jwt_identity
from services import list_service
from utils.response import success_response, error_response
from middleware.auth_middleware import jwt_required

@jwt_required()
def create():
    """POST /api/lists/"""
    data = request.get_json(silent=True) or {}
    board_id = data.get("board_id") or data.get("boardId") or data.get("board")
    title = data.get("title")

    if not board_id:
        return error_response("Board ID is required to create a list.", 400)

    try:
        user_id = int(get_jwt_identity())
        lst = list_service.create_list(int(board_id), title, user_id)
        return success_response("List created successfully.", lst, 201)
    except ValueError as e:
        return error_response(str(e), 400)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] list_controller.create(): {e}")
        return error_response("Failed to create list.", 500)

@jwt_required()
def update(id):
    """PUT /api/lists/<id>/"""
    data = request.get_json(silent=True) or {}
    title = data.get("title")
    position = data.get("position") or data.get("order")

    try:
        user_id = int(get_jwt_identity())
        lst = list_service.update_list(int(id), title, position, user_id)
        return success_response("List updated successfully.", lst, 200)
    except ValueError as e:
        return error_response(str(e), 400)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] list_controller.update(): {e}")
        return error_response("Failed to update list.", 500)

@jwt_required()
def delete(id):
    """DELETE /api/lists/<id>/"""
    try:
        user_id = int(get_jwt_identity())
        list_service.delete_list(int(id), user_id)
        return success_response("List deleted successfully.", {}, 200)
    except ValueError as e:
        return error_response(str(e), 404)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] list_controller.delete(): {e}")
        return error_response("Failed to delete list.", 500)

@jwt_required()
def move(id):
    """PATCH /api/lists/<id>/move/"""
    data = request.get_json(silent=True) or {}
    position = data.get("position")

    if position is None:
        return error_response("Position is required to move list.", 400)

    try:
        user_id = int(get_jwt_identity())
        reordered = list_service.move_list(int(id), int(position), user_id)
        return success_response("List moved successfully.", reordered, 200)
    except ValueError as e:
        return error_response(str(e), 400)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] list_controller.move(): {e}")
        return error_response("Failed to move list.", 500)
