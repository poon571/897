import { NextResponse } from "next/server";
import { getSession, setSession } from "../../../lib/auth";
import { query } from "../../../lib/db";

function resolveIslandNumber(row) {
  const raw = String(row?.island_completed || "").trim().toLowerCase();
  if (raw === "island_1" || raw === "1") return 1;
  if (raw === "island_2" || raw === "2") return 2;
  if (raw === "island_3" || raw === "3") return 3;
  if (raw === "island_4" || raw === "4") return 4;
  const trophy = String(row?.trophy || "");
  const match = trophy.match(/บทที่\s*([1-4])/);
  if (match) return Number(match[1]);
  return raw ? null : 1;
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session || !session.user) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    let currentRole = "user";
    try {
      const userRes = await query(
        "SELECT role, display_name, username FROM users WHERE id = ? LIMIT 1",
        [session.user.id]
      );
      if (userRes?.rows?.length > 0) {
        currentRole = userRes.rows[0].role || "user";
        if (session.user.role !== currentRole) {
          await setSession({
            ...session.user,
            role: currentRole,
          });
        }
      }
    } catch (e) {
      // Only a verified database role can enable the admin UI.
    }

    const islands = {
      1: { cleared: false, score: null, trophy: null, attempts: 0, clearedAt: null },
      2: { cleared: false, score: null, trophy: null, attempts: 0, clearedAt: null },
      3: { cleared: false, score: null, trophy: null, attempts: 0, clearedAt: null },
      4: { cleared: false, score: null, trophy: null, attempts: 0, clearedAt: null },
    };

    let stats = {
      totalIslands: 4,
      highestScore: 0,
      islandsCompleted: 0,
      bossesDefeated: 0,
      islands,
      island1Score: null,
      island1Trophy: null,
      history: []
    };

    try {
      const result = await query(
        `SELECT score, trophy, island_completed, created_at 
         FROM player_scores 
         WHERE user_id = ? 
         ORDER BY score DESC, created_at DESC`,
        [session.user.id]
      );

      const rows = result?.rows || [];
      if (rows.length > 0) {
        stats.highestScore = Math.max(...rows.map((s) => Number(s.score) || 0));
        for (const row of rows) {
          const islandNum = resolveIslandNumber(row);
          if (islandNum && islands[islandNum]) {
            const entry = islands[islandNum];
            entry.attempts += 1;
            if (!entry.cleared) {
              entry.cleared = true;
              entry.score = Number(row.score) || 0;
              entry.trophy = row.trophy || `พิชิตบทที่ ${islandNum}`;
              entry.clearedAt = row.created_at || null;
            }
          }
        }
        const clearedCount = [1, 2, 3, 4].filter((n) => islands[n].cleared).length;
        stats.islandsCompleted = clearedCount;
        stats.bossesDefeated = clearedCount;
        stats.island1Score = islands[1].score;
        stats.island1Trophy = islands[1].trophy;
        stats.history = rows.slice(0, 8);
      }
    } catch (dbErr) {
      console.warn("Could not query player_scores for user:", dbErr.message);
    }

    return NextResponse.json(
      {
        user: {
          ...session.user,
          role: currentRole,
          stats
        }
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json({ user: null }, { status: 200 });
  }
}
