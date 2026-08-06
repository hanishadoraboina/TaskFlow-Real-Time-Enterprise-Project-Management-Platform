"""
TaskFlow — Models package initializer.
Import all models here so Flask-Migrate can detect them during `flask db migrate`.
"""

from .user import User  # noqa: F401
from .workspace import Workspace  # noqa: F401
from .board import Board  # noqa: F401
from .list import List  # noqa: F401
from .task import Task  # noqa: F401
from .comment import Comment  # noqa: F401
from .activity import Activity  # noqa: F401
from .notification import Notification  # noqa: F401
from .board_member import BoardMember  # noqa: F401
