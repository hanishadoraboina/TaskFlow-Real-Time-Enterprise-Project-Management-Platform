import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { Menu, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationDropdown from '../components/Notifications/NotificationDropdown';
import GlobalSearch from '../components/Board/GlobalSearch';
import { notificationService } from '../services/notificationService';

const DashboardLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user } = useAuth();

  // Notification States
  const [notifications, setNotifications] = useState([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await notificationService.getNotifications();
      const notifs = res.data?.data || res.data || [];
      setNotifications(Array.isArray(notifs) ? notifs : []);
    } catch (e) {
      console.error('Failed to fetch notifications:', e);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      fetchNotifications();
    } catch (e) {
      console.error('Failed to mark notification read:', e);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      fetchNotifications();
    } catch (e) {
      console.error('Failed to mark all read:', e);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Component */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-6 shrink-0 z-10 select-none gap-4">
          <div className="flex items-center space-x-3 shrink-0">
            {/* Mobile Hamburger menu toggle */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-700 md:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-semibold text-slate-400 md:inline hidden">Workspace</span>
            <span className="text-slate-300 md:inline hidden">/</span>
            <span className="text-sm font-bold text-slate-700 md:inline hidden">Project Dashboard</span>
          </div>

          {/* Global Search Center Input */}
          <div className="flex-1 max-w-xs sm:max-w-md mx-2">
            <GlobalSearch />
          </div>

          {/* User Status Bar & Alert Bell */}
          <div className="flex items-center space-x-4 shrink-0">
            
            {/* Notification Bell Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-150 hover:text-slate-750 relative transition-all focus:outline-none cursor-pointer"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-505 bg-red-500 text-white rounded-full text-[9px] w-4.5 h-4.5 flex items-center justify-center font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>
              
              <NotificationDropdown
                isOpen={isNotifOpen}
                onClose={() => setIsNotifOpen(false)}
                notifications={notifications}
                onMarkAsRead={handleMarkAsRead}
                onMarkAllAsRead={handleMarkAllAsRead}
              />
            </div>

            <Link 
              to="/profile" 
              className="flex items-center space-x-2.5 hover:bg-slate-50 p-1.5 rounded-lg border border-transparent transition-colors"
            >
              <img 
                src={user?.avatar} 
                alt={user?.name} 
                className="w-7 h-7 rounded-full object-cover border border-slate-200"
              />
              <span className="text-xs font-bold text-slate-655 text-slate-600 hidden sm:inline">{user?.name}</span>
            </Link>
          </div>
        </header>

        {/* Dynamic Page Container */}
        <main className="flex-1 overflow-y-auto bg-slate-50 flex flex-col">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
