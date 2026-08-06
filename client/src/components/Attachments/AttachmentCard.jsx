import React, { useRef, useState } from 'react';
import { Paperclip, Trash2, FileText, Image, FileCode, File, Clock, Loader2 } from 'lucide-react';
import { taskService } from '../../services/taskService';
import { getFullMediaUrl } from '../../utils/url';

const AttachmentCard = ({ task, onUpdateTask }) => {
  const attachments = task.attachments || [];
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const res = await taskService.uploadAttachment(task.id, file);
      const updatedTask = res.data?.data || res.data || task;
      onUpdateTask(updatedTask);
    } catch (err) {
      console.error("Failed to upload attachment:", err);
      alert("Failed to upload file. Please try again.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteAttachment = (attachId) => {
    const updatedAttachments = attachments.filter(a => a.id !== attachId);
    onUpdateTask({ ...task, attachments: updatedAttachments });
  };

  const getFileIcon = (type) => {
    const icons = {
      PDF: <FileText className="w-5 h-5 text-red-500 animate-pulse-subtle" />,
      Image: <Image className="w-5 h-5 text-blue-500" />,
      SQL: <FileCode className="w-5 h-5 text-indigo-500" />,
      JSON: <FileCode className="w-5 h-5 text-amber-500" />,
      DOC: <FileText className="w-5 h-5 text-blue-600" />
    };
    const key = String(type).toUpperCase();
    return icons[key] || <File className="w-5 h-5 text-slate-400" />;
  };

  const getAttachmentUrl = (file) => {
    if (!file.url || file.url === '#') return '#';
    return getFullMediaUrl(file.url);
  };

  return (
    <div className="space-y-4 select-none">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Attachments</h3>
        
        {/* Hidden file input */}
        <input 
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept=".pdf,.png,.jpg,.jpeg,.gif,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
        />

        <button
          onClick={handleUploadClick}
          disabled={uploading}
          className="flex items-center space-x-1 py-1.5 px-3 rounded-lg text-2xs font-bold text-primary-650 bg-primary-50 hover:bg-primary-100 transition-colors disabled:opacity-50"
        >
          {uploading ? (
            <>
              <Loader2 className="w-3 h-3 animate-spin text-primary-600" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <Paperclip className="w-3.5 h-3.5" />
              <span>Upload File</span>
            </>
          )}
        </button>
      </div>

      {/* Attachments List */}
      <div className="space-y-2.5">
        {attachments.map((file) => (
          <div 
            key={file.id} 
            className="flex items-center justify-between group p-3.5 rounded-xl border border-slate-200/50 hover:border-slate-350 hover:shadow-xs bg-white transition-all"
          >
            <div className="flex items-center space-x-3 min-w-0 flex-1">
              {getFileIcon(file.fileType)}
              <div className="truncate flex-1">
                {file.url && file.url !== '#' ? (
                  <a 
                    href={getAttachmentUrl(file)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-xs font-bold text-slate-800 hover:text-primary-600 hover:underline truncate"
                    title="Click to view/download attachment"
                  >
                    {file.fileName}
                  </a>
                ) : (
                  <span className="block text-xs font-bold text-slate-800 truncate" title={file.fileName}>
                    {file.fileName}
                  </span>
                )}
                <span className="text-[10px] text-slate-400 font-semibold flex items-center space-x-1.5 mt-0.5">
                  <span>{file.fileSize}</span>
                  <span>•</span>
                  <span className="flex items-center">
                    <Clock className="w-2.5 h-2.5 mr-0.5 text-slate-350" />
                    {file.uploadDate}
                  </span>
                </span>
              </div>
            </div>

            <button
              onClick={() => handleDeleteAttachment(file.id)}
              className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-md hover:bg-slate-50 shrink-0 ml-2"
              title="Delete attachment"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}

        {attachments.length === 0 && (
          <div className="text-center py-5 text-2xs text-slate-400 font-medium border border-dashed border-slate-200 rounded-lg bg-slate-55/30">
            No files attached to this card. Supports PDFs, Images, and Docs.
          </div>
        )}
      </div>
    </div>
  );
};

export default AttachmentCard;
