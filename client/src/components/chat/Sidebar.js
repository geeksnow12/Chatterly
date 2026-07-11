import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { api } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';
import ThemeToggle from '../ui/ThemeToggle';
import { formatConvTime } from '../../utils/time';

const Sidebar = ({ onConversationSelect }) => {
  const { user, logout } = useAuth();
  const { conversations, activeConversation, openConversation, fetchConversations, onlineUsers, typingUsers, loadingConvs } = useChat();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const debounce = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.get(`/users/search?q=${encodeURIComponent(searchQuery)}`);
        setSearchResults(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(debounce);
  }, [searchQuery]);

  const handleSelectUser = async (userId) => {
    const conv = await openConversation(userId);
    setShowSearch(false);
    setSearchQuery('');
    setSearchResults([]);
    if (onConversationSelect) onConversationSelect(conv);
  };

  const handleSelectConv = (conv) => {
    if (onConversationSelect) onConversationSelect(conv);
  };

  return (
    <aside className="w-80 flex-shrink-0 h-full flex flex-col bg-white dark:bg-dark-surface border-r border-gray-100 dark:border-dark-border">
      {/* Header */}
      <div className="px-4 pt-5 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
            </svg>
          </div>
          <span className="font-bold text-gray-900 dark:text-white text-base">Chatterly</span>
        </div>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button
            onClick={() => setShowSearch((s) => !s)}
            className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors"
            title="Search users"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500 dark:text-gray-400">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Search bar */}
      {showSearch && (
        <div className="px-4 pb-3">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search people…"
              className="input-field pl-9"
              autoFocus
            />
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </div>

          {/* Search Results */}
          {searchQuery && (
            <div className="mt-2 bg-white dark:bg-dark-elevated rounded-xl border border-gray-100 dark:border-dark-border shadow-lg overflow-hidden">
              {searching && (
                <div className="p-3 text-center text-sm text-gray-400">Searching…</div>
              )}
              {!searching && searchResults.length === 0 && (
                <div className="p-3 text-center text-sm text-gray-400">No users found</div>
              )}
              {searchResults.map((u) => (
                <button
                  key={u._id}
                  onClick={() => handleSelectUser(u._id)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 dark:hover:bg-dark-surface transition-colors text-left"
                >
                  <Avatar user={u} size="sm" showStatus isOnline={onlineUsers.has(u._id)} />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{u.username}</p>
                    <p className="text-xs text-gray-400">{u.email}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Section label */}
      <div className="px-4 mb-2">
        <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
          Messages
        </p>
      </div>

      {/* Conversations list */}
      <div className="flex-1 overflow-y-auto px-2">
        {loadingConvs && (
          <div className="flex items-center justify-center py-8 text-gray-400 text-sm">
            Loading…
          </div>
        )}

        {!loadingConvs && conversations.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-primary">
                <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
              </svg>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">No conversations yet</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Search for someone to start chatting</p>
          </div>
        )}

        {conversations.map((conv) => {
          const other = conv.other || conv.participants?.find((p) => p._id !== user?._id);
          const isActive = activeConversation?._id === conv._id;
          const isTyping = !!typingUsers[conv._id];
          const isOnline = other?._id ? onlineUsers.has(other._id) : false;

          return (
            <div
              key={conv._id}
              onClick={() => handleSelectConv(conv)}
              className={`sidebar-item mb-1 ${isActive ? 'sidebar-item-active' : ''}`}
            >
              <Avatar user={other} size="md" showStatus isOnline={isOnline} isTyping={isTyping} />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-0.5">
                  <span className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                    {other?.username || 'Unknown'}
                  </span>
                  <span className="text-xs text-gray-400 flex-shrink-0 ml-1">
                    {formatConvTime(conv.lastMessageAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <p className={`text-xs truncate ${isTyping ? 'text-typing' : 'text-gray-400 dark:text-gray-500'}`}>
                    {isTyping ? 'typing…' : conv.lastMessage?.text || 'Start a conversation'}
                  </p>
                  {conv.unreadCount > 0 && (
                    <span className="ml-1 flex-shrink-0 bg-unread text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                      {conv.unreadCount > 99 ? '99+' : conv.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Current user footer */}
      <div className="px-4 py-3 border-t border-gray-100 dark:border-dark-border flex items-center gap-3">
        <Avatar user={user} size="sm" showStatus isOnline />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user?.username}</p>
          <p className="text-xs text-online">Online</p>
        </div>
        <button
          onClick={logout}
          title="Sign out"
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-elevated transition-colors text-gray-400 hover:text-red-500"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
