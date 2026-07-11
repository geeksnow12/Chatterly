import React, { useState, useRef } from 'react';
import EmojiPicker from 'emoji-picker-react';
import { useChat } from '../../context/ChatContext';
import { useTheme } from '../../context/ThemeContext';
import useTyping from '../../hooks/useTyping';

const MessageInput = ({ conversationId }) => {
  const { sendMessage } = useChat();
  const { dark } = useTheme();
  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const inputRef = useRef(null);
  const { handleTyping, clearTyping } = useTyping(conversationId);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    sendMessage(conversationId, trimmed);
    setText('');
    clearTyping();
    setShowEmoji(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e) => {
    setText(e.target.value);
    handleTyping();
  };

  const onEmojiClick = (emojiData) => {
    setText((prev) => prev + emojiData.emoji);
    inputRef.current?.focus();
  };

  return (
    <div className="relative px-4 py-3 bg-white dark:bg-dark-surface border-t border-gray-100 dark:border-dark-border">
      {/* Emoji Picker */}
      {showEmoji && (
        <div className="absolute bottom-full right-4 mb-2 z-50 shadow-2xl rounded-2xl overflow-hidden">
          <EmojiPicker
            theme={dark ? 'dark' : 'light'}
            onEmojiClick={onEmojiClick}
            width={320}
            height={380}
            searchDisabled={false}
            skinTonesDisabled
            previewConfig={{ showPreview: false }}
          />
        </div>
      )}

      <div className="flex items-end gap-2 bg-gray-50 dark:bg-dark-elevated rounded-2xl px-3 py-2 border border-gray-100 dark:border-dark-border focus-within:border-primary/40 focus-within:ring-1 focus-within:ring-primary/20 transition-all">
        {/* Emoji button */}
        <button
          type="button"
          onClick={() => setShowEmoji((s) => !s)}
          className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors mb-0.5 ${
            showEmoji
              ? 'bg-primary/10 text-primary'
              : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-surface'
          }`}
          title="Emoji"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
            <line x1="9" y1="9" x2="9.01" y2="9"/>
            <line x1="15" y1="9" x2="15.01" y2="9"/>
          </svg>
        </button>

        {/* Text input */}
        <textarea
          ref={inputRef}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Type a message…"
          rows={1}
          className="flex-1 bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 outline-none resize-none max-h-32 leading-relaxed py-1"
          style={{ scrollbarWidth: 'none' }}
        />

        {/* Send button */}
        <button
          type="button"
          onClick={handleSend}
          disabled={!text.trim()}
          className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all mb-0.5 ${
            text.trim()
              ? 'bg-primary text-white hover:bg-primary-hover shadow-sm'
              : 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
          }`}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>
    </div>
  );
};

export default MessageInput;
