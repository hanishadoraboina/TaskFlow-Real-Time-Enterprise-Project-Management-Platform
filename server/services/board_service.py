from database import db
from models.board import Board
from models.workspace import Workspace

TEMPLATES = {
    "scrum": {
        "lists": [
            {
                "title": "Backlog",
                "tasks": [
                    {"title": "Define Sprint Goal", "description": "Gather stakeholder input and define sprint objective.", "priority": "High"},
                    {"title": "User Story: Auth system", "description": "As a user, I want to sign in securely.", "priority": "High"}
                ]
            },
            {
                "title": "To Do",
                "tasks": [
                    {"title": "Design Figma onboarding wireframes", "description": "Build modern layouts for step-by-step onboarding.", "priority": "Medium"},
                    {"title": "Set up CI/CD pipeline tests", "description": "Configure GitHub Actions workflows to run python unittest suite.", "priority": "Low"}
                ]
            },
            {
                "title": "In Progress",
                "tasks": [
                    {"title": "Refactor profile sidebar layout", "description": "Ensure responsive layout holds properly on mobile viewports.", "priority": "Medium"}
                ]
            },
            {
                "title": "Code Review",
                "tasks": []
            },
            {
                "title": "Done",
                "tasks": [
                    {"title": "Initialize Git repository", "description": "Setup project files and README.", "priority": "Low"}
                ]
            }
        ]
    },
    "software": {
        "lists": [
            {
                "title": "Product Backlog",
                "tasks": [
                    {"title": "Feature: File sharing in chat rooms", "description": "Integrate attachment services into comments flow.", "priority": "High"}
                ]
            },
            {
                "title": "Sprint Backlog",
                "tasks": [
                    {"title": "Design REST endpoints for templates", "description": "Support instant scaffolding structures.", "priority": "High"}
                ]
            },
            {
                "title": "In Development",
                "tasks": [
                    {"title": "Write unit tests for workspaces", "description": "Verify role limits and boundary guards.", "priority": "Medium"}
                ]
            },
            {
                "title": "QA/Testing",
                "tasks": [
                    {"title": "Verify password mask animations", "description": "Panda should cover its eyes when focused.", "priority": "Medium"}
                ]
            },
            {
                "title": "Released",
                "tasks": []
            }
        ]
    },
    "personal": {
        "lists": [
            {
                "title": "Daily To-Do",
                "tasks": [
                    {"title": "Buy organic groceries", "description": "Almond milk, avocados, spinach, and chicken breasts.", "priority": "Medium"},
                    {"title": "Evening workout", "description": "30 minutes HIIT run followed by stretch core exercises.", "priority": "Low"}
                ]
            },
            {
                "title": "Important & Urgent",
                "tasks": [
                    {"title": "Pay electric utility bill", "description": "Due tomorrow before midnight.", "priority": "High"}
                ]
            },
            {
                "title": "Later",
                "tasks": [
                    {"title": "Plan weekend cabin getaway", "description": "Check Airbnb listings in Blue Ridge Mountains.", "priority": "Low"}
                ]
            },
            {
                "title": "Reading List",
                "tasks": [
                    {"title": "Read Chapter 4 of Clean Architecture", "description": "Focus on component coupling boundaries.", "priority": "Low"}
                ]
            },
            {
                "title": "Completed",
                "tasks": []
            }
        ]
    },
    "hr": {
        "lists": [
            {
                "title": "Job Openings",
                "tasks": [
                    {"title": "Senior React Engineer post", "description": "Salary range $130k-$160k. Remote US.", "priority": "High"}
                ]
            },
            {
                "title": "Applications Received",
                "tasks": [
                    {"title": "Resume review: Alex Mercer", "description": "5 years React experience, worked at GitHub.", "priority": "Medium"}
                ]
            },
            {
                "title": "Phone Screen",
                "tasks": [
                    {"title": "Schedule talk with Taylor Lee", "description": "Send invite calendar link.", "priority": "Medium"}
                ]
            },
            {
                "title": "Technical Interview",
                "tasks": [
                    {"title": "Technical stage: Morgan Taylor", "description": "Live coding assignment overview.", "priority": "High"}
                ]
            },
            {
                "title": "Offer Stage",
                "tasks": []
            },
            {
                "title": "Onboarded",
                "tasks": []
            }
        ]
    },
    "marketing": {
        "lists": [
            {
                "title": "Brainstorming/Ideas",
                "tasks": [
                    {"title": "Short audio clips teaser", "description": "Release a 15-second teaser clip on social media.", "priority": "Low"}
                ]
            },
            {
                "title": "Content Creation",
                "tasks": [
                    {"title": "Draft monthly newsletter issue", "description": "Include milestones achieved and customer highlights.", "priority": "Medium"}
                ]
            },
            {
                "title": "Under Review",
                "tasks": [
                    {"title": "Figma design for ad campaign banner", "description": "Needs review from marketing director.", "priority": "High"}
                ]
            },
            {
                "title": "Scheduled",
                "tasks": [
                    {"title": "LinkedIn launch announcement post", "description": "Scheduled to post Friday at 9 AM.", "priority": "Medium"}
                ]
            },
            {
                "title": "Analytics/Performance",
                "tasks": []
            }
        ]
    }
}

def create_board(workspace_id: int, title: str, description: str, background_color: str, owner_id: int, template: str = None) -> dict:
    # Verify workspace belongs to user
    workspace = Workspace.query.get(workspace_id)
    if not workspace:
        raise ValueError("Workspace not found. A board must be associated with a valid workspace.")
    if workspace.owner_id != owner_id:
        raise PermissionError("You do not have permission to add a board to this workspace.")

    title = (title or "").strip()
    if not title:
        raise ValueError("Board title is required.")

    board = Board(
        workspace_id=workspace_id,
        title=title,
        description=(description or "").strip(),
        background_color=(background_color or "bg-blue-600").strip()
    )
    db.session.add(board)
    db.session.flush() # Flush to get board.id

    if template and template.lower() in TEMPLATES:
        from models.list import List
        from models.task import Task
        t_data = TEMPLATES[template.lower()]
        for list_idx, lst_info in enumerate(t_data["lists"]):
            lst = List(
                board_id=board.id,
                title=lst_info["title"],
                position=list_idx
            )
            db.session.add(lst)
            db.session.flush()

            for task_idx, t_info in enumerate(lst_info["tasks"]):
                task = Task(
                    list_id=lst.id,
                    title=t_info["title"],
                    description=t_info["description"],
                    priority=t_info["priority"],
                    position=task_idx,
                    status=lst_info["title"]
                )
                db.session.add(task)
        
    db.session.commit()
    return board.to_dict()

def get_boards_for_user(owner_id: int) -> list:
    from models.board_member import BoardMember
    # Query boards belonging to workspaces owned by the user
    owned_boards = Board.query.join(Workspace).filter(Workspace.owner_id == owner_id).all()
    # Query boards where user is explicitly added as a member
    invited_boards = Board.query.join(BoardMember).filter(BoardMember.user_id == owner_id).all()
    
    # Combine lists while keeping uniqueness
    all_boards = list(set(owned_boards + invited_boards))
    all_boards.sort(key=lambda b: b.created_at if b.created_at else b.id, reverse=True)
    return [b.to_dict() for b in all_boards]

def get_boards_by_workspace(workspace_id: int, owner_id: int) -> list:
    workspace = Workspace.query.get(workspace_id)
    if not workspace:
        raise ValueError("Workspace not found.")
    if workspace.owner_id != owner_id:
        raise PermissionError("You do not have permission to access boards in this workspace.")

    boards = Board.query.filter_by(workspace_id=workspace_id).order_by(Board.created_at.desc()).all()
    return [b.to_dict() for b in boards]

def get_board_by_id(board_id: int, owner_id: int) -> dict:
    board = Board.query.get(board_id)
    if not board:
        raise ValueError("Board not found.")
    
    from services.board_member_service import verify_board_access
    verify_board_access(board_id, owner_id, 'Viewer')

    return board.to_dict()

def update_board(board_id: int, title: str, description: str, background_color: str, owner_id: int) -> dict:
    board = Board.query.get(board_id)
    if not board:
        raise ValueError("Board not found.")

    from services.board_member_service import verify_board_access
    verify_board_access(board_id, owner_id, 'Owner')

    if title is not None:
        title = title.strip()
        if not title:
            raise ValueError("Board title is required.")
        board.title = title

    if description is not None:
        board.description = description.strip()

    if background_color is not None:
        board.background_color = background_color.strip()

    db.session.commit()
    return board.to_dict()

def delete_board(board_id: int, owner_id: int) -> bool:
    board = Board.query.get(board_id)
    if not board:
        raise ValueError("Board not found.")

    from services.board_member_service import verify_board_access
    verify_board_access(board_id, owner_id, 'Owner')

    db.session.delete(board)
    db.session.commit()
    return True
