import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { accessToken, user } = useAuth();
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const heartbeatRef = useRef(null);

  useEffect(() => {
    if (!accessToken || !user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setConnected(false);
      }
      return;
    }

    const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 
      (process.env.NODE_ENV === 'production' 
        ? process.env.REACT_APP_API_URL 
        : 'http://localhost:5000');

    socketRef.current = io(SOCKET_URL, {
      auth: { token: accessToken },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    const socket = socketRef.current;

    socket.on('connect', () => {
      setConnected(true);
      // Heartbeat every 2 min to keep online status fresh
      heartbeatRef.current = setInterval(() => {
        socket.emit('heartbeat');
      }, 2 * 60 * 1000);
    });

    socket.on('disconnect', () => {
      setConnected(false);
      clearInterval(heartbeatRef.current);
    });

    return () => {
      clearInterval(heartbeatRef.current);
      socket.disconnect();
    };
  }, [accessToken, user]);

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, connected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used within SocketProvider');
  return ctx;
};
