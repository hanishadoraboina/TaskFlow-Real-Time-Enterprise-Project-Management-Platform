from database import db
from models.list import List
from models.board import Board
from models.workspace import Workspace
from models.task import Task

def _verify_board_owner(board_id: int, owner_id: int, required_role: str = 'Editor') -> Board:
    board = Board.query.get(board_id)
    if not board:
        raise ValueError("Board not found.")
    
    from services.board_member_service import verify_board_access
    verify_board_access(board_id, owner_id, required_role)
    
    return board

def create_list(board_id: int, title: str, owner_id: int) -> dict:
    _verify_board_owner(board_id, owner_id)

    title = (title or "").strip()
    if not title:
        raise ValueError("List title is required.")

    # Check duplicate list names in same board
    existing = List.query.filter_by(board_id=board_id, title=title).first()
    if existing:
        raise ValueError(f"A list named '{title}' already exists on this board.")

    # Determine position (append to end)
    max_pos = db.session.query(db.func.max(List.position)).filter_by(board_id=board_id).scalar()
    position = (max_pos or 0) + 1

    new_list = List(board_id=board_id, title=title, position=position)
    db.session.add(new_list)
    db.session.commit()
    return new_list.to_dict()

def get_lists_by_board(board_id: int, owner_id: int) -> list:
    _verify_board_owner(board_id, owner_id, 'Viewer')

    lists = List.query.filter_by(board_id=board_id).order_by(List.position.asc()).all()
    
    hydrated_lists = []
    for l in lists:
        # Fetch tasks in this list, sorted by position
        tasks = Task.query.filter_by(list_id=l.id).order_by(Task.position.asc()).all()
        tasks_dict = [t.to_dict() for t in tasks]
        
        list_dict = l.to_dict()
        list_dict['tasksData'] = tasks_dict
        list_dict['tasks'] = [t['id'] for t in tasks_dict]
        hydrated_lists.append(list_dict)

    return hydrated_lists

def update_list(list_id: int, title: str, position: int, owner_id: int) -> dict:
    lst = List.query.get(list_id)
    if not lst:
        raise ValueError("List not found.")
    
    _verify_board_owner(lst.board_id, owner_id)

    if title is not None:
        title = title.strip()
        if not title:
            raise ValueError("List title is required.")
        # Check duplicate names excluding self
        existing = List.query.filter(
            List.board_id == lst.board_id,
            List.title == title,
            List.id != list_id
        ).first()
        if existing:
            raise ValueError(f"A list named '{title}' already exists on this board.")
        lst.title = title

    if position is not None:
        lst.position = position

    db.session.commit()
    return lst.to_dict()

def delete_list(list_id: int, owner_id: int) -> bool:
    lst = List.query.get(list_id)
    if not lst:
        raise ValueError("List not found.")
    
    _verify_board_owner(lst.board_id, owner_id)

    db.session.delete(lst)
    db.session.commit()
    return True

def move_list(list_id: int, destination_position: int, owner_id: int) -> list:
    lst = List.query.get(list_id)
    if not lst:
        raise ValueError("List not found.")
    
    _verify_board_owner(lst.board_id, owner_id)

    # Reorder all lists in this board
    lists = List.query.filter_by(board_id=lst.board_id).order_by(List.position.asc()).all()
    
    # Remove from current index and insert at new position
    lists = [l for l in lists if l.id != list_id]
    lists.insert(destination_position, lst)
    
    # Re-assign positions sequentially
    for idx, l in enumerate(lists):
        l.position = idx
        
    db.session.commit()
    return [l.to_dict() for l in lists]
