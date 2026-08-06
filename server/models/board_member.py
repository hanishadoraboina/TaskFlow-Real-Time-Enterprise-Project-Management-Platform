from datetime import datetime, timezone
from database import db

class BoardMember(db.Model):
    __tablename__ = 'board_members'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    board_id = db.Column(db.Integer, db.ForeignKey('boards.id', ondelete='CASCADE'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    role = db.Column(db.String(50), nullable=False, default='Editor') # Owner, Editor, Viewer
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=lambda: datetime.now(timezone.utc))

    # Relationships
    board = db.relationship('Board', backref=db.backref('members_rel', lazy=True, cascade='all, delete-orphan'))
    user = db.relationship('User', backref=db.backref('boards_rel', lazy=True))

    def to_dict(self):
        return {
            'id': self.id,
            'boardId': str(self.board_id),
            'userId': self.user_id,
            'userName': self.user.full_name if self.user else 'Unknown',
            'userEmail': self.user.email if self.user else '',
            'userAvatar': self.user.avatar if self.user else '',
            'role': self.role,
            'createdAt': self.created_at.isoformat() if self.created_at else None
        }
