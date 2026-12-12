import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { setSession } from "@/lib/auth";

export async function GET(req) {
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || req.nextUrl.host;
  const isLocal = /^(?:localhost|127\.0\.0\.1)(?::\d{1,5})?$/i.test(host);
  const normalizedLocalHost = host.replace(/^127\.0\.0\.1(?=:|\/|$)/, "localhost");
  const canonicalCloudBase = (process.env.NEXT_PUBLIC_APP_URL || "https://897-three.vercel.app").replace(/\/+$/, "");
  const appBaseUrl = isLocal ? `http://${normalizedLocalHost}` : canonicalCloudBase;

  // Redirect on every failure without echoing Google's one-time code.
  const fail = reason => NextResponse.redirect(new URL("/auth/login?error=" + reason, appBaseUrl));
  const code = req.nextUrl.searchParams.get("code");
  if (req.nextUrl.searchParams.has("error") || !code) return fail("google_cancelled");

  let stage = "google";
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${appBaseUrl}/api/auth/callback/google`;

    // 1. Exchange authorization code for access token
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      signal: AbortSignal.timeout(12000),
      cache: "no-store",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return fail(tokenRes.status >= 500 ? "google_unavailable" : "google_auth_failed");
    }

    // 2. Fetch Google User Profile
    const profileRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      signal: AbortSignal.timeout(12000),
      cache: "no-store",
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    const googleUser = await profileRes.json();

    if (!profileRes.ok || !googleUser?.email || googleUser.verified_email !== true) {
      return fail(profileRes.status >= 500 ? "google_unavailable" : "google_profile_failed");
    }

    stage = "database";
    // 3. Find or Create User in PostgreSQL
    const existingUsers = await query(
      "SELECT id, password_hash FROM users WHERE email = ? LIMIT 1",
      [googleUser.email]
    );

    let user;

    if (existingUsers.rows.length > 0) {
      user = existingUsers.rows[0];
    } else {
      // Create new user automatically
      let baseUsername = googleUser.email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "");
      if (!baseUsername || baseUsername.length < 3) baseUsername = "user";
      
      // Ensure username uniqueness
      let finalUsername = baseUsername;
      const checkUsername = await query(
        "SELECT id FROM users WHERE username = ? LIMIT 1",
        [finalUsername]
      );
      if (checkUsername.rows.length > 0) {
        finalUsername = `${baseUsername}_${Math.floor(1000 + Math.random() * 9000)}`;
      }

      await query(
        "INSERT INTO users (username, email, password_hash, display_name, role) VALUES (?, ?, 'OAUTH_GOOGLE', ?, 'user')",
        [finalUsername, googleUser.email, googleUser.name || finalUsername]
      );

      const createdUser = await query(
        "SELECT id, password_hash FROM users WHERE email = ? LIMIT 1",
        [googleUser.email]
      );
      user = createdUser.rows[0];
    }

    stage = "session";
    // 4. Set Session Cookie
    await setSession(user.id, user.password_hash);

    // 5. Redirect straight into the game!
    return NextResponse.redirect(new URL("/game", appBaseUrl));
  } catch (err) {
    console.error("Google sign-in failed", stage, err.cause?.code || err.code || err.name);
    if (stage === "google") return fail("google_unavailable");
    if (err.code === "DB_UNAVAILABLE") return fail("database_unavailable");
    return fail("server_error");
  }
}
