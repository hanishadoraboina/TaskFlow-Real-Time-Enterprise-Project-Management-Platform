import React, { useState, useEffect } from 'react';
import { X, Save, Plus } from 'lucide-react';
import Card from '../Common/Card';
import Button from '../Common/Button';
import Input from '../Common/Input';
import RichTextEditor from '../Common/RichTextEditor';

const mockMembers = [
  'Hanisha',
  'Jordan Smith',
  'Morgan Taylor',
  'Taylor Lee',
  'Riley Davis'
];

const priorityOptions = ['Low', 'Medium', 'High'];

const CreateTaskModal = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  task = null, 
  lists = [], 
  defaultListId = '' 
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');
  const [assigneeName, setAssigneeName] = useState('');
  const [labelsInput, setLabelsInput] = useState('');
  const [listId, setListId] = useState('');
  const [error, setError] = useState('');

  // Sync edits
  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setPriority(task.priority || 'Medium');
      
      // Convert display date back to YYYY-MM-DD for date input if possible
      try {
        if (task.dueDate && task.dueDate !== 'No due date') {
          const parsedDate = new Date(task.dueDate);
          if (!isNaN(parsedDate.getTime())) {
            const formatted = parsedDate.toISOString().split('T')[0];
            setDueDate(formatted);
          } else {
            setDueDate('');
          }
        } else {
          setDueDate('');
        }
      } catch (e) {
        setDueDate('');
      }

      setAssigneeName(task.assigneeName || '');
      setLabelsInput(task.labels ? task.labels.join(', ') : '');
      setListId(task.listId || defaultListId);
    } else {
      setTitle('');
      setDescription('');
      setPriority('Medium');
      setDueDate('');
      setAssigneeName('');
      setLabelsInput('');
      setListId(defaultListId);
    }
    setError('');
  }, [task, isOpen, defaultListId]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Task Title is required');
      return;
    }

    if (!listId) {
      setError('Task Status/Column is required');
      return;
    }

    // Process labels separated by comma
    const labels = labelsInput
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);

    // Format date for display
    let displayDate = 'No due date';
    if (dueDate) {
      const dateObj = new Date(dueDate);
      if (!isNaN(dateObj.getTime())) {
        displayDate = dateObj.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      }
    }

    // Find status name from listId
    const activeList = lists.find(l => l.id === listId);
    const status = activeList ? activeList.title : 'To Do';

    onSubmit({
      title,
      description,
      priority,
      dueDate: displayDate,
      assigneeName: assigneeName || 'Unassigned',
      labels,
      listId,
      status
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <Card className="w-full max-w-md shadow-2xl p-6 bg-white animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-4">
          <h3 className="text-lg font-bold text-slate-900">
            {task ? 'Edit Task Details' : 'Create New Task'}
          </h3>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 text-xs text-red-600 bg-red-50 p-2.5 rounded border border-red-100 flex items-center">
            <span>⚠️ {error}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="taskTitle"
            label="Task Title"
            placeholder="e.g. Design onboarding layout"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div>
            <label htmlFor="taskDesc" className="block text-sm font-medium text-slate-700 mb-1.5">
              Description
            </label>
            <RichTextEditor
              value={description}
              onChange={(val) => setDescription(val)}
              placeholder="Describe user stories, requirements, or dependencies..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Priority Select */}
            <div>
              <label htmlFor="taskPriority" className="block text-sm font-medium text-slate-700 mb-1.5">
                Priority
              </label>
              <select
                id="taskPriority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="block w-full rounded-lg border border-slate-200 text-sm p-2.5 bg-white shadow-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
              >
                {priorityOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* Due Date picker */}
            <div>
              <label htmlFor="taskDueDate" className="block text-sm font-medium text-slate-700 mb-1.5">
                Due Date
              </label>
              <input
                type="date"
                id="taskDueDate"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="block w-full rounded-lg border border-slate-200 text-sm p-2 bg-white shadow-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Assignee select */}
            <div>
              <label htmlFor="taskAssignee" className="block text-sm font-medium text-slate-700 mb-1.5">
                Assign Member
              </label>
              <select
                id="taskAssignee"
                value={assigneeName}
                onChange={(e) => setAssigneeName(e.target.value)}
                className="block w-full rounded-lg border border-slate-200 text-sm p-2.5 bg-white shadow-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
              >
                <option value="">Unassigned</option>
                {mockMembers.map(member => (
                  <option key={member} value={member}>{member}</option>
                ))}
              </select>
            </div>

            {/* List Column Status */}
            <div>
              <label htmlFor="taskList" className="block text-sm font-medium text-slate-700 mb-1.5">
                Column Status
              </label>
              <select
                id="taskList"
                value={listId}
                onChange={(e) => setListId(e.target.value)}
                className="block w-full rounded-lg border border-slate-200 text-sm p-2.5 bg-white shadow-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
                required
              >
                <option value="" disabled>Select Status</option>
                {lists.map(list => (
                  <option key={list.id} value={list.id}>{list.title}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Labels list input */}
          <Input
            id="taskLabels"
            label="Tags / Labels"
            placeholder="e.g. Design, Frontend, UI (separated by commas)"
            value={labelsInput}
            onChange={(e) => setLabelsInput(e.target.value)}
          />

          {/* Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-100 mt-6">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              variant="primary" 
              icon={task ? Save : Plus}
            >
              {task ? 'Save Changes' : 'Create Task'}
            </Button>
          </div>
        </form>

      </Card>
    </div>
  );
};

export default CreateTaskModal;
