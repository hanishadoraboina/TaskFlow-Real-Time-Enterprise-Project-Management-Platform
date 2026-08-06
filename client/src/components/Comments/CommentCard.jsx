import React, { useState } from 'react';
import { Edit2, Trash2, Check, X, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import UserAvatar from '../Task/UserAvatar';

const CommentCard = ({ comment, onEdit, onDelete }) => {
  const { user } = useAuth();
  const { id, userName, userAvatar, text, createdAt } = comment;

  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(text);

  const handleSave = () => {
    if (!editText.trim()) return;
    onEdit(id, editText);
    setIsEditing(false);
  };

  return (
    <div className="flex items-start space-x-3.5 p-3.5 rounded-xl border border-slate-100 bg-slate-50/20 hover:bg-slate-50/40 transition-colors">
      <UserAvatar src={userAvatar} name={userName} size="sm" className="shrink-0 mt-0.5" />
      
      <div className="flex-grow min-w-0">
        {/* Commenter Name and Meta */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-800">{userName}</span>
            <span className="text-[10px] text-slate-400 font-semibold flex items-center">
              <Clock className="w-2.5 h-2.5 mr-0.5 text-slate-350" />
              {createdAt}
            </span>
          </div>

          {/* Quick actions for comment editing */}
          {(userName === 'Alex Mercer' || userName === 'Hanisha' || userName === user?.name) && !isEditing && (
            <div className="flex items-center space-x-1 shrink-0">
              <button
                onClick={() => setIsEditing(true)}
                className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                title="Edit comment"
              >
                <Edit2 className="w-3 h-3" />
              </button>
              <button
                onClick={() => onDelete(id)}
                className="p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50"
                title="Delete comment"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>

        {/* Comment Text / Edit Input */}
        <div className="mt-1.5 text-xs text-slate-605 leading-relaxed break-words">
          {isEditing ? (
            <div className="mt-1.5 space-y-1.5">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full rounded-lg border border-slate-250 p-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white"
                rows="2"
                required
              />
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleSave}
                  className="px-2 py-1 rounded bg-primary-600 hover:bg-primary-750 text-white font-bold flex items-center space-x-0.5"
                >
                  <Check className="w-3 h-3" />
                  <span>Save</span>
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditText(text);
                  }}
                  className="px-2 py-1 rounded border border-slate-200 text-slate-500 hover:bg-slate-100 font-bold flex items-center space-x-0.5"
                >
                  <X className="w-3 h-3" />
                  <span>Cancel</span>
                </button>
              </div>
            </div>
          ) : (
            <p className="text-slate-700 font-medium whitespace-pre-wrap">{text}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommentCard;
