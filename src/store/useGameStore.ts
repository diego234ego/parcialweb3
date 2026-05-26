'use client';
import { create } from 'zustand';
import { Room, Player, User, Question, GameResult, ChatMessage } from '@/types';

interface GameStore {
  user: User | null;
  token: string | null;
  room: Room | null;
  currentQuestion: Question | null;
  questionIndex: number;
  totalQuestions: number;
  timeLeft: number;
  gameResult: GameResult | null;
  hasAnswered: boolean;
  lastAnswerCorrect: boolean | null;
  lastPoints: number;
  soundEnabled: boolean;

  setUser: (user: User, token: string) => void;
  logout: () => void;
  setRoom: (room: Room) => void;
  clearRoom: () => void;
  setCurrentQuestion: (q: Question, index: number, total: number) => void;
  setTimeLeft: (t: number) => void;
  setHasAnswered: (v: boolean, correct?: boolean, points?: number) => void;
  setGameResult: (r: GameResult) => void;
  updatePlayers: (players: Player[]) => void;
  addMessage: (msg: ChatMessage) => void;
  playerLeft: (playerId: string) => void;
  toggleSound: () => void;
  reset: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  user: null,
  token: null,
  room: null,
  currentQuestion: null,
  questionIndex: 0,
  totalQuestions: 0,
  timeLeft: 15,
  gameResult: null,
  hasAnswered: false,
  lastAnswerCorrect: null,
  lastPoints: 0,
  soundEnabled: true,

  setUser: (user, token) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('trivia_token', token);
      localStorage.setItem('trivia_user', JSON.stringify(user));
    }
    set({ user, token });
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('trivia_token');
      localStorage.removeItem('trivia_user');
    }
    set({ user: null, token: null, room: null, gameResult: null });
  },

  setRoom: (room) => set({ room }),

  clearRoom: () => set({ room: null, currentQuestion: null, gameResult: null, hasAnswered: false }),

  setCurrentQuestion: (q, index, total) =>
    set({ currentQuestion: q, questionIndex: index, totalQuestions: total, hasAnswered: false, lastAnswerCorrect: null, lastPoints: 0 }),

  setTimeLeft: (t) => set({ timeLeft: t }),

  setHasAnswered: (v, correct, points) =>
    set({ hasAnswered: v, lastAnswerCorrect: correct ?? null, lastPoints: points ?? 0 }),

  setGameResult: (r) => set({ gameResult: r }),

  updatePlayers: (players) =>
    set(state => state.room ? { room: { ...state.room, players } } : {}),

  addMessage: (msg) =>
    set(state => state.room
      ? { room: { ...state.room, messages: [...state.room.messages, msg].slice(-100) } }
      : {}),

  playerLeft: (playerId) =>
    set(state => state.room
      ? { room: { ...state.room, players: state.room.players.filter(p => p.id !== playerId) } }
      : {}),

  toggleSound: () => set(state => ({ soundEnabled: !state.soundEnabled })),

  reset: () => set({ currentQuestion: null, gameResult: null, hasAnswered: false, lastAnswerCorrect: null, lastPoints: 0, timeLeft: 15 }),
}));
