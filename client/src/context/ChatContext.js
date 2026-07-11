import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useSocket } from './SocketContext';
import { useAuth } from './AuthContext';
import { api } from './AuthContext';

const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  const { user } = useAuth();
  const { socket } = useSocket();

  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState({}); // { [convId]: Message[] }
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [typingUsers, setTypingUsers] = useState({}); // { [convId]: { userId, username } }
  const [loadingConvs, setLoadingConvs] = useState(false);
  const activeConvRef = useRef(null);

  activeConvRef.current = activeConversation;

  // Load conversations
  const fetchConversations = useCallback(async () => {
    setLoadingConvs(true);
    try {
      const res = await api.get('/conversations');
      setConversations(res.data);

      // Build initial online set
      const onlineSet = new Set();
      res.data.forEach((c) => {
        if (c.isOnline && c.other?._id) onlineSet.add(c.other._id);
      });
      setOnlineUsers(onlineSet);
    } catch (err) {
      console.error('fetchConversations error', err);
    } finally {
      setLoadingConvs(false);
    }
  }, []);

  // Load messages for a conversation
  const fetchMessages = useCallback(async (conversationId) => {
    if (messages[conversationId]) return;
    try {
      const res = await api.get(`/messages/${conversationId}`);
      setMessages((prev) => ({ ...prev, [conversationId]: res.data }));
    } catch (err) {
      console.error('fetchMessages error', err);
    }
  }, [messages]);

  // Open or create a conversation
  const openConversation = useCallback(async (recipientId) => {
    try {
      const res = await api.post('/conversations', { recipientId });
      const conv = res.data;

      setConversations((prev) => {
        const exists = prev.find((c) => c._id === conv._id);
        if (exists) return prev;
        return [conv, ...prev];
      });

      setActiveConversation(conv);
      return conv;
    } catch (err) {
      console.error('openConversation error', err);
    }
  }, []);

  // Socket events
  useEffect(() => {
    if (!socket) return;

    socket.on('user:online', ({ userId }) => {
      setOnlineUsers((prev) => new Set([...prev, userId]));
      setConversations((prev) =>
        prev.map((c) =>
          c.other?._id === userId ? { ...c, isOnline: true } : c
        )
      );
    });

    socket.on('user:offline', ({ userId, lastSeen }) => {
      setOnlineUsers((prev) => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
      setConversations((prev) =>
        prev.map((c) =>
          c.other?._id === userId
            ? { ...c, isOnline: false, other: { ...c.other, lastSeen } }
            : c
        )
      );
    });

    socket.on('message:new', (message) => {
      const convId = message.conversationId;
      setMessages((prev) => ({
        ...prev,
        [convId]: [...(prev[convId] || []), message],
      }));

      // Update conversation list
      setConversations((prev) => {
        const idx = prev.findIndex((c) => c._id === convId);
        if (idx === -1) return prev;
        const updated = {
          ...prev[idx],
          lastMessage: message,
          lastMessageAt: message.createdAt,
        };
        const rest = prev.filter((_, i) => i !== idx);
        return [updated, ...rest];
      });
    });

    socket.on('unread:increment', ({ conversationId }) => {
      setConversations((prev) =>
        prev.map((c) =>
          c._id === conversationId
            ? { ...c, unreadCount: (c.unreadCount || 0) + 1 }
            : c
        )
      );
    });

    socket.on('messages:delivered', ({ conversationId, userId: uid }) => {
      setMessages((prev) => {
        if (!prev[conversationId]) return prev;
        return {
          ...prev,
          [conversationId]: prev[conversationId].map((m) =>
            m.sender._id === user?._id && m.status === 'sent'
              ? { ...m, status: 'delivered' }
              : m
          ),
        };
      });
    });

    socket.on('message:seen', ({ conversationId, userId: uid, messageId }) => {
      setMessages((prev) => {
        if (!prev[conversationId]) return prev;
        return {
          ...prev,
          [conversationId]: prev[conversationId].map((m) =>
            m.sender._id === user?._id && m.status !== 'seen'
              ? { ...m, status: 'seen' }
              : m
          ),
        };
      });
    });

    socket.on('typing:start', ({ conversationId, userId: uid, username }) => {
      setTypingUsers((prev) => ({ ...prev, [conversationId]: { userId: uid, username } }));
    });

    socket.on('typing:stop', ({ conversationId }) => {
      setTypingUsers((prev) => {
        const next = { ...prev };
        delete next[conversationId];
        return next;
      });
    });

    return () => {
      socket.off('user:online');
      socket.off('user:offline');
      socket.off('message:new');
      socket.off('unread:increment');
      socket.off('messages:delivered');
      socket.off('message:seen');
      socket.off('typing:start');
      socket.off('typing:stop');
    };
  }, [socket, user]);

  // Join/leave conversation rooms
  useEffect(() => {
    if (!socket || !activeConversation) return;

    socket.emit('conversation:join', { conversationId: activeConversation._id });

    // Clear unread
    setConversations((prev) =>
      prev.map((c) =>
        c._id === activeConversation._id ? { ...c, unreadCount: 0 } : c
      )
    );

    return () => {
      socket.emit('conversation:leave', { conversationId: activeConversation._id });
    };
  }, [socket, activeConversation]);

  const sendMessage = useCallback(
    (conversationId, text) => {
      if (!socket || !text.trim()) return;
      socket.emit('message:send', { conversationId, text });
    },
    [socket]
  );

  const markSeen = useCallback(
    (conversationId, messageId) => {
      if (!socket) return;
      socket.emit('message:seen', { conversationId, messageId });
    },
    [socket]
  );

  const startTyping = useCallback(
    (conversationId) => {
      if (!socket) return;
      socket.emit('typing:start', { conversationId });
    },
    [socket]
  );

  const stopTyping = useCallback(
    (conversationId) => {
      if (!socket) return;
      socket.emit('typing:stop', { conversationId });
    },
    [socket]
  );

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversation,
        setActiveConversation,
        messages,
        onlineUsers,
        typingUsers,
        loadingConvs,
        fetchConversations,
        fetchMessages,
        openConversation,
        sendMessage,
        markSeen,
        startTyping,
        stopTyping,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
};
