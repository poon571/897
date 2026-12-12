import { db } from "@vercel/postgres";

const connectionErrors = new Set([
  "EACCES", "EPERM", "ENOTFOUND", "EAI_AGAIN", "ECONNREFUSED", "ECONNRESET",
  "ETIMEDOUT", "ENETUNREACH", "EHOSTUNREACH", "EPIPE", "57P01", "57P03", "53300",
]);

export async function query(q, values = []) {
  let client;
  try {
    client = await db.connect();
    let index = 1;
    const text = values.length ? q.replace(/\?/g, () => "$" + index++) : q;
    const { rows } = await client.query(text, values);
    return { rows };
  } catch (error) {
    // Postgres WebSocket failures may wrap the underlying Node error in an
    // ErrorEvent. Never log the socket, connection URL, or account details.
    const cause = error.error || error.cause || error;
    const code = cause.code || cause.errors?.[0]?.code || error.code;
    const offline = !client || connectionErrors.has(code) || /^08/.test(code);
    console.error("Database request failed", code || "unknown");
    const failure = new Error(offline ? "Database unavailable" : "Database query failed");
    failure.code = offline ? "DB_UNAVAILABLE" : code;
    throw failure;
  } finally {
    client?.release();
  }
}
