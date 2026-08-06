"""
TaskFlow — Authentication Middleware

Provides the `jwt_required_middleware` decorator to protect routes that
require a valid JWT Bearer token in the Authorization header.

Flask-JWT-Extended is configured in app.py to handle token verification,
revocation callbacks, and error responses automatically.

Usage (in controllers or routes):
    from flask_jwt_extended import jwt_required, get_jwt_identity

    @jwt_required()
    def protected_endpoint():
        user_id = get_jwt_identity()
        ...
"""

from flask_jwt_extended import jwt_required, get_jwt_identity  # noqa: F401

# Re-export for convenience — import from this module across the app
# to keep a single import path and make future changes (e.g. revocation) easy.
__all__ = ["jwt_required", "get_jwt_identity"]
