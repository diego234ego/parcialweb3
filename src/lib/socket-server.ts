import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';
import { rooms, getRoomByCode, getRoomByPlayerId, generateRoomCode, randomAvatar, saveGameWithUsers } from './store';
import { getQuestionsByCategory } from './questions';
import { verifyToken } from './auth';
import { Room, Player, PowerUpType, Category, GameResult, ChatMessage } from '@/types';

let io: SocketIOServer | null = null;

const QUESTION_COUNT = 10;
const QUESTION_GAP_MS = 3000;

// Maps socket.id → DB user id for registered players
const socketToUserId = new Map<string, string>();

function getPlayerFromSocket(socket: Socket): { player: Player; room: Room } | null {
  const room = getRoomByPlayerId(socket.id);
  if (!room) return null;
  const player = room.players.find(p => p.id === socket.id);
  if (!player) return null;
  return { player, room };
}

function broadcastRoom(room: Room) {
  io?.to(room.id).emit('room:updated', room);
}

function startNextQuestion(room: Room) {
  if (room.currentQuestionIndex >= room.totalQuestions) {
    endGame(room);
    return;
  }

  const questions: any[] = (room as any)._questions;
  const question = questions[room.currentQuestionIndex];
  if (!question) { endGame(room); return; }

  room.currentQuestion = question;
  room.questionStartTime = Date.now();
  room.players.forEach(p => { p.answeredCurrent = false; p.lastAnswerCorrect = undefined; });

  io?.to(room.id).emit('game:question', {
    question: { ...question, correctIndex: -1 },
    index: room.currentQuestionIndex,
    total: room.totalQuestions,
  });

  let timeLeft = question.timeLimit;
  const timerInterval = setInterval(() => {
    timeLeft--;
    io?.to(room.id).emit('game:timer', timeLeft);
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      revealAndAdvance(room);
    }
  }, 1000);

  (room as any)._timerInterval = timerInterval;
}

function revealAndAdvance(room: Room) {
  if ((room as any)._timerInterval) {
    clearInterval((room as any)._timerInterval);
  }

  io?.to(room.id).emit('game:scores', room.players);
  room.currentQuestionIndex++;

  setTimeout(() => {
    const current = rooms.get(room.id);
    if (current && current.status === 'playing') {
      startNextQuestion(current);
    }
  }, QUESTION_GAP_MS);
}

function endGame(room: Room) {
  room.status = 'finished';
  const sorted = [...room.players].sort((a, b) => b.score - a.score);
  const winner = sorted[0];

  const result: GameResult = {
    roomId: room.id,
    players: sorted,
    winner,
    totalQuestions: room.totalQuestions,
    category: room.category,
    playedAt: Date.now(),
  };

  // Persist to SQLite (synchronous via better-sqlite3)
  saveGameWithUsers(room.id, room.category, room.totalQuestions, sorted, winner, socketToUserId);

  io?.to(room.id).emit('game:finished', result);
  broadcastRoom(room);

  setTimeout(() => rooms.delete(room.id), 60000);
}

export function initSocket(server: HTTPServer) {
  if (io) return io;

  io = new SocketIOServer(server, {
    cors: { origin: '*', methods: ['GET', 'POST'] },
    transports: ['websocket', 'polling'],
  });

  io.on('connection', (socket: Socket) => {
    const token = socket.handshake.auth?.token;
    const authUser = token ? verifyToken(token) : null;

    // Track registered user
    if (authUser) {
      socketToUserId.set(socket.id, authUser.id);
    }

    // --- ROOM: CREATE ---
    socket.on('room:create', ({ username, category, maxPlayers }, cb) => {
      const roomId = uuidv4();
      const code = generateRoomCode();
      const player: Player = {
        id: socket.id,
        username: authUser?.username || username,
        avatar: authUser?.avatar || randomAvatar(),
        score: 0,
        streak: 0,
        isReady: true,
        isHost: true,
        powerUps: [
          { type: 'double_points', used: false },
          { type: 'skip_question', used: false },
          { type: 'extra_time', used: false },
        ],
        answeredCurrent: false,
      };

      const room: Room = {
        id: roomId,
        code,
        hostId: socket.id,
        players: [player],
        status: 'waiting',
        currentQuestion: null,
        currentQuestionIndex: 0,
        totalQuestions: QUESTION_COUNT,
        questionStartTime: null,
        category: category || 'mixed',
        maxPlayers: maxPlayers || 8,
        messages: [],
      };

      rooms.set(roomId, room);
      socket.join(roomId);
      cb(room);
      broadcastRoom(room);
    });

    // --- ROOM: JOIN ---
    socket.on('room:join', ({ code, username }, cb) => {
      const room = getRoomByCode(code);
      if (!room) return cb({ success: false, error: 'Room not found' });
      if (room.status !== 'waiting') return cb({ success: false, error: 'Game already in progress' });
      if (room.players.length >= room.maxPlayers) return cb({ success: false, error: 'Room is full' });
      if (room.players.some(p => p.id === socket.id)) return cb({ success: true, room });

      const player: Player = {
        id: socket.id,
        username: authUser?.username || username,
        avatar: authUser?.avatar || randomAvatar(),
        score: 0,
        streak: 0,
        isReady: false,
        isHost: false,
        powerUps: [
          { type: 'double_points', used: false },
          { type: 'skip_question', used: false },
          { type: 'extra_time', used: false },
        ],
        answeredCurrent: false,
      };

      room.players.push(player);
      socket.join(room.id);
      io?.to(room.id).emit('room:player_joined', player);
      broadcastRoom(room);
      cb({ success: true, room });
    });

    // --- PLAYER: READY ---
    socket.on('player:ready', () => {
      const ctx = getPlayerFromSocket(socket);
      if (!ctx) return;
      ctx.player.isReady = true;
      broadcastRoom(ctx.room);
    });

    // --- ROOM: START ---
    socket.on('room:start', () => {
      const ctx = getPlayerFromSocket(socket);
      if (!ctx) return;
      const { room, player } = ctx;
      if (!player.isHost) return;
      if (room.status !== 'waiting') return;

      room.status = 'playing';
      room.currentQuestionIndex = 0;

      const qs = getQuestionsByCategory(room.category as Category | 'mixed', QUESTION_COUNT);
      (room as any)._questions = qs;
      room.totalQuestions = qs.length;

      broadcastRoom(room);
      startNextQuestion(room);
    });

    // --- GAME: ANSWER ---
    socket.on('game:answer', ({ questionId, answerIndex, timeLeft }) => {
      const ctx = getPlayerFromSocket(socket);
      if (!ctx) return;
      const { room, player } = ctx;
      if (room.status !== 'playing') return;
      if (!room.currentQuestion) return;
      if (player.answeredCurrent) return;
      if (room.currentQuestion.id !== questionId) return;

      player.answeredCurrent = true;
      const correct = answerIndex === room.currentQuestion.correctIndex;

      let points = 0;
      if (correct) {
        const basePoints = room.currentQuestion.points;
        const timeBonus = Math.floor((timeLeft / room.currentQuestion.timeLimit) * 50);
        const streakBonus = Math.min(player.streak * 20, 100);
        const dp = player.powerUps.find(p => p.type === 'double_points' && p.used);
        const multiplier = dp ? 2 : 1;

        points = (basePoints + timeBonus + streakBonus) * multiplier;
        player.score += points;
        player.streak++;
        player.lastAnswerCorrect = true;
      } else {
        player.streak = 0;
        player.lastAnswerCorrect = false;
      }

      socket.emit('game:answer_result', { playerId: socket.id, correct, points, score: player.score });
      io?.to(room.id).emit('game:scores', room.players);

      const allAnswered = room.players.every(p => p.answeredCurrent);
      if (allAnswered) revealAndAdvance(room);
    });

    // --- GAME: POWER-UP ---
    socket.on('game:powerup', ({ type }: { type: PowerUpType }) => {
      const ctx = getPlayerFromSocket(socket);
      if (!ctx) return;
      const { room, player } = ctx;
      if (room.status !== 'playing') return;

      const pu = player.powerUps.find(p => p.type === type && !p.used);
      if (!pu) return;
      pu.used = true;

      if (type === 'extra_time') {
        io?.to(room.id).emit('game:timer', (room.currentQuestion?.timeLimit || 15) + 5);
      }

      broadcastRoom(room);
    });

    // --- CHAT: MESSAGE ---
    socket.on('chat:message', (text: string) => {
      const ctx = getPlayerFromSocket(socket);
      if (!ctx) return;
      const { room, player } = ctx;
      if (!text?.trim()) return;

      const msg: ChatMessage = {
        id: uuidv4(),
        playerId: player.id,
        username: player.username,
        avatar: player.avatar,
        text: text.trim().slice(0, 200),
        timestamp: Date.now(),
      };

      room.messages.push(msg);
      if (room.messages.length > 100) room.messages.shift();
      io?.to(room.id).emit('chat:message', msg);
    });

    // --- LEAVE / DISCONNECT ---
    const handleLeave = () => {
      const room = getRoomByPlayerId(socket.id);
      socketToUserId.delete(socket.id);
      if (!room) return;

      room.players = room.players.filter(p => p.id !== socket.id);
      socket.leave(room.id);

      if (room.players.length === 0) {
        rooms.delete(room.id);
        return;
      }

      if (room.hostId === socket.id) {
        room.hostId = room.players[0].id;
        room.players[0].isHost = true;
      }

      io?.to(room.id).emit('room:player_left', socket.id);
      broadcastRoom(room);
    };

    socket.on('room:leave', handleLeave);
    socket.on('disconnect', handleLeave);
  });

  return io;
}
