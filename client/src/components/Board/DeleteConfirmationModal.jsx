import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import Card from '../Common/Card';
import Button from '../Common/Button';

const DeleteConfirmationModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title = 'Delete Item', 
  message = 'Are you sure you want to delete this item? This action cannot be undone.' 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <Card className="w-full max-w-sm shadow-2xl p-6 bg-white animate-in zoom-in-95 duration-200">
        
        {/* Header Close button */}
        <div className="flex items-center justify-between pb-2">
          <span className="text-sm font-bold text-slate-400">Confirmation Required</span>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Warning Body */}
        <div className="flex flex-col items-center text-center space-y-3.5 my-3">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500 leading-relaxed px-2">
            {message}
          </p>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-center space-x-3 pt-3.5 border-t border-slate-100 mt-5">
          <Button variant="secondary" onClick={onClose} className="w-full">
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={onConfirm} 
            icon={Trash2}
            className="w-full font-semibold shadow-md"
          >
            Delete
          </Button>
        </div>

      </Card>
    </div>
  );
};

export default DeleteConfirmationModal;
