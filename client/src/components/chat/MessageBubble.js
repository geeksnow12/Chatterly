import React from 'react';
import { formatTime } from '../../utils/time';
import MessageStatus from '../ui/MessageStatus';

const MessageBubble = ({ message, isOwn, showAvatar, prevSame }) => {
  const time = formatTime(message.createdAt);

  if (isOwn) {
    return (
      <div className={`flex justify-end ${prevSame ? 'mt-0.5' : 'mt-3'}`}>
        <div className="flex flex-col items-end max-w-xs lg:max-w-md">
          <div className="chat-bubble-sent">
            <p className="leading-relaxed">{message.text}</p>
          </div>
          <div className="flex items-center gap-1 mt-1 mr-0.5">
            <span className="text-[10px] text-gray-400">{time}</span>
            <MessageStatus status={message.status} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-end gap-2 ${prevSame ? 'mt-0.5' : 'mt-3'}`}>
      <div className="w-7 flex-shrink-0">
        {showAvatar && (
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
            style={{ backgroundColor: message.sender?.avatarColor || '#6c63ff' }}
          >
            {(message.sender?.username || '?').slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>
      <div className="flex flex-col max-w-xs lg:max-w-md">
        <div className="chat-bubble-received">
          <p className="leading-relaxed">{message.text}</p>
        </div>
        <span className="text-[10px] text-gray-400 mt-1 ml-0.5">{time}</span>
      </div>
    </div>
  );
};

export default MessageBubble;
