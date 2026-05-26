'use client';
import { useGameStore } from '@/store/useGameStore';
import { socketInstance } from '@/hooks/useSocket';
import { PowerUpType } from '@/types';

const PU_CONFIG: { type: PowerUpType; icon: string; label: string; desc: string }[] = [
  { type: 'double_points', icon: '2x', label: 'Double Points', desc: 'Doubles your points for this answer' },
  { type: 'skip_question', icon: '⏭', label: 'Skip', desc: 'Skip to the next question' },
  { type: 'extra_time', icon: '+5s', label: 'Extra Time', desc: 'Add 5 seconds to the timer' },
];

export default function PowerUps() {
  const room = useGameStore(s => s.room);
  const hasAnswered = useGameStore(s => s.hasAnswered);

  const me = room?.players.find(p => p.id === socketInstance?.id);
  if (!me) return null;

  function use(type: PowerUpType) {
    socketInstance?.emit('game:powerup', { type });
  }

  return (
    <div className="flex gap-2 justify-center">
      {PU_CONFIG.map(({ type, icon, label, desc }) => {
        const pu = me.powerUps.find(p => p.type === type);
        const disabled = !pu || pu.used || hasAnswered;
        return (
          <button
            key={type}
            onClick={() => !disabled && use(type)}
            disabled={disabled}
            title={desc}
            className={`flex flex-col items-center px-3 py-2 rounded-xl border text-xs font-bold transition ${
              disabled
                ? 'border-gray-800 bg-gray-900 text-gray-700 cursor-not-allowed'
                : 'border-yellow-500/50 bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20'
            }`}
          >
            <span className="text-base">{icon}</span>
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
