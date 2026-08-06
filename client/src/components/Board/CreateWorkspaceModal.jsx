import React, { useState, useEffect } from 'react';
import { X, Save, Plus } from 'lucide-react';
import Card from '../Common/Card';
import Button from '../Common/Button';
import Input from '../Common/Input';

const CreateWorkspaceModal = ({ isOpen, onClose, onSubmit, workspace = null }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (workspace) {
      setName(workspace.name);
      setDescription(workspace.description || '');
    } else {
      setName('');
      setDescription('');
    }
    setError('');
  }, [workspace, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Workspace Name is required');
      return;
    }

    onSubmit({
      name: name.trim(),
      description: description.trim()
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity select-none">
      <Card className="w-full max-w-md shadow-2xl p-6 bg-white animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-4">
          <h3 className="text-lg font-bold text-slate-900">
            {workspace ? 'Edit Workspace' : 'Create New Workspace'}
          </h3>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 text-xs text-red-655 bg-red-50 p-2.5 rounded border border-red-100 flex items-center">
            <span>⚠️ {error}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="workspaceName"
            label="Workspace Name"
            placeholder="e.g. Internship Tasks, College Sync"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <div>
            <label htmlFor="workspaceDesc" className="block text-sm font-medium text-slate-700 mb-1.5">
              Description
            </label>
            <textarea
              id="workspaceDesc"
              rows="3"
              className="block w-full rounded-lg border border-slate-200 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 hover:border-slate-300 bg-white shadow-sm p-3 text-sm focus:outline-none"
              placeholder="Describe what this workspace covers..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-100 mt-6">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              variant="primary" 
              icon={workspace ? Save : Plus}
            >
              {workspace ? 'Save Changes' : 'Create Workspace'}
            </Button>
          </div>
        </form>

      </Card>
    </div>
  );
};

export default CreateWorkspaceModal;
