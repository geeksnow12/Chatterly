import React from 'react';
import Avatar from '../ui/Avatar';
import { useChat } from '../../context/ChatContext';
import { formatLastSeen } from '../../utils/time';

const ChatHeader = ({ conversation, onBack }) => {
  const { onlineUsers, typingUsers } = useChat();

  const other = conversation?.other || conversation?.participants?.[0];
  const isOnline = other?._id ? onlineUsers.has(other._id) : false;
  const isTyping = conversation?._id ? !!typingUsers[conversation._id] : false;

  const statusText = () => {
    if (isTyping) return 'typing…';
    if (isOnline) return 'Online';
    return other?.lastSeen ? `Last seen ${formatLastSeen(other.lastSeen)}` : 'Offline';
  };

  return (
    <div className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100 dark:border-dark-border bg-white dark:bg-dark-surface">
      {/* Mobile back button */}
      {onBack && (
        <button
          onClick={onBack}
          className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-elevated mr-1"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>
      )}

      <Avatar user={other} size="md" showStatus isOnline={isOnline} isTyping={isTyping} />

      <div className="flex-1 min-w-0">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
          {other?.username || 'Unknown'}
        </h2>
        <p className={`text-xs truncate ${isTyping ? 'text-typing' : isOnline ? 'text-online' : 'text-gray-400'}`}>
          {statusText()}
        </p>
      </div>
    </div>
  );
};

export default ChatHeader;
