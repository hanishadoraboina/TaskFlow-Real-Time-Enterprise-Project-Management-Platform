from flask import request
from flask_jwt_extended import get_jwt_identity
from services import board_member_service
from utils.response import success_response, error_response
from middleware.auth_middleware import jwt_required

@jwt_required()
def get_members(board_id):
    """GET /api/boards/<board_id>/members"""
    try:
        user_id = int(get_jwt_identity())
        members = board_member_service.get_board_members(int(board_id), user_id)
        return success_response("Members retrieved successfully.", members, 200)
    except ValueError as e:
        return error_response(str(e), 404)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] board_member_controller.get_members(): {e}")
        return error_response("Failed to retrieve members.", 500)

@jwt_required()
def invite_member(board_id):
    """POST /api/boards/<board_id>/members"""
    data = request.get_json(silent=True) or {}
    email = data.get("email")
    role = data.get("role", "Editor")

    if not email:
        return error_response("Collaborator email is required.", 400)

    try:
        user_id = int(get_jwt_identity())
        member = board_member_service.invite_board_member(int(board_id), email, role, user_id)
        return success_response("Member invited successfully.", member, 201)
    except ValueError as e:
        return error_response(str(e), 400)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] board_member_controller.invite_member(): {e}")
        return error_response("Failed to invite collaborator.", 500)

@jwt_required()
def update_role(board_id, user_id):
    """PUT /api/boards/<board_id>/members/<user_id>"""
    data = request.get_json(silent=True) or {}
    role = data.get("role")

    if not role:
        return error_response("Role is required.", 400)

    try:
        current_user_id = int(get_jwt_identity())
        member = board_member_service.update_member_role(int(board_id), int(user_id), role, current_user_id)
        return success_response("Collaborator permissions updated.", member, 200)
    except ValueError as e:
        return error_response(str(e), 404)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] board_member_controller.update_role(): {e}")
        return error_response("Failed to update collaborator role.", 500)

@jwt_required()
def remove_member(board_id, user_id):
    """DELETE /api/boards/<board_id>/members/<user_id>"""
    try:
        current_user_id = int(get_jwt_identity())
        board_member_service.remove_board_member(int(board_id), int(user_id), current_user_id)
        return success_response("Collaborator removed successfully.", {}, 200)
    except ValueError as e:
        return error_response(str(e), 404)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] board_member_controller.remove_member(): {e}")
        return error_response("Failed to remove collaborator.", 500)
