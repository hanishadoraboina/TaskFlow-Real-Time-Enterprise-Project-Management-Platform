import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { commentService } from '../../services/commentService';
import { Send, MessageSquare } from 'lucide-react';
import CommentCard from './CommentCard';
import UserAvatar from '../Task/UserAvatar';

const CommentsSection = ({ taskId, onAddActivity }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const res = await commentService.getComments(taskId);
      const commentsData = res.data?.data || res.data || [];
      setComments(Array.isArray(commentsData) ? commentsData : []);
    } catch (e) {
      console.error('Failed to fetch task comments:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [taskId]);

  const handleCreateComment = async (e) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    try {
      await commentService.createComment({
        taskId,
        userName: user?.name || 'Hanisha',
        userAvatar: user?.avatar || 'https://api.dicebear.com/7.x/adventurer/svg?seed=Hanisha',
        text: newCommentText.trim()
      });
      
      setNewCommentText('');
      fetchComments();

      // Log activity
      if (onAddActivity) {
        onAddActivity(`commented on this task: "${newCommentText.trim().substring(0, 30)}..."`, 'comment');
      }
    } catch (e) {
      console.error('Failed to post comment:', e);
    }
  };

  const handleEditComment = async (commentId, text) => {
    try {
      await commentService.updateComment(commentId, text);
      fetchComments();
    } catch (e) {
      console.error('Failed to edit comment:', e);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await commentService.deleteComment(commentId);
      fetchComments();
    } catch (e) {
      console.error('Failed to delete comment:', e);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <MessageSquare className="w-4 h-4 text-slate-400 shrink-0" />
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Comments ({comments.length})
        </h3>
      </div>

      {/* Input Editor */}
      <form onSubmit={handleCreateComment} className="flex items-start space-x-3 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
        <UserAvatar src={user?.avatar} name={user?.name} size="sm" className="mt-1.5 shrink-0" />
        <div className="flex-grow relative">
          <textarea
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
            placeholder="Write a comment... (Markdown supported)"
            className="w-full rounded-lg border border-transparent hover:border-slate-150 p-2 pr-10 text-xs focus:outline-none focus:ring-1 focus:ring-primary-500 focus:bg-white bg-slate-100/50 transition-all focus:border-slate-200"
            rows="2"
            required
          />
          <button
            type="submit"
            disabled={!newCommentText.trim()}
            className="absolute bottom-2.5 right-2 text-primary-600 hover:text-primary-750 disabled:text-slate-350 disabled:cursor-not-allowed transition-colors"
            title="Send comment"
          >
            <Send className="w-4.5 h-4.5 fill-current" />
          </button>
        </div>
      </form>

      {/* Comments List */}
      <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
        {comments.map((comment) => (
          <CommentCard
            key={comment.id}
            comment={comment}
            onEdit={handleEditComment}
            onDelete={handleDeleteComment}
          />
        ))}

        {comments.length === 0 && (
          <div className="text-center py-5 text-2xs text-slate-400 font-semibold border border-dashed border-slate-200 rounded-lg bg-slate-55/30">
            No comments yet. Be the first to coordinate!
          </div>
        )}
      </div>

    </div>
  );
};

export default CommentsSection;
