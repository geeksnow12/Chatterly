import React from 'react';

const TypingIndicator = ({ username }) => (
  <div className="flex items-end gap-2 animate-fade-in mb-2">
    <div className="bg-white dark:bg-dark-elevated rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm flex items-center gap-1.5">
      <span className="w-2 h-2 rounded-full bg-typing animate-typing-dot" style={{ animationDelay: '0ms' }} />
      <span className="w-2 h-2 rounded-full bg-typing animate-typing-dot" style={{ animationDelay: '200ms' }} />
      <span className="w-2 h-2 rounded-full bg-typing animate-typing-dot" style={{ animationDelay: '400ms' }} />
    </div>
    <span className="text-xs text-gray-400 dark:text-gray-500 mb-1">{username} is typing</span>
  </div>
);

export default TypingIndicator;
