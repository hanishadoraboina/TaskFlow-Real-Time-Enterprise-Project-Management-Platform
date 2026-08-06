import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { workspaceService } from '../../services/workspaceService';
import { boardService } from '../../services/boardService';
import { 
  Plus, 
  Grid, 
  Edit2, 
  Trash2, 
  Loader2, 
  ChevronRight, 
  AlertTriangle,
  Briefcase,
  ExternalLink,
  HelpCircle
} from 'lucide-react';
import BoardCard from '../../components/Board/BoardCard';
import CreateBoardModal from '../../components/Board/CreateBoardModal';
import CreateWorkspaceModal from '../../components/Board/CreateWorkspaceModal';
import DeleteConfirmationModal from '../../components/Board/DeleteConfirmationModal';
import Button from '../../components/Common/Button';
import Card from '../../components/Common/Card';

const WorkspaceDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [workspace, setWorkspace] = useState(null);
  const [boards, setBoards] = useState([]);
  const [workspacesList, setWorkspacesList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isBoardModalOpen, setIsBoardModalOpen] = useState(false);
  const [selectedBoard, setSelectedBoard] = useState(null);
  
  const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteType, setDeleteType] = useState(null); // 'workspace' | 'board'
  const [deleteId, setDeleteId] = useState(null);

  const fetchWorkspaceData = async () => {
    try {
      setLoading(true);
      // Fetch current workspace details
      const wsRes = await workspaceService.getWorkspaceById(id);
      setWorkspace(wsRes.data?.data || wsRes.data || null);

      // Fetch boards in this workspace
      const boardsRes = await boardService.getBoardsByWorkspace(id);
      setBoards(boardsRes.data?.data || boardsRes.data || []);

      // Fetch all workspaces list (for board modal options)
      const wsListRes = await workspaceService.getWorkspaces();
      setWorkspacesList(wsListRes.data?.data || wsListRes.data || []);

    } catch (e) {
      console.error("Failed to load workspace details:", e);
      // If workspace is not found or unauthorized, redirect back to dashboard
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkspaceData();
  }, [id]);

  // ── Workspace CRUD operations ─────────────────────────────────────────────
  const handleWorkspaceEdit = async (wsData) => {
    try {
      await workspaceService.updateWorkspace(id, wsData);
      setIsWorkspaceModalOpen(false);
      fetchWorkspaceData();
    } catch (e) {
      console.error("Failed to update workspace:", e);
    }
  };

  const handleWorkspaceDeleteClick = () => {
    setDeleteType('workspace');
    setDeleteId(id);
    setIsDeleteOpen(true);
  };

  // ── Board CRUD operations ────────────────────────────────────────────────
  const handleBoardSubmit = async (boardData) => {
    try {
      if (selectedBoard) {
        await boardService.updateBoard(selectedBoard.id, boardData);
      } else {
        await boardService.createBoard(boardData);
      }
      setIsBoardModalOpen(false);
      setSelectedBoard(null);
      fetchWorkspaceData();
    } catch (e) {
      console.error("Failed to save board:", e);
    }
  };

  const openCreateBoard = () => {
    setSelectedBoard(null);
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
    setDeleteType('board');
    setDeleteId(boardId);
    setIsDeleteOpen(true);
  };

  // ── Delete confirmation handler ──────────────────────────────────────────
  const handleDeleteConfirm = async () => {
    if (!deleteType || !deleteId) return;

    try {
      if (deleteType === 'board') {
        await boardService.deleteBoard(deleteId);
        setIsDeleteOpen(false);
        fetchWorkspaceData();
      } else if (deleteType === 'workspace') {
        await workspaceService.deleteWorkspace(deleteId);
        setIsDeleteOpen(false);
        navigate('/dashboard');
      }
    } catch (e) {
      console.error(`Failed to delete ${deleteType}:`, e);
    }
  };

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-9 h-9 border-4 text-primary-600 animate-spin" />
          <p className="text-sm text-slate-500 font-semibold">Loading Workspace details...</p>
        </div>
      </div>
    );
  }

  if (!workspace) return null;

  return (
    <div className="flex-grow p-6 space-y-8 max-w-7xl mx-auto w-full select-none">
      
      {/* Workspace Banner Card */}
      <div className="relative rounded-2xl overflow-hidden shadow-sm border border-slate-200 bg-white p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-100 rounded-full blur-3xl opacity-40 -z-10 translate-x-12 -translate-y-12" />
        <div className="absolute bottom-0 left-10 w-48 h-48 bg-indigo-50/70 rounded-full blur-3xl opacity-50 -z-10 translate-y-12" />
        
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center space-x-2 text-2xs text-slate-400 font-bold uppercase tracking-wider">
            <Briefcase className="w-3.5 h-3.5 text-primary-500" />
            <span>Workspace</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
            {workspace.name}
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed pt-1">
            {workspace.description || "No description provided for this workspace."}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-row md:flex-col lg:flex-row items-center gap-3 shrink-0">
          <Button
            variant="secondary"
            onClick={() => setIsWorkspaceModalOpen(true)}
            icon={Edit2}
            className="text-xs font-bold border border-slate-205 shadow-2xs w-full sm:w-auto"
          >
            Edit Workspace
          </Button>
          <Button
            variant="danger"
            onClick={handleWorkspaceDeleteClick}
            icon={Trash2}
            className="text-xs font-bold shadow-2xs w-full sm:w-auto"
          >
            Delete Workspace
          </Button>
        </div>
      </div>

      {/* Boards Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-800 uppercase tracking-wider flex items-center">
            <Grid className="w-5 h-5 mr-2 text-primary-600" /> Workspace Boards
          </h2>

          <Button
            variant="primary"
            size="sm"
            onClick={openCreateBoard}
            icon={Plus}
            className="shadow-md text-xs font-bold"
          >
            Add Board
          </Button>
        </div>

        {boards.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {boards.map((board) => (
              <BoardCard
                key={board.id}
                board={board}
                onEdit={(b) => openEditBoard(b)}
                onDelete={(id) => openDeleteBoard(id)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center max-w-md mx-auto my-6 select-none shadow-3xs">
            <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-400 mb-4">
              <HelpCircle className="w-6 h-6 stroke-1.5" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No Boards in this Workspace</h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Create your first Kanban board inside this workspace to start building lists, organizing tasks, and tracking sprints.
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={openCreateBoard}
              icon={Plus}
              className="mt-5 shadow-sm"
            >
              Create First Board
            </Button>
          </div>
        )}
      </div>

      {/* Board Creator Modal */}
      <CreateBoardModal
        isOpen={isBoardModalOpen}
        onClose={() => {
          setIsBoardModalOpen(false);
          setSelectedBoard(null);
        }}
        onSubmit={handleBoardSubmit}
        board={selectedBoard}
        workspaces={workspacesList}
        defaultWorkspaceId={workspace.id}
      />

      {/* Workspace Editor Modal */}
      <CreateWorkspaceModal
        isOpen={isWorkspaceModalOpen}
        onClose={() => setIsWorkspaceModalOpen(false)}
        onSubmit={handleWorkspaceEdit}
        workspace={workspace}
      />

      {/* Generic Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={isDeleteOpen}
        onClose={() => {
          setIsDeleteOpen(false);
          setDeleteId(null);
        }}
        onConfirm={handleDeleteConfirm}
        title={deleteType === 'workspace' ? 'Delete Workspace' : 'Delete Board'}
        message={
          deleteType === 'workspace'
            ? `Are you absolutely sure you want to delete "${workspace.name}"? Deleting this workspace will permanently destroy all its boards, tasks, comments, files, and progress metrics. This action is irreversible.`
            : 'Are you absolutely sure you want to delete this board? Deleting this board will permanently destroy all its lists, tasks, metadata, and progress history. This operation is irreversible.'
        }
      />
    </div>
  );
};

export default WorkspaceDetailsPage;
