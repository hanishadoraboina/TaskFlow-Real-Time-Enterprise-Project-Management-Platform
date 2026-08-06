import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  User, 
  Settings, 
  LogOut, 
  X,
  TrendingUp,
  Shield,
  Briefcase,
  Plus,
  ChevronRight,
  Folder,
  KanbanSquare as LogoIcon
} from 'lucide-react';
import { workspaceService } from '../services/workspaceService';
import { boardService } from '../services/boardService';
import CreateWorkspaceModal from './Board/CreateWorkspaceModal';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [workspaces, setWorkspaces] = useState([]);
  const [recentBoards, setRecentBoards] = useState([]);
  const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = useState(false);

  const fetchWorkspacesAndBoards = async () => {
    try {
      const wsRes = await workspaceService.getWorkspaces();
      setWorkspaces(wsRes.data?.data || wsRes.data || []);

      const boardsRes = await boardService.getBoards();
      const allBoards = boardsRes.data?.data || boardsRes.data || [];
      // Select first 4 boards as recent
      setRecentBoards(Array.isArray(allBoards) ? allBoards.slice(0, 4) : []);
    } catch (e) {
      console.error("Failed to load sidebar workspaces/boards:", e);
    }
  };

  useEffect(() => {
    fetchWorkspacesAndBoards();
  }, [location.pathname]); // Reload whenever route changes to keep sidebar fresh

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleCreateWorkspace = async (wsData) => {
    try {
      const res = await workspaceService.createWorkspace(wsData);
      const newWs = res.data?.data || res.data;
      setIsWorkspaceModalOpen(false);
      fetchWorkspacesAndBoards();
      // Redirect to newly created workspace
      navigate(`/workspace/${newWs.id}`);
    } catch (e) {
      console.error("Failed to create workspace:", e);
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Analytics & Reports', path: '/analytics', icon: TrendingUp },
    { name: 'User Profile', path: '/profile', icon: User },
    { name: 'System Settings', path: '/settings', icon: Settings },
    { name: 'Admin Console', path: '/admin', icon: Shield }
  ];

  return (
    <>
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-350 border-r border-slate-800
        transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:h-auto
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        flex flex-col bg-slate-900 select-none
      `}>
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800 bg-slate-950">
          <NavLink to="/" className="flex items-center space-x-2 group">
            <div className="bg-primary-600 text-white p-1.5 rounded-lg group-hover:bg-primary-500 transition-colors">
              <LogoIcon className="w-4 h-4" />
            </div>
            <span className="text-lg font-bold text-white tracking-wide">TaskFlow</span>
          </NavLink>
          <button 
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-850 md:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Quick Info */}
        <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/50 flex items-center space-x-3.5 select-none">
          <img 
            src={user?.avatar} 
            alt={user?.name} 
            className="w-9 h-9 rounded-full border border-slate-700 object-cover bg-slate-800"
          />
          <div className="truncate">
            <div className="text-sm font-bold text-slate-100 truncate">{user?.name}</div>
            <div className="text-2xs text-slate-500 font-semibold truncate uppercase tracking-wider">{user?.role}</div>
          </div>
        </div>

        {/* Navigation Links Scroll Container */}
        <div className="flex-grow overflow-y-auto px-4 py-4 space-y-6">
          
          {/* Main Console Pages */}
          <nav className="space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) => `
                  flex items-center space-x-3 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150
                  ${isActive 
                    ? 'text-white bg-primary-600 shadow-md shadow-primary-600/10' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'}
                `}
              >
                <item.icon className="w-4.5 h-4.5 shrink-0" />
                <span className="truncate">{item.name}</span>
              </NavLink>
            ))}
          </nav>

          {/* Workspaces Section */}
          <div>
            <div className="flex items-center justify-between px-4 pb-2 text-slate-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">My Workspaces</span>
              <button 
                onClick={() => setIsWorkspaceModalOpen(true)}
                className="p-0.5 rounded hover:bg-slate-800 hover:text-slate-205 text-slate-400 transition-colors"
                title="Create Workspace"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            
            <div className="space-y-0.5">
              {workspaces.map((ws) => (
                <NavLink
                  key={ws.id}
                  to={`/workspace/${ws.id}`}
                  onClick={onClose}
                  className={({ isActive }) => `
                    flex items-center space-x-2.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150
                    ${isActive 
                      ? 'text-white bg-slate-800' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'}
                  `}
                >
                  <Briefcase className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                  <span className="truncate flex-grow">{ws.name}</span>
                  <ChevronRight className="w-3 h-3 text-slate-600 shrink-0" />
                </NavLink>
              ))}

              {workspaces.length === 0 && (
                <div className="px-4 py-2 text-3xs text-slate-550 italic">
                  No active workspaces.
                </div>
              )}
            </div>
          </div>

          {/* Recent Boards Section */}
          <div>
            <div className="px-4 pb-2 text-slate-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Recent Boards</span>
            </div>
            
            <div className="space-y-0.5">
              {recentBoards.map((b) => (
                <NavLink
                  key={b.id}
                  to={`/board/${b.id}`}
                  onClick={onClose}
                  className={({ isActive }) => `
                    flex items-center space-x-2.5 px-4 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150
                    ${isActive 
                      ? 'text-white bg-slate-800' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'}
                  `}
                >
                  <span className={`w-2.5 h-2.5 rounded shrink-0 ${b.bgColor || b.background_color || 'bg-blue-600'}`} />
                  <span className="truncate">{b.name || b.title}</span>
                </NavLink>
              ))}

              {recentBoards.length === 0 && (
                <div className="px-4 py-2 text-3xs text-slate-550 italic">
                  No active boards.
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Footer Area with Logout */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-2 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-150 text-left cursor-pointer"
          >
            <LogOut className="w-4.5 h-4.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Create Workspace Modal */}
      <CreateWorkspaceModal
        isOpen={isWorkspaceModalOpen}
        onClose={() => setIsWorkspaceModalOpen(false)}
        onSubmit={handleCreateWorkspace}
      />
    </>
  );
};

export default Sidebar;
