import React, { useState, useEffect } from 'react';
import { Shield } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { checkUsername } from '../api';

const JoinPage: React.FC = () => {
  const { join }                        = useUser();
  const [username, setUsername]         = useState('');
  const [error, setError]               = useState('');
  const [loading, setLoading]           = useState(false);
  const [checking, setChecking]         = useState(false);
  const [available, setAvailable]       = useState<boolean | null>(null);

  useEffect(() => {
    if (username.length < 2) {
      setAvailable(null);
      return;
    }
    const timer = setTimeout(async () => {
      setChecking(true);
      try {
        const res = await checkUsername(username);
        setAvailable(res.data.available);
      } catch {
        setAvailable(null);
      } finally {
        setChecking(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [username]);

  const handleJoin = async () => {
    if (username.trim().length < 2) {
      setError('Username must be at least 2 characters');
      return;
    }
    if (available === false) {
      setError('Username already taken, please choose another');
      return;
    }
    setLoading(true);
    setError('');
    const result = await join(username.trim());
    if (!result.success) {
      setError(result.error || 'Something went wrong');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-white flex items-center justify-center px-4">
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Shield className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Sniper Mental Health</h1>
          <p className="text-gray-500 text-sm mt-1">Anonymous support for Kenyan students</p>
        </div>

        {/* Join card */}
        <div className="bg-white rounded-2xl shadow-sm border border-purple-50 p-6">
          <h2 className="font-bold text-gray-800 mb-1">Choose your username</h2>
          <p className="text-sm text-gray-500 mb-5">
            This is anonymous — no real name, email or password needed.
          </p>

          <div className="relative mb-2">
            <input
              value={username}
              onChange={e => {
                setUsername(e.target.value.replace(/\s/g, ''));
                setError('');
              }}
              onKeyDown={e => e.key === 'Enter' && handleJoin()}
              placeholder="e.g. CalmLion42"
              maxLength={30}
              className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition ${
                available === true  ? 'border-green-400 bg-green-50' :
                available === false ? 'border-red-400 bg-red-50' :
                'border-gray-200 focus:border-purple-400'
              }`}
            />
            {checking && (
              <span className="absolute right-3 top-3 text-xs text-gray-400">checking...</span>
            )}
            {available === true && !checking && (
              <span className="absolute right-3 top-3 text-xs text-green-500 font-medium">✓ Available</span>
            )}
            {available === false && !checking && (
              <span className="absolute right-3 top-3 text-xs text-red-500 font-medium">✗ Taken</span>
            )}
          </div>

          {error && (
            <p className="text-xs text-red-500 mb-3">{error}</p>
          )}

          <p className="text-xs text-gray-400 mb-5">
            Letters, numbers, hyphens and underscores only. Max 30 characters.
          </p>

          <button
            onClick={handleJoin}
            disabled={loading || username.length < 2 || available === false}
            className={`w-full py-3 rounded-xl text-sm font-semibold transition ${
              loading || username.length < 2 || available === false
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-purple-600 text-white hover:bg-purple-700 shadow-md'
            }`}
          >
            {loading ? 'Joining...' : 'Join anonymously →'}
          </button>
        </div>

        {/* Features */}
        <div className="mt-6 grid grid-cols-3 gap-3 text-center">
          {[
            { emoji: '🔒', label: 'Anonymous' },
            { emoji: '💬', label: 'Peer Support' },
            { emoji: '🤖', label: 'AI Companion' },
          ].map((f, i) => (
            <div key={i} className="bg-white rounded-xl p-3 shadow-sm border border-purple-50">
              <div className="text-xl mb-1">{f.emoji}</div>
              <div className="text-xs text-gray-500 font-medium">{f.label}</div>
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          Safe · Confidential · Not a substitute for professional care
        </p>
      </div>
    </div>
  );
};

export default JoinPage;