'use client';
import { useState } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { Category } from '@/types';
import { socketInstance } from '@/hooks/useSocket';

const CATEGORIES: { value: Category | 'mixed'; label: string; icon: string }[] = [
  { value: 'mixed', label: 'Mixed', icon: '🎲' },
  { value: 'programming', label: 'Programming', icon: '💻' },
  { value: 'videogames', label: 'Video Games', icon: '🎮' },
  { value: 'anime', label: 'Anime', icon: '⛩️' },
  { value: 'general', label: 'General', icon: '🌍' },
  { value: 'math', label: 'Math', icon: '📐' },
  { value: 'movies', label: 'Movies', icon: '🎬' },
];

interface Props {
  onAuthRequired: () => void;
}

export default function Lobby({ onAuthRequired }: Props) {
  const user = useGameStore(s => s.user);
  const setRoom = useGameStore(s => s.setRoom);

  const [tab, setTab] = useState<'create' | 'join'>('create');
  const [username, setUsername] = useState(user?.username || '');
  const [joinCode, setJoinCode] = useState('');
  const [category, setCategory] = useState<Category | 'mixed'>('mixed');
  const [maxPlayers, setMaxPlayers] = useState(8);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function effectiveUsername() {
    return (user?.username || username).trim();
  }

  function createRoom() {
    const name = effectiveUsername();
    if (!name) { setError('Enter a username'); return; }
    setLoading(true);
    setError('');
    socketInstance?.emit('room:create', { username: name, category, maxPlayers }, (room: any) => {
      setLoading(false);
      setRoom(room);
    });
  }

  function joinRoom() {
    const name = effectiveUsername();
    if (!name) { setError('Enter a username'); return; }
    if (!joinCode.trim()) { setError('Enter a room code'); return; }
    setLoading(true);
    setError('');
    socketInstance?.emit('room:join', { code: joinCode.trim(), username: name }, (result: any) => {
      setLoading(false);
      if (result.success) {
        setRoom(result.room);
      } else {
        setError(result.error || 'Could not join room');
      }
    });
  }

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-4">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="text-7xl mb-4">⚡</div>
        <h1 className="text-5xl font-black text-white tracking-tight">
          TRIVIA<span className="text-purple-400">BATTLE</span>
        </h1>
        <p className="text-gray-400 mt-2 text-lg">Real-time multiplayer trivia</p>
      </div>

      <div className="w-full max-w-md">
        {/* Tabs */}
        <div className="flex bg-gray-900 rounded-2xl p-1 mb-6">
          {(['create', 'join'] as const).map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setError(''); }}
              className={`flex-1 py-3 rounded-xl font-bold text-sm transition capitalize ${
                tab === t ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {t === 'create' ? '+ Create Room' : '→ Join Room'}
            </button>
          ))}
        </div>

        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
          {/* Username */}
          {!user && (
            <div className="mb-4">
              <label className="text-gray-400 text-xs uppercase tracking-wider mb-1 block">Guest Username</label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Your name..."
                maxLength={20}
                className="w-full bg-gray-800 text-white rounded-xl px-4 py-3 border border-gray-700 focus:border-purple-500 outline-none transition"
              />
            </div>
          )}

          {user && (
            <div className="flex items-center gap-3 mb-4 bg-gray-800 rounded-xl px-4 py-3">
              <span className="text-2xl">{user.avatar}</span>
              <div>
                <p className="text-white font-bold">{user.username}</p>
                <p className="text-green-400 text-xs">Logged in</p>
              </div>
            </div>
          )}

          {tab === 'create' && (
            <>
              {/* Category selector */}
              <div className="mb-4">
                <label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">Category</label>
                <div className="grid grid-cols-4 gap-2">
                  {CATEGORIES.map(c => (
                    <button
                      key={c.value}
                      onClick={() => setCategory(c.value)}
                      className={`flex flex-col items-center p-2 rounded-xl text-xs font-medium transition border ${
                        category === c.value
                          ? 'border-purple-500 bg-purple-500/20 text-white'
                          : 'border-gray-700 text-gray-400 hover:border-gray-500'
                      }`}
                    >
                      <span className="text-lg">{c.icon}</span>
                      <span className="mt-1 leading-tight text-center">{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Max players */}
              <div className="mb-6">
                <label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">
                  Max Players: {maxPlayers}
                </label>
                <input
                  type="range"
                  min={2}
                  max={10}
                  value={maxPlayers}
                  onChange={e => setMaxPlayers(Number(e.target.value))}
                  className="w-full accent-purple-500"
                />
                <div className="flex justify-between text-gray-600 text-xs mt-1">
                  <span>2</span><span>10</span>
                </div>
              </div>

              <button
                onClick={createRoom}
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold py-4 rounded-xl text-lg transition"
              >
                {loading ? 'Creating...' : 'Create Room'}
              </button>
            </>
          )}

          {tab === 'join' && (
            <>
              <div className="mb-6">
                <label className="text-gray-400 text-xs uppercase tracking-wider mb-2 block">Room Code</label>
                <input
                  type="text"
                  value={joinCode}
                  onChange={e => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="e.g. ABC123"
                  maxLength={6}
                  className="w-full bg-gray-800 text-white rounded-xl px-4 py-4 border border-gray-700 focus:border-purple-500 outline-none transition text-2xl font-mono text-center tracking-widest"
                />
              </div>

              <button
                onClick={joinRoom}
                disabled={loading}
                className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-bold py-4 rounded-xl text-lg transition"
              >
                {loading ? 'Joining...' : 'Join Room'}
              </button>
            </>
          )}

          {error && (
            <div className="mt-4 bg-red-500/20 border border-red-500/50 text-red-300 rounded-xl px-4 py-3 text-sm text-center">
              {error}
            </div>
          )}
        </div>

        {/* Auth CTA */}
        {!user && (
          <button
            onClick={onAuthRequired}
            className="w-full mt-4 py-3 text-purple-400 hover:text-purple-300 text-sm transition"
          >
            Sign in / Register to save scores →
          </button>
        )}
      </div>
    </div>
  );
}
