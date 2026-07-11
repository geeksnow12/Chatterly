import React from 'react';

const MessageStatus = ({ status }) => {
  if (status === 'seen') {
    return (
      <span title="Seen" className="inline-flex">
        <svg width="16" height="10" viewBox="0 0 16 10" className="text-seen" fill="currentColor">
          <path d="M1 5l3.5 3.5L11 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          <path d="M5 5l3.5 3.5L15 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        </svg>
      </span>
    );
  }

  if (status === 'delivered') {
    return (
      <span title="Delivered" className="inline-flex">
        <svg width="16" height="10" viewBox="0 0 16 10" className="text-delivered opacity-60" fill="currentColor">
          <path d="M1 5l3.5 3.5L11 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          <path d="M5 5l3.5 3.5L15 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        </svg>
      </span>
    );
  }

  // sent
  return (
    <span title="Sent" className="inline-flex opacity-50">
      <svg width="10" height="10" viewBox="0 0 10 10" className="text-white" fill="currentColor">
        <path d="M1 5l3 3L9 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      </svg>
    </span>
  );
};

export default MessageStatus;
