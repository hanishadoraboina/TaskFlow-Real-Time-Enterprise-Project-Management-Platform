import React from 'react';
import { Link } from 'react-router-dom';
import { KanbanSquare, Edit, Trash2, ArrowRight, Eye, Users } from 'lucide-react';
import Card from '../Common/Card';
import Button from '../Common/Button';

const BoardCard = ({ board, onEdit, onDelete }) => {
  const { id, name, description, bgColor, visibility, updatedAt, listsCount = 0, tasksCount = 0, progress = 0 } = board;

  return (
    <Card hover={true} className="flex flex-col h-full border-slate-100 hover:border-slate-200">
      {/* Visual Header Block */}
      <div className={`h-3.5 ${bgColor} w-full`} />

      <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
        <div>
          {/* Tag labels */}
          <div className="flex items-center justify-between mb-2">
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
              visibility === 'Team' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-600'
            } flex items-center space-x-1`}>
              <Users className="w-2.5 h-2.5" />
              <span>{visibility}</span>
            </span>
            <span className="text-[10px] text-slate-400 font-medium">Updated {updatedAt}</span>
          </div>

          {/* Board Title */}
          <h3 className="text-base font-bold text-slate-900 group-hover:text-primary-600 line-clamp-1 leading-snug">
            {name}
          </h3>

          {/* Description */}
          <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
            {description || 'No description provided.'}
          </p>
        </div>

        {/* Stats Grid & Progress Bar */}
        <div className="space-y-3 pt-2">
          {/* Numbers */}
          <div className="grid grid-cols-2 gap-2 text-2xs font-semibold text-slate-500 uppercase tracking-wider">
            <div>
              <span className="block text-sm font-bold text-slate-800">{listsCount}</span>
              <span>Lists</span>
            </div>
            <div>
              <span className="block text-sm font-bold text-slate-800">{tasksCount}</span>
              <span>Tasks</span>
            </div>
          </div>

          {/* Progress Bar Container */}
          <div>
            <div className="flex items-center justify-between text-2xs text-slate-400 font-semibold mb-1">
              <span>PROGRESS</span>
              <span className="text-slate-700">{progress}%</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary-600 rounded-full transition-all duration-500" 
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-4">
          <Link to={`/board/${id}`} className="shrink-0">
            <Button
              variant="primary"
              size="sm"
              icon={ArrowRight}
              iconPosition="right"
              className="font-bold text-xs"
            >
              Open Board
            </Button>
          </Link>
          
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(board)}
              icon={Edit}
              className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 p-1.5 rounded-md"
              title="Edit Board"
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(id)}
              icon={Trash2}
              className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-md"
              title="Delete Board"
            />
          </div>
        </div>
      </div>
    </Card>
  );
};

export default BoardCard;
