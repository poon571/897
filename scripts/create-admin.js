const { db } = require('@vercel/postgres');
const bcrypt = require('bcryptjs');
const path = require('node:path');
require('@next/env').loadEnvConfig(path.resolve(__dirname, '..'));

async function createAdmin() {
  const username = process.env.ADMIN_USERNAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !email || !password) {
    console.error('Set ADMIN_USERNAME, ADMIN_EMAIL and ADMIN_PASSWORD before running this script.');
    process.exitCode = 1;
    return;
  }
  const hash = await bcrypt.hash(password, 12);
  const client = await db.connect();
  try {
    const result = await client.query(
      "INSERT INTO users (username, email, password_hash, role) VALUES ($1, $2, $3, 'admin') ON CONFLICT DO NOTHING RETURNING id",
      [username, email, hash]
    );
    console.log(result.rows.length ? 'Admin created.' : 'Account already exists. No changes made.');
  } finally {
    client.release();
  }
}

createAdmin().catch(() => {
  console.error('Could not create the admin account. Check the database configuration and role column.');
  process.exitCode = 1;
});
