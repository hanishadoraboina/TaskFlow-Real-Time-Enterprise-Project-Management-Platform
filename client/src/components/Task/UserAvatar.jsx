import React from 'react';

const UserAvatar = ({ src, name = 'User', size = 'sm', className = '' }) => {
  const sizes = {
    xs: 'w-5 h-5 text-[8px]',
    sm: 'w-6 h-6 text-[10px]',
    md: 'w-8 h-8 text-xs',
    lg: 'w-10 h-10 text-sm'
  };

  const getInitials = (n) => {
    return n.split(' ').map(x => x[0]).join('').substring(0, 2).toUpperCase();
  };

  return src ? (
    <img 
      src={src} 
      alt={name} 
      className={`rounded-full border border-slate-200 object-cover ${sizes[size]} ${className}`}
      title={name}
    />
  ) : (
    <div 
      className={`rounded-full bg-primary-100 text-primary-700 font-bold border border-primary-200 flex items-center justify-center ${sizes[size]} ${className}`}
      title={name}
    >
      {getInitials(name)}
    </div>
  );
};

export default UserAvatar;
