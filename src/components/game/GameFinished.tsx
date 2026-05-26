'use client';
import { useEffect, useState } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { socketInstance } from '@/hooks/useSocket';

interface HistoryEntry {
  gameId: string;
  category: string;
  totalQuestions: number;
  playedAt: number;
  myScore: number;
  myRank: number;
  myStreak: number;
  winner: { username: string; avatar: string };
  players: { username: string; avatar: string; score: number; rank: number }[];
}

export default function GameFinished() {
  const result = useGameStore(s => s.gameResult);
  const clearRoom = useGameStore(s => s.clearRoom);
  const token = useGameStore(s => s.token);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (!token) return;
    fetch('/api/history', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setHistory(d.history || []));
  }, [token]);

  if (!result) return null;

  const myId = socketInstance?.id;
  const me = result.players.find(p => p.id === myId);
  const myRank = result.players.findIndex(p => p.id === myId) + 1;
  const isWinner = result.winner.id === myId;

  function playAgain() {
    socketInstance?.emit('room:leave');
    clearRoom();
  }

  const medals = ['🥇', '🥈', '🥉'];
  const catIcons: Record<string, string> = {
    mixed: '🎲', programming: '💻', videogames: '🎮',
    anime: '⛩️', general: '🌍', math: '📐', movies: '🎬',
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Winner banner */}
        <div className="text-center mb-8">
          <div className="text-7xl mb-3">{isWinner ? '🏆' : '🎮'}</div>
          <h1 className="text-4xl font-black text-white">
            {isWinner ? 'You Won!' : 'Game Over!'}
          </h1>
          <p className="text-gray-400 mt-2">
            {catIcons[result.category]} {result.category} &bull; {result.totalQuestions} questions
          </p>
        </div>

        {/* My result */}
        {me && (
          <div className={`rounded-2xl p-6 mb-6 border text-center ${
            isWinner ? 'bg-yellow-500/10 border-yellow-500/40' : 'bg-gray-900 border-gray-800'
          }`}>
            <p className="text-gray-400 text-sm mb-1">Your Score</p>
            <p className="text-5xl font-black text-white mb-1">{me.score.toLocaleString()}</p>
            <p className={`text-lg font-bold ${isWinner ? 'text-yellow-400' : 'text-gray-400'}`}>
              Rank #{myRank} {medals[myRank - 1] || ''}
            </p>
            {token && (
              <p className="text-green-400 text-xs mt-2">✓ Saved to your history</p>
            )}
          </div>
        )}

        {/* Final leaderboard */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden mb-6">
          <div className="px-5 py-4 border-b border-gray-800">
            <h3 className="text-white font-bold">Final Leaderboard</h3>
          </div>
          <div className="divide-y divide-gray-800">
            {result.players.map((p, i) => (
              <div key={p.id} className={`flex items-center gap-4 px-5 py-4 ${p.id === myId ? 'bg-purple-500/10' : ''}`}>
                <span className="text-xl w-8 text-center">
                  {medals[i] || <span className="text-gray-600 font-bold text-sm">{i + 1}</span>}
                </span>
                <span className="text-2xl">{p.avatar}</span>
                <div className="flex-1">
                  <p className="text-white font-semibold">
                    {p.username}
                    {p.id === myId && <span className="ml-2 text-purple-400 text-xs">(you)</span>}
                  </p>
                  {p.streak > 0 && (
                    <p className="text-orange-400 text-xs">Best streak: {p.streak} 🔥</p>
                  )}
                </div>
                <span className="text-white font-black">{p.score.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Match history from DB */}
        {token && history.length > 0 && (
          <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden mb-6">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="w-full px-5 py-4 text-left flex items-center justify-between hover:bg-gray-800/50 transition"
            >
              <span className="text-white font-bold">
                📜 Match History <span className="text-gray-500 text-sm font-normal">({history.length} games)</span>
              </span>
              <span className="text-gray-400">{showHistory ? '▲' : '▼'}</span>
            </button>

            {showHistory && (
              <div className="divide-y divide-gray-800 border-t border-gray-800">
                {history.map((h) => (
                  <div key={h.gameId} className="px-5 py-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="text-gray-300 text-sm font-medium">
                          {catIcons[h.category] || '🎲'} {h.category} &bull; {h.totalQuestions}Q
                        </p>
                        <p className="text-gray-600 text-xs">
                          {new Date(h.playedAt).toLocaleDateString()} &bull; Winner: {h.winner.avatar} {h.winner.username}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-purple-400 font-black">{h.myScore.toLocaleString()} pts</p>
                        <p className="text-gray-500 text-xs">
                          Rank #{h.myRank} {medals[h.myRank - 1] || ''}
                          {h.myStreak > 1 && ` &bull; 🔥${h.myStreak}`}
                        </p>
                      </div>
                    </div>
                    {/* Mini scoreboard */}
                    <div className="flex gap-2 flex-wrap">
                      {h.players.map((p, i) => (
                        <span key={i} className="text-xs bg-gray-800 rounded-lg px-2 py-1 text-gray-400">
                          {p.avatar} {p.username}: {p.score.toLocaleString()}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!token && (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl px-5 py-4 mb-6 text-center">
            <p className="text-gray-400 text-sm">Sign in to save your match history permanently</p>
          </div>
        )}

        <button
          onClick={playAgain}
          className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-4 rounded-xl text-lg transition"
        >
          Play Again
        </button>
      </div>
    </div>
  );
}
