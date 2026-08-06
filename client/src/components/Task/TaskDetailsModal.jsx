import React, { useState } from 'react';
import { X, Calendar, User, Tag, Layout, Edit, Trash2, CheckSquare, Square, History, MessageSquare, Paperclip, CheckSquare2, AlertTriangle, Clock } from 'lucide-react';
import Card from '../Common/Card';
import Button from '../Common/Button';
import PriorityBadge from './PriorityBadge';
import LabelBadge from './LabelBadge';
import UserAvatar from './UserAvatar';

// Subcomponents
import ChecklistComponent from '../Checklist/ChecklistComponent';
import AttachmentCard from '../Attachments/AttachmentCard';
import CommentsSection from '../Comments/CommentsSection';
import ActivityTimeline from '../Activity/ActivityTimeline';
import { activityService } from '../../services/activityService';
import { taskService } from '../../services/taskService';
import { getFullMediaUrl } from '../../utils/url';

const UNSPLASH_PRESETS = [
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1472214222541-d510753a4907?w=400&auto=format&fit=crop'
];

const COLOR_PRESETS = [
  { class: 'bg-blue-500', name: 'Blue' },
  { class: 'bg-emerald-500', name: 'Emerald' },
  { class: 'bg-amber-500', name: 'Amber' },
  { class: 'bg-red-500', name: 'Red' },
  { class: 'bg-purple-500', name: 'Purple' },
  { class: 'bg-pink-500', name: 'Pink' },
  { class: 'bg-indigo-500', name: 'Indigo' },
  { class: 'bg-slate-700', name: 'Dark Slate' }
];

const TaskDetailsModal = ({ 
  isOpen, 
  onClose, 
  task, 
  onEdit, 
  onDelete, 
  onToggleComplete,
  onUpdateTask
}) => {
  const [activityRefreshTrigger, setActivityRefreshTrigger] = useState(0);

  if (!isOpen || !task) return null;

  const { id, title, description, priority, dueDate, assigneeName, assigneeAvatar, labels = [], status, coverColor, coverImage } = task;

  const isCompleted = status.toLowerCase() === 'done';

  const handleUpdateChecklistOrAttachments = (updatedTask) => {
    onUpdateTask(updatedTask);
    // Increment refresh trigger to reload activities log
    setActivityRefreshTrigger(prev => prev + 1);
  };

  const handleUpdateDueDate = async (newDate) => {
    try {
      const res = await taskService.updateTask(id, { dueDate: newDate });
      const updatedTask = res.data?.data || res.data || { ...task, dueDate: newDate };
      onUpdateTask(updatedTask);
      
      // Log activity
      await activityService.createActivityLog(id, `changed due date to ${newDate}`, 'edit');
      setActivityRefreshTrigger(prev => prev + 1);
    } catch (err) {
      console.error("Failed to update task due date:", err);
    }
  };

  const handleUpdateCover = async (color, image) => {
    try {
      const res = await taskService.updateTask(id, { coverColor: color, coverImage: image });
      const updatedTask = res.data?.data || res.data || { ...task, coverColor: color, coverImage: image };
      onUpdateTask(updatedTask);
      
      // Log activity
      await activityService.createActivityLog(id, `changed card cover`, 'edit');
      setActivityRefreshTrigger(prev => prev + 1);
    } catch (err) {
      console.error("Failed to update task cover:", err);
    }
  };

  const handleCreateActivityFromComments = async (text, type) => {
    try {
      await activityService.createActivityLog(id, `Alex Mercer ${text}`, type);
      setActivityRefreshTrigger(prev => prev + 1);
    } catch (e) {
      console.error('Failed to log comment activity:', e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity overflow-y-auto">
      <Card className="w-full max-w-4xl shadow-2xl p-6 bg-white animate-in zoom-in-95 duration-200 my-8 overflow-hidden">
        
        {/* Cover Header Flush */}
        {coverImage ? (
          <div 
            className="h-44 w-full bg-cover bg-center -mx-6 -mt-6 mb-5 border-b border-slate-100 rounded-t-xl"
            style={{ backgroundImage: `url(${getFullMediaUrl(coverImage)})` }}
          />
        ) : coverColor ? (
          <div className={`h-12 w-full -mx-6 -mt-6 mb-5 border-b border-slate-100/50 rounded-t-xl ${coverColor}`} />
        ) : null}
        
        {/* Header close button & title metadata */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-5">
          <div className="flex items-center space-x-2">
            <Layout className="w-4 h-4 text-slate-400" />
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Task details & collaboration</span>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-650"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Task Title Area */}
        <div className="flex items-start space-x-3.5 mb-6">
          <button
            onClick={() => onToggleComplete(id, status)}
            className="text-slate-350 hover:text-primary-650 transition-colors mt-1"
            title={isCompleted ? 'Mark Pending' : 'Mark Complete'}
          >
            {isCompleted ? (
              <CheckSquare className="w-6 h-6 text-emerald-500 fill-emerald-50" />
            ) : (
              <Square className="w-6 h-6 text-slate-300 hover:text-primary-500" />
            )}
          </button>
          
          <div className="flex-1 min-w-0">
            <h2 className={`text-lg sm:text-xl font-extrabold text-slate-900 leading-snug break-words ${isCompleted ? 'line-through text-slate-400' : ''}`}>
              {title}
            </h2>
            <div className="flex items-center space-x-2 mt-1.5 flex-wrap gap-y-1">
              <span className="text-3xs text-slate-400 font-semibold uppercase">Column:</span>
              <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                {status}
              </span>
              <PriorityBadge priority={priority} />
            </div>
          </div>
        </div>

        {/* Overdue / Due Soon Reminders Banner */}
        {(() => {
          if (!dueDate || dueDate === 'No due date' || isCompleted) return null;
          const due = new Date(dueDate);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          due.setHours(0, 0, 0, 0);
          
          const isOverdue = due < today;
          const isDueSoon = !isOverdue && (due.getTime() - today.getTime() <= 86400000);

          if (isOverdue) {
            return (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-2 text-xs text-red-700 font-medium">
                <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                <span>This card is overdue! Please complete the task as soon as possible.</span>
              </div>
            );
          }
          if (isDueSoon) {
            return (
              <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center space-x-2 text-xs text-amber-700 font-medium">
                <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Due soon: This card is scheduled for completion within the next 24 hours.</span>
              </div>
            );
          }
          return null;
        })()}

        {/* Split Screen Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start max-h-[60vh] overflow-y-auto pr-1">
          
          {/* LEFT SIDE PANEL (Details, Checklist, Attachments) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Description Card */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Description</h3>
              <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-100 min-h-[60px]">
                {description ? (
                  <div 
                    className="text-xs sm:text-sm text-slate-650 leading-relaxed prose prose-sm max-w-none dark:text-slate-300"
                    dangerouslySetInnerHTML={{ __html: description }}
                  />
                ) : (
                  <p className="text-xs sm:text-sm text-slate-400 italic">No details provided.</p>
                )}
              </div>
            </div>

            {/* Properties summary card */}
            <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-100 grid grid-cols-2 gap-4">
              {/* Member */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center">
                  <User className="w-3.5 h-3.5 mr-1 text-slate-350" />
                  <span>Assignee</span>
                </span>
                <div className="flex items-center space-x-2">
                  <UserAvatar src={assigneeAvatar} name={assigneeName} size="xs" />
                  <span className="text-xs font-bold text-slate-700">{assigneeName || 'Unassigned'}</span>
                </div>
              </div>

              {/* Due Date */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center">
                  <Calendar className="w-3.5 h-3.5 mr-1 text-slate-350" />
                  <span>Due Date</span>
                </span>
                <input
                  type="date"
                  value={dueDate && dueDate !== 'No due date' ? new Date(dueDate).toISOString().split('T')[0] : ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    const formatted = val 
                      ? new Date(val).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) 
                      : 'No due date';
                    handleUpdateDueDate(formatted);
                  }}
                  className="w-full text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-lg px-2.5 py-1 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Card Cover Editor Section */}
            <div className="space-y-3 p-4 bg-slate-50/50 border border-slate-100 rounded-xl">
              <h3 className="text-xs font-bold text-slate-550 uppercase tracking-wider flex items-center gap-1.5">
                <Paperclip className="w-3.5 h-3.5 text-slate-400 rotate-90" />
                <span>Card Cover</span>
              </h3>
              
              <div className="space-y-4">
                {/* Colors */}
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block mb-2 uppercase">Color Presets</span>
                  <div className="flex flex-wrap gap-2">
                    <button 
                      onClick={() => handleUpdateCover(null, null)}
                      className="w-6 h-6 rounded-full border border-slate-300 flex items-center justify-center text-xs text-slate-500 bg-white hover:bg-slate-50 font-bold"
                      title="Clear Cover"
                    >
                      ✕
                    </button>
                    {COLOR_PRESETS.map((col) => (
                      <button
                        key={col.class}
                        onClick={() => handleUpdateCover(col.class, null)}
                        className={`w-6 h-6 rounded-full ${col.class} border border-black/5 hover:scale-110 transition-transform ${coverColor === col.class && 'ring-2 ring-primary-500 ring-offset-1'}`}
                        title={col.name}
                      />
                    ))}
                  </div>
                </div>

                {/* Unsplash */}
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block mb-2 uppercase">Unsplash Preset Images</span>
                  <div className="grid grid-cols-6 gap-2">
                    {UNSPLASH_PRESETS.map((imgUrl, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleUpdateCover(null, imgUrl)}
                        className={`h-10 rounded-md bg-cover bg-center border border-black/5 hover:scale-105 transition-transform ${coverImage === imgUrl && 'ring-2 ring-primary-500 ring-offset-1'}`}
                        style={{ backgroundImage: `url(${imgUrl})` }}
                      />
                    ))}
                  </div>
                </div>

                {/* Uploaded attachments cover options */}
                {task.attachments && task.attachments.filter(a => a.fileType === 'Image').length > 0 && (
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 block mb-2 uppercase">From Uploaded attachments</span>
                    <div className="grid grid-cols-4 gap-2">
                      {task.attachments.filter(a => a.fileType === 'Image').map((file) => {
                        const url = getFullMediaUrl(file.url);
                        return (
                          <button
                            key={file.id}
                            onClick={() => handleUpdateCover(null, file.url)}
                            className={`h-12 rounded-md bg-cover bg-center border border-black/5 hover:scale-105 transition-transform ${coverImage === file.url && 'ring-2 ring-primary-500 ring-offset-1'}`}
                            style={{ backgroundImage: `url(${url})` }}
                            title={file.fileName}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Checklist component */}
            <div className="pt-4 border-t border-slate-100">
              <ChecklistComponent task={task} onUpdateTask={handleUpdateChecklistOrAttachments} />
            </div>

            {/* Attachments component */}
            <div className="pt-4 border-t border-slate-100">
              <AttachmentCard task={task} onUpdateTask={handleUpdateChecklistOrAttachments} />
            </div>

          </div>

          {/* RIGHT SIDE PANEL (Comments, Activity history timeline) */}
          <div className="lg:col-span-5 space-y-6 lg:border-l lg:border-slate-100 lg:pl-6">
            
            {/* Comments input and list */}
            <div>
              <CommentsSection taskId={id} onAddActivity={handleCreateActivityFromComments} />
            </div>

            {/* Activity History Logs */}
            <div className="pt-5 border-t border-slate-100">
              <ActivityTimeline taskId={id} refreshTrigger={activityRefreshTrigger} />
            </div>

          </div>

        </div>

        {/* Footer actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-5 border-t border-slate-100 mt-6 shrink-0">
          
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <Button
              variant="secondary"
              size="sm"
              onClick={onEdit}
              icon={Edit}
              className="w-full sm:w-auto text-xs font-bold"
            >
              Edit Details
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onDelete}
              icon={Trash2}
              className="w-full sm:w-auto text-xs font-bold text-red-500 hover:bg-red-50 hover:text-red-650 border-transparent"
            >
              Delete Card
            </Button>
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
            <Button
              variant={isCompleted ? 'secondary' : 'primary'}
              size="sm"
              onClick={() => onToggleComplete(id, status)}
              className="w-full sm:w-auto text-xs font-bold shadow-sm"
            >
              {isCompleted ? 'Mark Active' : 'Mark Complete'}
            </Button>
          </div>

        </div>

      </Card>
    </div>
  );
};

export default TaskDetailsModal;
