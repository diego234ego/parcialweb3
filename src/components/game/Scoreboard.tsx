'use client';
import { useGameStore } from '@/store/useGameStore';

export default function Scoreboard() {
  const room = useGameStore(s => s.room);
  if (!room) return null;

  const sorted = [...room.players].sort((a, b) => b.score - a.score);

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-800">
        <h3 className="text-white font-bold text-sm">🏆 Scoreboard</h3>
      </div>
      <div className="divide-y divide-gray-800">
        {sorted.map((p, i) => (
          <div key={p.id} className="flex items-center gap-3 px-4 py-3">
            <span className={`text-sm font-black w-5 text-center ${
              i === 0 ? 'text-yellow-400' : i === 1 ? 'text-gray-300' : i === 2 ? 'text-orange-400' : 'text-gray-600'
            }`}>
              {i === 0 ? '👑' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}`}
            </span>
            <span className="text-xl">{p.avatar}</span>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-semibold truncate">{p.username}</p>
              {p.streak > 1 && (
                <p className="text-orange-400 text-xs">🔥 {p.streak} streak</p>
              )}
            </div>
            <span className="text-purple-400 font-black text-sm">{p.score.toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
