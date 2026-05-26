export interface User {
  id: string;
  username: string;
  avatar: string;
  token?: string;
}

export interface Player {
  id: string;
  username: string;
  avatar: string;
  score: number;
  streak: number;
  isReady: boolean;
  isHost: boolean;
  powerUps: PowerUp[];
  answeredCurrent: boolean;
  lastAnswerCorrect?: boolean;
}

export type PowerUpType = 'double_points' | 'skip_question' | 'extra_time';

export interface PowerUp {
  type: PowerUpType;
  used: boolean;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctIndex: number;
  category: Category;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  timeLimit: number;
}

export type Category =
  | 'programming'
  | 'videogames'
  | 'anime'
  | 'general'
  | 'math'
  | 'movies';

export interface Room {
  id: string;
  code: string;
  hostId: string;
  players: Player[];
  status: RoomStatus;
  currentQuestion: Question | null;
  currentQuestionIndex: number;
  totalQuestions: number;
  questionStartTime: number | null;
  category: Category | 'mixed';
  maxPlayers: number;
  messages: ChatMessage[];
}

export type RoomStatus = 'waiting' | 'playing' | 'finished';

export interface ChatMessage {
  id: string;
  playerId: string;
  username: string;
  avatar: string;
  text: string;
  timestamp: number;
}

export interface GameResult {
  roomId: string;
  players: Player[];
  winner: Player;
  totalQuestions: number;
  category: string;
  playedAt: number;
}

// Socket events from client to server
export interface ClientToServerEvents {
  'room:create': (data: { username: string; category: Category | 'mixed'; maxPlayers: number }, cb: (room: Room) => void) => void;
  'room:join': (data: { code: string; username: string }, cb: (result: { success: boolean; room?: Room; error?: string }) => void) => void;
  'room:leave': () => void;
  'room:start': () => void;
  'game:answer': (data: { questionId: string; answerIndex: number; timeLeft: number }) => void;
  'game:powerup': (data: { type: PowerUpType }) => void;
  'chat:message': (text: string) => void;
  'player:ready': () => void;
}

// Socket events from server to client
export interface ServerToClientEvents {
  'room:updated': (room: Room) => void;
  'room:player_joined': (player: Player) => void;
  'room:player_left': (playerId: string) => void;
  'game:question': (data: { question: Question; index: number; total: number }) => void;
  'game:answer_result': (data: { playerId: string; correct: boolean; points: number; score: number }) => void;
  'game:scores': (players: Player[]) => void;
  'game:finished': (result: GameResult) => void;
  'game:timer': (timeLeft: number) => void;
  'chat:message': (msg: ChatMessage) => void;
  'error': (msg: string) => void;
}
