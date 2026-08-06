import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Users, 
  Layout, 
  CheckSquare, 
  Activity, 
  Clock, 
  Trash2, 
  UserX,
  UserCheck
} from 'lucide-react';
import Card from '../../components/Common/Card';
import Button from '../../components/Common/Button';
import UserAvatar from '../../components/Task/UserAvatar';

const AdminPage = () => {
  const [siteStats, setSiteStats] = useState({
    totalUsers: 8,
    totalBoards: 4,
    totalTasks: 21,
    completedTasks: 12,
    pendingTasks: 9,
    recentUsers: [
      { name: 'Alex Mercer', email: 'alex@taskflow.com', role: 'System Admin', joined: 'July 10, 2026', active: true },
      { name: 'Jordan Smith', email: 'jordan@taskflow.com', role: 'Project Manager', joined: 'July 12, 2026', active: true },
      { name: 'Morgan Taylor', email: 'morgan@taskflow.com', role: 'Lead Developer', joined: 'July 14, 2026', active: true },
      { name: 'Taylor Swift', email: 'taylor@taskflow.com', role: 'QA Analyst', joined: 'July 15, 2026', active: true },
      { name: 'Bruce Wayne', email: 'bruce@gotham.co', role: 'Stakeholder', joined: 'July 17, 2026', active: false }
    ],
    recentBoards: [
      { name: 'Sprint Launch Roadmap', owner: 'Jordan Smith', visibility: 'Team', tasks: 8 },
      { name: 'Branding Identity Redesign', owner: 'Alex Mercer', visibility: 'Private', tasks: 4 },
      { name: 'API Gateway Integration', owner: 'Morgan Taylor', visibility: 'Team', tasks: 9 }
    ],
    auditLogs: [
      { text: 'Alex Mercer deleted Board "Archive 2025"', time: '10 mins ago', type: 'delete' },
      { text: 'Jordan Smith created Board "Sprint Launch Roadmap"', time: '2 hours ago', type: 'create' },
      { text: 'Morgan Taylor completed Task "Develop login validation"', time: '4 hours ago', type: 'complete' },
      { text: 'Taylor Swift joined workspace "Branding Redesign"', time: '1 day ago', type: 'join' },
      { text: 'System backup task completed successfully', time: '1 day ago', type: 'backup' }
    ]
  });

  const toggleUserStatus = (email) => {
    const updatedUsers = siteStats.recentUsers.map(user => {
      if (user.email === email) {
        return { ...user, active: !user.active };
      }
      return user;
    });
    setSiteStats(prev => ({ ...prev, recentUsers: updatedUsers }));
  };

  return (
    <div className="flex-grow bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 select-none">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Title Header */}
        <div className="flex items-center space-x-3.5 pb-2 border-b border-slate-150">
          <div className="p-2 rounded-xl bg-red-50 text-red-600 border border-red-100">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">System Admin Console</h1>
            <p className="text-sm text-slate-500 mt-1">Monitor user registrations, board databases, server logs, and audit trails.</p>
          </div>
        </div>

        {/* Admin stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: 'Total Users', val: siteStats.totalUsers, icon: Users, color: 'text-blue-600 bg-blue-50/50 border-blue-100' },
            { label: 'Total Boards', val: siteStats.totalBoards, icon: Layout, color: 'text-indigo-600 bg-indigo-50/50 border-indigo-100' },
            { label: 'Total Tasks', val: siteStats.totalTasks, icon: CheckSquare, color: 'text-slate-700 bg-slate-100/50 border-slate-200/50' },
            { label: 'Completed Tasks', val: siteStats.completedCount || 12, icon: CheckSquare, color: 'text-emerald-600 bg-emerald-50/50 border-emerald-100' },
            { label: 'Pending Tasks', val: siteStats.pendingCount || 9, icon: Clock, color: 'text-amber-600 bg-amber-50/50 border-amber-100' }
          ].map((item, idx) => (
            <Card key={idx} className={`p-4 flex flex-col justify-between border ${item.color} shadow-sm rounded-xl`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.label}</span>
                <item.icon className="w-4 h-4 shrink-0 opacity-70" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-slate-900 mt-2 leading-none">{item.val}</div>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT: Recent Users Database (col-span-8) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* User List Panel */}
            <Card className="p-5 border-slate-205 shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
                <Users className="w-4 h-4 mr-1 text-slate-350" /> System Registrations & Users
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100 text-2xs">
                      <th className="pb-2.5">User</th>
                      <th className="pb-2.5">Role</th>
                      <th className="pb-2.5">Joined Date</th>
                      <th className="pb-2.5 text-center">Status</th>
                      <th className="pb-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {siteStats.recentUsers.map((u, idx) => (
                      <tr key={idx} className="text-slate-700 font-semibold">
                        <td className="py-3 flex items-center space-x-2.5">
                          <UserAvatar name={u.name} size="xs" />
                          <div>
                            <span className="block font-bold text-slate-850">{u.name}</span>
                            <span className="text-[10px] text-slate-400 font-medium">{u.email}</span>
                          </div>
                        </td>
                        <td className="py-3 text-2xs font-bold text-slate-500 uppercase">{u.role}</td>
                        <td className="py-3 text-slate-500 text-2xs">{u.joined}</td>
                        <td className="py-3 text-center">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            u.active ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                          }`}>
                            {u.active ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => toggleUserStatus(u.email)}
                            className={`p-1.5 rounded-lg border text-2xs font-bold transition-all ${
                              u.active 
                                ? 'border-red-200 text-red-600 hover:bg-red-50' 
                                : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                            }`}
                            title={u.active ? 'Suspend User' : 'Activate User'}
                          >
                            {u.active ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Active Boards Table */}
            <Card className="p-5 border-slate-205 shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
                <Layout className="w-4 h-4 mr-1 text-slate-350" /> System Workspace Boards
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100 text-2xs">
                      <th className="pb-2.5">Board Title</th>
                      <th className="pb-2.5">Creator</th>
                      <th className="pb-2.5">Visibility</th>
                      <th className="pb-2.5 text-right">Tasks count</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {siteStats.recentBoards.map((b, idx) => (
                      <tr key={idx} className="text-slate-700 font-semibold">
                        <td className="py-3 font-bold text-slate-900">{b.name}</td>
                        <td className="py-3">{b.owner}</td>
                        <td className="py-3">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            b.visibility === 'Team' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-655'
                          }`}>
                            {b.visibility}
                          </span>
                        </td>
                        <td className="py-3 text-right font-bold text-slate-800">{b.tasks} tasks</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

          </div>

          {/* RIGHT: Audit Activity Trails (col-span-4) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Audit Logs list */}
            <Card className="p-5 border-slate-205 shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
                <Activity className="w-4 h-4 mr-1 text-slate-350" /> System Audit Trails
              </h3>

              <div className="space-y-4">
                {siteStats.auditLogs.map((log, idx) => (
                  <div key={idx} className="flex items-start space-x-3 text-xs leading-normal">
                    <span className="text-slate-400 mt-0.5 shrink-0">⚙️</span>
                    <div>
                      <p className="text-slate-700 font-bold">{log.text}</p>
                      <span className="text-[10px] text-slate-450 block mt-0.5">{log.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

          </div>

        </div>

      </div>
    </div>
  );
};

export default AdminPage;
