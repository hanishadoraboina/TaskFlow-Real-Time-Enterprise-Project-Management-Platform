import React from 'react';
import { Search, Filter, ArrowUpDown, XCircle } from 'lucide-react';

const mockMembers = [
  'Hanisha',
  'Jordan Smith',
  'Morgan Taylor',
  'Taylor Lee',
  'Riley Davis',
  'Unassigned'
];

const priorityOptions = ['High', 'Medium', 'Low'];
const labelOptions = ['Design', 'Branding', 'Backend', 'Security', 'QA', 'Frontend', 'Docs', 'Writing', 'Repo'];

const TaskFilters = ({
  searchQuery,
  onSearchChange,
  priorityFilter,
  onPriorityChange,
  memberFilter,
  onMemberChange,
  labelFilter,
  onLabelChange,
  sortBy,
  onSortByChange,
  onClearFilters
}) => {
  const isFiltersActive = searchQuery || priorityFilter || memberFilter || labelFilter || sortBy !== 'newest';

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-150 shadow-xs flex flex-col lg:flex-row lg:items-center gap-4 w-full shrink-0 select-none">
      
      {/* Search Task bar */}
      <div className="relative flex-grow max-w-md">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
          <Search className="h-4 w-4" />
        </div>
        <input
          id="global-search-input"
          type="text"
          placeholder="Search tasks by title..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="block w-full rounded-lg border border-slate-200 text-xs pl-9 pr-4 py-2 bg-slate-50/50 hover:border-slate-350 focus:bg-white focus:outline-none focus:ring-1 focus:ring-primary-500 transition-all"
        />
      </div>

      {/* Select Dropdown Filters */}
      <div className="flex flex-wrap items-center gap-3">
        
        {/* Priority Filter */}
        <div className="flex items-center space-x-1.5 text-slate-500">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <select
            value={priorityFilter}
            onChange={(e) => onPriorityChange(e.target.value)}
            className="rounded-lg border border-slate-200 text-[11px] font-medium p-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-primary-500 cursor-pointer"
          >
            <option value="">All Priorities</option>
            {priorityOptions.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        {/* Member Filter */}
        <div className="flex items-center space-x-1.5 text-slate-500">
          <select
            value={memberFilter}
            onChange={(e) => onMemberChange(e.target.value)}
            className="rounded-lg border border-slate-200 text-[11px] font-medium p-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-primary-500 cursor-pointer"
          >
            <option value="">All Assignees</option>
            {mockMembers.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>

        {/* Labels Filter */}
        <div className="flex items-center space-x-1.5 text-slate-500">
          <select
            value={labelFilter}
            onChange={(e) => onLabelChange(e.target.value)}
            className="rounded-lg border border-slate-200 text-[11px] font-medium p-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-primary-500 cursor-pointer"
          >
            <option value="">All Labels</option>
            {labelOptions.map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>

        {/* Sorting controls */}
        <div className="flex items-center space-x-1.5 text-slate-500 border-l border-slate-100 pl-3">
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value)}
            className="rounded-lg border border-slate-200 text-[11px] font-medium p-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-primary-500 cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="dueDate">Due Date (Soonest)</option>
            <option value="priority">Priority (High to Low)</option>
          </select>
        </div>

        {/* Clear Filters Indicator */}
        {isFiltersActive && (
          <button
            onClick={onClearFilters}
            className="flex items-center space-x-1 py-1.5 px-2.5 rounded-lg text-xs font-semibold text-primary-650 hover:bg-primary-55 transition-colors"
          >
            <XCircle className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}

      </div>

    </div>
  );
};

export default TaskFilters;
