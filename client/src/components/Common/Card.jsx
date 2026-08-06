import React from 'react';

const Card = ({
  children,
  className = '',
  hover = false,
  onClick,
  ...props
}) => {
  const clickStyles = onClick ? 'cursor-pointer select-none' : '';
  const hoverStyles = hover 
    ? 'hover:-translate-y-1 hover:shadow-lg transition-all duration-300 hover:border-slate-300' 
    : '';

  return (
    <div
      onClick={onClick}
      className={`
        bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden
        ${clickStyles} ${hoverStyles} ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
