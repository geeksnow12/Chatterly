import React, { useState } from 'react';
import Sidebar from '../components/chat/Sidebar';
import ChatWindow from '../components/chat/ChatWindow';
import { useChat } from '../context/ChatContext';

const ChatPage = () => {
  const { activeConversation, setActiveConversation } = useChat();
  const [mobileView, setMobileView] = useState('sidebar'); // 'sidebar' | 'chat'

  const handleConversationSelect = (conv) => {
    setActiveConversation(conv);
    setMobileView('chat');
  };

  const handleBack = () => {
    setMobileView('sidebar');
  };

  return (
    <div className="h-screen flex overflow-hidden bg-gray-50 dark:bg-dark-bg">
      {/* Sidebar — hidden on mobile when chat is open */}
      <div className={`${mobileView === 'chat' ? 'hidden lg:flex' : 'flex'} w-full lg:w-auto`}>
        <Sidebar onConversationSelect={handleConversationSelect} />
      </div>

      {/* Chat window — hidden on mobile when sidebar is shown */}
      <div className={`${mobileView === 'sidebar' ? 'hidden lg:flex' : 'flex'} flex-1 min-w-0`}>
        <ChatWindow
          conversation={activeConversation}
          onBack={handleBack}
        />
      </div>
    </div>
  );
};

export default ChatPage;
