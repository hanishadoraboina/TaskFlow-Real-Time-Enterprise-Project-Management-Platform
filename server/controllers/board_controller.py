from flask import request
from flask_jwt_extended import get_jwt_identity
from services import board_service
from utils.response import success_response, error_response
from middleware.auth_middleware import jwt_required

@jwt_required()
def create():
    """POST /api/boards/"""
    data = request.get_json(silent=True) or {}
    workspace_id = data.get("workspace_id") or data.get("workspace")
    title = data.get("title") or data.get("name")
    description = data.get("description", "")
    background_color = data.get("background_color") or data.get("bgColor")
    template = data.get("template")

    if not workspace_id:
        return error_response("Workspace ID is required to create a board.", 400)

    try:
        user_id = int(get_jwt_identity())
        board = board_service.create_board(
            workspace_id=int(workspace_id),
            title=title,
            description=description,
            background_color=background_color,
            owner_id=user_id,
            template=template
        )
        return success_response("Board created successfully.", board, 201)
    except ValueError as e:
        return error_response(str(e), 400)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] board_controller.create(): {e}")
        return error_response("Failed to create board.", 500)

@jwt_required()
def get_all():
    """GET /api/boards/"""
    workspace_id = request.args.get("workspace_id") or request.args.get("workspace")
    try:
        user_id = int(get_jwt_identity())
        if workspace_id:
            boards = board_service.get_boards_by_workspace(int(workspace_id), user_id)
        else:
            boards = board_service.get_boards_for_user(user_id)
        return success_response("Boards retrieved successfully.", boards, 200)
    except ValueError as e:
        return error_response(str(e), 404)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] board_controller.get_all(): {e}")
        return error_response("Failed to retrieve boards.", 500)

@jwt_required()
def get_by_id(id):
    """GET /api/boards/<id>/"""
    try:
        user_id = int(get_jwt_identity())
        board = board_service.get_board_by_id(int(id), user_id)
        return success_response("Board retrieved successfully.", board, 200)
    except ValueError as e:
        return error_response(str(e), 404)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] board_controller.get_by_id(): {e}")
        return error_response("Failed to retrieve board details.", 500)

@jwt_required()
def update(id):
    """PUT /api/boards/<id>/"""
    data = request.get_json(silent=True) or {}
    title = data.get("title") or data.get("name")
    description = data.get("description")
    background_color = data.get("background_color") or data.get("bgColor")

    try:
        user_id = int(get_jwt_identity())
        board = board_service.update_board(
            board_id=int(id),
            title=title,
            description=description,
            background_color=background_color,
            owner_id=user_id
        )
        return success_response("Board updated successfully.", board, 200)
    except ValueError as e:
        return error_response(str(e), 400)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] board_controller.update(): {e}")
        return error_response("Failed to update board.", 500)

@jwt_required()
def delete(id):
    """DELETE /api/boards/<id>/"""
    try:
        user_id = int(get_jwt_identity())
        board_service.delete_board(int(id), user_id)
        return success_response("Board deleted successfully.", {}, 200)
    except ValueError as e:
        return error_response(str(e), 404)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] board_controller.delete(): {e}")
        return error_response("Failed to delete board.", 500)

@jwt_required()
def get_lists(id):
    """GET /api/boards/<id>/lists"""
    try:
        user_id = int(get_jwt_identity())
        from services import list_service
        lists = list_service.get_lists_by_board(int(id), user_id)
        return success_response("Lists retrieved successfully.", lists, 200)
    except ValueError as e:
        return error_response(str(e), 404)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] board_controller.get_lists(): {e}")
        return error_response("Failed to retrieve lists.", 500)
