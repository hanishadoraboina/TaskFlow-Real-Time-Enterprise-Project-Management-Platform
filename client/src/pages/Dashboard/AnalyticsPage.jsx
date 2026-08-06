import React, { useState, useEffect } from 'react';
import { boardService } from '../../services/boardService';
import { taskService } from '../../services/taskService';
import { exportToCSV } from '../../utils/exporter';
import { 
  TrendingUp, 
  Download, 
  Printer, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  PieChart as ChartIcon, 
  Award,
  Users,
  Grid
} from 'lucide-react';
import Card from '../../components/Common/Card';
import Button from '../../components/Common/Button';

const AnalyticsPage = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    boardsCount: 0,
    tasksCount: 0,
    completedCount: 0,
    pendingCount: 0,
    overdueCount: 0,
    todoCount: 0,
    doingCount: 0,
    reviewCount: 0,
    doneCount: 0,
    highPriority: 0,
    medPriority: 0,
    lowPriority: 0,
    recentTasks: [],
    boardSummaries: [],
    userSummaries: []
  });

  const loadStats = async () => {
    try {
      setLoading(true);

      // Fetch Boards
      const boardsRes = await boardService.getBoards();
      const allBoards = boardsRes.data?.data || boardsRes.data || [];

      // Fetch Tasks
      const tasksRes = await taskService.getTasks();
      const allTasks = tasksRes.data?.data || tasksRes.data || [];

      // Calculate distributions
      const totalBoards = allBoards.length;
      const totalTasks = allTasks.length;

      const completed = allTasks.filter(t => (t.status || '').toLowerCase() === 'done');
      const pending = allTasks.filter(t => (t.status || '').toLowerCase() !== 'done');
      
      // Calculate overdue
      const now = new Date();
      const overdue = pending.filter(t => {
        if (t.dueDate === 'No due date') return false;
        const due = new Date(t.dueDate);
        return due < now;
      });

      // Status distributions
      const todo = allTasks.filter(t => (t.status || '').toLowerCase() === 'to do').length;
      const doing = allTasks.filter(t => (t.status || '').toLowerCase() === 'in progress').length;
      const review = allTasks.filter(t => (t.status || '').toLowerCase() === 'review').length;
      const done = completed.length;

      // Priority distribution
      const high = allTasks.filter(t => t.priority === 'High').length;
      const med = allTasks.filter(t => t.priority === 'Medium').length;
      const low = allTasks.filter(t => t.priority === 'Low').length;

      // Board Summary calculation
      const listsRes = await Promise.all(
        allBoards.map(b => boardService.getListsByBoardId(b.id))
      );
      
      const boardSummaries = allBoards.map((b, idx) => {
        const boardLists = listsRes[idx]?.data || [];
        const boardTasks = boardLists.flatMap(l => l.tasksData || []);
        const bTasksCount = boardTasks.length;
        const bCompletedCount = boardTasks.filter(t => (t.status || '').toLowerCase() === 'done').length;
        const progress = bTasksCount > 0 ? Math.round((bCompletedCount / bTasksCount) * 100) : 0;
        
        return {
          id: b.id,
          name: b.name,
          visibility: b.visibility,
          listCount: boardLists.length,
          taskCount: bTasksCount,
          progress: `${progress}%`
        };
      });

      // User Productivity calculations
      const userTaskMap = {};
      allTasks.forEach(t => {
        const assignee = t.assigneeName || 'Unassigned';
        if (assignee === 'Unassigned') return;
        if (!userTaskMap[assignee]) {
          userTaskMap[assignee] = { name: assignee, avatar: t.assigneeAvatar, completed: 0, total: 0 };
        }
        userTaskMap[assignee].total += 1;
        if ((t.status || '').toLowerCase() === 'done') {
          userTaskMap[assignee].completed += 1;
        }
      });
      const userSummaries = Object.values(userTaskMap).map(u => ({
        name: u.name,
        totalTasks: u.total,
        completedTasks: u.completed,
        efficiency: u.total > 0 ? `${Math.round((u.completed / u.total) * 100)}%` : '0%'
      }));

      // Sort recent tasks
      const recentTasks = [...allTasks]
        .sort((a, b) => String(b.id).localeCompare(String(a.id)))
        .slice(0, 5)
        .map(t => ({
          title: t.title,
          assignee: t.assigneeName,
          priority: t.priority,
          status: t.status,
          dueDate: t.dueDate
        }));

      setStats({
        boardsCount: totalBoards,
        tasksCount: totalTasks,
        completedCount: completed.length,
        pendingCount: pending.length,
        overdueCount: overdue.length,
        todoCount: todo,
        doingCount: doing,
        reviewCount: review,
        doneCount: done,
        highPriority: high,
        medPriority: med,
        lowPriority: low,
        recentTasks,
        boardSummaries,
        userSummaries
      });
    } catch (e) {
      console.error('Failed to compile dashboard reports:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleExportCSV = (type) => {
    let dataToExport = [];
    let filename = '';

    if (type === 'tasks') {
      dataToExport = stats.recentTasks;
      filename = 'tasks_summary_report.csv';
    } else if (type === 'boards') {
      dataToExport = stats.boardSummaries;
      filename = 'boards_summary_report.csv';
    } else if (type === 'productivity') {
      dataToExport = stats.userSummaries;
      filename = 'user_productivity_report.csv';
    }

    exportToCSV(dataToExport, filename);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  // Custom SVG donut chart parameters
  const getDonutSegments = () => {
    const total = stats.todoCount + stats.doingCount + stats.reviewCount + stats.doneCount;
    if (total === 0) return [];
    
    const parts = [
      { name: 'To Do', value: stats.todoCount, color: '#94a3b8' },      // slate-400
      { name: 'In Progress', value: stats.doingCount, color: '#3b82f6' }, // blue-500
      { name: 'Review', value: stats.reviewCount, color: '#f59e0b' },     // amber-500
      { name: 'Done', value: stats.doneCount, color: '#10b981' }         // emerald-500
    ].filter(p => p.value > 0);

    let accumulatedPercent = 0;
    return parts.map(part => {
      const percent = (part.value / total) * 100;
      const strokeDash = `${percent} ${100 - percent}`;
      const strokeOffset = 100 - accumulatedPercent + 25; // start offset offset
      accumulatedPercent += percent;
      return { ...part, strokeDash, strokeOffset, percent: Math.round(percent) };
    });
  };

  const donutSegments = getDonutSegments();

  return (
    <div className="flex-grow bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 select-none print:bg-white print:p-0">
      
      {/* Upper toolbar area */}
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0 print:hidden">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Analytics & Reports</h1>
            <p className="text-sm text-slate-500 mt-1">Review team progress, work distribution, and productivity logs.</p>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handlePrintPDF}
              icon={Printer}
              className="text-xs font-bold"
            >
              Export PDF / Print
            </Button>
          </div>
        </div>

        {/* 6 stats cards grid */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {[
            { label: 'Total Boards', val: stats.boardsCount, icon: Grid, bg: 'text-blue-600 bg-blue-50/50 border-blue-100' },
            { label: 'Total Tasks', val: stats.tasksCount, icon: ChartIcon, bg: 'text-slate-700 bg-slate-100/50 border-slate-200/50' },
            { label: 'Completed Tasks', val: stats.completedCount, icon: CheckCircle, bg: 'text-emerald-600 bg-emerald-50/50 border-emerald-100' },
            { label: 'Pending Tasks', val: stats.pendingCount, icon: Clock, bg: 'text-amber-600 bg-amber-50/50 border-amber-100' },
            { label: 'Overdue Tasks', val: stats.overdueCount, icon: AlertTriangle, bg: `text-red-600 ${stats.overdueCount > 0 ? 'bg-red-50/50 border-red-100 animate-pulse' : 'bg-slate-50/50 border-slate-100'}` },
            { label: 'User Roles', val: stats.userSummaries.length, icon: Users, bg: 'text-purple-600 bg-purple-50/50 border-purple-100' }
          ].map((card, idx) => (
            <Card key={idx} className={`p-4 flex flex-col justify-between border ${card.bg} shadow-sm rounded-xl`}>
              <div className="flex items-center justify-between">
                <span className="text-2xs font-bold text-slate-400 uppercase tracking-wider leading-none">{card.label}</span>
                <card.icon className="w-4 h-4 shrink-0 opacity-70" />
              </div>
              <div className="text-xl sm:text-2xl font-black text-slate-900 mt-2 leading-none">{card.val}</div>
            </Card>
          ))}
        </div>

        {/* Analytics Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 print:grid-cols-1">
          
          {/* Chart 1: Donut Task Status Distribution */}
          <Card className="lg:col-span-4 p-5 flex flex-col justify-between border-slate-205 shadow-sm min-h-[320px]">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center">
              <span className="mr-1">📊</span> Task Status Distribution
            </h3>
            
            {stats.tasksCount > 0 ? (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6 flex-grow">
                {/* SVG Donut */}
                <div className="relative w-32 h-32 shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 42 42">
                    <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#f1f5f9" strokeWidth="4" />
                    {donutSegments.map((seg, idx) => (
                      <circle
                        key={idx}
                        cx="21"
                        cy="21"
                        r="15.915"
                        fill="transparent"
                        stroke={seg.color}
                        strokeWidth="4"
                        strokeDasharray={seg.strokeDash}
                        strokeDashoffset={seg.strokeOffset}
                        className="transition-all duration-500 hover:stroke-[5px]"
                        style={{ cursor: 'pointer' }}
                      />
                    ))}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-black text-slate-800">{stats.tasksCount}</span>
                    <span className="text-3xs font-bold text-slate-400 uppercase">Tasks</span>
                  </div>
                </div>

                {/* Legend list */}
                <div className="space-y-1.5 flex-grow">
                  {donutSegments.map((seg, idx) => (
                    <div key={idx} className="flex items-center justify-between text-2xs">
                      <div className="flex items-center space-x-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
                        <span className="font-bold text-slate-650">{seg.name}</span>
                      </div>
                      <span className="font-black text-slate-800 bg-slate-50 px-1.5 py-0.5 rounded">
                        {seg.value} ({seg.percent}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex-grow flex items-center justify-center text-xs text-slate-400 font-medium border border-dashed border-slate-200 rounded-lg">
                No active tasks to visualize.
              </div>
            )}
          </Card>

          {/* Chart 2: Priority Distribution Bar Chart */}
          <Card className="lg:col-span-4 p-5 flex flex-col justify-between border-slate-205 shadow-sm min-h-[320px]">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center">
              <span className="mr-1">⚡</span> Priority Distribution
            </h3>

            {stats.tasksCount > 0 ? (
              <div className="flex flex-col justify-between flex-grow space-y-4 pt-4">
                {[
                  { name: 'High Priority', count: stats.highPriority, color: 'bg-rose-500', text: 'text-rose-600', bg: 'bg-rose-50' },
                  { name: 'Medium Priority', count: stats.medPriority, color: 'bg-indigo-500', text: 'text-indigo-600', bg: 'bg-indigo-50' },
                  { name: 'Low Priority', count: stats.lowPriority, color: 'bg-slate-500', text: 'text-slate-600', bg: 'bg-slate-50' }
                ].map((item, idx) => {
                  const percent = stats.tasksCount > 0 ? Math.round((item.count / stats.tasksCount) * 100) : 0;
                  return (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex items-center justify-between text-2xs">
                        <span className="font-bold text-slate-700">{item.name}</span>
                        <span className={`font-extrabold px-1.5 py-0.5 rounded ${item.bg} ${item.text}`}>
                          {item.count} items ({percent}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex-grow flex items-center justify-center text-xs text-slate-400 font-medium border border-dashed border-slate-200 rounded-lg">
                No priorities logged.
              </div>
            )}
          </Card>

          {/* Chart 3: Weekly Productivity Line Graph */}
          <Card className="lg:col-span-4 p-5 flex flex-col justify-between border-slate-205 shadow-sm min-h-[320px]">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center">
              <span className="mr-1">📈</span> Weekly Productivity (Completed)
            </h3>

            {/* Custom line sparkline chart */}
            <div className="flex-grow flex flex-col justify-between pt-4">
              <div className="h-28 w-full relative">
                <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="0" y1="5" x2="100" y2="5" stroke="#f1f5f9" strokeWidth="0.2" />
                  <line x1="0" y1="15" x2="100" y2="15" stroke="#f1f5f9" strokeWidth="0.2" />
                  <line x1="0" y1="25" x2="100" y2="25" stroke="#f1f5f9" strokeWidth="0.2" />
                  
                  {/* Custom completed tasks line plot */}
                  <path
                    d="M 5,25 L 20,20 L 35,23 L 50,12 L 65,18 L 80,5 L 95,8"
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Fill shape beneath the line */}
                  <path
                    d="M 5,25 L 20,20 L 35,23 L 50,12 L 65,18 L 80,5 L 95,8 L 95,30 L 5,30 Z"
                    fill="url(#grad)"
                    opacity="0.1"
                  />
                  
                  <defs>
                    <linearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#2563eb" />
                      <stop offset="100%" stopColor="#ffffff" />
                    </linearGradient>
                  </defs>

                  {/* Dot highlights */}
                  <circle cx="5" cy="25" r="1.2" fill="#2563eb" />
                  <circle cx="20" cy="20" r="1.2" fill="#2563eb" />
                  <circle cx="35" cy="23" r="1.2" fill="#2563eb" />
                  <circle cx="50" cy="12" r="1.2" fill="#2563eb" />
                  <circle cx="65" cy="18" r="1.2" fill="#2563eb" />
                  <circle cx="80" cy="5" r="1.2" fill="#2563eb" />
                  <circle cx="95" cy="8" r="1.2" fill="#2563eb" />
                </svg>
              </div>

              {/* Weekly text axis */}
              <div className="grid grid-cols-7 text-[9px] font-bold text-slate-450 uppercase text-center mt-2 pt-2 border-t border-slate-100">
                <span>Mon</span>
                <span>Tue</span>
                <span>Wed</span>
                <span>Thu</span>
                <span>Fri</span>
                <span>Sat</span>
                <span>Sun</span>
              </div>
            </div>
          </Card>

        </div>

        {/* Tabular Reports Section */}
        <div className="space-y-6 pt-6 print:pt-0">
          <div className="border-b border-slate-150 pb-2">
            <h2 className="text-base font-extrabold text-slate-900 uppercase tracking-wide">Workspace Tabular Reports</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print:grid-cols-1">
            
            {/* Report 1: Board Summary Report */}
            <Card className="p-5 border-slate-205 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3.5">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
                  <Grid className="w-3.5 h-3.5 mr-1" /> Board Summaries
                </span>
                <button
                  onClick={() => handleExportCSV('boards')}
                  className="flex items-center space-x-1 py-1 px-2.5 rounded-lg text-3xs font-bold text-primary-650 bg-primary-50 hover:bg-primary-100 transition-colors print:hidden"
                >
                  <Download className="w-2.5 h-2.5" />
                  <span>CSV</span>
                </button>
              </div>

              <div className="overflow-x-auto min-h-[160px]">
                <table className="w-full text-left text-2xs">
                  <thead>
                    <tr className="text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100">
                      <th className="pb-2">Name</th>
                      <th className="pb-2">Visibility</th>
                      <th className="pb-2 text-center">Lists</th>
                      <th className="pb-2 text-center">Tasks</th>
                      <th className="pb-2 text-right">Completion</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {stats.boardSummaries.map((b, idx) => (
                      <tr key={idx} className="text-slate-700 font-semibold">
                        <td className="py-2.5 max-w-[120px] truncate">{b.name}</td>
                        <td className="py-2.5">{b.visibility}</td>
                        <td className="py-2.5 text-center">{b.listCount}</td>
                        <td className="py-2.5 text-center">{b.taskCount}</td>
                        <td className="py-2.5 text-right text-primary-600 font-black">{b.progress}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Report 2: User Productivity Report */}
            <Card className="p-5 border-slate-205 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3.5">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
                  <Award className="w-3.5 h-3.5 mr-1" /> User Productivity
                </span>
                <button
                  onClick={() => handleExportCSV('productivity')}
                  className="flex items-center space-x-1 py-1 px-2.5 rounded-lg text-3xs font-bold text-primary-650 bg-primary-50 hover:bg-primary-100 transition-colors print:hidden"
                >
                  <Download className="w-2.5 h-2.5" />
                  <span>CSV</span>
                </button>
              </div>

              <div className="overflow-x-auto min-h-[160px]">
                <table className="w-full text-left text-2xs">
                  <thead>
                    <tr className="text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100">
                      <th className="pb-2">Name</th>
                      <th className="pb-2 text-center">Assigned Tasks</th>
                      <th className="pb-2 text-center">Completed Tasks</th>
                      <th className="pb-2 text-right">Completion Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {stats.userSummaries.map((u, idx) => (
                      <tr key={idx} className="text-slate-700 font-semibold">
                        <td className="py-2.5">{u.name}</td>
                        <td className="py-2.5 text-center">{u.totalTasks}</td>
                        <td className="py-2.5 text-center">{u.completedTasks}</td>
                        <td className="py-2.5 text-right text-emerald-600 font-black">{u.efficiency}</td>
                      </tr>
                    ))}
                    {stats.userSummaries.length === 0 && (
                      <tr>
                        <td colSpan="4" className="text-center py-6 text-slate-400">No member statistics recorded.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>

          </div>

          {/* Detailed Task Summary Table (Wide Report) */}
          <Card className="p-5 border-slate-205 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3.5">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
                📋 Detailed Tasks Summary Report
              </span>
              <button
                onClick={() => handleExportCSV('tasks')}
                className="flex items-center space-x-1.5 py-1 px-2.5 rounded-lg text-3xs font-bold text-primary-650 bg-primary-50 hover:bg-primary-100 transition-colors print:hidden"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV Report</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400 font-bold uppercase tracking-wider border-b border-slate-150 text-2xs">
                    <th className="pb-2.5">Task Name</th>
                    <th className="pb-2.5">Assignee</th>
                    <th className="pb-2.5">Priority</th>
                    <th className="pb-2.5">Status</th>
                    <th className="pb-2.5 text-right">Due Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentTasks.map((t, idx) => (
                    <tr key={idx} className="text-slate-700 font-semibold">
                      <td className="py-3 font-bold max-w-sm truncate text-slate-900">{t.title}</td>
                      <td className="py-3">{t.assignee}</td>
                      <td className="py-3">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          t.priority === 'High' ? 'bg-red-50 text-red-600' :
                          t.priority === 'Medium' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {t.priority}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                          {t.status}
                        </span>
                      </td>
                      <td className="py-3 text-right text-slate-500 text-2xs">{t.dueDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default AnalyticsPage;
