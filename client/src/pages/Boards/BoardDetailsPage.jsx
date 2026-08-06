import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { useAuth } from '../../context/AuthContext';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import { boardService } from '../../services/boardService';
import { taskService } from '../../services/taskService';
import { activityService } from '../../services/activityService';
import { notificationService } from '../../services/notificationService';
import { 
  Plus, 
  ChevronLeft, 
  MoreHorizontal, 
  Edit2, 
  Trash2, 
  Loader2, 
  Users, 
  Lock, 
  PlusCircle, 
  Check, 
  X,
  History
} from 'lucide-react';

import BoardActivityDrawer from '../../components/Board/BoardActivityDrawer';

import { getServerRootUrl } from '../../utils/url';

// Task Components
import TaskCard from '../../components/Task/TaskCard';
import CreateTaskModal from '../../components/Task/CreateTaskModal';
import TaskDetailsModal from '../../components/Task/TaskDetailsModal';
import TaskFilters from '../../components/Board/TaskFilters';
import DeleteConfirmationModal from '../../components/Board/DeleteConfirmationModal';
import Button from '../../components/Common/Button';
import ShareBoardModal from '../../components/Board/ShareBoardModal';

const BoardDetailsPage = () => {
  const { user } = useAuth();
  const { id: boardId } = useParams();
  const navigate = useNavigate();

  const [board, setBoard] = useState(null);
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);

  // Column option state
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [editingListId, setEditingListId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  // Add List Form state
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');

  // Delete Column state
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteListId, setDeleteListId] = useState(null);

  // Share Board state
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Board Activity log drawer state
  const [isActivityDrawerOpen, setIsActivityDrawerOpen] = useState(false);

  // Task Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [memberFilter, setMemberFilter] = useState('');
  const [labelFilter, setLabelFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  // Task Modals state
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [isDetailsTaskOpen, setIsDetailsTaskOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [defaultListId, setDefaultListId] = useState('');
  
  const [isDeleteTaskOpen, setIsDeleteTaskOpen] = useState(false);
  const [deleteTaskId, setDeleteTaskId] = useState(null);

  // Undo deletion states
  const [lastDeletedTask, setLastDeletedTask] = useState(null);
  const [showUndoToast, setShowUndoToast] = useState(false);
  const [undoCountdown, setUndoCountdown] = useState(5);

  // Sockets state
  const [cursors, setCursors] = useState({});
  const socketRef = useRef(null);
  const selectedTaskRef = useRef(null);
  const lastEmitRef = useRef(0);

  useEffect(() => {
    selectedTaskRef.current = selectedTask;
  }, [selectedTask]);

  const fetchLists = async () => {
    try {
      const listsRes = await boardService.getListsByBoardId(boardId);
      const listsData = listsRes.data?.data || listsRes.data || [];
      setLists(Array.isArray(listsData) ? listsData : []);
    } catch (e) {
      console.error('Failed to reload board lists silently:', e);
    }
  };

  useEffect(() => {
    const socket = io(getServerRootUrl(), {
      transports: ['websocket', 'polling']
    });
    socketRef.current = socket;

    socket.emit('join_board', {
      boardId,
      userName: user?.name || 'Hanisha'
    });

    socket.on('card_moved_update', (data) => {
      fetchLists();
    });

    socket.on('board_content_update', (data) => {
      fetchLists();
    });

    socket.on('new_comment_update', (data) => {
      fetchLists();
    });

    socket.on('cursor_update', (data) => {
      setCursors(prev => ({
        ...prev,
        [data.sid]: { userName: data.userName, x: data.x, y: data.y }
      }));
    });

    socket.on('cursor_removed', (data) => {
      setCursors(prev => {
        const updated = { ...prev };
        delete updated[data.sid];
        return updated;
      });
    });

    return () => {
      socket.emit('leave_board', {
        boardId,
        userName: user?.name || 'Hanisha'
      });
      socket.disconnect();
    };
  }, [boardId, user]);

  useEffect(() => {
    let timer;
    if (showUndoToast && undoCountdown > 0) {
      timer = setTimeout(() => {
        setUndoCountdown(prev => prev - 1);
      }, 1000);
    } else if (undoCountdown === 0) {
      setShowUndoToast(false);
      setLastDeletedTask(null);
    }
    return () => clearTimeout(timer);
  }, [showUndoToast, undoCountdown]);

  const handleUndoDelete = async () => {
    if (!lastDeletedTask) return;
    try {
      // Re-create the task card via API
      const res = await taskService.createTask({
        boardId,
        title: lastDeletedTask.title,
        description: lastDeletedTask.description,
        priority: lastDeletedTask.priority,
        labels: lastDeletedTask.labels || [],
        dueDate: lastDeletedTask.dueDate || lastDeletedTask.due_date,
        assigneeName: lastDeletedTask.assigneeName,
        listId: lastDeletedTask.listId || lastDeletedTask.list_id,
        coverColor: lastDeletedTask.coverColor,
        coverImage: lastDeletedTask.coverImage,
        checklist: lastDeletedTask.checklist || []
      });
      
      // Log activity
      await activityService.createActivityLog(res.data.id || res.data?.data?.id, `undid deletion of task "${lastDeletedTask.title}"`, 'create');
      
      // Hide Undo panel
      setShowUndoToast(false);
      setLastDeletedTask(null);
      
      // Refresh UI lists
      await fetchLists();
    } catch (e) {
      console.error('Failed to undo task deletion:', e);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      const isContentEditable = document.activeElement ? document.activeElement.contentEditable === 'true' : false;
      if (['input', 'textarea', 'select'].includes(activeTag) || isContentEditable) {
        return;
      }

      // 1. N -> New Card
      if (e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        if (lists && lists.length > 0) {
          setSelectedTask(null);
          setDefaultListId(lists[0].id);
          setIsCreateTaskOpen(true);
        }
      }

      // 2. Delete -> Delete Card
      if (e.key === 'Delete') {
        if (isDetailsTaskOpen && selectedTask) {
          e.preventDefault();
          setDeleteTaskId(selectedTask.id);
          setIsDeleteTaskOpen(true);
        }
      }

      // 3. Ctrl + K -> Search Focus
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('global-search-input');
        if (searchInput) {
          searchInput.focus();
        }
      }

      // 4. Ctrl + Z -> Undo Card Deletion
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (showUndoToast && lastDeletedTask) {
          e.preventDefault();
          handleUndoDelete();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lists, isDetailsTaskOpen, selectedTask, showUndoToast, lastDeletedTask]);

  const handleMouseMove = (e) => {
    if (!socketRef.current) return;
    
    const now = Date.now();
    if (now - lastEmitRef.current < 50) return;
    lastEmitRef.current = now;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    socketRef.current.emit('cursor_move', {
      boardId,
      userName: user?.name || 'Hanisha',
      x,
      y
    });
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const boardRes = await boardService.getBoardById(boardId);
      setBoard(boardRes.data?.data || boardRes.data);
      await fetchLists();
    } catch (e) {
      console.error('Failed to load board details:', e);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [boardId]);

  // ==================== LIST / COLUMN EVENTS ====================
  const handleRenameList = async (listId) => {
    if (!renameValue.trim()) return;
    try {
      await boardService.updateList(listId, { title: renameValue });
      setEditingListId(null);
      const listsRes = await boardService.getListsByBoardId(boardId);
      const listsData = listsRes.data?.data || listsRes.data || [];
      setLists(Array.isArray(listsData) ? listsData : []);
    } catch (e) {
      console.error('Failed to rename list:', e);
    }
  };

  const handleDeleteListConfirm = async () => {
    if (!deleteListId) return;
    try {
      await boardService.deleteList(deleteListId);
      setIsDeleteOpen(false);
      setDeleteListId(null);
      const listsRes = await boardService.getListsByBoardId(boardId);
      const listsData = listsRes.data?.data || listsRes.data || [];
      setLists(Array.isArray(listsData) ? listsData : []);
    } catch (e) {
      console.error('Failed to delete list:', e);
    }
  };

  const handleAddListSubmit = async (e) => {
    e.preventDefault();
    if (!newListTitle.trim()) return;

    try {
      await boardService.createList({
        boardId,
        title: newListTitle
      });
      setNewListTitle('');
      setIsAddingList(false);
      const listsRes = await boardService.getListsByBoardId(boardId);
      const listsData = listsRes.data?.data || listsRes.data || [];
      setLists(Array.isArray(listsData) ? listsData : []);
      if (socketRef.current) {
        socketRef.current.emit('board_content_changed', { boardId });
      }
    } catch (e) {
      console.error('Failed to create list:', e);
    }
  };

  // ==================== DRAG & DROP EVENT ====================
  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const sourceListId = source.droppableId;
    const destListId = destination.droppableId;

    // Find destination column status string
    const destColumnObj = lists.find(l => l.id === destListId);
    const newStatus = destColumnObj ? destColumnObj.title : 'To Do';

    // Optimistic UI updates - build changes in React state instantly for butter-smooth visual feedback
    const updatedLists = [...lists];
    const sourceColIndex = updatedLists.findIndex(l => l.id === sourceListId);
    const destColIndex = updatedLists.findIndex(l => l.id === destListId);

    const sourceCol = updatedLists[sourceColIndex];
    const destCol = updatedLists[destColIndex];

    const sourceTasks = [...sourceCol.tasksData];
    const destTasks = sourceListId === destListId ? sourceTasks : [...destCol.tasksData];

    // Find moving task
    const [movedTask] = sourceTasks.splice(source.index, 1);
    
    // Update task's internal references
    movedTask.listId = destListId;
    movedTask.status = newStatus;

    destTasks.splice(destination.index, 0, movedTask);

    // Apply back to cloned lists array
    updatedLists[sourceColIndex].tasksData = sourceTasks;
    updatedLists[sourceColIndex].tasks = sourceTasks.map(t => t.id);

    if (sourceListId !== destListId) {
      updatedLists[destColIndex].tasksData = destTasks;
      updatedLists[destColIndex].tasks = destTasks.map(t => t.id);
    }

    setLists(updatedLists);

    try {
      // Sync background storage asynchronously
      await taskService.patchTaskStatus(draggableId, {
        listId: destListId,
        status: newStatus,
        index: destination.index
      });
      await activityService.createActivityLog(draggableId, `${user?.name || 'Hanisha'} moved this task to ${newStatus}`, 'move');
      if (socketRef.current) {
        socketRef.current.emit('move_card', { boardId });
      }
    } catch (e) {
      console.error('Failed to sync drag status to storage:', e);
      // Fallback
      fetchData();
    }
  };

  // ==================== TASK CRUD EVENTS ====================
  const handleUpdateTask = async (updatedTask) => {
    try {
      await taskService.updateTask(updatedTask.id, updatedTask);
      setSelectedTask(updatedTask);
      
      // Refresh
      const listsRes = await boardService.getListsByBoardId(boardId);
      const listsData = listsRes.data?.data || listsRes.data || [];
      setLists(Array.isArray(listsData) ? listsData : []);
      
      if (socketRef.current) {
        socketRef.current.emit('board_content_changed', { boardId });
      }
    } catch (e) {
      console.error('Failed to edit task:', e);
    }
  };

  const handleCreateOrEditTaskSubmit = async (taskData) => {
    try {
      if (selectedTask) {
        // Edit task
        await taskService.updateTask(selectedTask.id, taskData);
        await activityService.createActivityLog(selectedTask.id, `${user?.name || 'Hanisha'} updated details of this task', 'edit`);
      } else {
        // Create task
        const res = await taskService.createTask({
          boardId,
          ...taskData
        });
        await activityService.createActivityLog(res.data.id, `${user?.name || 'Hanisha'} created this task`, 'create');
      }
      setIsCreateTaskOpen(false);
      setSelectedTask(null);
      setIsDetailsTaskOpen(false);
      
      // Refresh
      const listsRes = await boardService.getListsByBoardId(boardId);
      const listsData = listsRes.data?.data || listsRes.data || [];
      setLists(Array.isArray(listsData) ? listsData : []);
    } catch (e) {
      console.error('Failed to save task:', e);
    }
  };

  const handleToggleComplete = async (taskId, currentStatus) => {
    try {
      const isCurrentlyDone = currentStatus.toLowerCase() === 'done';
      let targetList;
      let targetStatus;

      if (isCurrentlyDone) {
        // Move back to the very first column (usually To Do)
        targetList = lists[0];
        targetStatus = targetList ? targetList.title : 'To Do';
      } else {
        // Move to Done column (last column)
        targetList = lists.find(l => l.title.toLowerCase() === 'done') || lists[lists.length - 1];
        targetStatus = targetList ? targetList.title : 'Done';
      }

      if (targetList) {
        // Sync API
        await taskService.patchTaskStatus(taskId, {
          listId: targetList.id,
          status: targetStatus
        });
        
        await activityService.createActivityLog(
          taskId, 
          `${user?.name || 'Hanisha'} marked this task as ${isCurrentlyDone ? 'active' : 'completed'}`, 
          isCurrentlyDone ? 'edit' : 'complete'
        );

        // Notify
        if (!isCurrentlyDone) {
          const taskObj = lists.flatMap(l => l.tasksData || []).find(t => t.id === taskId);
          await notificationService.createNotification(
            'Task Completed',
            `${user?.name || 'Hanisha'} completed task: "${taskObj?.title || 'card'}"`,
            'complete'
          );
        }

        // Refresh detail views if details modal is open
        if (selectedTask && selectedTask.id === taskId) {
          setSelectedTask(prev => prev ? { ...prev, listId: targetList.id, status: targetStatus } : null);
        }

        // Refresh UI lists
        const listsRes = await boardService.getListsByBoardId(boardId);
        const listsData = listsRes.data?.data || listsRes.data || [];
        setLists(Array.isArray(listsData) ? listsData : []);
      }
    } catch (e) {
      console.error('Failed to toggle task completeness:', e);
    }
  };

  const handleDeleteTaskConfirm = async () => {
    if (!deleteTaskId) return;
    try {
      const taskToDelete = lists
        .flatMap(l => l.tasksData || [])
        .find(t => t.id === deleteTaskId);

      await taskService.deleteTask(deleteTaskId);

      if (taskToDelete) {
        setLastDeletedTask(taskToDelete);
        setUndoCountdown(5);
        setShowUndoToast(true);
      }

      setIsDeleteTaskOpen(false);
      setDeleteTaskId(null);
      setIsDetailsTaskOpen(false);
      setSelectedTask(null);

      // Refresh UI lists
      const listsRes = await boardService.getListsByBoardId(boardId);
      const listsData = listsRes.data?.data || listsRes.data || [];
      setLists(Array.isArray(listsData) ? listsData : []);
    } catch (e) {
      console.error('Failed to delete task:', e);
    }
  };

  // ==================== FILTERING & SORTING LOGIC ====================
  const getFilteredAndSortedTasks = (tasksList = []) => {
    let result = [...tasksList];

    // 1. Title Search
    if (searchQuery.trim()) {
      result = result.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    // 2. Priority Filter
    if (priorityFilter) {
      result = result.filter(t => t.priority === priorityFilter);
    }

    // 3. Member Filter
    if (memberFilter) {
      result = result.filter(t => t.assigneeName === memberFilter);
    }

    // 4. Label Filter
    if (labelFilter) {
      result = result.filter(t => t.labels && t.labels.includes(labelFilter));
    }

    // 5. Sorting Options
    result.sort((a, b) => {
      if (sortBy === 'newest') {
        return b.id.localeCompare(a.id); // Lexicographical timestamp comparison
      }
      if (sortBy === 'oldest') {
        return a.id.localeCompare(b.id);
      }
      if (sortBy === 'dueDate') {
        const dateA = a.dueDate === 'No due date' ? new Date(8640000000000000) : new Date(a.dueDate);
        const dateB = b.dueDate === 'No due date' ? new Date(8640000000000000) : new Date(b.dueDate);
        return dateA - dateB;
      }
      if (sortBy === 'priority') {
        const prioritiesMap = { High: 3, Medium: 2, Low: 1 };
        return (prioritiesMap[b.priority] || 0) - (prioritiesMap[a.priority] || 0);
      }
      return 0;
    });

    return result;
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setPriorityFilter('');
    setMemberFilter('');
    setLabelFilter('');
    setSortBy('newest');
  };

  return (
    <div className="flex-grow flex flex-col min-h-0 bg-slate-50">
      
      {/* Board Upper Header */}
      <div className="bg-white border-b border-slate-150 px-6 py-4 shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3.5 min-w-0">
          <Link 
            to="/dashboard" 
            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center space-x-2.5">
              <h1 className="text-lg font-bold text-slate-900 truncate leading-snug">{board?.name}</h1>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 flex items-center space-x-1 uppercase ${
                board?.visibility === 'Team' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-600'
              }`}>
                {board?.visibility === 'Team' ? <Users className="w-2.5 h-2.5" /> : <Lock className="w-2.5 h-2.5" />}
                <span>{board?.visibility}</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 truncate mt-0.5 font-medium">{board?.description}</p>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex items-center space-x-3 sm:ml-auto">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsShareModalOpen(true)}
            icon={Users}
          >
            Share Board
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsActivityDrawerOpen(true)}
            icon={History}
          >
            Activity Logs
          </Button>

          {!isAddingList ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsAddingList(true)}
              icon={Plus}
            >
              Add Column
            </Button>
          ) : (
            <form onSubmit={handleAddListSubmit} className="flex items-center space-x-2">
              <input
                type="text"
                placeholder="Column name..."
                value={newListTitle}
                onChange={(e) => setNewListTitle(e.target.value)}
                className="rounded-lg border border-slate-200 text-xs px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary-500 max-w-[150px]"
                required
                autoFocus
              />
              <button 
                type="submit" 
                className="p-1.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
              <button 
                type="button" 
                onClick={() => setIsAddingList(false)}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:bg-slate-50"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Dynamic Task Filter Dashboard Bar */}
      <div className="px-6 pt-5 shrink-0">
        <TaskFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          priorityFilter={priorityFilter}
          onPriorityChange={setPriorityFilter}
          memberFilter={memberFilter}
          onMemberChange={setMemberFilter}
          labelFilter={labelFilter}
          onLabelChange={setLabelFilter}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          onClearFilters={handleClearFilters}
        />
      </div>

      {/* Drag & Drop Kanban board wrapper */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div 
          onMouseMove={handleMouseMove}
          className="flex-1 overflow-x-auto p-6 flex items-start space-x-4 min-h-0 select-none relative"
        >
          {/* Active Collaborative Cursors */}
          {Object.entries(cursors).map(([sid, cursor]) => (
            <div
              key={sid}
              className="absolute pointer-events-none z-50 transition-all duration-100 ease-out"
              style={{ left: `${cursor.x}%`, top: `${cursor.y}%` }}
            >
              {/* Cursor SVG */}
              <svg 
                className="w-4 h-4 text-blue-600 fill-current drop-shadow-sm" 
                viewBox="0 0 24 24"
              >
                <path d="M4 0l16 12.22-8.58 1.6 4.83 9.9-3.8 1.87-4.81-9.92-3.64 3.65v-19.32z" />
              </svg>
              <div className="absolute left-3 top-3 bg-blue-600 text-white font-bold text-[8px] px-1.5 py-0.5 rounded shadow-sm opacity-90 whitespace-nowrap uppercase tracking-wider">
                {cursor.userName}
              </div>
            </div>
          ))}
          {lists.map((list) => {
            const filteredTasks = getFilteredAndSortedTasks(list.tasksData || []);
            
            return (
              <div 
                key={list.id} 
                className="w-72 bg-slate-100/75 rounded-xl border border-slate-200/40 p-3.5 flex flex-col max-h-full shrink-0 shadow-xs"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3.5 shrink-0 relative">
                  {editingListId === list.id ? (
                    <div className="flex items-center space-x-1.5 w-full mr-2">
                      <input
                        type="text"
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        className="w-full text-xs font-bold text-slate-800 bg-white border border-primary-500 rounded px-2 py-1 focus:outline-none"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleRenameList(list.id);
                          if (e.key === 'Escape') setEditingListId(null);
                        }}
                      />
                      <button 
                        onClick={() => handleRenameList(list.id)}
                        className="p-1 bg-primary-600 text-white rounded hover:bg-primary-700"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => setEditingListId(null)}
                        className="p-1 border border-slate-200 text-slate-400 rounded hover:bg-slate-50"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <h3 
                          onDoubleClick={() => {
                            setEditingListId(list.id);
                            setRenameValue(list.title);
                          }}
                          className="text-sm font-bold text-slate-850 truncate cursor-pointer hover:bg-slate-200 px-1 rounded transition-colors"
                          title="Double click to rename"
                        >
                          {list.title}
                        </h3>
                        <span className="text-[10px] bg-slate-200 text-slate-650 px-1.5 py-0.5 rounded-full font-bold">
                          {filteredTasks.length}
                        </span>
                      </div>

                      {/* Dropdown Options */}
                      <div className="relative">
                        <button
                          onClick={() => setActiveMenuId(activeMenuId === list.id ? null : list.id)}
                          className="p-1 rounded hover:bg-slate-200 text-slate-500"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                        
                        {activeMenuId === list.id && (
                          <>
                            <div 
                              className="fixed inset-0 z-10" 
                              onClick={() => setActiveMenuId(null)}
                            />
                            <div className="absolute right-0 mt-1.5 w-40 bg-white border border-slate-150 rounded-lg shadow-lg py-1.5 z-20 text-left">
                              <button
                                onClick={() => {
                                  setActiveMenuId(null);
                                  setEditingListId(list.id);
                                  setRenameValue(list.title);
                                }}
                                className="w-full flex items-center space-x-2 px-3 py-1.5 text-xs text-slate-650 hover:bg-slate-50 font-medium"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-slate-450" />
                                <span>Rename Column</span>
                              </button>
                              <button
                                onClick={() => {
                                  setActiveMenuId(null);
                                  setDeleteListId(list.id);
                                  setIsDeleteOpen(true);
                                }}
                                className="w-full flex items-center space-x-2 px-3 py-1.5 text-xs text-red-650 hover:bg-red-50 font-semibold"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete Column</span>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* Droppable Columns Area */}
                <Droppable droppableId={list.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`
                        flex-1 overflow-y-auto space-y-3 pr-1 py-1 min-h-[120px] transition-colors rounded-lg
                        ${snapshot.isDraggingOver ? 'bg-blue-50/20 border border-dashed border-primary-200/50' : ''}
                      `}
                    >
                      {filteredTasks.map((task, idx) => (
                        <TaskCard 
                          key={task.id} 
                          task={task} 
                          index={idx} 
                          onClick={() => {
                            setSelectedTask(task);
                            setIsDetailsTaskOpen(true);
                          }}
                          onToggleComplete={handleToggleComplete}
                        />
                      ))}
                      {provided.placeholder}
                      
                      {filteredTasks.length === 0 && (
                        <div className="text-center py-8 text-2xs text-slate-400 font-semibold border border-dashed border-slate-200 rounded-lg bg-slate-50/50">
                          {searchQuery || priorityFilter || memberFilter || labelFilter 
                            ? 'No matches found' 
                            : 'No active tasks'}
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>

                {/* Add Task control */}
                <div className="pt-3.5 shrink-0">
                  <button
                    onClick={() => {
                      setSelectedTask(null);
                      setDefaultListId(list.id);
                      setIsCreateTaskOpen(true);
                    }}
                    className="w-full flex items-center justify-center space-x-1.5 py-2 rounded-lg border border-dashed border-slate-300 hover:border-primary-400 text-slate-500 hover:text-primary-600 hover:bg-white text-xs font-bold transition-all duration-150 active:scale-97 shadow-2xs"
                  >
                    <PlusCircle className="w-4 h-4 shrink-0" />
                    <span>Add Task</span>
                  </button>
                </div>

              </div>
            );
          })}

          {/* Add Column Button Card */}
          <div 
            onClick={() => setIsAddingList(true)}
            className="w-72 bg-slate-200/40 border border-dashed border-slate-300 rounded-xl p-4 shrink-0 flex items-center justify-center text-slate-400 hover:text-primary-600 hover:bg-white hover:border-primary-400 cursor-pointer transition-all duration-200 min-h-[140px]"
          >
            <div className="flex flex-col items-center space-y-2 text-center">
              <PlusCircle className="w-8 h-8 stroke-1" />
              <span className="text-xs font-bold">Add Another Column</span>
            </div>
          </div>
        </div>
      </DragDropContext>

      {/* Task Creation & Editing Modal */}
      <CreateTaskModal
        isOpen={isCreateTaskOpen}
        onClose={() => {
          setIsCreateTaskOpen(false);
          setSelectedTask(null);
        }}
        onSubmit={handleCreateOrEditTaskSubmit}
        task={selectedTask}
        lists={lists}
        defaultListId={defaultListId}
      />

      {/* Task Details Drawer Modal */}
      <TaskDetailsModal
        isOpen={isDetailsTaskOpen}
        onClose={() => {
          setIsDetailsTaskOpen(false);
          setSelectedTask(null);
        }}
        task={selectedTask}
        onEdit={() => {
          // Open edit modal directly from details
          setIsCreateTaskOpen(true);
        }}
        onDelete={() => {
          // Trigger delete dialog directly
          setDeleteTaskId(selectedTask.id);
          setIsDeleteTaskOpen(true);
        }}
        onToggleComplete={handleToggleComplete}
        onUpdateTask={handleUpdateTask}
      />

      {/* List Column Deletion Alert Dialog */}
      <DeleteConfirmationModal
        isOpen={isDeleteOpen}
        onClose={() => {
          setIsDeleteOpen(false);
          setDeleteListId(null);
        }}
        onConfirm={handleDeleteListConfirm}
        title="Delete Kanban Column"
        message="Are you sure you want to delete this column? Deleting this column will permanently remove all tasks contained in this list. This action cannot be undone."
      />

      {/* Task Deletion Alert Dialog */}
      <DeleteConfirmationModal
        isOpen={isDeleteTaskOpen}
        onClose={() => {
          setIsDeleteTaskOpen(false);
          setDeleteTaskId(null);
        }}
        onConfirm={handleDeleteTaskConfirm}
        title="Delete Kanban Task"
        message="Are you sure you want to delete this task? Deleting this task will permanently remove it from the list of cards in this workspace. This action cannot be undone."
      />

      {/* Share Board Modal */}
      <ShareBoardModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        boardId={boardId}
        boardTitle={board?.name || 'Board'}
      />

      {/* Board Activity Drawer */}
      <BoardActivityDrawer
        isOpen={isActivityDrawerOpen}
        onClose={() => setIsActivityDrawerOpen(false)}
        boardId={boardId}
        boardTitle={board?.name || 'Board'}
      />

      {/* Floating Undo Delete Toast */}
      {showUndoToast && (
        <div className="fixed bottom-6 right-6 z-55 bg-slate-900 dark:bg-slate-800 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <span className="text-xs font-semibold">Card deleted.</span>
          <button 
            onClick={handleUndoDelete}
            className="text-xs font-bold text-sky-400 hover:text-sky-350 hover:underline cursor-pointer"
          >
            Undo ({undoCountdown}s)
          </button>
        </div>
      )}

    </div>
  );
};

export default BoardDetailsPage;
