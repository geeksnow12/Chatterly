import React, { useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import MessageBubble from './MessageBubble';
import TypingIndicator from '../ui/TypingIndicator';
import { groupMessagesByDate } from '../../utils/time';

const DateDivider = ({ date }) => {
  const d = new Date(date);
  const now = new Date();
  const label =
    d.toDateString() === now.toDateString()
      ? 'Today'
      : d.toDateString() === new Date(now - 86400000).toDateString()
      ? 'Yesterday'
      : d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="flex items-center gap-3 my-4">
      <div className="flex-1 h-px bg-gray-100 dark:bg-dark-border" />
      <span className="text-xs text-gray-400 dark:text-gray-500 font-medium px-2">{label}</span>
      <div className="flex-1 h-px bg-gray-100 dark:bg-dark-border" />
    </div>
  );
};

const MessageList = ({ conversationId }) => {
  const { user } = useAuth();
  const { messages, fetchMessages, typingUsers, markSeen } = useChat();
  const bottomRef = useRef(null);
  const listRef = useRef(null);
  const hasScrolledRef = useRef(false);

  const convMessages = messages[conversationId] || [];
  const typing = typingUsers[conversationId];

  useEffect(() => {
    fetchMessages(conversationId);
  }, [conversationId, fetchMessages]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (!bottomRef.current) return;
    if (!hasScrolledRef.current || convMessages.length > 0) {
      bottomRef.current.scrollIntoView({ behavior: hasScrolledRef.current ? 'smooth' : 'auto' });
      hasScrolledRef.current = true;
    }
  }, [convMessages.length, typing]);

  // Mark last message as seen
  useEffect(() => {
    const last = convMessages[convMessages.length - 1];
    if (last && last.sender?._id !== user?._id && last.status !== 'seen') {
      markSeen(conversationId, last._id);
    }
  }, [convMessages, conversationId, user, markSeen]);

  const grouped = groupMessagesByDate(convMessages);

  return (
    <div
      ref={listRef}
      className="flex-1 overflow-y-auto px-4 py-4 bg-gray-50 dark:bg-dark-bg"
    >
      {convMessages.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-primary">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
            </svg>
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">No messages yet</p>
          <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">Say hello 👋</p>
        </div>
      )}

      {grouped.map((item, i) => {
        if (item.type === 'date') {
          return <DateDivider key={item.id} date={item.date} />;
        }

        const msg = item;
        const isOwn = msg.sender?._id === user?._id || msg.sender === user?._id;
        const prevMsg = grouped[i - 1];
        const prevIsSame =
          prevMsg?.type === 'message' &&
          prevMsg.sender?._id === msg.sender?._id;
        const nextMsg = grouped[i + 1];
        const nextIsDifferent =
          !nextMsg || nextMsg.type === 'date' || nextMsg.sender?._id !== msg.sender?._id;

        return (
          <MessageBubble
            key={msg._id}
            message={msg}
            isOwn={isOwn}
            showAvatar={!isOwn && nextIsDifferent}
            prevSame={prevIsSame}
          />
        );
      })}

      {typing && (
        <div className="mt-3">
          <TypingIndicator username={typing.username} />
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
};

export default MessageList;
