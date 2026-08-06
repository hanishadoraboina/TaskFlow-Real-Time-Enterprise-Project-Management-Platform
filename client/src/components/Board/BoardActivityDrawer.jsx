import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  History, 
  Search, 
  MessageSquare, 
  Plus, 
  ArrowRight, 
  Edit, 
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import { activityService } from '../../services/activityService';

const BoardActivityDrawer = ({ isOpen, onClose, boardId, boardTitle }) => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (isOpen && boardId) {
      const fetchActivities = async () => {
        try {
          setLoading(true);
          const res = await activityService.getBoardActivityLogs(boardId);
          const data = res.data?.data || res.data || [];
          setActivities(Array.isArray(data) ? data : []);
        } catch (e) {
          console.error("Failed to load board activities:", e);
        } finally {
          setLoading(false);
        }
      };
      fetchActivities();
    }
  }, [isOpen, boardId]);

  if (!isOpen) return null;

  // Filter activities dynamically based on search keyword
  const filteredActivities = activities.filter(act => 
    (act.text || '').toLowerCase().includes(search.toLowerCase()) ||
    (act.type || '').toLowerCase().includes(search.toLowerCase())
  );

  // Return corresponding icon component based on type
  const getActivityIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'comment':
        return <MessageSquare className="w-3.5 h-3.5 text-blue-500" />;
      case 'create':
        return <Plus className="w-3.5 h-3.5 text-emerald-500" />;
      case 'move':
        return <ArrowRight className="w-3.5 h-3.5 text-indigo-500" />;
      case 'edit':
        return <Edit className="w-3.5 h-3.5 text-amber-500" />;
      case 'invite':
        return <CheckCircle className="w-3.5 h-3.5 text-purple-500" />;
      default:
        return <HelpCircle className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end overflow-hidden">
      
      {/* Glass backdrop overlay click handler to close */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-300"
      />

      {/* Slide-over panel */}
      <div className="relative w-full max-w-md h-full bg-white shadow-2xl flex flex-col z-10 border-l border-slate-200">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="bg-slate-100 p-2 rounded-lg text-slate-650">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-800">Board Activity Log</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{boardTitle}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:bg-slate-50 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter search bar */}
        <div className="p-4 border-b border-slate-100 shrink-0 bg-slate-50/50">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Filter actions or members..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-205 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white"
            />
          </div>
        </div>

        {/* Activity feed area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 select-none">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-2 text-xs text-slate-400 font-semibold">
              <div className="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
              <span>Fetching activity timeline...</span>
            </div>
          ) : filteredActivities.length > 0 ? (
            filteredActivities.map((act) => (
              <div key={act.id} className="flex items-start space-x-3 text-xs">
                {/* Visual Icon Badge bubble */}
                <div className="bg-slate-50 border border-slate-150 p-2 rounded-lg shrink-0 mt-0.5 shadow-2xs">
                  {getActivityIcon(act.type)}
                </div>
                
                {/* Content */}
                <div className="flex-grow">
                  <p className="text-slate-700 font-medium leading-relaxed">{act.text}</p>
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mt-1">
                    {act.createdAt || "Just now"}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-slate-400 font-semibold text-2xs border border-dashed border-slate-150 rounded-xl">
              No matching activities logged yet.
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default BoardActivityDrawer;
