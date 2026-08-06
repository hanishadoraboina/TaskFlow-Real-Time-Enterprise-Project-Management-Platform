from datetime import datetime, timezone
from database import db

class Board(db.Model):
    __tablename__ = 'boards'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    workspace_id = db.Column(db.Integer, db.ForeignKey('workspaces.id', ondelete='CASCADE'), nullable=False)
    title = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=True)
    background_color = db.Column(db.String(50), nullable=False, default='bg-blue-600')
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))
    updated_at = db.Column(db.DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    # Note: we use Cascade delete so deleting a workspace deletes all its boards
    workspace = db.relationship('Workspace', backref=db.backref('boards', lazy=True, cascade='all, delete-orphan'))

    def to_dict(self):
        return {
            'id': self.id,
            'workspace_id': self.workspace_id,
            'title': self.title,
            'name': self.title,  # Alias for frontend compatibility (original client used .name)
            'description': self.description or '',
            'background_color': self.background_color,
            'bgColor': self.background_color,  # Alias for frontend compatibility (original client used .bgColor)
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }
