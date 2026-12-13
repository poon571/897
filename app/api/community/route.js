import { query } from "../../../lib/db";

export async function GET() {
  try {
    const { rows } = await query("SELECT COUNT(*) AS seeds FROM player_scores WHERE score > 0");
    const seeds = Number(rows[0]?.seeds ?? NaN);
    if (!Number.isSafeInteger(seeds) || seeds < 0) throw new Error("Invalid score count");
    return Response.json({ seeds }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return Response.json({ seeds:null }, { status:503 });
  }
}
