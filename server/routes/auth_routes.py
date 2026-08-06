"""
TaskFlow — Authentication Routes

Registers URL rules for all auth endpoints under the /api/auth prefix.
Controllers handle the actual request/response logic.

Registered routes:
    POST /api/auth/register   → auth_controller.register
    POST /api/auth/login      → auth_controller.login
    POST /api/auth/logout     → auth_controller.logout
    GET  /api/auth/profile    → auth_controller.profile
"""

from flask import Blueprint
from controllers import auth_controller

# Blueprint prefix is /api/auth (set in app.py during registration)
auth_bp = Blueprint("auth", __name__)


# ─── Public Endpoints ────────────────────────────────────────────────────────

auth_bp.add_url_rule(
    "/register",
    view_func=auth_controller.register,
    methods=["POST"],
)

auth_bp.add_url_rule(
    "/login",
    view_func=auth_controller.login,
    methods=["POST"],
)


# ─── Protected Endpoints ─────────────────────────────────────────────────────

auth_bp.add_url_rule(
    "/logout",
    view_func=auth_controller.logout,
    methods=["POST"],
)

auth_bp.add_url_rule(
    "/profile",
    view_func=auth_controller.profile,
    methods=["GET"],
)
