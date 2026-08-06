from datetime import datetime, timezone
from database import db

class Activity(db.Model):
    __tablename__ = 'activities'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    task_id = db.Column(db.Integer, db.ForeignKey('tasks.id', ondelete='CASCADE'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    text = db.Column(db.String(500), nullable=False)
    type = db.Column(db.String(100), nullable=False, default='system')
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))

    # Relationships
    task = db.relationship('Task', backref=db.backref('activities_rel', lazy=True, cascade='all, delete-orphan'))
    user = db.relationship('User', backref=db.backref('activities_rel', lazy=True))

    def to_dict(self):
        return {
            'id': str(self.id), # Frontend expects IDs to be strings
            'taskId': str(self.task_id),
            'userId': self.user_id,
            'text': self.text,
            'type': self.type,
            'createdAt': self.created_at.isoformat() if self.created_at else None
        }
