import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSession } from "../../../../lib/auth";
import { query } from "../../../../lib/db";

const PAGE_SIZE = 12;
const playerRole = "COALESCE(u.role, 'user') IN ('user', 'player')";
const accountType = "CASE WHEN u.password_hash = 'OAUTH_GOOGLE' THEN 'google' WHEN u.password_hash LIKE '$2%' THEN 'password' ELSE 'external' END";

function reply(data, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

function denied(session) {
  return session?.user
    ? reply({ error: "เฉพาะผู้ดูแลระบบเท่านั้น" }, 403)
    : reply({ error: "กรุณาเข้าสู่ระบบอีกครั้ง" }, 401);
}

export async function GET(req) {
  try {
    // getSession loads the current account and role, never a cached JWT role.
    const session = await getSession();
    if (session?.user?.role !== "admin") return denied(session);

    const params = new URL(req.url).searchParams;
    const search = (params.get("q") || "").trim();
    const role = params.get("role") || "all";
    const page = Number(params.get("page") || 1);
    if (search.length > 100 || !["all", "player", "admin"].includes(role) ||
        !Number.isSafeInteger(page) || page < 1 || page > 1000000) {
      return reply({ error: "ตรวจสอบคำค้นหาและเลขหน้าอีกครั้ง" }, 400);
    }

    const filters = [];
    const values = [];
    if (role === "admin") filters.push("u.role = 'admin'");
    if (role === "player") filters.push(playerRole);
    if (search) {
      const term = "%" + search.replace(/[!%_]/g, "!$&") + "%";
      filters.push(`(LOWER(u.username) LIKE LOWER(?) ESCAPE '!'
        OR LOWER(u.display_name) LIKE LOWER(?) ESCAPE '!'
        OR LOWER(u.email) LIKE LOWER(?) ESCAPE '!')`);
      values.push(term, term, term);
    }
    const where = filters.length ? "WHERE " + filters.join(" AND ") : "";
    const count = await query("SELECT COUNT(*) AS total FROM users u " + where, values);
    const total = Number(count.rows[0].total);
    const current = Math.min(page, Math.max(1, Math.ceil(total / PAGE_SIZE)));
    const result = await query(
      `SELECT u.id, u.username, u.display_name, u.email, u.created_at,
              COALESCE(u.role, 'user') AS role, ${accountType} AS method,
              (SELECT MAX(s.score) FROM player_scores s WHERE s.user_id = u.id) AS best_score,
              (SELECT COUNT(*) FROM player_scores s WHERE s.user_id = u.id) AS attempts
       FROM users u ${where}
       ORDER BY u.created_at DESC, u.id DESC LIMIT ? OFFSET ?`,
      [...values, PAGE_SIZE, (current - 1) * PAGE_SIZE]
    );
    const users = result.rows.map(row => ({
      id: row.id, username: row.username, displayName: row.display_name, email: row.email,
      createdAt: row.created_at, role: row.role, method: row.method,
      bestScore: row.best_score, attempts: Number(row.attempts),
      self: row.id === session.user.id,
      canReset: row.id !== session.user.id && ["user", "player"].includes(row.role) && row.method === "password",
    }));
    return reply({ users, total, page: current, pageSize: PAGE_SIZE, googleAdmin: session.googleOnly });
  } catch {
    return reply({ error: "โหลดรายชื่อผู้ใช้ไม่สำเร็จ กรุณาลองอีกครั้ง" }, 500);
  }
}

export async function PATCH(req) {
  try {
    const session = await getSession();
    if (session?.user?.role !== "admin") return denied(session);
    const origin = req.headers.get("origin");
    const site = req.headers.get("sec-fetch-site");
    // Next can normalize a loopback IP in req.url to "localhost". Match the
    // actual Host (including its port), and support HTTPS terminated upstream.
    const url = new URL(req.url);
    const host = req.headers.get("host") || url.host;
    const sameOrigin = origin === url.protocol + "//" + host || origin === "https://" + host;
    if ((origin && !sameOrigin) || (site && site !== "same-origin")) {
      return reply({ error: "กรุณาทำรายการจากหน้าแอดมิน" }, 403);
    }
    if (req.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
      return reply({ error: "รูปแบบคำขอไม่ถูกต้อง" }, 415);
    }
    const body = await req.json().catch(() => null);
    const { userId, newPassword, adminPassword } = body || {};
    if (!Number.isSafeInteger(userId) || userId < 1 || userId > 2147483647) {
      return reply({ error: "รหัสผู้ใช้ไม่ถูกต้อง" }, 400);
    }
    if (userId === session.user.id) {
      return reply({ error: "เปลี่ยนรหัสผ่านของคุณได้ที่หน้าตั้งค่าบัญชี" }, 403);
    }
    if (typeof newPassword !== "string" || newPassword.trim().length < 8 ||
        newPassword.length > 72 || bcrypt.truncates(newPassword)) {
      return reply({ error: "ใช้รหัสผ่านอย่างน้อย 8 ตัวอักษร และไม่เกิน 72 ไบต์" }, 400);
    }

    // Read both identities together. Recheck role and both credentials in
    // the write so concurrent changes cannot be silently overwritten.
    const { rows } = await query(
      `SELECT a.password_hash AS admin_hash, u.password_hash AS target_hash
       FROM users a JOIN users u ON u.id = ?
       WHERE a.id = ? AND a.role = 'admin' AND u.id <> a.id
         AND ${playerRole} AND u.password_hash LIKE '$2%'`,
      [userId, session.user.id]
    );
    const pair = rows[0];
    if (!pair) return reply({ error: "ไม่พบบัญชีผู้เล่นที่เปลี่ยนรหัสผ่านได้ กรุณารีเฟรชรายชื่อ" }, 403);

    if (pair.admin_hash === "OAUTH_GOOGLE") {
      const age = Date.now() / 1000 - session.iat;
      if (!session.googleOnly || !Number.isFinite(age) || age < 0 || age > 900) {
        return reply({ error: "กรุณาเข้าสู่ระบบด้วย Google ใหม่ แล้วทำรายการภายใน 15 นาที" }, 403);
      }
    } else if (typeof adminPassword !== "string" || !adminPassword ||
               !await bcrypt.compare(adminPassword, pair.admin_hash)) {
      return reply({ error: "รหัสผ่านของคุณไม่ถูกต้อง กรุณายืนยันอีกครั้ง" }, 403);
    }
    if (adminPassword === newPassword || await bcrypt.compare(newPassword, pair.target_hash)) {
      return reply({ error: "กรุณาเลือกรหัสผ่านใหม่ที่ไม่ซ้ำกับรหัสเดิมหรือรหัสของคุณ" }, 400);
    }

    const hash = await bcrypt.hash(newPassword, 12);
    const updated = await query(
      `UPDATE users AS u SET password_hash = ?
       WHERE u.id = ? AND u.password_hash = ? AND ${playerRole}
         AND EXISTS (SELECT 1 FROM users a WHERE a.id = ? AND a.id <> u.id
                     AND a.role = 'admin' AND a.password_hash = ?)
       RETURNING id`,
      [hash, userId, pair.target_hash, session.user.id, pair.admin_hash]
    );
    if (!updated.rows.length) return reply({ error: "ข้อมูลบัญชีเปลี่ยนไป กรุณารีเฟรชรายชื่อ" }, 409);
    console.info("admin.password_reset", { adminId: session.user.id, userId });
    return reply({ success: true });
  } catch {
    return reply({ error: "เปลี่ยนรหัสผ่านไม่สำเร็จ กรุณาลองอีกครั้ง" }, 500);
  }
}
