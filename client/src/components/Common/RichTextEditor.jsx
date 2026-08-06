import React, { useRef, useEffect, useState } from 'react';
import { 
  Bold, 
  Italic, 
  Code, 
  List, 
  Link as LinkIcon, 
  Image as ImageIcon,
  Heading1,
  Heading2,
  Check
} from 'lucide-react';

const RichTextEditor = ({ value, onChange, placeholder = "Add a detailed description..." }) => {
  const editorRef = useRef(null);
  const [isFocused, setIsFocused] = useState(false);

  // Sync value from parent once on load
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, []);

  const handleInput = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      onChange(html === '<br>' ? '' : html);
    }
  };

  const executeCommand = (command, value = null) => {
    document.execCommand(command, false, value);
    handleInput();
  };

  const addLink = () => {
    const url = prompt("Enter the URL:");
    if (url) {
      executeCommand("createLink", url);
    }
  };

  const addImage = () => {
    const url = prompt("Enter the image URL:");
    if (url) {
      executeCommand("insertImage", url);
    }
  };

  const addCodeBlock = () => {
    const selection = window.getSelection();
    if (!selection.rangeCount) return;
    
    const range = selection.getRangeAt(0);
    const selectedText = range.toString();
    
    if (selectedText) {
      const codeElement = document.createElement("code");
      codeElement.className = "bg-slate-100 dark:bg-slate-800 text-red-500 px-1 py-0.5 rounded font-mono text-xs";
      codeElement.textContent = selectedText;
      
      range.deleteContents();
      range.insertNode(codeElement);
      handleInput();
    } else {
      executeCommand("insertHTML", "<code class='bg-slate-100 dark:bg-slate-800 text-red-500 px-1 py-0.5 rounded font-mono text-xs'>code</code>");
    }
  };

  return (
    <div className={`border rounded-xl overflow-hidden transition-all duration-200 bg-white ${
      isFocused ? 'border-primary-500 ring-1 ring-primary-500' : 'border-slate-205'
    }`}>
      {/* Formatting Toolbar */}
      <div className="bg-slate-50 border-b border-slate-205 p-1.5 flex flex-wrap gap-1 items-center shrink-0">
        <button
          type="button"
          onClick={() => executeCommand('bold')}
          className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 hover:text-slate-850 transition-colors"
          title="Bold"
        >
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => executeCommand('italic')}
          className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 hover:text-slate-850 transition-colors"
          title="Italic"
        >
          <Italic className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => executeCommand('formatBlock', '<h1>')}
          className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 hover:text-slate-850 transition-colors font-black text-xs"
          title="Heading 1"
        >
          <Heading1 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => executeCommand('formatBlock', '<h2>')}
          className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 hover:text-slate-850 transition-colors font-black text-xs"
          title="Heading 2"
        >
          <Heading2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={addCodeBlock}
          className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 hover:text-slate-850 transition-colors"
          title="Code Block"
        >
          <Code className="w-3.5 h-3.5" />
        </button>
        <div className="w-[1px] h-4 bg-slate-250 mx-1" />
        <button
          type="button"
          onClick={() => executeCommand('insertUnorderedList')}
          className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 hover:text-slate-850 transition-colors"
          title="Bullet List"
        >
          <List className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={addLink}
          className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 hover:text-slate-850 transition-colors"
          title="Insert Link"
        >
          <LinkIcon className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={addImage}
          className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-600 hover:text-slate-850 transition-colors"
          title="Insert Image"
        >
          <ImageIcon className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Editor Content Area */}
      <div 
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        onFocus={() => setIsFocused(true)}
        onBlur={() => {
          setIsFocused(false);
          handleInput();
        }}
        className="p-4 min-h-[120px] max-h-[300px] overflow-y-auto text-xs sm:text-sm text-slate-800 focus:outline-none leading-relaxed prose prose-sm max-w-none prose-slate"
        placeholder={placeholder}
        style={{ wordBreak: 'break-word' }}
      />
    </div>
  );
};

export default RichTextEditor;
