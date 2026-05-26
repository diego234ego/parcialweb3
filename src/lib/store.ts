import { Room, Player } from '@/types';
import { saveGame } from './db';

// Active rooms live in memory (ephemeral game state)
export const rooms = new Map<string, Room>();

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  if ([...rooms.values()].some(r => r.code === code)) {
    return generateRoomCode();
  }
  return code;
}

export function getRoomByCode(code: string): Room | undefined {
  return [...rooms.values()].find(r => r.code === code.toUpperCase());
}

export function getRoomByPlayerId(playerId: string): Room | undefined {
  return [...rooms.values()].find(r => r.players.some(p => p.id === playerId));
}

export function saveGameWithUsers(
  roomId: string,
  category: string,
  totalQuestions: number,
  players: Player[],
  winner: Player,
  socketToUserId: Map<string, string>,
): void {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  try {
    saveGame(
      { id: roomId, category, totalQuestions, winnerUsername: winner.username, winnerAvatar: winner.avatar },
      sorted.map((p, i) => ({
        userId: socketToUserId.get(p.id) ?? null,
        username: p.username,
        avatar: p.avatar,
        score: p.score,
        rank: i + 1,
        streak: p.streak,
      })),
    );
  } catch (err) {
    console.error('Failed to save game:', err);
  }
}

const AVATARS = ['🐶', '🐱', '🐸', '🦊', '🐼', '🐨', '🦁', '🐯', '🐧', '🦄', '🐙', '🦋'];

export function randomAvatar(): string {
  return AVATARS[Math.floor(Math.random() * AVATARS.length)];
}
