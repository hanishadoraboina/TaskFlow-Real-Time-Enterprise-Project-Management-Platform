from database import db
from models.comment import Comment
from models.task import Task
from models.list import List
from models.board import Board
from models.workspace import Workspace

def _verify_task_owner(task_id: int, owner_id: int, required_role: str = 'Viewer') -> Task:
    task = Task.query.get(task_id)
    if not task:
        raise ValueError("Card/Task not found.")
    
    lst = List.query.get(task.list_id)
    if not lst:
        raise ValueError("List associated with card not found.")
    
    board = Board.query.get(lst.board_id)
    if not board:
        raise ValueError("Board associated with card not found.")
        
    from services.board_member_service import verify_board_access
    verify_board_access(board.id, owner_id, required_role)
        
    return task

def get_comments(task_id: int, user_id: int) -> list:
    _verify_task_owner(task_id, user_id)
    comments = Comment.query.filter_by(task_id=task_id).order_by(Comment.created_at.asc()).all()
    return [c.to_dict() for c in comments]

def create_comment(task_id: int, user_name: str, user_avatar: str, text: str, user_id: int) -> dict:
    _verify_task_owner(task_id, user_id, 'Editor')

    text = (text or "").strip()
    if not text:
        raise ValueError("Comment text cannot be empty.")

    comment = Comment(
        task_id=task_id,
        user_id=user_id,
        user_name=user_name,
        user_avatar=user_avatar,
        text=text
    )
    db.session.add(comment)
    db.session.commit()
    return comment.to_dict()

def update_comment(comment_id: int, text: str, user_id: int) -> dict:
    comment = Comment.query.get(comment_id)
    if not comment:
        raise ValueError("Comment not found.")
        
    if comment.user_id != user_id:
        raise PermissionError("You are only allowed to edit your own comments.")

    text = (text or "").strip()
    if not text:
        raise ValueError("Comment text cannot be empty.")

    comment.text = text
    db.session.commit()
    return comment.to_dict()

def delete_comment(comment_id: int, user_id: int) -> bool:
    comment = Comment.query.get(comment_id)
    if not comment:
        raise ValueError("Comment not found.")
        
    if comment.user_id != user_id:
        raise PermissionError("You are only allowed to delete your own comments.")

    db.session.delete(comment)
    db.session.commit()
    return True
