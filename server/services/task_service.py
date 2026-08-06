import json
from database import db
from models.task import Task
from models.list import List
from models.board import Board
from models.workspace import Workspace

def _verify_list_owner(list_id: int, owner_id: int, required_role: str = 'Editor') -> List:
    lst = List.query.get(list_id)
    if not lst:
        raise ValueError("List not found.")
    
    board = Board.query.get(lst.board_id)
    if not board:
        raise ValueError("Board associated with list not found.")
        
    from services.board_member_service import verify_board_access
    verify_board_access(board.id, owner_id, required_role)
        
    return lst

def create_task(list_id: int, title: str, description: str, priority: str, due_date: str, labels: list, assignee_name: str, owner_id: int) -> dict:
    _verify_list_owner(list_id, owner_id)

    title = (title or "").strip()
    if not title:
        raise ValueError("Card/Task title is required.")

    # Get max position inside list
    max_pos = db.session.query(db.func.max(Task.position)).filter_by(list_id=list_id).scalar()
    position = (max_pos or 0) + 1

    labels_str = json.dumps(labels or [])

    # Calculate status from parent list title
    lst = List.query.get(list_id)
    status = lst.title if lst else 'To Do'

    task = Task(
        list_id=list_id,
        title=title,
        description=(description or "").strip(),
        priority=priority or "Medium",
        due_date=due_date or "No due date",
        position=position,
        labels_json=labels_str,
        assignee_name=assignee_name or "Unassigned",
        status=status
    )
    db.session.add(task)
    db.session.commit()
    return task.to_dict()

def get_tasks_for_user(owner_id: int, filters: dict) -> list:
    from models.board_member import BoardMember
    owned_boards_query = db.session.query(Board.id).join(Workspace).filter(Workspace.owner_id == owner_id)
    invited_boards_query = db.session.query(BoardMember.board_id).filter(BoardMember.user_id == owner_id)
    accessible_board_ids = [r[0] for r in owned_boards_query.all()] + [r[0] for r in invited_boards_query.all()]
    
    query = Task.query.join(List).join(Board).filter(Board.id.in_(accessible_board_ids))

    board_id = filters.get("boardId") or filters.get("board_id")
    list_id = filters.get("listId") or filters.get("list_id")

    if board_id:
        query = query.filter(Board.id == int(board_id))
    if list_id:
        query = query.filter(List.id == int(list_id))

    tasks = query.order_by(Task.position.asc()).all()
    return [t.to_dict() for t in tasks]

def get_task_by_id(task_id: int, owner_id: int) -> dict:
    task = Task.query.get(task_id)
    if not task:
        raise ValueError("Card/Task not found.")
    
    _verify_list_owner(task.list_id, owner_id, 'Viewer')
    return task.to_dict()

def update_task(task_id: int, data: dict, owner_id: int) -> dict:
    task = Task.query.get(task_id)
    if not task:
        raise ValueError("Card/Task not found.")
    
    _verify_list_owner(task.list_id, owner_id)

    title = data.get("title")
    if title is not None:
        title = title.strip()
        if not title:
            raise ValueError("Card/Task title is required.")
        task.title = title

    if "description" in data:
        task.description = (data["description"] or "").strip()

    if "priority" in data:
        task.priority = data["priority"] or "Medium"

    if "dueDate" in data or "due_date" in data:
        task.due_date = data.get("dueDate") or data.get("due_date") or "No due date"

    if "labels" in data:
        task.labels_json = json.dumps(data["labels"] or [])

    if "checklist" in data:
        task.checklist_json = json.dumps(data["checklist"] or [])

    if "attachments" in data:
        task.attachments_json = json.dumps(data["attachments"] or [])

    if "assigneeName" in data or "assignee_name" in data:
        task.assignee_name = data.get("assigneeName") or data.get("assignee_name") or "Unassigned"

    if "coverColor" in data or "cover_color" in data:
        task.cover_color = data.get("coverColor") or data.get("cover_color")

    if "coverImage" in data or "cover_image" in data:
        task.cover_image = data.get("coverImage") or data.get("cover_image")

    # Handle status and list shifts from edit details modal
    target_list_id = data.get("listId") or data.get("list_id")
    if target_list_id and int(target_list_id) != task.list_id:
        _verify_list_owner(int(target_list_id), owner_id)
        task.list_id = int(target_list_id)
        lst = List.query.get(task.list_id)
        task.status = lst.title if lst else 'To Do'

    db.session.commit()
    return task.to_dict()

def delete_task(task_id: int, owner_id: int) -> bool:
    task = Task.query.get(task_id)
    if not task:
        raise ValueError("Card/Task not found.")
    
    _verify_list_owner(task.list_id, owner_id)

    db.session.delete(task)
    db.session.commit()
    return True

def move_task(task_id: int, destination_list_id: int, destination_index: int, owner_id: int) -> dict:
    task = Task.query.get(task_id)
    if not task:
        raise ValueError("Card/Task not found.")
    
    source_list_id = task.list_id
    
    # Verify ownership of both lists
    _verify_list_owner(source_list_id, owner_id)
    _verify_list_owner(destination_list_id, owner_id)

    # Shift task list and status
    task.list_id = destination_list_id
    lst = List.query.get(destination_list_id)
    task.status = lst.title if lst else 'To Do'

    # Fetch and reorder tasks in source and destination lists
    if source_list_id == destination_list_id:
        # Same column reordering
        col_tasks = Task.query.filter_by(list_id=source_list_id).order_by(Task.position.asc()).all()
        col_tasks = [t for t in col_tasks if t.id != task_id]
        col_tasks.insert(destination_index, task)
        
        for idx, t in enumerate(col_tasks):
            t.position = idx
    else:
        # Dragging between columns
        # Remove from source list and update positions
        src_tasks = Task.query.filter_by(list_id=source_list_id).order_by(Task.position.asc()).all()
        src_tasks = [t for t in src_tasks if t.id != task_id]
        for idx, t in enumerate(src_tasks):
            t.position = idx

        # Insert into destination list and update positions
        dest_tasks = Task.query.filter_by(list_id=destination_list_id).order_by(Task.position.asc()).all()
        dest_tasks.insert(destination_index, task)
        for idx, t in enumerate(dest_tasks):
            t.position = idx

    db.session.commit()
    return task.to_dict()

def add_task_attachment(task_id: int, file_name: str, file_type: str, file_size: str, url: str, owner_id: int) -> dict:
    from datetime import datetime, timezone
    task = Task.query.get(task_id)
    if not task:
        raise ValueError("Card/Task not found.")
        
    _verify_list_owner(task.list_id, owner_id)
    
    try:
        attachments = json.loads(task.attachments_json) if task.attachments_json else []
    except Exception:
        attachments = []
        
    new_attachment = {
        'id': f"attach-{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        'fileName': file_name,
        'fileType': file_type,
        'fileSize': file_size,
        'url': url,
        'uploadDate': datetime.now(timezone.utc).strftime("%b %d, %Y")
    }
    
    attachments.append(new_attachment)
    task.attachments_json = json.dumps(attachments)
    db.session.commit()
    return task.to_dict()
