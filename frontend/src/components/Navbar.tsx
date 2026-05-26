import React from 'react';
import { Shield, MessageCircle, BarChart2, Bot } from 'lucide-react';

interface Props {
  page:     string;
  setPage:  (p: string) => void;
  avatar:   string;
  username: string;
}

const Navbar: React.FC<Props> = ({ page, setPage, avatar, username }) => {
  const tabs = [
    { id: 'rooms', label: 'Rooms',   icon: MessageCircle },
    { id: 'ai',    label: 'Sniper AI', icon: Bot },
    { id: 'mood',  label: 'Mood',    icon: BarChart2 },
  ];

  return (
    <nav className="bg-white border-b border-purple-100 px-4 py-3 sticky top-0 z-50 shadow-sm">
      <div className="max-w-2xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-purple-600" />
          <div>
            <span className="font-bold text-purple-700 text-base">Sniper</span>
            <span className="text-xs text-purple-400 ml-1">Mental Health</span>
          </div>
        </div>
        <div className="flex gap-1">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setPage(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition ${
                  page === tab.id
                    ? 'bg-purple-600 text-white'
                    : 'text-gray-500 hover:bg-purple-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span>{avatar}</span>
          <span className="hidden sm:inline truncate max-w-24">{username}</span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;