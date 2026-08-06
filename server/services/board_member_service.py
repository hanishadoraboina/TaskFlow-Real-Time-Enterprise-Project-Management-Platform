from database import db
from models.board import Board
from models.workspace import Workspace
from models.user import User
from models.board_member import BoardMember
from services.notification_service import create_notification

def get_user_role_on_board(board_id: int, user_id: int) -> str:
    """
    Returns the role of the user on the board.
    Possible return values: 'Owner', 'Editor', 'Viewer', or None (no access).
    """
    board = Board.query.get(board_id)
    if not board:
        return None

    # If the user owns the parent workspace, they are implicitly the 'Owner'
    workspace = Workspace.query.get(board.workspace_id)
    if workspace and workspace.owner_id == user_id:
        return 'Owner'

    # Check explicit membership
    membership = BoardMember.query.filter_by(board_id=board_id, user_id=user_id).first()
    if membership:
        return membership.role

    return None

def verify_board_access(board_id: int, user_id: int, required_role: str = 'Viewer'):
    """
    Verifies if the user has the required permission role on the board.
    Raises PermissionError or ValueError if access is denied.
    """
    role = get_user_role_on_board(board_id, user_id)
    if not role:
        raise PermissionError("Access denied. You are not a collaborator on this board.")

    if required_role == 'Owner':
        if role != 'Owner':
            raise PermissionError("Access denied. Owner permissions required.")
    elif required_role == 'Editor':
        if role not in ['Owner', 'Editor']:
            raise PermissionError("Access denied. Editor permissions required.")
    # 'Viewer' requires no check since they have access

def get_board_members(board_id: int, current_user_id: int) -> list:
    verify_board_access(board_id, current_user_id, 'Viewer')
    members = BoardMember.query.filter_by(board_id=board_id).all()
    
    # We should also include the parent workspace owner as an Owner member
    board = Board.query.get(board_id)
    workspace = Workspace.query.get(board.workspace_id)
    owner_user = User.query.get(workspace.owner_id) if workspace else None
    
    result = []
    if owner_user:
        result.append({
            'id': 0, # Virtual ID for parent owner
            'boardId': str(board_id),
            'userId': owner_user.id,
            'userName': owner_user.full_name,
            'userEmail': owner_user.email,
            'userAvatar': owner_user.avatar,
            'role': 'Owner',
            'createdAt': workspace.created_at.isoformat() if workspace.created_at else None
        })
        
    for m in members:
        # Don't duplicate owner if they are explicitly in the table
        if m.user_id == workspace.owner_id:
            continue
        result.append(m.to_dict())
        
    return result

def invite_board_member(board_id: int, email: str, role: str, current_user_id: int) -> dict:
    # Only Owners can invite members
    verify_board_access(board_id, current_user_id, 'Owner')

    email = (email or "").strip().lower()
    if not email:
        raise ValueError("Collaborator email is required.")
        
    if role not in ['Owner', 'Editor', 'Viewer']:
        raise ValueError("Invalid member role. Choose Owner, Editor, or Viewer.")

    inviter = User.query.get(current_user_id)
    inviter_name = inviter.full_name if inviter else "Someone"
    board = Board.query.get(board_id)
    board_title = board.title if board else "Board"
    
    from utils.email import send_invitation_email

    target_user = User.query.filter_by(email=email).first()
    if not target_user:
        # Send signup invitation email
        send_invitation_email(email, inviter_name, board_title, role)
        return {
            'id': f"pending-{email}",
            'boardId': str(board_id),
            'userId': None,
            'userName': 'Pending Register',
            'userEmail': email,
            'userAvatar': f"https://api.dicebear.com/7.x/initials/svg?seed={email}",
            'role': role,
            'createdAt': None,
            'pending': True
        }

    # Check if user is already a member
    existing = BoardMember.query.filter_by(board_id=board_id, user_id=target_user.id).first()
    if existing:
        existing.role = role
        db.session.commit()
        
        # Send Notification
        create_notification(
            user_id=target_user.id,
            title="Board Permission Updated",
            message=f"Your permission role on board '{board.title}' was updated to {role}.",
            type_str="invite"
        )
        # Send Email
        send_invitation_email(email, inviter_name, board_title, role)
        return existing.to_dict()

    new_member = BoardMember(
        board_id=board_id,
        user_id=target_user.id,
        role=role
    )
    db.session.add(new_member)
    db.session.commit()

    # Send Notification
    create_notification(
        user_id=target_user.id,
        title="Board Invitation",
        message=f"You have been invited to collaborate on board '{board.title}' as {role}.",
        type_str="invite"
    )
    # Send Email
    send_invitation_email(email, inviter_name, board_title, role)

    return new_member.to_dict()

def update_member_role(board_id: int, target_user_id: int, role: str, current_user_id: int) -> dict:
    verify_board_access(board_id, current_user_id, 'Owner')

    if role not in ['Owner', 'Editor', 'Viewer']:
        raise ValueError("Invalid member role. Choose Owner, Editor, or Viewer.")

    membership = BoardMember.query.filter_by(board_id=board_id, user_id=target_user_id).first()
    if not membership:
        raise ValueError("Member not found on this board.")

    membership.role = role
    db.session.commit()

    # Send Notification
    board = Board.query.get(board_id)
    create_notification(
        user_id=target_user_id,
        title="Board Permission Updated",
        message=f"Your permission role on board '{board.title}' was updated to {role}.",
        type_str="invite"
    )

    return membership.to_dict()

def remove_board_member(board_id: int, target_user_id: int, current_user_id: int) -> bool:
    verify_board_access(board_id, current_user_id, 'Owner')

    membership = BoardMember.query.filter_by(board_id=board_id, user_id=target_user_id).first()
    if not membership:
        raise ValueError("Member not found on this board.")

    db.session.delete(membership)
    db.session.commit()

    # Send Notification
    board = Board.query.get(board_id)
    create_notification(
        user_id=target_user_id,
        title="Removed from Board",
        message=f"You were removed from collaborating on board '{board.title}'.",
        type_str="invite"
    )

    return True
