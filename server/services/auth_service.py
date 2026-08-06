"""
TaskFlow — Authentication Service

Contains all business logic for user authentication.
Controllers call these functions; they should never deal with HTTP directly.

Responsibilities:
    - Validate input data
    - Create / query users in the database
    - Hash & verify passwords
    - Generate JWT access tokens
    - Raise ValueError with meaningful messages on failure
"""

import re
from flask_jwt_extended import create_access_token
from database import db
from models.user import User


# ─── Validation Helpers ──────────────────────────────────────────────────────

EMAIL_REGEX = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


def _validate_email(email: str) -> None:
    """Raise ValueError if the email format is invalid."""
    if not email or not EMAIL_REGEX.match(email.strip()):
        raise ValueError("Please provide a valid email address.")


def _validate_password(password: str) -> None:
    """Raise ValueError if the password does not meet minimum requirements."""
    if not password or len(password) < 6:
        raise ValueError("Password must be at least 6 characters long.")


# ─── Core Service Functions ──────────────────────────────────────────────────


def register_user(full_name: str, email: str, password: str) -> dict:
    """
    Register a new user account.

    Args:
        full_name:  User's display name.
        email:      Unique email address.
        password:   Plain-text password (will be hashed before saving).

    Returns:
        dict with 'user' and 'token' keys on success.

    Raises:
        ValueError: If input is invalid or email is already registered.
    """
    # ── Input validation ──────────────────────────────────────────────
    full_name = (full_name or "").strip()
    email = (email or "").strip().lower()
    password = password or ""

    if not full_name:
        raise ValueError("Full name is required.")

    _validate_email(email)
    _validate_password(password)

    # ── Duplicate check ───────────────────────────────────────────────
    existing = User.query.filter_by(email=email).first()
    if existing:
        raise ValueError("An account with this email address already exists.")

    # ── Create & persist user ─────────────────────────────────────────
    new_user = User(
        full_name=full_name,
        email=email,
        role="Team Member",
    )
    new_user.set_password(password)  # Hashes the password via Werkzeug

    db.session.add(new_user)
    db.session.commit()

    # ── Issue JWT ─────────────────────────────────────────────────────
    token = create_access_token(identity=str(new_user.id))

    return {
        "token": token,
        "user": new_user.to_dict(),
    }


def login_user(email: str, password: str) -> dict:
    """
    Authenticate an existing user and return a JWT.

    Args:
        email:    The user's email address.
        password: Plain-text password to verify.

    Returns:
        dict with 'user' and 'token' keys on success.

    Raises:
        ValueError: If credentials are invalid.
    """
    email = (email or "").strip().lower()
    password = password or ""

    if not email or not password:
        raise ValueError("Email and password are required.")

    # ── Lookup user ───────────────────────────────────────────────────
    user = User.query.filter_by(email=email).first()

    # Use a consistent error message to avoid user enumeration attacks
    if not user or not user.check_password(password):
        raise ValueError("Invalid email or password. Please try again.")

    # ── Issue JWT ─────────────────────────────────────────────────────
    token = create_access_token(identity=str(user.id))

    return {
        "token": token,
        "user": user.to_dict(),
    }


def get_user_by_id(user_id: int) -> User:
    """
    Fetch a user record by primary key.

    Args:
        user_id: The user's integer ID.

    Returns:
        The User ORM object.

    Raises:
        ValueError: If no user is found with that ID.
    """
    user = User.query.get(user_id)
    if not user:
        raise ValueError("User not found.")
    return user
