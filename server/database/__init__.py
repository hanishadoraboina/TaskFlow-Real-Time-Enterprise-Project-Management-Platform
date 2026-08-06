"""
TaskFlow — SQLAlchemy database instance.
Defined here (not in app.py) to avoid circular imports.
Import `db` anywhere that needs database access.
"""

from flask_sqlalchemy import SQLAlchemy

# Single shared SQLAlchemy instance for the entire app
db = SQLAlchemy()
