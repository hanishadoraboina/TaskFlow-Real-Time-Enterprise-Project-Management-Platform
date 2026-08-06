from database import db
from models.activity import Activity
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

def get_activities(task_id: int, user_id: int) -> list:
    _verify_task_owner(task_id, user_id)
    activities = Activity.query.filter_by(task_id=task_id).order_by(Activity.created_at.desc()).all()
    return [act.to_dict() for act in activities]

def create_activity(task_id: int, text: str, type_str: str, user_id: int) -> dict:
    _verify_task_owner(task_id, user_id, 'Editor')

    text = (text or "").strip()
    if not text:
        raise ValueError("Activity text cannot be empty.")

    activity = Activity(
        task_id=task_id,
        user_id=user_id,
        text=text,
        type=type_str or 'system'
    )
    db.session.add(activity)
    db.session.commit()
    return activity.to_dict()

def get_board_activities(board_id: int, user_id: int) -> list:
    from services.board_member_service import verify_board_access
    verify_board_access(board_id, user_id, 'Viewer')
    
    activities = Activity.query.join(Task).join(List).filter(List.board_id == board_id).order_by(Activity.created_at.desc()).all()
    return [act.to_dict() for act in activities]
