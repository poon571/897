import { NextResponse } from "next/server";
import { getLeaderboard } from "../../../lib/leaderboard";

export async function GET() {
  try {
    return NextResponse.json({ scores: await getLeaderboard() }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "โหลดตารางคะแนนไม่สำเร็จ" }, { status: 503 });
  }
}
