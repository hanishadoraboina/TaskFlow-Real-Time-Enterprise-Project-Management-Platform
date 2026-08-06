import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Calendar, CheckCircle, CheckSquare } from 'lucide-react';
import PriorityBadge from './PriorityBadge';
import LabelBadge from './LabelBadge';
import UserAvatar from './UserAvatar';
import { getFullMediaUrl } from '../../utils/url';

const TaskCard = ({ task, index, onClick, onToggleComplete }) => {
  const { id, title, priority, dueDate, assigneeAvatar, assigneeName, labels = [], status, coverColor, coverImage, checklist = [] } = task;

  const isCompleted = status.toLowerCase() === 'done';

  const handleCheckboxClick = (e) => {
    e.stopPropagation(); // Avoid triggering open task detail modal
    onToggleComplete(id, status);
  };

  // Calculate checklist progress
  const totalSubtasks = checklist.length;
  const completedSubtasks = checklist.filter(item => item.isCompleted || item.completed).length;
  const progressPercent = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  const getAbsoluteCoverImageUrl = (url) => {
    return getFullMediaUrl(url);
  };

  return (
    <Draggable draggableId={id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={onClick}
          className={`
            bg-white rounded-lg border border-slate-200/60 shadow-sm overflow-hidden
            hover:shadow-md cursor-grab active:cursor-grabbing hover:border-primary-300 
            transition-all duration-200 select-none
            ${snapshot.isDragging ? 'shadow-lg rotate-1 border-primary-500 scale-[1.02] bg-blue-50/5' : ''}
          `}
        >
          {/* Card Cover (flush at top) */}
          {coverImage ? (
            <div 
              className="h-28 w-full bg-cover bg-center shrink-0 border-b border-slate-100"
              style={{ backgroundImage: `url(${getAbsoluteCoverImageUrl(coverImage)})` }}
            />
          ) : coverColor ? (
            <div className={`h-8 w-full shrink-0 border-b border-slate-100/50 ${coverColor}`} />
          ) : null}

          {/* Card Content body */}
          <div className="p-3.5">
            {/* Tags list & Checkbox */}
            <div className="flex items-start justify-between mb-2">
              <div className="flex flex-wrap gap-1 max-w-[80%]">
                {labels.map((lbl, idx) => (
                  <LabelBadge key={idx} label={lbl} />
                ))}
              </div>

              {/* Checkbox status indicator */}
              <button
                onClick={handleCheckboxClick}
                className="text-slate-300 hover:text-primary-600 transition-colors cursor-pointer shrink-0"
                title={isCompleted ? 'Mark Pending' : 'Mark Complete'}
              >
                <CheckCircle className={`w-4 h-4 ${isCompleted ? 'fill-emerald-500 stroke-emerald-500 text-white' : 'hover:stroke-primary-500'}`} />
              </button>
            </div>

            {/* Task Title */}
            <h4 className={`text-xs font-bold text-slate-800 leading-relaxed mb-2 break-words ${isCompleted ? 'line-through text-slate-400' : ''}`}>
              {title}
            </h4>

            {/* Checklist Progress Bar */}
            {totalSubtasks > 0 && (
              <div className="mt-2.5 mb-3">
                <div className="flex items-center justify-between text-[9px] text-slate-400 font-bold mb-1">
                  <span className="flex items-center gap-1.5">
                    <CheckSquare className="w-3.5 h-3.5 text-slate-350" />
                    <span>{completedSubtasks}/{totalSubtasks} Subtasks</span>
                  </span>
                  <span>{progressPercent}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            )}

            {/* Footer controls: Deadline, priority and avatar */}
            <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 text-[10px] text-slate-400 font-medium">
              <div className="flex items-center space-x-2">
                <PriorityBadge priority={priority} />
                
                {dueDate && dueDate !== 'No due date' && (() => {
                  const due = new Date(dueDate);
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  due.setHours(0, 0, 0, 0);
                  
                  const isOverdue = due < today && !isCompleted;
                  const isDueSoon = !isCompleted && !isOverdue && (due.getTime() - today.getTime() <= 86400000);
                  
                  let highlightClass = "text-slate-400";
                  if (isOverdue) highlightClass = "text-red-600 font-extrabold bg-red-50 px-1.5 py-0.5 rounded";
                  else if (isDueSoon) highlightClass = "text-amber-600 font-extrabold bg-amber-50 px-1.5 py-0.5 rounded";

                  return (
                    <span className={`flex items-center ${highlightClass}`}>
                      <Calendar className="w-3 h-3 text-current mr-0.5 shrink-0" />
                      <span>{dueDate}</span>
                    </span>
                  );
                })()}
              </div>

              <UserAvatar 
                src={assigneeAvatar} 
                name={assigneeName || 'Unassigned'} 
                size="xs" 
              />
            </div>
          </div>

        </div>
      )}
    </Draggable>
  );
};

export default TaskCard;
