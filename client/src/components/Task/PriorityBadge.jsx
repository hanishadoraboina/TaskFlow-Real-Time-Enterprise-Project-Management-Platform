import React from 'react';

const PriorityBadge = ({ priority, className = '' }) => {
  const styles = {
    High: 'bg-red-50 text-red-700 border-red-100',
    Medium: 'bg-amber-50 text-amber-700 border-amber-100',
    Low: 'bg-emerald-50 text-emerald-700 border-emerald-100'
  };

  return (
    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${styles[priority] || 'bg-slate-50 text-slate-650'} ${className}`}>
      {priority}
    </span>
  );
};

export default PriorityBadge;
