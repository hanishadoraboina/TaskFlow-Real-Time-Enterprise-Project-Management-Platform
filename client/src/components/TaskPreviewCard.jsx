import React from 'react';
import { Calendar, AlertCircle } from 'lucide-react';

const TaskPreviewCard = ({ task }) => {
  const { title, priority, dueDate, assigneeAvatar, labels = [] } = task;

  const priorityStyles = {
    High: 'bg-red-50 text-red-700 border-red-100',
    Medium: 'bg-amber-50 text-amber-700 border-amber-100',
    Low: 'bg-emerald-50 text-emerald-700 border-emerald-100'
  };

  return (
    <div className="bg-white p-3.5 rounded-lg border border-slate-200/60 shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing hover:border-primary-300 transition-all duration-200 group">
      {/* Upper Label Tags & Priority */}
      <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
        <div className="flex flex-wrap gap-1">
          {labels.map((label, index) => (
            <span 
              key={index} 
              className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-50/50 text-primary-700 border border-blue-100/50"
            >
              {label}
            </span>
          ))}
        </div>
        
        {/* Priority Badge */}
        <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold border ${priorityStyles[priority] || 'bg-slate-50 text-slate-600'}`}>
          {priority}
        </span>
      </div>

      {/* Task Title */}
      <h4 className="text-xs font-semibold text-slate-800 line-clamp-2 leading-relaxed group-hover:text-primary-700 transition-colors">
        {title}
      </h4>

      {/* Footer Info: Due Date & Assignee Avatar */}
      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100 text-[10px] text-slate-400 font-medium">
        <span className="flex items-center">
          <Calendar className="w-3 h-3 text-slate-300 mr-1 shrink-0" />
          <span>{dueDate}</span>
        </span>

        {assigneeAvatar && (
          <img 
            src={assigneeAvatar} 
            alt="Assignee Avatar" 
            className="w-5 h-5 rounded-full border border-slate-250 bg-slate-50 object-cover"
            title="Assigned Teammate"
          />
        )}
      </div>
    </div>
  );
};

export default TaskPreviewCard;
