"""
TaskFlow — Authentication Controller

Handles HTTP request parsing and response formatting for auth endpoints.
All business logic is delegated to `services.auth_service`.

Endpoints handled:
    POST /api/auth/register
    POST /api/auth/login
    POST /api/auth/logout
    GET  /api/auth/profile
"""

from flask import request
from flask_jwt_extended import get_jwt_identity

from services import auth_service
from utils.response import success_response, error_response
from middleware.auth_middleware import jwt_required


def register():
    """
    POST /api/auth/register

    Request body (JSON):
        { "full_name": str, "email": str, "password": str }

    Responses:
        201 — Account created, returns token + user
        400 — Validation error or duplicate email
        500 — Unexpected server error
    """
    data = request.get_json(silent=True)

    if not data:
        return error_response("Request body must be valid JSON.", 400)

    full_name = data.get("full_name") or data.get("name", "")
    email = data.get("email", "")
    password = data.get("password", "")

    try:
        result = auth_service.register_user(full_name, email, password)
        return success_response("Registration successful. Welcome to TaskFlow!", result, 201)
    except ValueError as e:
        return error_response(str(e), 400)
    except Exception as e:
        # Log the unexpected error server-side
        print(f"[ERROR] register(): {e}")
        return error_response("An unexpected error occurred. Please try again later.", 500)


def login():
    """
    POST /api/auth/login

    Request body (JSON):
        { "email": str, "password": str }

    Responses:
        200 — Login successful, returns token + user
        400 — Missing fields
        401 — Invalid credentials
        500 — Unexpected server error
    """
    data = request.get_json(silent=True)

    if not data:
        return error_response("Request body must be valid JSON.", 400)

    email = data.get("email", "")
    password = data.get("password", "")

    try:
        result = auth_service.login_user(email, password)
        return success_response("Login successful.", result, 200)
    except ValueError as e:
        return error_response(str(e), 401)
    except Exception as e:
        print(f"[ERROR] login(): {e}")
        return error_response("An unexpected error occurred. Please try again later.", 500)


@jwt_required()
def logout():
    """
    POST /api/auth/logout

    JWT token invalidation is handled client-side (removing from localStorage).
    This endpoint confirms the logout and can be extended for token blocklisting.

    Responses:
        200 — Logout acknowledged
        401 — No valid token provided
    """
    return success_response("You have been logged out successfully.", {}, 200)


@jwt_required()
def profile():
    """
    GET /api/auth/profile

    Returns the profile of the currently authenticated user.
    Requires a valid JWT Bearer token in the Authorization header.

    Responses:
        200 — Returns user object
        401 — No/invalid token
        404 — User not found in database
        500 — Unexpected server error
    """
    try:
        user_id = int(get_jwt_identity())  # JWT identity is stored as string
        user = auth_service.get_user_by_id(user_id)
        return success_response("Profile retrieved successfully.", {"user": user.to_dict()}, 200)
    except ValueError as e:
        return error_response(str(e), 404)
    except Exception as e:
        print(f"[ERROR] profile(): {e}")
        return error_response("Failed to retrieve profile.", 500)
