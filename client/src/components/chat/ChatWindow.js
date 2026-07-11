import React from 'react';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';

const ChatWindow = ({ conversation, onBack }) => {
  if (!conversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 dark:bg-dark-bg">
        <div className="text-center max-w-xs">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-primary">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
            </svg>
          </div>
          <h3 className="text-base font-semibold text-gray-700 dark:text-gray-200 mb-2">
            Your messages
          </h3>
          <p className="text-sm text-gray-400 dark:text-gray-500 leading-relaxed">
            Select a conversation from the sidebar or search for someone to start chatting.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-gray-50 dark:bg-dark-bg">
      <ChatHeader conversation={conversation} onBack={onBack} />
      <MessageList conversationId={conversation._id} />
      <MessageInput conversationId={conversation._id} />
    </div>
  );
};

export default ChatWindow;
