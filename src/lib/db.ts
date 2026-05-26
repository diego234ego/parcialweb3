import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'prisma', 'dev.db');

// Singleton connection
const globalForDb = globalThis as unknown as { db: Database.Database };
export const db: Database.Database = globalForDb.db ?? new Database(DB_PATH);
if (process.env.NODE_ENV !== 'production') globalForDb.db = db;

// Ensure tables exist (idempotent)
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id          TEXT PRIMARY KEY,
    username    TEXT UNIQUE NOT NULL,
    passwordHash TEXT NOT NULL,
    avatar      TEXT NOT NULL,
    createdAt   INTEGER NOT NULL DEFAULT (unixepoch())
  );

  CREATE TABLE IF NOT EXISTS games (
    id             TEXT PRIMARY KEY,
    category       TEXT NOT NULL,
    totalQuestions INTEGER NOT NULL,
    winnerUsername TEXT NOT NULL,
    winnerAvatar   TEXT NOT NULL,
    playedAt       INTEGER NOT NULL DEFAULT (unixepoch())
  );

  CREATE TABLE IF NOT EXISTS game_players (
    id       TEXT PRIMARY KEY,
    gameId   TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
    userId   TEXT REFERENCES users(id) ON DELETE SET NULL,
    username TEXT NOT NULL,
    avatar   TEXT NOT NULL,
    score    INTEGER NOT NULL,
    rank     INTEGER NOT NULL,
    streak   INTEGER NOT NULL DEFAULT 0
  );

  CREATE INDEX IF NOT EXISTS idx_game_players_userId ON game_players(userId);
  CREATE INDEX IF NOT EXISTS idx_game_players_gameId ON game_players(gameId);
`);

// --- User helpers ---

export interface DbUser {
  id: string;
  username: string;
  passwordHash: string;
  avatar: string;
  createdAt: number;
}

export function createUser(user: Omit<DbUser, 'createdAt'>): DbUser {
  const stmt = db.prepare(`
    INSERT INTO users (id, username, passwordHash, avatar)
    VALUES (@id, @username, @passwordHash, @avatar)
    RETURNING *
  `);
  return stmt.get(user) as DbUser;
}

export function findUserByUsername(username: string): DbUser | undefined {
  return db.prepare('SELECT * FROM users WHERE username = ?').get(username) as DbUser | undefined;
}

export function findUserById(id: string): DbUser | undefined {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as DbUser | undefined;
}

// --- Game helpers ---

export interface DbGamePlayer {
  id: string;
  gameId: string;
  userId: string | null;
  username: string;
  avatar: string;
  score: number;
  rank: number;
  streak: number;
}

export interface DbGame {
  id: string;
  category: string;
  totalQuestions: number;
  winnerUsername: string;
  winnerAvatar: string;
  playedAt: number;
}

export function saveGame(
  game: Omit<DbGame, 'playedAt'>,
  players: Omit<DbGamePlayer, 'id' | 'gameId'>[],
): void {
  const insertGame = db.prepare(`
    INSERT OR IGNORE INTO games (id, category, totalQuestions, winnerUsername, winnerAvatar)
    VALUES (@id, @category, @totalQuestions, @winnerUsername, @winnerAvatar)
  `);

  const insertPlayer = db.prepare(`
    INSERT INTO game_players (id, gameId, userId, username, avatar, score, rank, streak)
    VALUES (@id, @gameId, @userId, @username, @avatar, @score, @rank, @streak)
  `);

  const transaction = db.transaction(() => {
    insertGame.run(game);
    for (const p of players) {
      insertPlayer.run({
        id: crypto.randomUUID(),
        gameId: game.id,
        userId: p.userId ?? null,
        username: p.username,
        avatar: p.avatar,
        score: p.score,
        rank: p.rank,
        streak: p.streak,
      });
    }
  });

  transaction();
}

export function getHistoryByUserId(userId: string, limit = 20): Array<DbGame & { players: DbGamePlayer[]; myRank: number; myScore: number; myStreak: number }> {
  const myGames = db.prepare(`
    SELECT gp.gameId, gp.rank as myRank, gp.score as myScore, gp.streak as myStreak
    FROM game_players gp
    WHERE gp.userId = ?
    ORDER BY (SELECT playedAt FROM games WHERE id = gp.gameId) DESC
    LIMIT ?
  `).all(userId, limit) as { gameId: string; myRank: number; myScore: number; myStreak: number }[];

  return myGames.map(({ gameId, myRank, myScore, myStreak }) => {
    const game = db.prepare('SELECT * FROM games WHERE id = ?').get(gameId) as DbGame;
    const players = db.prepare('SELECT * FROM game_players WHERE gameId = ? ORDER BY rank ASC').all(gameId) as DbGamePlayer[];
    return { ...game, players, myRank, myScore, myStreak };
  });
}
