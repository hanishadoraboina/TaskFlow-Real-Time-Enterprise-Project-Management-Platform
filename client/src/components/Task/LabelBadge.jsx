import React from 'react';

const LabelBadge = ({ label, className = '' }) => {
  return (
    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-50/50 text-primary-700 border border-blue-100/50 ${className}`}>
      {label}
    </span>
  );
};

export default LabelBadge;
