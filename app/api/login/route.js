import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "../../../lib/db";
import { setSession } from "../../../lib/auth";

export async function POST(req) {
  try {
    const { username_email, password } = await req.json();

    if (!username_email || !password) {
      return NextResponse.json(
        { error: "กรุณากรอกข้อมูลให้ครบถ้วน" },
        { status: 400 }
      );
    }

    // Find user by username or email
    const users = await query(
      "SELECT id, username, email, display_name, password_hash, role FROM users WHERE username = ? OR email = ? LIMIT 1",
      [username_email, username_email]
    );

    if (users.rows.length === 0) {
      return NextResponse.json(
        { error: "ชื่อผู้ใช้/อีเมล หรือรหัสผ่านไม่ถูกต้อง" },
        { status: 401 }
      );
    }

    const user = users.rows[0];

    // Verify password
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return NextResponse.json(
        { error: "ชื่อผู้ใช้/อีเมล หรือรหัสผ่านไม่ถูกต้อง" },
        { status: 401 }
      );
    }

    // Create session
    await setSession(user.id, user.password_hash);

    return NextResponse.json(
      { message: "เข้าสู่ระบบสำเร็จ", user: { id: user.id, username: user.username, display_name: user.display_name, role: user.role || 'user' } },
      { status: 200 }
    );
  } catch (error) {
    if (error.code === "DB_UNAVAILABLE") {
      return NextResponse.json(
        { error: "ติดต่อฐานข้อมูลไม่ได้ชั่วคราว กรุณาลองเข้าสู่ระบบอีกครั้งในอีกสักครู่" },
        { status: 503 }
      );
    }
    console.error("Login failed", error.code || error.name);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์" },
      { status: 500 }
    );
  }
}
