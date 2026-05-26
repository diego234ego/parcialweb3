'use client';
import { useEffect, useState } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { useSocket } from '@/hooks/useSocket';
import Lobby from '@/components/room/Lobby';
import WaitingRoom from '@/components/room/WaitingRoom';
import QuestionCard from '@/components/game/QuestionCard';
import GameFinished from '@/components/game/GameFinished';
import AuthModal from '@/components/ui/AuthModal';

export default function Home() {
  const room = useGameStore(s => s.room);
  const gameResult = useGameStore(s => s.gameResult);
  const currentQuestion = useGameStore(s => s.currentQuestion);
  const setUser = useGameStore(s => s.setUser);
  const soundEnabled = useGameStore(s => s.soundEnabled);
  const toggleSound = useGameStore(s => s.toggleSound);
  const user = useGameStore(s => s.user);
  const logout = useGameStore(s => s.logout);

  const [showAuth, setShowAuth] = useState(false);

  // Initialize socket connection
  useSocket();

  // Restore session from localStorage
  useEffect(() => {
    const token = localStorage.getItem('trivia_token');
    const userStr = localStorage.getItem('trivia_user');
    if (token && userStr) {
      try {
        const u = JSON.parse(userStr);
        setUser(u, token);
      } catch {
        localStorage.removeItem('trivia_token');
        localStorage.removeItem('trivia_user');
      }
    }
  }, [setUser]);

  // Determine which view to show
  let view: React.ReactNode;

  if (gameResult) {
    view = <GameFinished />;
  } else if (room?.status === 'playing' && currentQuestion) {
    view = <QuestionCard />;
  } else if (room?.status === 'playing' && !currentQuestion) {
    view = (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">⚡</div>
          <p className="text-white text-2xl font-bold">Get Ready!</p>
          <p className="text-gray-400 mt-2">Game is starting...</p>
        </div>
      </div>
    );
  } else if (room) {
    view = <WaitingRoom />;
  } else {
    view = <Lobby onAuthRequired={() => setShowAuth(true)} />;
  }

  return (
    <>
      {/* Top right controls */}
      <div className="fixed top-4 right-4 flex gap-2 z-40">
        <button
          onClick={toggleSound}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-900 border border-gray-800 text-lg hover:bg-gray-800 transition"
          title={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
        >
          {soundEnabled ? '🔊' : '🔇'}
        </button>

        {user ? (
          <div className="flex items-center gap-2 bg-gray-900 border border-gray-800 rounded-full px-3 py-1">
            <span className="text-lg">{user.avatar}</span>
            <span className="text-white text-sm font-medium">{user.username}</span>
            <button
              onClick={logout}
              className="text-gray-500 hover:text-red-400 text-xs ml-1 transition"
            >
              ✕
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowAuth(true)}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-sm font-bold rounded-full transition"
          >
            Sign In
          </button>
        )}
      </div>

      {view}

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  );
}
