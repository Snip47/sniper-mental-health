import React, { useState } from 'react';
import { UserProvider, useUser } from './context/UserContext';
import Navbar from './components/Navbar';
import ChatRoom from './pages/ChatRoom';
import AIChat from './pages/AIChat';
import MoodTracker from './pages/MoodTracker';
import { Shield } from 'lucide-react';

const AppContent: React.FC = () => {
  const { username, avatar, loading } = useUser();
  const [page, setPage]               = useState('rooms');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-purple-50">
        <div className="text-center">
          <Shield className="w-12 h-12 text-purple-500 mx-auto mb-4 animate-pulse" />
          <p className="text-purple-700 font-bold text-xl">Sniper Mental Health</p>
          <p className="text-purple-400 text-sm mt-1">Setting up your anonymous space...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar page={page} setPage={setPage} avatar={avatar} username={username} />
      {page === 'rooms' && <ChatRoom />}
      {page === 'ai'    && <AIChat />}
      {page === 'mood'  && <MoodTracker />}
    </div>
  );
};

const App: React.FC = () => (
  <UserProvider>
    <AppContent />
  </UserProvider>
);

export default App;