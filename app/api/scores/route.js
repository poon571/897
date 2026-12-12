import { NextResponse } from 'next/server';
import { query } from '../../../lib/db';
import { getSession } from '../../../lib/auth';
import { ensureAppearanceColumn, normalizeAppearance } from '../../../lib/leaderboard';

export async function POST(req) {
  try {
    const body = await req.json();
    const { player_name, score, trophy, island_completed, total_questions, time_spent_seconds } = body;

    if (!player_name || score === undefined) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const session = await getSession();
    const appearance = normalizeAppearance(body.appearance);
    const values = [player_name, score, trophy || 'Novice', session?.user?.id || null,
      island_completed || 'island_1', total_questions || 10, time_spent_seconds || 0];
    if (appearance) {
      await ensureAppearanceColumn();
      values.push(JSON.stringify(appearance));
    }
    await query(
      `INSERT INTO player_scores (player_name, score, trophy, user_id, island_completed, total_questions, time_spent_seconds${appearance ? ', appearance' : ''})
       VALUES (?, ?, ?, ?, ?, ?, ?${appearance ? ', ?' : ''})`,
      values
    );

    return NextResponse.json({ success: true, message: 'Score saved successfully' }, { status: 201 });
  } catch (error) {
    console.error('Error saving score:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
