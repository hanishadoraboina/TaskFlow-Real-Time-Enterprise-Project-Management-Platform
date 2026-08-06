"""
TaskFlow — User Model

Represents an authenticated user of the TaskFlow application.
Passwords are NEVER stored in plain text — always hashed via Werkzeug.
"""

from datetime import datetime, timezone
from werkzeug.security import generate_password_hash, check_password_hash
from database import db


class User(db.Model):
    """SQLAlchemy ORM model for the `users` table."""

    __tablename__ = "users"

    # ─── Primary Key ────────────────────────────────────────────────
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)

    # ─── User Details ────────────────────────────────────────────────
    full_name = db.Column(db.String(150), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)

    # Optional profile fields
    avatar = db.Column(db.String(500), nullable=True)
    role = db.Column(db.String(100), nullable=True, default="Team Member")

    # ─── Timestamps ──────────────────────────────────────────────────
    created_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )
    updated_at = db.Column(
        db.DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    # ─── Password Helpers ────────────────────────────────────────────

    def set_password(self, plain_password: str) -> None:
        """Hash and store the password. Never stores plain text."""
        self.password_hash = generate_password_hash(plain_password)

    def check_password(self, plain_password: str) -> bool:
        """Return True if the given password matches the stored hash."""
        return check_password_hash(self.password_hash, plain_password)

    # ─── Serialization ───────────────────────────────────────────────

    def to_dict(self) -> dict:
        """
        Return a safe, serializable dictionary of the user.
        Never includes password_hash.
        """
        return {
            "id": self.id,
            "full_name": self.full_name,
            "name": self.full_name,           # Alias for frontend compatibility
            "email": self.email,
            "avatar": self.avatar or f"https://api.dicebear.com/7.x/adventurer/svg?seed={self.email}",
            "role": self.role or "Team Member",
            "joined_date": self.created_at.strftime("%B %Y") if self.created_at else "",
            "joinedDate": self.created_at.strftime("%B %Y") if self.created_at else "",  # camelCase alias
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }

    def __repr__(self) -> str:
        return f"<User id={self.id} email={self.email!r}>"
