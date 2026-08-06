import React, { useState, useEffect } from 'react';
import { X, Save, Plus } from 'lucide-react';
import Card from '../Common/Card';
import Button from '../Common/Button';
import Input from '../Common/Input';

const colorPresets = [
  { name: 'Blue', class: 'bg-blue-600', hoverClass: 'hover:bg-blue-700' },
  { name: 'Indigo', class: 'bg-indigo-600', hoverClass: 'hover:bg-indigo-700' },
  { name: 'Purple', class: 'bg-purple-600', hoverClass: 'hover:bg-purple-700' },
  { name: 'Green', class: 'bg-emerald-600', hoverClass: 'hover:bg-emerald-700' },
  { name: 'Red', class: 'bg-rose-600', hoverClass: 'hover:bg-rose-700' },
  { name: 'Slate', class: 'bg-slate-800', hoverClass: 'hover:bg-slate-900' }
];

const templateOptions = [
  { id: 'scrum', name: 'Scrum Sprint', desc: 'Backlog, To Do, In Progress, Review, Done' },
  { id: 'software', name: 'Software Project', desc: 'Backlog, In Dev, Testing, Released' },
  { id: 'personal', name: 'Personal Tasks', desc: 'Daily To-Do, Urgent, Later, Completed' },
  { id: 'hr', name: 'HR Hiring', desc: 'Openings, Technical stage, Offer, Onboarded' },
  { id: 'marketing', name: 'Marketing Campaign', desc: 'Brainstorm, Content, Review, Scheduled' }
];

const CreateBoardModal = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  board = null, 
  workspaces = [], 
  defaultWorkspaceId = null 
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [bgColor, setBgColor] = useState('bg-blue-600');
  const [visibility, setVisibility] = useState('Private');
  const [workspaceId, setWorkspaceId] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [error, setError] = useState('');

  // Sync state if editing a board
  useEffect(() => {
    if (board) {
      setName(board.name || board.title || '');
      setDescription(board.description || '');
      setBgColor(board.bgColor || board.background_color || 'bg-blue-600');
      setVisibility(board.visibility || 'Private');
      setWorkspaceId(board.workspace_id || board.workspace || '');
      setSelectedTemplate(null);
    } else {
      setName('');
      setDescription('');
      setBgColor('bg-blue-600');
      setVisibility('Private');
      setWorkspaceId(defaultWorkspaceId || (workspaces.length > 0 ? workspaces[0].id : ''));
      setSelectedTemplate(null);
    }
    setError('');
  }, [board, isOpen, workspaces, defaultWorkspaceId]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Board Name is required');
      return;
    }

    if (!workspaceId) {
      setError('A workspace must be selected to create a board.');
      return;
    }

    onSubmit({
      name: name.trim(),
      title: name.trim(),
      description: description.trim(),
      bgColor,
      background_color: bgColor,
      visibility,
      workspace_id: workspaceId,
      workspace: workspaceId,
      template: selectedTemplate
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <Card className="w-full max-w-md shadow-2xl p-6 bg-white animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-4">
          <h3 className="text-lg font-bold text-slate-900">
            {board ? 'Edit Kanban Board' : 'Create New Board'}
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
          
          {/* Workspace Selector dropdown */}
          {workspaces.length > 0 && !board && (
            <div>
              <label htmlFor="workspaceSelect" className="block text-sm font-medium text-slate-700 mb-1.5">
                Workspace
              </label>
              <select
                id="workspaceSelect"
                className="block w-full rounded-lg border border-slate-200 text-slate-900 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 hover:border-slate-300 bg-white shadow-sm p-3 text-sm focus:outline-none"
                value={workspaceId}
                onChange={(e) => setWorkspaceId(e.target.value)}
                required
              >
                <option value="" disabled>Select a Workspace...</option>
                {workspaces.map((ws) => (
                  <option key={ws.id} value={ws.id}>
                    {ws.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <Input
            id="boardName"
            label="Board Name"
            placeholder="e.g. Q3 Release Roadmap"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <div>
            <label htmlFor="boardDesc" className="block text-sm font-medium text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              id="boardDesc"
              rows="3"
              className="block w-full rounded-lg border border-slate-200 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 hover:border-slate-300 bg-white shadow-sm p-3 text-sm focus:outline-none"
              placeholder="Provide a brief summary of the board goals..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Template Selection */}
          {!board && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Board Template (Optional)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedTemplate(null)}
                  className={`
                    text-left border rounded-lg p-2.5 transition-all text-xs
                    ${selectedTemplate === null 
                      ? 'border-primary-500 bg-blue-50/20 ring-1 ring-primary-500 font-bold text-primary-700' 
                      : 'border-slate-200 hover:bg-slate-50 text-slate-650'}
                  `}
                >
                  <span className="block font-bold">Blank Board</span>
                  <span className="block text-[10px] text-slate-400 font-normal mt-0.5">Start fresh from scratch</span>
                </button>
                {templateOptions.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setSelectedTemplate(tpl.id);
                      if (!name) {
                        setName(tpl.name);
                      }
                    }}
                    className={`
                      text-left border rounded-lg p-2.5 transition-all text-xs
                      ${selectedTemplate === tpl.id 
                        ? 'border-primary-500 bg-blue-50/20 ring-1 ring-primary-500 font-bold text-primary-700' 
                        : 'border-slate-200 hover:bg-slate-50 text-slate-650'}
                    `}
                  >
                    <span className="block font-bold">{tpl.name}</span>
                    <span className="block text-[10px] text-slate-400 font-normal mt-0.5 truncate">{tpl.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Preset Background Colors Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Background Color</label>
            <div className="flex flex-wrap gap-2.5">
              {colorPresets.map((color) => (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => setBgColor(color.class)}
                  className={`
                    w-8 h-8 rounded-full border-2 transition-all duration-150 flex items-center justify-center
                    ${color.class} ${color.hoverClass}
                    ${bgColor === color.class ? 'border-primary-500 scale-110 ring-2 ring-primary-300' : 'border-transparent'}
                  `}
                  title={color.name}
                >
                  {bgColor === color.class && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Visibility Options */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Visibility</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { name: 'Private', desc: 'Only you can see this board' },
                { name: 'Team', desc: 'All workspace members can access' }
              ].map((option) => (
                <label
                  key={option.name}
                  className={`
                    border rounded-lg p-3 flex flex-col cursor-pointer transition-all duration-150 select-none
                    ${visibility === option.name 
                      ? 'border-primary-500 bg-blue-50/20 ring-1 ring-primary-500' 
                      : 'border-slate-200 hover:bg-slate-50'}
                  `}
                >
                  <input
                    type="radio"
                    name="visibility"
                    value={option.name}
                    checked={visibility === option.name}
                    onChange={() => setVisibility(option.name)}
                    className="sr-only"
                  />
                  <span className="text-xs font-bold text-slate-800">{option.name}</span>
                  <span className="text-3xs text-slate-400 mt-1 leading-snug">{option.desc}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-100 mt-6">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              variant="primary" 
              icon={board ? Save : Plus}
            >
              {board ? 'Save Changes' : 'Create Board'}
            </Button>
          </div>
        </form>

      </Card>
    </div>
  );
};

export default CreateBoardModal;
