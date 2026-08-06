import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { boardService } from '../../services/boardService';
import { taskService } from '../../services/taskService';
import { workspaceService } from '../../services/workspaceService';
import { 
  Plus, 
  Search, 
  HelpCircle, 
  Loader2, 
  ClipboardList, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Calendar,
  Grid,
  History,
  Briefcase,
  Edit2,
  Trash2,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import BoardCard from '../../components/Board/BoardCard';
import CreateBoardModal from '../../components/Board/CreateBoardModal';
import CreateWorkspaceModal from '../../components/Board/CreateWorkspaceModal';
import DeleteConfirmationModal from '../../components/Board/DeleteConfirmationModal';
import Button from '../../components/Common/Button';
import Card from '../../components/Common/Card';
import { Link, useNavigate } from 'react-router-dom';

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [boards, setBoards] = useState([]);
  const [workspaces, setWorkspaces] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activities, setActivities] = useState([]);
  const [listsCount, setListsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [isBoardModalOpen, setIsBoardModalOpen] = useState(false);
  const [selectedBoard, setSelectedBoard] = useState(null);
  
  const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = useState(false);
  const [selectedWorkspace, setSelectedWorkspace] = useState(null);
  
  // Generic Delete modal state
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState({ type: null, id: null }); // type: 'board' | 'workspace'

  const [defaultWsIdForBoard, setDefaultWsIdForBoard] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // 1. Fetch Workspaces
      const workspacesRes = await workspaceService.getWorkspaces();
      const allWorkspaces = workspacesRes.data?.data || workspacesRes.data || [];
      setWorkspaces(allWorkspaces);

      // 2. Fetch Boards
      const boardsRes = await boardService.getBoards();
      const allBoards = boardsRes.data?.data || boardsRes.data || [];
      setBoards(Array.isArray(allBoards) ? allBoards : []);

      // 3. Fetch Tasks
      const tasksRes = await taskService.getTasks();
      const allTasks = tasksRes.data?.data || tasksRes.data || [];
      setTasks(Array.isArray(allTasks) ? allTasks : []);

      // 4. Fetch List Counts
      let lCount = 0;
      const listsRes = await Promise.all(
        allBoards.map(b => boardService.getListsByBoardId(b.id))
      );
      listsRes.forEach(res => {
        const listsData = res.data?.data || res.data || [];
        lCount += Array.isArray(listsData) ? listsData.length : 0;
      });
      setListsCount(lCount);

      // 5. Fetch general activity logs
      const allAct = JSON.parse(localStorage.getItem('tf_activities')) || {};
      const actList = Object.values(allAct)
        .sort((a, b) => b.id.localeCompare(a.id))
        .slice(0, 5);
      setActivities(actList);

    } catch (e) {
      console.error('Failed to fetch dashboard data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ── Workspaces handlers ──────────────────────────────────────────────────
  const handleWorkspaceSubmit = async (wsData) => {
    try {
      if (selectedWorkspace) {
        await workspaceService.updateWorkspace(selectedWorkspace.id, wsData);
      } else {
        await workspaceService.createWorkspace(wsData);
      }
      setIsWorkspaceModalOpen(false);
      setSelectedWorkspace(null);
      fetchData();
    } catch (e) {
      console.error('Failed to save workspace:', e);
    }
  };

  const openCreateWorkspace = () => {
    setSelectedWorkspace(null);
    setIsWorkspaceModalOpen(true);
  };

  const openEditWorkspace = (ws, e) => {
    e.stopPropagation();
    e.preventDefault();
    setSelectedWorkspace(ws);
    setIsWorkspaceModalOpen(true);
  };

  const openDeleteWorkspace = (wsId, e) => {
    e.stopPropagation();
    e.preventDefault();
    setDeleteTarget({ type: 'workspace', id: wsId });
    setIsDeleteOpen(true);
  };

  // ── Boards handlers ──────────────────────────────────────────────────────
  const handleBoardSubmit = async (boardData) => {
    try {
      if (selectedBoard) {
        await boardService.updateBoard(selectedBoard.id, boardData);
      } else {
        await boardService.createBoard(boardData);
      }
      setIsBoardModalOpen(false);
      setSelectedBoard(null);
      setDefaultWsIdForBoard(null);
      fetchData();
    } catch (e) {
      console.error('Failed to save board:', e);
    }
  };

  const openCreateBoard = (wsId = null) => {
    setSelectedBoard(null);
    setDefaultWsIdForBoard(wsId);
    setIsBoardModalOpen(true);
  };

  const openEditBoard = (board, e) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setSelectedBoard(board);
    setIsBoardModalOpen(true);
  };

  const openDeleteBoard = (boardId, e) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setDeleteTarget({ type: 'board', id: boardId });
    setIsDeleteOpen(true);
  };

  // ── Delete confirmation handler ──────────────────────────────────────────
  const handleDeleteConfirm = async () => {
    const { type, id } = deleteTarget;
    if (!type || !id) return;

    try {
      if (type === 'board') {
        await boardService.deleteBoard(id);
      } else if (type === 'workspace') {
        await workspaceService.deleteWorkspace(id);
      }
      setIsDeleteOpen(false);
      setDeleteTarget({ type: null, id: null });
      fetchData();
    } catch (e) {
      console.error(`Failed to delete ${type}:`, e);
    }
  };

  // Filter boards based on search query
  const filteredBoards = boards.filter((b) =>
    (b.name || b.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (b.description && b.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Dynamic calculations for task stats
  const totalBoards = boards.length;
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => (t.status || '').toLowerCase() === 'done').length;
  const pendingTasks = totalTasks - completedTasks;
  const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  // Calculate overdue tasks
  const now = new Date();
  const overdueTasks = tasks.filter(t => {
    if ((t.status || '').toLowerCase() === 'done') return false;
    if (t.dueDate === 'No due date') return false;
    const due = new Date(t.dueDate);
    return due < now;
  }).length;

  // Upcoming Deadlines
  const upcomingDeadlines = tasks
    .filter(t => (t.status || '').toLowerCase() !== 'done' && t.dueDate !== 'No due date')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 4);

  // Recent Tasks
  const recentTasks = [...tasks]
    .sort((a, b) => String(b.id).localeCompare(String(a.id)))
    .slice(0, 4);

  return (
    <div className="flex-grow p-6 space-y-8 max-w-7xl mx-auto w-full select-none">
      
      {/* Header and Welcome */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Hello, {user?.name || 'Hanisha'}!
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Track metrics and manage your Kanban board workspaces.
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            variant="secondary"
            onClick={openCreateWorkspace}
            icon={Briefcase}
            className="shadow-sm border border-slate-200"
          >
            Create Workspace
          </Button>
          <Button
            variant="primary"
            onClick={() => openCreateBoard(null)}
            icon={Plus}
            className="shadow-md"
          >
            Create Board
          </Button>
        </div>
      </div>

      {/* 6 Summary Stats Cards Row */}
      {!loading && (
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          <Card className="p-4 flex items-center space-x-3 border-slate-100 shadow-xs">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg shrink-0">
              <Grid className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="text-base font-black text-slate-900">{totalBoards}</div>
              <div className="text-slate-400 text-[9px] font-bold uppercase tracking-wider">Total Boards</div>
            </div>
          </Card>

          <Card className="p-4 flex items-center space-x-3 border-slate-100 shadow-xs">
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg shrink-0">
              <Briefcase className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="text-base font-black text-slate-900">{workspaces.length}</div>
              <div className="text-slate-400 text-[9px] font-bold uppercase tracking-wider">Workspaces</div>
            </div>
          </Card>

          <Card className="p-4 flex items-center space-x-3 border-slate-100 shadow-xs">
            <div className="p-2 bg-slate-100 text-slate-600 rounded-lg shrink-0">
              <ClipboardList className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="text-base font-black text-slate-900">{totalTasks}</div>
              <div className="text-slate-400 text-[9px] font-bold uppercase tracking-wider">Total Tasks</div>
            </div>
          </Card>

          <Card className="p-4 flex items-center space-x-3 border-slate-100 shadow-xs">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg shrink-0">
              <CheckCircle2 className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="text-base font-black text-slate-900">{completedTasks}</div>
              <div className="text-slate-400 text-[9px] font-bold uppercase tracking-wider">Completed</div>
            </div>
          </Card>

          <Card className="p-4 flex items-center space-x-3 border-slate-100 shadow-xs">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg shrink-0">
              <Clock className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="text-base font-black text-slate-900">{pendingTasks}</div>
              <div className="text-slate-400 text-[9px] font-bold uppercase tracking-wider">Pending</div>
            </div>
          </Card>

          <Card className={`p-4 flex items-center space-x-3 border shadow-xs ${
            overdueTasks > 0 ? 'bg-red-50/50 border-red-100 text-red-600 animate-pulse' : 'border-slate-100'
          }`}>
            <div className={`p-2 rounded-lg shrink-0 ${overdueTasks > 0 ? 'bg-red-100 text-red-600' : 'bg-slate-50 text-slate-400'}`}>
              <AlertTriangle className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="text-base font-black text-slate-900">{overdueTasks}</div>
              <div className="text-slate-400 text-[9px] font-bold uppercase tracking-wider">Overdue</div>
            </div>
          </Card>
        </div>
      )}

      {/* Global Dashboard Workspace Section */}
      <div className="space-y-4">
        <h2 className="text-base font-extrabold text-slate-800 uppercase tracking-wider flex items-center">
          <Briefcase className="w-5 h-5 mr-2 text-primary-600" /> My Workspaces
        </h2>

        {workspaces.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workspaces.map((ws) => {
              const wsBoards = boards.filter(b => b.workspace_id === ws.id || String(b.workspace_id) === String(ws.id));
              return (
                <Card 
                  key={ws.id} 
                  className="hover:shadow-md transition-all duration-200 border-slate-200/60 bg-white flex flex-col justify-between overflow-hidden"
                >
                  <div className="p-5 space-y-3.5">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div>
                        <Link 
                          to={`/workspace/${ws.id}`}
                          className="text-base font-bold text-slate-900 hover:text-primary-600 transition-colors flex items-center"
                        >
                          {ws.name}
                          <ChevronRight className="w-4 h-4 ml-1 opacity-70" />
                        </Link>
                        <p className="text-2xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                          {ws.description || "No description provided."}
                        </p>
                      </div>
                      
                      {/* Action buttons */}
                      <div className="flex items-center space-x-1 shrink-0">
                        <button
                          onClick={(e) => openEditWorkspace(ws, e)}
                          className="p-1 rounded-md text-slate-450 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                          title="Edit Workspace"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => openDeleteWorkspace(ws.id, e)}
                          className="p-1 rounded-md text-slate-450 hover:bg-red-50 hover:text-red-650 transition-colors"
                          title="Delete Workspace"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Boards list under workspace */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        Boards ({wsBoards.length})
                      </span>
                      {wsBoards.slice(0, 3).map(b => (
                        <Link
                          key={b.id}
                          to={`/board/${b.id}`}
                          className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-all text-xs font-semibold text-slate-750 group"
                        >
                          <div className="flex items-center space-x-2 truncate">
                            <span className={`w-2.5 h-2.5 rounded shrink-0 ${b.bgColor || b.background_color || 'bg-blue-600'}`} />
                            <span className="truncate">{b.name || b.title}</span>
                          </div>
                          <ExternalLink className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </Link>
                      ))}

                      {wsBoards.length > 3 && (
                        <Link 
                          to={`/workspace/${ws.id}`}
                          className="text-3xs text-primary-600 font-bold hover:underline block pt-1.5"
                        >
                          View all {wsBoards.length} boards
                        </Link>
                      )}

                      {wsBoards.length === 0 && (
                        <p className="text-3xs text-slate-400 italic py-1">No boards in this workspace.</p>
                      )}
                    </div>
                  </div>

                  {/* Add Board footer button */}
                  <div className="px-5 py-3.5 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
                    <button
                      onClick={() => openCreateBoard(ws.id)}
                      className="text-2xs font-bold text-primary-600 hover:text-primary-750 flex items-center transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" /> Add Board
                    </button>
                    <Link
                      to={`/workspace/${ws.id}`}
                      className="text-2xs font-bold text-slate-500 hover:text-slate-700 flex items-center transition-colors"
                    >
                      Workspace Page
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-8 text-center max-w-md mx-auto my-4 select-none">
            <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-450 mb-3">
              <Briefcase className="w-5 h-5 stroke-1.5" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">No Workspaces Yet</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Organize your project workspaces (e.g. Internship, College, Personal) to group and track your boards.
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={openCreateWorkspace}
              icon={Plus}
              className="mt-4"
            >
              Create First Workspace
            </Button>
          </div>
        )}
      </div>

      {/* Boards Header & Search Row */}
      <div className="space-y-4 pt-4 border-t border-slate-150">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5">
          <h2 className="text-base font-extrabold text-slate-800 uppercase tracking-wider flex items-center">
            <Grid className="w-5 h-5 mr-2 text-primary-600" /> Recent Boards
          </h2>

          <div className="relative w-full max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              placeholder="Search boards by name or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full rounded-lg border border-slate-200 text-sm pl-10 pr-4 py-2 bg-slate-50/50 hover:border-slate-350 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
            />
          </div>
        </div>

        {/* Grid of Board Cards */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-primary-600 mb-2" />
            <span className="text-xs font-semibold">Loading boards...</span>
          </div>
        ) : filteredBoards.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBoards.map((board) => (
              <BoardCard
                key={board.id}
                board={board}
                onEdit={(b) => openEditBoard(b)}
                onDelete={(id) => openDeleteBoard(id)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center max-w-md mx-auto my-6 select-none">
            <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-400 mb-4">
              <HelpCircle className="w-6 h-6 stroke-1.5" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No Boards Found</h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              {searchQuery 
                ? 'Try refining your search queries or filter tags.' 
                : 'Start organizing your work by creating your first Kanban board.'}
            </p>
            {!searchQuery && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => openCreateBoard(null)}
                icon={Plus}
                className="mt-4"
              >
                Create Board
              </Button>
            )}
          </div>
        )}
      </div>

      {/* BOTTOM ROW: Recent Tasks, Upcoming Deadlines, Recent Activity split sections */}
      {!loading && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-slate-100">
          
          {/* Section A: Recent Tasks & Upcoming Deadlines (col-span-8) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Recent Tasks */}
            <Card className="p-5 border-slate-205 shadow-xs">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3.5 flex items-center">
                <ClipboardList className="w-4.5 h-4.5 mr-1.5 text-slate-350" /> Recent Cards Tasks
              </h3>
              
              <div className="space-y-3">
                {recentTasks.map(t => (
                  <div key={t.id} className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 hover:border-slate-200 hover:shadow-2xs bg-slate-50/15 transition-all text-xs">
                    <div className="min-w-0">
                      <span className="block font-bold text-slate-850 truncate leading-snug">{t.title}</span>
                      <span className="text-[10px] text-slate-400 font-semibold mt-1 block">Assigned to {t.assigneeName}</span>
                    </div>
                    <div className="flex items-center space-x-2 shrink-0">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        t.priority === 'High' ? 'bg-red-50 text-red-600' :
                        t.priority === 'Medium' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {t.priority}
                      </span>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {t.status}
                      </span>
                    </div>
                  </div>
                ))}
                {recentTasks.length === 0 && (
                  <div className="text-center py-5 text-2xs text-slate-400 font-medium">No tasks recorded.</div>
                )}
              </div>
            </Card>

            {/* Upcoming Deadlines */}
            <Card className="p-5 border-slate-205 shadow-xs">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3.5 flex items-center">
                <Calendar className="w-4.5 h-4.5 mr-1.5 text-slate-350" /> Upcoming Deadlines
              </h3>

              <div className="space-y-3">
                {upcomingDeadlines.map(t => (
                  <div key={t.id} className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 hover:border-slate-200 bg-slate-50/15 transition-all text-xs">
                    <div className="min-w-0">
                      <span className="block font-bold text-slate-850 truncate">{t.title}</span>
                      <span className="text-[10px] text-slate-400 font-semibold mt-0.5 block">{t.status}</span>
                    </div>
                    <span className="text-[10px] font-extrabold text-red-600 bg-red-50 px-2 py-1 rounded-lg shrink-0 flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5 mr-0.5" />
                      <span>{t.dueDate}</span>
                    </span>
                  </div>
                ))}
                {upcomingDeadlines.length === 0 && (
                  <div className="text-center py-5 text-2xs text-slate-400 font-medium border border-dashed border-slate-200 rounded-lg">
                    No upcoming tasks with due dates.
                  </div>
                )}
              </div>
            </Card>

          </div>

          {/* Section B: Recent General Activities (col-span-4) */}
          <div className="lg:col-span-4">
            <Card className="p-5 border-slate-205 shadow-xs h-full flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center">
                  <History className="w-4.5 h-4.5 mr-1.5 text-slate-350" /> Recent Activities
                </h3>

                <div className="space-y-4">
                  {activities.map((act, idx) => (
                    <div key={idx} className="flex items-start space-x-2.5 text-xs leading-normal">
                      <span className="text-primary-600 mt-0.5 shrink-0">⚡</span>
                      <div>
                        <p className="text-slate-700 font-bold">{act.text}</p>
                        <span className="text-[10px] text-slate-450 block mt-0.5">{act.createdAt}</span>
                      </div>
                    </div>
                  ))}
                  {activities.length === 0 && (
                    <div className="text-center py-8 text-2xs text-slate-400 font-medium border border-dashed border-slate-200 rounded-lg">
                      No activities logged yet.
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </div>

        </div>
      )}

      {/* Board Form Modal */}
      <CreateBoardModal
        isOpen={isBoardModalOpen}
        onClose={() => {
          setIsBoardModalOpen(false);
          setSelectedBoard(null);
          setDefaultWsIdForBoard(null);
        }}
        onSubmit={handleBoardSubmit}
        board={selectedBoard}
        workspaces={workspaces}
        defaultWorkspaceId={defaultWsIdForBoard}
      />

      {/* Workspace Form Modal */}
      <CreateWorkspaceModal
        isOpen={isWorkspaceModalOpen}
        onClose={() => {
          setIsWorkspaceModalOpen(false);
          setSelectedWorkspace(null);
        }}
        onSubmit={handleWorkspaceSubmit}
        workspace={selectedWorkspace}
      />

      {/* Generic Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={isDeleteOpen}
        onClose={() => {
          setIsDeleteOpen(false);
          setDeleteTarget({ type: null, id: null });
        }}
        onConfirm={handleDeleteConfirm}
        title={deleteTarget.type === 'workspace' ? 'Delete Workspace' : 'Delete Kanban Board'}
        message={
          deleteTarget.type === 'workspace'
            ? 'Are you absolutely sure you want to delete this workspace? Deleting this workspace will permanently destroy all the Kanban boards inside it, along with their columns, tasks, comments, files, and statistics. This action is irreversible.'
            : 'Are you absolutely sure you want to delete this board? Deleting this board will permanently destroy all its lists, tasks, metadata, and progress history. This operation is irreversible.'
        }
      />
    </div>
  );
};

export default DashboardPage;
