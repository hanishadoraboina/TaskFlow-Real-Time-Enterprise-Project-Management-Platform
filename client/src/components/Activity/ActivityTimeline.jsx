import React, { useState, useEffect } from 'react';
import { activityService } from '../../services/activityService';
import { 
  PlusCircle, 
  Edit3, 
  UserPlus, 
  ArrowRightCircle, 
  MessageSquare, 
  CheckCircle, 
  History, 
  Clock 
} from 'lucide-react';

const iconMap = {
  create: <PlusCircle className="w-4 h-4 text-emerald-600" />,
  edit: <Edit3 className="w-4 h-4 text-blue-600" />,
  assign: <UserPlus className="w-4 h-4 text-purple-600" />,
  move: <ArrowRightCircle className="w-4 h-4 text-amber-600" />,
  comment: <MessageSquare className="w-4 h-4 text-cyan-600" />,
  complete: <CheckCircle className="w-4 h-4 text-emerald-600" />
};

const bgMap = {
  create: 'bg-emerald-50 border-emerald-100',
  edit: 'bg-blue-50 border-blue-100',
  assign: 'bg-purple-50 border-purple-100',
  move: 'bg-amber-50 border-amber-100',
  comment: 'bg-cyan-50 border-cyan-100',
  complete: 'bg-emerald-50 border-emerald-100'
};

const ActivityTimeline = ({ taskId, refreshTrigger }) => {
  const [logs, setLogs] = useState([]);

  const fetchLogs = async () => {
    try {
      const res = await activityService.getActivityLogs(taskId);
      const activityData = res.data?.data || res.data || [];
      const arr = Array.isArray(activityData) ? activityData : [];
      // Sort newest first for visual timeline flow in UI (most recent on top)
      const sortedNewestFirst = [...arr].reverse();
      setLogs(sortedNewestFirst);
    } catch (e) {
      console.error('Failed to load activity logs:', e);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [taskId, refreshTrigger]);

  return (
    <div className="space-y-4 select-none">
      <div className="flex items-center space-x-2">
        <History className="w-4 h-4 text-slate-400 shrink-0" />
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Activity History</h3>
      </div>

      <div className="relative border-l-2 border-slate-100 pl-4 ml-3 space-y-4 max-h-[300px] overflow-y-auto pr-1">
        {logs.map((log) => (
          <div key={log.id} className="relative">
            {/* Circle Node Icon */}
            <span className={`
              absolute -left-7 top-0.5 flex items-center justify-center w-6.5 h-6.5 rounded-full border bg-white
              ${bgMap[log.type] || 'bg-slate-50 border-slate-150'}
            `}>
              {iconMap[log.type] || <History className="w-3.5 h-3.5 text-slate-500" />}
            </span>

            {/* Content text */}
            <div className="text-xs">
              <p className="text-slate-700 font-bold leading-normal">{log.text}</p>
              <span className="text-[10px] text-slate-400 font-semibold flex items-center mt-1">
                <Clock className="w-3 h-3 mr-0.5 text-slate-300" />
                {log.createdAt}
              </span>
            </div>
          </div>
        ))}

        {logs.length === 0 && (
          <div className="text-center py-5 text-2xs text-slate-400 font-medium border border-dashed border-slate-200 rounded-lg bg-slate-55/30 -ml-4 pl-4">
            No logged activities.
          </div>
        )}
      </div>

    </div>
  );
};

export default ActivityTimeline;
