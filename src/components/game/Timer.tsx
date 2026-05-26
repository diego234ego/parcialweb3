'use client';
import { useGameStore } from '@/store/useGameStore';

export default function Timer() {
  const timeLeft = useGameStore(s => s.timeLeft);
  const currentQuestion = useGameStore(s => s.currentQuestion);
  const total = currentQuestion?.timeLimit || 15;
  const pct = Math.max(0, (timeLeft / total) * 100);

  const color =
    timeLeft <= 3 ? 'bg-red-500' :
    timeLeft <= 7 ? 'bg-yellow-500' :
    'bg-green-500';

  const textColor =
    timeLeft <= 3 ? 'text-red-400' :
    timeLeft <= 7 ? 'text-yellow-400' :
    'text-green-400';

  return (
    <div className="flex items-center gap-3">
      <span className={`text-3xl font-black w-14 text-center tabular-nums ${textColor} ${timeLeft <= 3 ? 'animate-pulse' : ''}`}>
        {timeLeft}
      </span>
      <div className="flex-1 h-3 bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
