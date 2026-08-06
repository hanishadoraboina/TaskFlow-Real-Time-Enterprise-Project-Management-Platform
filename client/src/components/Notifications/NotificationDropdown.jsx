import React from 'react';
import { Bell, Check, Trash2, X, AlertCircle } from 'lucide-react';
import Card from '../Common/Card';

const NotificationDropdown = ({
  isOpen,
  onClose,
  notifications,
  onMarkAsRead,
  onMarkAllAsRead
}) => {
  if (!isOpen) return null;

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <>
      {/* Click outside overlay */}
      <div className="fixed inset-0 z-30" onClick={onClose} />
      
      {/* Dropdown panel */}
      <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-150 rounded-xl shadow-xl z-40 text-left animate-in fade-in slide-in-from-top-2 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center space-x-2">
            <Bell className="w-4 h-4 text-primary-600 fill-primary-50" />
            <h3 className="text-sm font-bold text-slate-800">Notifications</h3>
            {unreadCount > 0 && (
              <span className="text-[10px] bg-primary-600 text-white font-bold px-1.5 py-0.5 rounded-full shrink-0">
                {unreadCount} new
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            {unreadCount > 0 && (
              <button
                onClick={onMarkAllAsRead}
                className="text-xs font-bold text-primary-650 hover:text-primary-750 hover:underline transition-colors shrink-0"
              >
                Mark all read
              </button>
            )}
            <button 
              onClick={onClose}
              className="p-1 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600 sm:hidden shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* List of Alerts */}
        <div className="max-h-[360px] overflow-y-auto divide-y divide-slate-100">
          {notifications.map((notif) => (
            <div 
              key={notif.id}
              onClick={() => !notif.isRead && onMarkAsRead(notif.id)}
              className={`
                p-4 text-xs transition-colors relative cursor-pointer
                ${notif.isRead ? 'bg-white hover:bg-slate-50/50' : 'bg-blue-50/20 hover:bg-blue-50/30'}
              `}
            >
              {/* Unread dot */}
              {!notif.isRead && (
                <span className="absolute top-4.5 right-4 w-2 h-2 bg-primary-600 rounded-full" />
              )}

              <div className="flex items-start space-x-2.5 pr-4">
                <AlertCircle className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                <div className="space-y-1">
                  <span className="block font-bold text-slate-800 leading-normal">{notif.title}</span>
                  <p className="text-slate-500 font-semibold leading-relaxed">{notif.message}</p>
                  <span className="block text-[10px] text-slate-400 font-medium mt-1">{notif.createdAt}</span>
                </div>
              </div>
            </div>
          ))}

          {notifications.length === 0 && (
            <div className="p-8 text-center text-slate-400">
              <span className="block text-xl mb-1">🔔</span>
              <span className="text-xs font-semibold">All caught up! No notifications.</span>
            </div>
          )}
        </div>

      </div>
    </>
  );
};

export default NotificationDropdown;
