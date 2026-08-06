from database import db
from models.workspace import Workspace

def create_workspace(name: str, description: str, owner_id: int) -> dict:
    name = (name or "").strip()
    description = (description or "").strip()

    if not name:
        raise ValueError("Workspace name is required.")

    # Unique per owner check
    existing = Workspace.query.filter_by(name=name, owner_id=owner_id).first()
    if existing:
        raise ValueError("You already have a workspace with this name.")

    workspace = Workspace(name=name, description=description, owner_id=owner_id)
    db.session.add(workspace)
    db.session.commit()
    return workspace.to_dict()

def get_workspaces_for_user(owner_id: int) -> list:
    workspaces = Workspace.query.filter_by(owner_id=owner_id).order_by(Workspace.created_at.desc()).all()
    return [w.to_dict() for w in workspaces]

def get_workspace_by_id(workspace_id: int, owner_id: int) -> dict:
    workspace = Workspace.query.get(workspace_id)
    if not workspace:
        raise ValueError("Workspace not found.")
    
    if workspace.owner_id != owner_id:
        raise PermissionError("You do not have permission to access this workspace.")
        
    return workspace.to_dict()

def update_workspace(workspace_id: int, name: str, description: str, owner_id: int) -> dict:
    workspace = Workspace.query.get(workspace_id)
    if not workspace:
        raise ValueError("Workspace not found.")
        
    if workspace.owner_id != owner_id:
        raise PermissionError("You do not have permission to modify this workspace.")

    name = (name or "").strip()
    if not name:
        raise ValueError("Workspace name is required.")

    # Unique per owner check (excluding self)
    existing = Workspace.query.filter(
        Workspace.name == name,
        Workspace.owner_id == owner_id,
        Workspace.id != workspace_id
    ).first()
    if existing:
        raise ValueError("You already have another workspace with this name.")

    workspace.name = name
    workspace.description = description
    db.session.commit()
    return workspace.to_dict()

def delete_workspace(workspace_id: int, owner_id: int) -> bool:
    workspace = Workspace.query.get(workspace_id)
    if not workspace:
        raise ValueError("Workspace not found.")
        
    if workspace.owner_id != owner_id:
        raise PermissionError("You do not have permission to delete this workspace.")

    db.session.delete(workspace)
    db.session.commit()
    return True
