const { db } = require('@vercel/postgres');
const path = require('node:path');
require('@next/env').loadEnvConfig(path.resolve(__dirname, '..'));

async function addRoleColumn() {
  const client = await db.connect();
  try {
    // Set the default for future accounts without rewriting existing roles.
    await client.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS role VARCHAR(50) NOT NULL DEFAULT 'user'
    `);
    await client.query("ALTER TABLE users ALTER COLUMN role SET DEFAULT 'user'");
    console.log('Role column ready. Existing roles were preserved.');
  } finally {
    client.release();
  }
}

addRoleColumn().catch(() => {
  console.error('Could not prepare the role column.');
  process.exitCode = 1;
});
