from database import db
from models.notification import Notification

def get_notifications(user_id: int) -> list:
    notifications = Notification.query.filter_by(user_id=user_id).order_by(Notification.created_at.desc()).all()
    return [n.to_dict() for n in notifications]

def mark_read(notification_id: int, user_id: int) -> dict:
    notif = Notification.query.get(notification_id)
    if not notif:
        raise ValueError("Notification not found.")
    if notif.user_id != user_id:
        raise PermissionError("Access denied.")

    notif.is_read = True
    db.session.commit()
    return notif.to_dict()

def mark_all_read(user_id: int) -> bool:
    Notification.query.filter_by(user_id=user_id, is_read=False).update({Notification.is_read: True})
    db.session.commit()
    return True

def create_notification(user_id: int, title: str, message: str, type_str: str = 'info') -> dict:
    notif = Notification(
        user_id=user_id,
        title=title,
        message=message,
        type=type_str or 'info'
    )
    db.session.add(notif)
    db.session.commit()
    return notif.to_dict()
