from datetime import datetime, timezone
from database import db

class Notification(db.Model):
    __tablename__ = 'notifications'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    title = db.Column(db.String(255), nullable=False)
    message = db.Column(db.Text, nullable=False)
    is_read = db.Column(db.Boolean, nullable=False, default=False)
    type = db.Column(db.String(50), nullable=False, default='info')
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))

    # Relationships
    user = db.relationship('User', backref=db.backref('notifications_rel', lazy=True, cascade='all, delete-orphan'))

    def to_dict(self):
        return {
            'id': str(self.id), # Frontend expects IDs to be strings
            'title': self.title,
            'message': self.message,
            'isRead': self.is_read,
            'type': self.type,
            'createdAt': self.created_at.isoformat() if self.created_at else None
        }
