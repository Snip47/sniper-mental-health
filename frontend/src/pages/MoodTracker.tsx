import React, { useState, useEffect } from 'react';
import { logMood, getMoodHistory, MoodEntry } from '../api';
import { useUser } from '../context/UserContext';

const MOODS = [
  { value: 1, emoji: '😢', label: 'Very sad' },
  { value: 2, emoji: '😔', label: 'Sad' },
  { value: 3, emoji: '😐', label: 'Neutral' },
  { value: 4, emoji: '🙂', label: 'Good' },
  { value: 5, emoji: '😊', label: 'Great' },
];

const MoodTracker: React.FC = () => {
  const { username }                  = useUser();
  const [selected, setSelected]       = useState<number | null>(null);
  const [note, setNote]               = useState('');
  const [saving, setSaving]           = useState(false);
  const [saved, setSaved]             = useState(false);
  const [history, setHistory]         = useState<MoodEntry[]>([]);

  useEffect(() => {
    if (username) {
      getMoodHistory(username).then(res => setHistory(res.data));
    }
  }, [username]);

  const handleSave = async () => {
    if (!selected || saving) return;
    setSaving(true);
    try {
      await logMood(username, selected, note);
      setSaved(true);
      setNote('');
      const res = await getMoodHistory(username);
      setHistory(res.data);
      setTimeout(() => { setSaved(false); setSelected(null); }, 2000);
    } finally {
      setSaving(false);
    }
  };

  const avgMood = history.length > 0
    ? (history.slice(0, 7).reduce((s, e) => s + e.mood, 0) / Math.min(history.length, 7)).toFixed(1)
    : null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h2 className="text-xl font-bold text-gray-800 mb-1">Mood Tracker</h2>
      <p className="text-gray-500 text-sm mb-6">Check in with yourself daily. How are you feeling?</p>

      {/* Mood selector */}
      <div className="bg-white rounded-2xl p-6 shadow-sm mb-4">
        <p className="text-sm font-medium text-gray-600 mb-4">How are you feeling right now?</p>
        <div className="flex justify-between gap-2 mb-5">
          {MOODS.map(mood => (
            <button
              key={mood.value}
              onClick={() => setSelected(mood.value)}
              className={`flex-1 flex flex-col items-center py-3 rounded-xl transition ${
                selected === mood.value
                  ? 'bg-purple-100 border-2 border-purple-400 scale-105'
                  : 'bg-gray-50 border-2 border-transparent hover:bg-purple-50'
              }`}
            >
              <span className="text-3xl mb-1">{mood.emoji}</span>
              <span className="text-xs text-gray-500">{mood.label}</span>
            </button>
          ))}
        </div>

        <textarea
          value={note}
          onChange={e => setNote(e.target.value)}
          placeholder="Add a note (optional)... What's on your mind?"
          className="w-full bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-700 placeholder-gray-400 outline-none resize-none h-20 mb-4"
        />

        <button
          onClick={handleSave}
          disabled={!selected || saving}
          className={`w-full py-3 rounded-xl text-sm font-semibold transition ${
            saved
              ? 'bg-green-500 text-white'
              : selected
                ? 'bg-purple-600 text-white hover:bg-purple-700'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          {saved ? '✓ Mood saved!' : saving ? 'Saving...' : 'Save mood'}
        </button>
      </div>

      {/* Stats */}
      {history.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-4">
          <div className="flex items-center justify-between mb-4">
            <p className="font-semibold text-gray-700">7-day average</p>
            <span className="text-2xl">
              {MOODS.find(m => m.value === Math.round(Number(avgMood)))?.emoji}
            </span>
          </div>
          <div className="flex items-end gap-2 h-20">
            {history.slice(0, 7).reverse().map((entry, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full bg-purple-200 rounded-t-lg transition-all"
                  style={{ height: `${(entry.mood / 5) * 64}px`, background: `hsl(${240 + entry.mood * 20}, 60%, ${80 - entry.mood * 5}%)` }}
                />
                <span className="text-xs text-gray-400">
                  {new Date(entry.created_at).toLocaleDateString('en', { weekday: 'short' }).slice(0,2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <p className="font-semibold text-gray-700 mb-4">Recent entries</p>
          <div className="space-y-3">
            {history.slice(0, 10).map(entry => (
              <div key={entry.id} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                <span className="text-2xl">
                  {MOODS.find(m => m.value === entry.mood)?.emoji}
                </span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">
                      {MOODS.find(m => m.value === entry.mood)?.label}
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(entry.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  {entry.note && (
                    <p className="text-xs text-gray-500 mt-0.5">{entry.note}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MoodTracker;