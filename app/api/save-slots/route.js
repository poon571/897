import { NextResponse } from "next/server";
import { query } from "../../../lib/db";
import { getSession } from "../../../lib/auth";

let tableReady = false;

async function ensureTable() {
  if (tableReady) return;
  await query(`
    CREATE TABLE IF NOT EXISTS user_save_slots (
      user_id INTEGER NOT NULL,
      slot_id INTEGER NOT NULL CHECK (slot_id IN (1, 2, 3)),
      slot_data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, slot_id)
    )
  `);
  tableReady = true;
}

export async function GET() {
  const empty = { 1: null, 2: null, 3: null };
  try {
    const session = await getSession();
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json({ slots: empty }, { status: 200 });
    }

    await ensureTable();
    const res = await query(
      "SELECT slot_id, slot_data, updated_at FROM user_save_slots WHERE user_id = ? ORDER BY slot_id ASC",
      [userId]
    );

    const slots = { ...empty };
    for (const row of res?.rows || []) {
      const slotId = Number(row.slot_id);
      if ([1, 2, 3].includes(slotId) && row.slot_data) {
        const data = typeof row.slot_data === "string" ? JSON.parse(row.slot_data) : row.slot_data;
        slots[slotId] = data;
      }
    }
    return NextResponse.json({ slots, userId }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("GET /api/save-slots error:", error);
    return NextResponse.json({ error: "โหลดเซฟไม่สำเร็จ" }, { status: 503 });
  }
}

export async function PUT(req) {
  try {
    const session = await getSession();
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const slotId = Number(body?.slotId);
    const slotData = body?.slotData;
    if ([body?.userId, slotData?.userId].some(id => id != null && String(id) !== String(userId))) {
      return NextResponse.json({ error: "Account changed" }, { status: 409 });
    }

    // The existing engine writes UTC ISO strings, so their lexical order is chronological.
    const stamp = slotData?.updatedAt;
    if (stamp != null && (!Number.isFinite(Date.parse(stamp)) || new Date(stamp).toISOString() !== stamp)) {
      return NextResponse.json({ error: "Invalid save timestamp" }, { status: 400 });
    }
    if (![1, 2, 3].includes(slotId) || !slotData || typeof slotData !== "object" || Array.isArray(slotData)) {
      return NextResponse.json({ error: "Invalid slot payload" }, { status: 400 });
    }

    await ensureTable();
    const written = await query(
      `INSERT INTO user_save_slots (user_id, slot_id, slot_data, updated_at)
       VALUES (?, ?, ?::jsonb, NOW())
       ON CONFLICT (user_id, slot_id)
       DO UPDATE SET slot_data = EXCLUDED.slot_data, updated_at = NOW()
       WHERE user_save_slots.slot_data->>'updatedAt' IS NULL
          OR (EXCLUDED.slot_data->>'updatedAt') >= (user_save_slots.slot_data->>'updatedAt')
       RETURNING slot_id`,
      [userId, slotId, JSON.stringify(slotData)]
    );
    if (written?.rows?.length === 0) {
      return NextResponse.json({ error: "Newer save exists" }, { status: 409 });
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("PUT /api/save-slots error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const session = await getSession();
    const userId = session?.user?.id;
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const expected = req.nextUrl.searchParams.get("userId");
    if (expected && expected !== String(userId)) {
      return NextResponse.json({ error: "Account changed" }, { status: 409 });
    }
    const slot = Number(req.nextUrl.searchParams.get("slot"));
    if (![1, 2, 3].includes(slot)) {
      return NextResponse.json({ error: "Invalid slot parameter" }, { status: 400 });
    }

    await ensureTable();
    await query(
      "DELETE FROM user_save_slots WHERE user_id = ? AND slot_id = ?",
      [userId, slot]
    );

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/save-slots error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
