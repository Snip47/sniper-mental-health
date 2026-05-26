import React, { useState, useRef, useEffect } from 'react';
import { aiChat } from '../api';
import { Send, Shield, RefreshCw } from 'lucide-react';

interface ChatMessage {
  role:    'user' | 'assistant';
  content: string;
}

const QUICK_PROMPTS = [
  "I have no food money 😔",
  "I'm feeling peer pressure",
  "I just had a bad breakup",
  "I'm stressed about exams",
  "I think I drink too much",
  "I feel very lonely",
  "My parents are pressuring me",
  "I don't know my purpose",
];

const AIChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: "Sema! 👋 I'm Sniper AI, your anonymous mental health companion.\n\nI understand what Kenyan students go through — kuinama, peer pressure, relationship drama, academic stress and more.\n\nWhat's going on with you today? I'm here to listen, no judgment. 💙"
    }
  ]);
  const [text, setText]       = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef             = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (msg?: string) => {
    const userMsg = (msg || text).trim();
    if (!userMsg || loading) return;
    setText('');

    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const res     = await aiChat(userMsg, history);
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.response }]);
    } catch {
      setMessages(prev => [...prev, {
        role:    'assistant',
        content: "Pole, I'm having a small issue. Please try again in a moment 💙"
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([{
      role:    'assistant',
      content: "Sema! 👋 I'm Sniper AI, your anonymous mental health companion. What's going on with you today? I'm here to listen, no judgment. 💙"
    }]);
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col h-[calc(100vh-64px)]">

      {/* Header */}
      <div className="bg-white border-b border-purple-100 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-bold text-gray-800">Sniper AI</p>
            <p className="text-xs text-green-500">● Online · Anonymous · Confidential</p>
          </div>
        </div>
        <button
          onClick={handleClear}
          className="text-gray-400 hover:text-gray-600 transition"
          title="New chat"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center mr-2 shrink-0 mt-1">
                <Shield className="w-4 h-4 text-white" />
              </div>
            )}
            <div className={`max-w-sm px-4 py-3 rounded-2xl text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-purple-600 text-white rounded-tr-sm'
                : 'bg-white text-gray-800 shadow-sm rounded-tl-sm'
            }`}>
              {msg.content.split('\n').map((line, j) => (
                <p key={j} className={j > 0 ? 'mt-1.5' : ''}>{line}</p>
              ))}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center mr-2 shrink-0">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm">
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

      {/* Quick prompts */}
      {messages.length <= 1 && (
        <div className="px-4 pb-2">
          <p className="text-xs text-gray-400 mb-2">Quick start — tap to begin:</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleSend(prompt)}
                className="text-xs bg-purple-50 text-purple-600 px-3 py-1.5 rounded-full border border-purple-100 hover:bg-purple-100 transition"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="bg-purple-50 px-4 py-1.5 text-center">
        <p className="text-xs text-purple-400">
          Anonymous · Confidential · Not a substitute for professional counseling
        </p>
      </div>

      {/* Input */}
      <div className="bg-white border-t border-purple-100 px-4 py-3">
        <div className="flex items-center gap-2 bg-gray-50 rounded-2xl px-4 py-2.5">
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder="Sema chochote — I'm listening..."
            className="flex-1 bg-transparent text-sm outline-none text-gray-700 placeholder-gray-400"
          />
          <button
            onClick={() => handleSend()}
            disabled={!text.trim() || loading}
            className="text-purple-600 hover:text-purple-800 disabled:opacity-30 transition"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIChat;