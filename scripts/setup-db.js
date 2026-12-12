const { db } = require('@vercel/postgres');

async function init() {
  const client = await db.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) NOT NULL UNIQUE,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        display_name VARCHAR(255),
        role VARCHAR(50) NOT NULL DEFAULT 'user',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Users table created");

    await client.query(`
      CREATE TABLE IF NOT EXISTS player_scores (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        player_name VARCHAR(255) NOT NULL,
        score INTEGER NOT NULL,
        total_questions INTEGER DEFAULT 10,
        time_spent_seconds INTEGER DEFAULT 0,
        island_completed VARCHAR(255),
        trophy VARCHAR(255) NOT NULL,
        appearance JSONB,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Player_scores table created");
  } catch (err) {
    console.error("Error:", err);
  } finally {
    client.release();
  }
}
init();
