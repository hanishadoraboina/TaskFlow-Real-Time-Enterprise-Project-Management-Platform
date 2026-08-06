import json
from datetime import datetime, timezone
from database import db

class Task(db.Model):
    __tablename__ = 'tasks'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    list_id = db.Column(db.Integer, db.ForeignKey('lists.id', ondelete='CASCADE'), nullable=False)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=True)
    priority = db.Column(db.String(50), nullable=False, default='Medium')
    due_date = db.Column(db.String(100), nullable=False, default='No due date')
    position = db.Column(db.Integer, nullable=False, default=0)
    
    # Store labels as JSON string (e.g. '["Frontend", "Design"]')
    labels_json = db.Column(db.Text, nullable=True, default='[]')
    
    # Store checklists as JSON string (e.g. '[{"id": "check-1", "text": "Subtask", "isCompleted": false}]')
    checklist_json = db.Column(db.Text, nullable=True, default='[]')

    # Store attachments as JSON string (e.g. '[{"id": "attach-1", "fileName": "Contract.pdf", ...}]')
    attachments_json = db.Column(db.Text, nullable=True, default='[]')

    assignee_name = db.Column(db.String(150), nullable=False, default='Unassigned')
    assignee_avatar = db.Column(db.String(500), nullable=True)
    status = db.Column(db.String(100), nullable=False, default='To Do')
    
    cover_color = db.Column(db.String(50), nullable=True)
    cover_image = db.Column(db.String(500), nullable=True)
    
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    # deleting a list deletes all its tasks (cascade delete)
    list_rel = db.relationship('List', backref=db.backref('tasks_rel', lazy=True, cascade='all, delete-orphan'))

    def to_dict(self):
        # Safely parse JSON properties
        try:
            labels = json.loads(self.labels_json) if self.labels_json else []
        except Exception:
            labels = []

        try:
            checklist = json.loads(self.checklist_json) if self.checklist_json else []
        except Exception:
            checklist = []

        try:
            attachments = json.loads(self.attachments_json) if self.attachments_json else []
        except Exception:
            attachments = []

        return {
            'id': str(self.id), # Frontend expects IDs to be strings
            'list_id': self.list_id,
            'listId': str(self.list_id), # Alias for frontend DND and state
            'title': self.title,
            'description': self.description or '',
            'priority': self.priority or 'Medium',
            'due_date': self.due_date or 'No due date',
            'dueDate': self.due_date or 'No due date', # Alias
            'position': self.position,
            'labels': labels,
            'checklist': checklist,
            'attachments': attachments,
            'assigneeName': self.assignee_name or 'Unassigned',
            'assigneeAvatar': self.assignee_avatar or f"https://api.dicebear.com/7.x/adventurer/svg?seed={self.assignee_name or 'Unassigned'}",
            'status': self.status or 'To Do',
            'coverColor': self.cover_color,
            'coverImage': self.cover_image,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }
