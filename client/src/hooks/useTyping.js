import { useRef, useCallback } from 'react';
import { useChat } from '../context/ChatContext';

const TYPING_TIMEOUT = 2000;

const useTyping = (conversationId) => {
  const { startTyping, stopTyping } = useChat();
  const typingRef = useRef(false);
  const timerRef = useRef(null);

  const handleTyping = useCallback(() => {
    if (!conversationId) return;

    if (!typingRef.current) {
      typingRef.current = true;
      startTyping(conversationId);
    }

    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      typingRef.current = false;
      stopTyping(conversationId);
    }, TYPING_TIMEOUT);
  }, [conversationId, startTyping, stopTyping]);

  const clearTyping = useCallback(() => {
    if (typingRef.current) {
      typingRef.current = false;
      stopTyping(conversationId);
    }
    clearTimeout(timerRef.current);
  }, [conversationId, stopTyping]);

  return { handleTyping, clearTyping };
};

export default useTyping;
