"""
TaskFlow — API Response Helpers

Ensures every endpoint returns a consistent JSON envelope:
    { "success": bool, "message": str, "data": any }

Usage:
    return success_response("Login successful", {"token": "..."}, 200)
    return error_response("Invalid credentials", 401)
"""

from flask import jsonify


def success_response(message: str = "OK", data=None, status_code: int = 200):
    """
    Return a standardized success JSON response.

    Args:
        message:     Human-readable success message.
        data:        Payload to include (dict, list, or None).
        status_code: HTTP status code (default 200).
    """
    return (
        jsonify(
            {
                "success": True,
                "message": message,
                "data": data if data is not None else {},
            }
        ),
        status_code,
    )


def error_response(message: str = "An error occurred", status_code: int = 400):
    """
    Return a standardized error JSON response.

    Args:
        message:     Human-readable error description.
        status_code: HTTP status code (default 400).
    """
    return (
        jsonify(
            {
                "success": False,
                "message": message,
                "data": {},
            }
        ),
        status_code,
    )
