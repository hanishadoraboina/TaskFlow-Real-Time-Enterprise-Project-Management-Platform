from datetime import datetime, timezone
from database import db

class Comment(db.Model):
    __tablename__ = 'comments'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    task_id = db.Column(db.Integer, db.ForeignKey('tasks.id', ondelete='CASCADE'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    user_name = db.Column(db.String(150), nullable=False)
    user_avatar = db.Column(db.String(500), nullable=True)
    text = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    task = db.relationship('Task', backref=db.backref('comments_rel', lazy=True, cascade='all, delete-orphan'))
    user = db.relationship('User', backref=db.backref('comments_rel', lazy=True))

    def to_dict(self):
        return {
            'id': str(self.id), # Frontend expects IDs to be strings
            'taskId': str(self.task_id),
            'userId': self.user_id,
            'userName': self.user_name,
            'userAvatar': self.user_avatar or f"https://api.dicebear.com/7.x/adventurer/svg?seed={self.user_name}",
            'text': self.text,
            'createdAt': self.created_at.isoformat() if self.created_at else None
        }
