import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { createHmac, hkdfSync } from "node:crypto";
import { query } from "./db";

function getSigningKey() {
  if (process.env.JWT_SECRET) return new TextEncoder().encode(process.env.JWT_SECRET);

  // Older installations only configure Postgres. Derive a separate key for this
  // application so server instances agree without a public, hardcoded fallback.
  const password = process.env.POSTGRES_PASSWORD ||
    (process.env.POSTGRES_URL && new URL(process.env.POSTGRES_URL).password);
  if (!password) throw new Error("No session signing key configured");
  return new Uint8Array(hkdfSync("sha256", password, "harvest-frontier", "session/v1", 32));
}

export async function encrypt(payload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getSigningKey());
}

export async function decrypt(input) {
  try {
    const { payload } = await jwtVerify(input, getSigningKey(), {
      algorithms: ["HS256"],
    });
    return payload;
  } catch (error) {
    return null;
  }
}

// Bind each login to the credential used. A password reset invalidates existing
// cookies on the next request without putting the stored hash into the JWT.
function credentialTag(id, passwordHash) {
  return createHmac("sha256", getSigningKey())
    .update("hf-credential-v1:" + id + ":" + passwordHash)
    .digest("base64url");
}

export async function setSession(id, passwordHash) {
  if (!Number.isSafeInteger(id) || id < 1 || !passwordHash) throw new Error("Invalid account");
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const session = await encrypt({ id, tag: credentialTag(id, passwordHash) });

  const cookieStore = await cookies();
  cookieStore.set("session", session, {
    expires,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}

export async function getSession() {
  const cookieStore = await cookies();
  const session = cookieStore.get("session")?.value;
  if (!session) return null;
  const token = await decrypt(session);
  if (!Number.isSafeInteger(token?.id) || token.id < 1 || !token.tag) return null;

  // Use the current role and profile on every authenticated request.
  const { rows } = await query(
    "SELECT id, username, display_name, email, role, password_hash FROM users WHERE id = ? LIMIT 1",
    [token.id]
  );
  const row = rows[0];
  if (!row?.password_hash || token.tag !== credentialTag(row.id, row.password_hash)) return null;
  return {
    iat: token.iat,
    googleOnly: row.password_hash === "OAUTH_GOOGLE",
    user: {
      id: row.id, username: row.username, display_name: row.display_name,
      email: row.email, role: row.role || "user",
    },
  };
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.set("session", "", { expires: new Date(0), path: "/" });
}
