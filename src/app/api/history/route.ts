import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { getHistoryByUserId } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const auth = req.headers.get('authorization');
    if (!auth?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = verifyToken(auth.slice(7));
    if (!user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const history = getHistoryByUserId(user.id);

    const formatted = history.map(h => ({
      gameId: h.id,
      category: h.category,
      totalQuestions: h.totalQuestions,
      playedAt: h.playedAt * 1000, // SQLite stores as unix seconds
      myScore: h.myScore,
      myRank: h.myRank,
      myStreak: h.myStreak,
      winner: { username: h.winnerUsername, avatar: h.winnerAvatar },
      players: h.players.map(p => ({
        username: p.username,
        avatar: p.avatar,
        score: p.score,
        rank: p.rank,
      })),
    }));

    return NextResponse.json({ history: formatted });
  } catch (err) {
    console.error('History error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
