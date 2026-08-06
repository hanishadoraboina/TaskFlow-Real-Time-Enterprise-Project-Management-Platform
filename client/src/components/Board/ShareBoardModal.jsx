import React, { useState, useEffect } from 'react';
import { X, UserPlus, Shield, Trash2, Mail, CheckCircle2, AlertCircle } from 'lucide-react';
import { boardService } from '../../services/boardService';
import { useAuth } from '../../context/AuthContext';
import Card from '../Common/Card';
import Button from '../Common/Button';
import Input from '../Common/Input';

const ShareBoardModal = ({ isOpen, onClose, boardId, boardTitle }) => {
  const { user } = useAuth();
  
  const [members, setMembers] = useState([]);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Editor');
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null); // track user id for actions loading
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const res = await boardService.getBoardMembers(boardId);
      const data = res.data?.data || res.data || [];
      setMembers(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error('Failed to load board members:', e);
      setError('Could not retrieve board collaborators.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && boardId) {
      fetchMembers();
      setError('');
      setSuccess('');
      setEmail('');
      setRole('Editor');
    }
  }, [isOpen, boardId]);

  if (!isOpen) return null;

  // Determine if the current logged in user is the owner of this board
  const currentUserMembership = members.find(m => m.userId === user?.id);
  const isOwner = currentUserMembership?.role === 'Owner' || members.length === 0;

  const handleInvite = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email.trim()) {
      setError('Please provide a valid email address.');
      return;
    }

    try {
      setLoading(true);
      const res = await boardService.inviteBoardMember(boardId, email.trim(), role);
      setSuccess(`Successfully invited/updated collaborator permissions.`);
      setEmail('');
      fetchMembers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) {
      console.error('Failed to invite member:', e);
      setError(e.response?.data?.message || 'Failed to add board collaborator. Make sure they are registered.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (targetUserId, newRole) => {
    setError('');
    setSuccess('');
    setActionLoading(targetUserId);

    try {
      await boardService.updateMemberRole(boardId, targetUserId, newRole);
      setSuccess('Collaborator permissions updated.');
      fetchMembers();
      setTimeout(() => setSuccess(''), 2500);
    } catch (e) {
      console.error('Failed to update collaborator role:', e);
      setError('Failed to update permissions.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRemoveMember = async (targetUserId) => {
    if (!window.confirm('Are you sure you want to remove this collaborator?')) return;
    setError('');
    setSuccess('');
    setActionLoading(targetUserId);

    try {
      await boardService.removeBoardMember(boardId, targetUserId);
      setSuccess('Collaborator removed from board.');
      fetchMembers();
      setTimeout(() => setSuccess(''), 2500);
    } catch (e) {
      console.error('Failed to remove collaborator:', e);
      setError('Failed to remove collaborator.');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <Card className="w-full max-w-lg shadow-2xl p-6 bg-white animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-4">
          <div className="flex items-center space-x-2">
            <UserPlus className="w-5 h-5 text-primary-600" />
            <h3 className="text-base font-bold text-slate-900">
              Share Board: {boardTitle}
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Alerts */}
        {error && (
          <div className="mb-4 text-2xs text-red-700 bg-red-50 p-2.5 rounded border border-red-200 flex items-start space-x-1.5">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 text-2xs text-emerald-700 bg-emerald-50 p-2.5 rounded border border-emerald-200 flex items-start space-x-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        {/* Invite section: Only available for Owner */}
        {isOwner && (
          <form onSubmit={handleInvite} className="mb-6 space-y-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200/50">
            <h4 className="text-2xs font-bold text-slate-400 uppercase tracking-wider">Invite Collaborator</h4>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-grow">
                <Input
                  id="shareEmail"
                  type="email"
                  placeholder="collaborator@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  icon={Mail}
                  required
                  className="bg-white"
                />
              </div>
              <div className="w-full sm:w-32 shrink-0">
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-lg border border-slate-205 text-xs text-slate-700 bg-white p-2.5 focus:outline-none focus:ring-1 focus:ring-primary-500 font-semibold shadow-xs"
                >
                  <option value="Viewer">Viewer</option>
                  <option value="Editor">Editor</option>
                  <option value="Owner">Owner</option>
                </select>
              </div>
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                className="text-xs font-bold shrink-0 shadow-xs h-[38px] mt-1.5"
              >
                Send
              </Button>
            </div>
          </form>
        )}

        {/* Collaborators List */}
        <div>
          <h4 className="text-2xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">
            Collaborators ({members.length})
          </h4>
          <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-1">
            {members.map((member) => (
              <div key={member.id || member.userId} className="flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center space-x-3 min-w-0">
                  <div className="relative">
                    <img 
                      src={member.userAvatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${member.userName}`}
                      alt={member.userName} 
                      className="w-8 h-8 rounded-full bg-slate-100 object-cover border border-slate-100 shadow-2xs"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center space-x-1.5">
                      <span className="font-bold text-slate-800 truncate">{member.userName}</span>
                      {member.role === 'Owner' && (
                        <span className="bg-amber-50 text-amber-600 text-[8px] font-extrabold px-1 py-0.2 rounded-full uppercase flex items-center border border-amber-100">
                          <Shield className="w-2 h-2 mr-0.5" />
                          Owner
                        </span>
                      )}
                    </div>
                    <p className="text-slate-400 text-3xs font-semibold truncate leading-none mt-0.5">{member.userEmail}</p>
                  </div>
                </div>

                {/* Actions: Owner can edit/delete roles of other members */}
                <div className="shrink-0 flex items-center space-x-2">
                  {isOwner && member.role !== 'Owner' && member.userId !== user?.id ? (
                    <>
                      <select
                        value={member.role}
                        disabled={actionLoading === member.userId}
                        onChange={(e) => handleUpdateRole(member.userId, e.target.value)}
                        className="rounded border border-slate-200 text-[10px] p-1 bg-white focus:outline-none cursor-pointer"
                      >
                        <option value="Viewer">Viewer</option>
                        <option value="Editor">Editor</option>
                        <option value="Owner">Owner</option>
                      </select>
                      <button
                        onClick={() => handleRemoveMember(member.userId)}
                        disabled={actionLoading === member.userId}
                        className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"
                        title="Remove member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <span className="text-slate-400 text-2xs font-semibold uppercase">{member.role}</span>
                  )}
                </div>
              </div>
            ))}

            {members.length === 0 && !loading && (
              <div className="text-center py-6 text-2xs text-slate-400 font-semibold border border-dashed border-slate-200 rounded-lg">
                No active collaborators.
              </div>
            )}
          </div>
        </div>

      </Card>
    </div>
  );
};

export default ShareBoardModal;
