import React from 'react';

const getInitials = (name = '') => {
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const Avatar = ({ user, size = 'md', showStatus = false, isOnline = false, isTyping = false }) => {
  const sizes = {
    xs: 'w-7 h-7 text-xs',
    sm: 'w-9 h-9 text-xs',
    md: 'w-11 h-11 text-sm',
    lg: 'w-14 h-14 text-base',
    xl: 'w-16 h-16 text-lg',
  };

  const dotSizes = {
    xs: 'w-2 h-2 -bottom-0.5 -right-0.5',
    sm: 'w-2.5 h-2.5 -bottom-0.5 -right-0.5',
    md: 'w-3 h-3 bottom-0 right-0',
    lg: 'w-3.5 h-3.5 bottom-0.5 right-0.5',
    xl: 'w-4 h-4 bottom-0.5 right-0.5',
  };

  return (
    <div className="relative flex-shrink-0">
      <div
        className={`${sizes[size]} rounded-full flex items-center justify-center font-bold text-white select-none`}
        style={{ backgroundColor: user?.avatarColor || '#6c63ff' }}
      >
        {getInitials(user?.username || '?')}
      </div>

      {showStatus && (
        <span
          className={`absolute ${dotSizes[size]} rounded-full border-2 border-white dark:border-dark-surface transition-colors duration-300 ${
            isTyping
              ? 'bg-typing'
              : isOnline
              ? 'bg-online'
              : 'bg-offline'
          }`}
        />
      )}
    </div>
  );
};

export default Avatar;
