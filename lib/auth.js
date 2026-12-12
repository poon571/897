import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { hkdfSync } from "node:crypto";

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

export async function setSession(user) {
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  const session = await encrypt({ user, expires });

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
  return await decrypt(session);
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.set("session", "", { expires: new Date(0), path: "/" });
}
