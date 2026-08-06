import React, { useState } from 'react';
import { Plus, Trash2, CheckSquare, Square, Check, X } from 'lucide-react';
import Button from '../Common/Button';

const ChecklistComponent = ({ task, onUpdateTask }) => {
  const [newItemText, setNewItemText] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const checklist = task.checklist || [];

  const totalItems = checklist.length;
  const completedItems = checklist.filter(item => item.isCompleted).length;
  const progressPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newItemText.trim()) return;

    const newItem = {
      id: `check-${Date.now()}`,
      text: newItemText.trim(),
      isCompleted: false
    };

    const updatedChecklist = [...checklist, newItem];
    onUpdateTask({ ...task, checklist: updatedChecklist });
    
    setNewItemText('');
    setIsAdding(false);
  };

  const handleToggleItem = (itemId) => {
    const updatedChecklist = checklist.map(item => {
      if (item.id === itemId) {
        return { ...item, isCompleted: !item.isCompleted };
      }
      return item;
    });

    onUpdateTask({ ...task, checklist: updatedChecklist });
  };

  const handleDeleteItem = (itemId) => {
    const updatedChecklist = checklist.filter(item => item.id !== itemId);
    onUpdateTask({ ...task, checklist: updatedChecklist });
  };

  return (
    <div className="space-y-4 select-none">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Task Checklist</h3>
        <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
          {completedItems} / {totalItems} Done ({progressPercent}%)
        </span>
      </div>

      {/* Progress Bar */}
      {totalItems > 0 && (
        <div className="w-full bg-slate-150 h-2 rounded-full overflow-hidden transition-all duration-300">
          <div 
            className="h-full bg-primary-650 rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      )}

      {/* Checklist List */}
      <div className="space-y-2.5">
        {checklist.map((item) => (
          <div 
            key={item.id} 
            className="flex items-start justify-between group p-2 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-colors"
          >
            <div className="flex items-start space-x-3.5 min-w-0">
              <button
                onClick={() => handleToggleItem(item.id)}
                className="text-slate-350 hover:text-primary-650 shrink-0 mt-0.5"
              >
                {item.isCompleted ? (
                  <CheckSquare className="w-4 h-4 text-primary-600" />
                ) : (
                  <Square className="w-4 h-4 text-slate-350" />
                )}
              </button>
              <span className={`text-xs font-semibold text-slate-700 break-all leading-normal ${item.isCompleted ? 'line-through text-slate-450' : ''}`}>
                {item.text}
              </span>
            </div>
            
            <button
              onClick={() => handleDeleteItem(item.id)}
              className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
              title="Delete subtask"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}

        {checklist.length === 0 && (
          <div className="text-center py-5 text-2xs text-slate-400 font-medium border border-dashed border-slate-200 rounded-lg bg-slate-55/30">
            No checklist items added.
          </div>
        )}
      </div>

      {/* Add Item form */}
      {!isAdding ? (
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center space-x-1.5 text-xs font-bold text-primary-650 hover:text-primary-750 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add checklist item</span>
        </button>
      ) : (
        <form onSubmit={handleAddItem} className="flex items-center space-x-2">
          <input
            type="text"
            placeholder="Subtask name..."
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            className="flex-grow rounded-lg border border-slate-200 text-xs px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white"
            required
            autoFocus
          />
          <button 
            type="submit" 
            className="p-1.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white shadow-sm shrink-0"
          >
            <Check className="w-4 h-4" />
          </button>
          <button 
            type="button" 
            onClick={() => setIsAdding(false)}
            className="p-1.5 rounded-lg border border-slate-250 text-slate-400 hover:bg-slate-50 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </form>
      )}

    </div>
  );
};

export default ChecklistComponent;
