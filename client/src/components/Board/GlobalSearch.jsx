import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, LayoutGrid, KanbanSquare, CheckSquare, Users, X } from 'lucide-react';
import { boardService } from '../../services/boardService';
import { taskService } from '../../services/taskService';

const GlobalSearch = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ boards: [], tasks: [], members: [] });
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const searchRef = useRef(null);

  useEffect(() => {
    // Click outside handler to dismiss dropdown
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults({ boards: [], tasks: [], members: [] });
      setIsOpen(false);
      return;
    }

    const performSearch = async () => {
      try {
        setLoading(true);
        const term = query.toLowerCase();

        // 1. Fetch Boards
        const boardsRes = await boardService.getBoards();
        const allBoards = boardsRes.data?.data || boardsRes.data || [];
        
        const matchedBoards = Array.isArray(allBoards) ? allBoards.filter(
          b => (b.name || b.title || '').toLowerCase().includes(term) || (b.description && b.description.toLowerCase().includes(term))
        ) : [];

        // 2. Fetch Tasks
        const tasksRes = await taskService.getTasks();
        const allTasks = tasksRes.data?.data || tasksRes.data || [];
        
        const matchedTasks = allTasks.filter(
          t => t.title.toLowerCase().includes(term) || (t.description && t.description.toLowerCase().includes(term))
        );

        // 3. Extract matching unique members
        const matchedMembersSet = new Set();
        allTasks.forEach(t => {
          if (t.assigneeName && t.assigneeName.toLowerCase().includes(term) && t.assigneeName !== 'Unassigned') {
            matchedMembersSet.add(JSON.stringify({
              name: t.assigneeName,
              avatar: t.assigneeAvatar,
              role: t.priority === 'High' ? 'Lead Designer' : 'Developer' // fallback mock role
            }));
          }
        });
        const matchedMembers = Array.from(matchedMembersSet).map(s => JSON.parse(s));

        setResults({
          boards: matchedBoards,
          tasks: matchedTasks,
          members: matchedMembers
        });
        setIsOpen(true);
      } catch (e) {
        console.error('Search query failure:', e);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(performSearch, 200);
    return () => clearTimeout(debounceTimer);
  }, [query]);

  const handleResultClick = (type, item) => {
    setQuery('');
    setIsOpen(false);

    if (type === 'board') {
      navigate(`/board/${item.id}`);
    } else if (type === 'task') {
      navigate(`/board/${item.boardId}`);
    } else if (type === 'member') {
      navigate(`/profile`);
    }
  };

  const hasResults = results.boards.length > 0 || results.tasks.length > 0 || results.members.length > 0;

  return (
    <div ref={searchRef} className="relative w-full max-w-sm sm:max-w-md select-none">
      {/* Search Input Box */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Global Search (Boards, Tasks, Members)..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim().length >= 2 && setIsOpen(true)}
          className="w-full pl-9 pr-8 py-2 bg-slate-100/70 border border-slate-200/50 hover:border-slate-350 focus:border-primary-500 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:bg-white transition-all shadow-2xs"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Results Dropdown Panel */}
      {isOpen && (
        <div className="absolute left-0 mt-2 w-full bg-white border border-slate-150 rounded-xl shadow-xl z-50 overflow-hidden divide-y divide-slate-100 max-h-[380px] overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-150 text-left">
          
          {loading && (
            <div className="p-4 text-center text-xs text-slate-400 font-medium">Searching records...</div>
          )}

          {!loading && !hasResults && (
            <div className="p-4 text-center text-xs text-slate-400 font-semibold">No results matching query.</div>
          )}

          {/* Boards Matches */}
          {results.boards.length > 0 && (
            <div className="p-3">
              <span className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1.5 flex items-center space-x-1">
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Boards ({results.boards.length})</span>
              </span>
              <div className="space-y-1">
                {results.boards.map(b => (
                  <button
                    key={b.id}
                    onClick={() => handleResultClick('board', b)}
                    className="w-full text-left p-2 rounded-lg hover:bg-slate-50 transition-colors block text-xs"
                  >
                    <span className="font-bold text-slate-850 block">{b.name}</span>
                    {b.description && (
                      <span className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">{b.description}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tasks Matches */}
          {results.tasks.length > 0 && (
            <div className="p-3">
              <span className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1.5 flex items-center space-x-1">
                <CheckSquare className="w-3.5 h-3.5" />
                <span>Tasks ({results.tasks.length})</span>
              </span>
              <div className="space-y-1">
                {results.tasks.map(t => (
                  <button
                    key={t.id}
                    onClick={() => handleResultClick('task', t)}
                    className="w-full text-left p-2 rounded-lg hover:bg-slate-50 transition-colors block text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-850 truncate">{t.title}</span>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 shrink-0">
                        {t.status}
                      </span>
                    </div>
                    {t.description && (
                      <span className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">{t.description}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Members Matches */}
          {results.members.length > 0 && (
            <div className="p-3">
              <span className="block text-[10px] font-bold text-slate-450 uppercase tracking-wider mb-1.5 flex items-center space-x-1">
                <Users className="w-3.5 h-3.5" />
                <span>Members ({results.members.length})</span>
              </span>
              <div className="space-y-1">
                {results.members.map((m, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleResultClick('member', m)}
                    className="w-full text-left p-2 rounded-lg hover:bg-slate-50 transition-colors flex items-center space-x-2.5 text-xs"
                  >
                    <img src={m.avatar} alt={m.name} className="w-6 h-6 rounded-full border border-slate-100 object-cover bg-slate-50" />
                    <div>
                      <span className="font-bold text-slate-800 block">{m.name}</span>
                      <span className="text-[10px] text-slate-400 font-semibold">{m.role}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default GlobalSearch;
