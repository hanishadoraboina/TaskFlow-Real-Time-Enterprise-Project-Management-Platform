from flask import request
from flask_jwt_extended import get_jwt_identity
from services import workspace_service
from utils.response import success_response, error_response
from middleware.auth_middleware import jwt_required

@jwt_required()
def create():
    """POST /api/workspaces/"""
    data = request.get_json(silent=True) or {}
    name = data.get("name")
    description = data.get("description", "")
    
    try:
        user_id = int(get_jwt_identity())
        workspace = workspace_service.create_workspace(name, description, user_id)
        return success_response("Workspace created successfully.", workspace, 201)
    except ValueError as e:
        return error_response(str(e), 400)
    except Exception as e:
        print(f"[ERROR] workspace_controller.create(): {e}")
        return error_response("Failed to create workspace.", 500)

@jwt_required()
def get_all():
    """GET /api/workspaces/"""
    try:
        user_id = int(get_jwt_identity())
        workspaces = workspace_service.get_workspaces_for_user(user_id)
        return success_response("Workspaces retrieved successfully.", workspaces, 200)
    except Exception as e:
        print(f"[ERROR] workspace_controller.get_all(): {e}")
        return error_response("Failed to retrieve workspaces.", 500)

@jwt_required()
def get_by_id(id):
    """GET /api/workspaces/<id>/"""
    try:
        user_id = int(get_jwt_identity())
        workspace = workspace_service.get_workspace_by_id(int(id), user_id)
        return success_response("Workspace retrieved successfully.", workspace, 200)
    except ValueError as e:
        return error_response(str(e), 404)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] workspace_controller.get_by_id(): {e}")
        return error_response("Failed to retrieve workspace details.", 500)

@jwt_required()
def update(id):
    """PUT /api/workspaces/<id>/"""
    data = request.get_json(silent=True) or {}
    name = data.get("name")
    description = data.get("description", "")
    
    try:
        user_id = int(get_jwt_identity())
        workspace = workspace_service.update_workspace(int(id), name, description, user_id)
        return success_response("Workspace updated successfully.", workspace, 200)
    except ValueError as e:
        return error_response(str(e), 400)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] workspace_controller.update(): {e}")
        return error_response("Failed to update workspace.", 500)

@jwt_required()
def delete(id):
    """DELETE /api/workspaces/<id>/"""
    try:
        user_id = int(get_jwt_identity())
        workspace_service.delete_workspace(int(id), user_id)
        return success_response("Workspace deleted successfully.", {}, 200)
    except ValueError as e:
        return error_response(str(e), 404)
    except PermissionError as e:
        return error_response(str(e), 403)
    except Exception as e:
        print(f"[ERROR] workspace_controller.delete(): {e}")
        return error_response("Failed to delete workspace.", 500)
