import React, { useState, useEffect, useRef } from 'react';
import { getRooms, getMessages, sendMessage, aiChat, getWsUrl, Room, Message } from '../api';
import { useUser } from '../context/UserContext';
import { Send, ArrowLeft, Bot } from 'lucide-react';

const ChatRoom: React.FC = () => {
  const { username }                = useUser();
  const [rooms, setRooms]           = useState<Room[]>([]);
  const [activeRoom, setActiveRoom] = useState<Room | null>(null);
  const [messages, setMessages]     = useState<Message[]>([]);
  const [text, setText]             = useState('');
  const [sending, setSending]       = useState(false);
  const [aiTyping, setAiTyping]     = useState(false);
  const bottomRef                   = useRef<HTMLDivElement>(null);
  const wsRef                       = useRef<WebSocket | null>(null);
  const aiHistoryRef                = useRef<any[]>([]);

  useEffect(() => {
    getRooms().then(res => setRooms(res.data));
  }, []);

  useEffect(() => {
    if (!activeRoom) return;
    getMessages(activeRoom.id).then(res => setMessages(res.data));
    aiHistoryRef.current = [];

    const wsBase = getWsUrl();
    const ws     = new WebSocket(`${wsBase}/ws/${activeRoom.id}/${username}`);
    wsRef.current = ws;

    ws.onmessage = e => {
      const data = JSON.parse(e.data);
      if (data.type === 'system') {
        setMessages(prev => [...prev, {
          id:         Date.now(),
          room_id:    activeRoom.id,
          username:   'system',
          content:    data.content,
          created_at: new Date().toISOString()
        }]);
      } else {
        setMessages(prev => {
          const exists = prev.find(m => m.id === data.id);
          return exists ? prev : [...prev, data];
        });
      }
    };

    return () => ws.close();
  }, [activeRoom, username]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, aiTyping]);

  const getAiContext = (room: Room) => {
    const contexts: Record<string, string> = {
      'General Support':    'general mental health support',
      'Drugs & Substances': 'drug and alcohol struggles',
      'Relationships':      'relationship problems and heartbreak',
      'Peer Pressure':      'peer pressure from friends',
      'Kuinama':            'financial stress and no food money',
      'Academic Pressure':  'academic stress exams and CATs',
      'Loneliness':         'loneliness and feeling isolated',
      'Wins & Gratitude':   'celebrating wins and gratitude',
    };
    return contexts[room.name] || 'student mental health';
  };

  const handleSend = async () => {
    if (!text.trim() || !activeRoom || sending) return;
    const userMessage = text.trim();
    setSending(true);
    setText('');

    try {
      await sendMessage(activeRoom.id, username, userMessage);

      aiHistoryRef.current = [
        ...aiHistoryRef.current,
        { role: 'user', content: userMessage }
      ];

      setTimeout(async () => {
        setAiTyping(true);
        try {
          const context = getAiContext(activeRoom);
          const prompt  = `[Student is in the ${context} support room] ${userMessage}`;
          const res     = await aiChat(prompt, aiHistoryRef.current.slice(-6));
          const aiResponse = res.data.response;

          aiHistoryRef.current = [
            ...aiHistoryRef.current,
            { role: 'assistant', content: aiResponse }
          ];

          setMessages(prev => [...prev, {
            id:         Date.now() + 1,
            room_id:    activeRoom.id,
            username:   'Sniper AI',
            content:    aiResponse,
            created_at: new Date().toISOString(),
            type:       'ai'
          }]);
        } catch (err) {
          console.error('AI response failed:', err);
        } finally {
          setAiTyping(false);
        }
      }, 1500);

    } finally {
      setSending(false);
    }
  };

  if (!activeRoom) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <h2 className="text-xl font-bold text-gray-800 mb-1">Support Rooms</h2>
        <p className="text-gray-500 text-sm mb-6">
          Choose a room. Sniper AI will support you alongside your peers.
        </p>
        <div className="grid gap-3">
          {rooms.map(room => (
            <button
              key={room.id}
              onClick={() => setActiveRoom(room)}
              className="bg-white rounded-2xl p-4 text-left shadow-sm border border-purple-50 hover:border-purple-200 hover:shadow-md transition"
            >
              <div className="flex items-center gap-3">
                <span className="text-3xl">{room.emoji}</span>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">{room.name}</p>
                  <p className="text-sm text-gray-500">{room.description}</p>
                </div>
                <div className="flex items-center gap-1 text-xs text-purple-400 bg-purple-50 px-2 py-1 rounded-full">
                  <Bot className="w-3 h-3" />
                  <span>AI supported</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col h-[calc(100vh-64px)]">
      <div className="bg-white border-b border-purple-100 px-4 py-3 flex items-center gap-3">
        <button onClick={() => setActiveRoom(null)} className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-2xl">{activeRoom.emoji}</span>
        <div className="flex-1">
          <p className="font-semibold text-gray-800">{activeRoom.name}</p>
          <p className="text-xs text-gray-400">{activeRoom.description}</p>
        </div>
        <div className="flex items-center gap-1 text-xs text-green-500">
          <Bot className="w-3 h-3" />
          <span>Sniper AI active</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map(msg => {
          if (msg.username === 'system') {
            return (
              <div key={msg.id} className="text-center text-xs text-gray-400 py-1">
                {msg.content}
              </div>
            );
          }

          const isMe = msg.username === username;
          const isAI = msg.username === 'Sniper AI';

          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              {isAI && (
                <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center mr-2 shrink-0 mt-1">
                  <Bot className="w-4 h-4 text-white" />
                </div>
              )}
              <div className={`max-w-xs lg:max-w-md flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                {!isMe && (
                  <span className={`text-xs mb-1 ml-1 ${isAI ? 'text-purple-500 font-medium' : 'text-gray-400'}`}>
                    {isAI ? '🛡️ Sniper AI' : msg.username}
                  </span>
                )}
                <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  isMe
                    ? 'bg-purple-600 text-white rounded-tr-sm'
                    : isAI
                      ? 'bg-purple-50 text-gray-800 border border-purple-100 rounded-tl-sm'
                      : 'bg-white text-gray-800 shadow-sm rounded-tl-sm'
                }`}>
                  {msg.content.split('\n').map((line, j) => (
                    <p key={j} className={j > 0 ? 'mt-1' : ''}>{line}</p>
                  ))}
                </div>
              </div>
            </div>
          );
        })}

        {aiTyping && (
          <div className="flex justify-start">
            <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center mr-2 shrink-0">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-purple-50 border border-purple-100 px-4 py-3 rounded-2xl rounded-tl-sm">
              <div className="flex gap-1 items-center">
                <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="bg-white border-t border-purple-100 px-4 py-3">
        <div className="flex items-center gap-2 bg-gray-50 rounded-2xl px-4 py-2">
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder="Share what's on your mind..."
            className="flex-1 bg-transparent text-sm outline-none text-gray-700 placeholder-gray-400"
          />
          <button
            onClick={handleSend}
            disabled={!text.trim() || sending}
            className="text-purple-600 hover:text-purple-800 disabled:opacity-30 transition"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-gray-400 text-center mt-2">
          Anonymous · Safe space · Sniper AI responds to support you
        </p>
      </div>
    </div>
  );
};

export default ChatRoom;