'use client';
import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useGameStore } from '@/store/useGameStore';
import { Room, Player, Question, GameResult, ChatMessage } from '@/types';

let socketInstance: Socket | null = null;

export function useSocket() {
  const store = useGameStore();
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    if (!socketInstance) {
      socketInstance = io({
        transports: ['websocket', 'polling'],
        auth: { token: store.token || '' },
      });
    }

    const socket = socketInstance;

    socket.on('room:updated', (room: Room) => store.setRoom(room));

    socket.on('room:player_joined', (player: Player) => {
      const current = useGameStore.getState().room;
      // Ignore if we haven't received our room yet (room:updated will arrive next)
      if (!current) return;
      useGameStore.getState().setRoom({
        ...current,
        players: [...current.players.filter(p => p.id !== player.id), player],
      });
    });

    socket.on('room:player_left', (playerId: string) => store.playerLeft(playerId));

    socket.on('game:question', ({ question, index, total }: { question: Question; index: number; total: number }) => {
      store.setCurrentQuestion(question, index, total);
      store.setTimeLeft(question.timeLimit);
      playSound('question');
    });

    socket.on('game:timer', (t: number) => store.setTimeLeft(t));

    socket.on('game:answer_result', ({ correct, points }: { playerId: string; correct: boolean; points: number; score: number }) => {
      store.setHasAnswered(true, correct, points);
      playSound(correct ? 'correct' : 'wrong');
    });

    socket.on('game:scores', (players: Player[]) => store.updatePlayers(players));

    socket.on('game:finished', (result: GameResult) => {
      store.setGameResult(result);
      playSound('finish');
    });

    socket.on('chat:message', (msg: ChatMessage) => store.addMessage(msg));

    return () => {
      socket.off('room:updated');
      socket.off('room:player_joined');
      socket.off('room:player_left');
      socket.off('game:question');
      socket.off('game:timer');
      socket.off('game:answer_result');
      socket.off('game:scores');
      socket.off('game:finished');
      socket.off('chat:message');
      initialized.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return socketInstance;
}

function playSound(type: 'question' | 'correct' | 'wrong' | 'finish') {
  if (!useGameStore.getState().soundEnabled) return;
  if (typeof window === 'undefined') return;
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const configs: Record<string, { freq: number; duration: number; type: OscillatorType }> = {
      question: { freq: 440, duration: 0.15, type: 'sine' },
      correct: { freq: 880, duration: 0.3, type: 'sine' },
      wrong: { freq: 220, duration: 0.4, type: 'sawtooth' },
      finish: { freq: 660, duration: 0.6, type: 'triangle' },
    };

    const cfg = configs[type];
    osc.type = cfg.type;
    osc.frequency.setValueAtTime(cfg.freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + cfg.duration);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + cfg.duration);
  } catch {
    // AudioContext not available
  }
}

export { socketInstance };
