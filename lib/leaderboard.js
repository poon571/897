import { query } from "./db";

// Only character-creator fields may travel from saves to the public leaderboard.
const options = {
  hat: "none straw bandana crown beret circlet witch knight king cowboy catears pirate glasses santa foxmask halo horns sprout headset goggles rice mushroom lotus_pin firefly".split(" "),
  hairStyle: "short long spiky ponytail bob bun twintail afro undercut wavy mohawk sidebraid hime buzz bald emo ultra odango slick messy ahoge wolfcut drill halfup plaits lotus braidcrown curls".split(" "),
  shirt: "overalls plaid tunic armor vest hoodie haori labcoat royal poncho".split(" "),
  pants: "jeans shorts cargo skirt hakama greaves overall_skirt joggers".split(" "),
  backItem: "hero_cape none wings_angel wings_fairy wings_demon backpack seed_basket katana_back bloom_pack".split(" "),
  tool: "none watering_can golden_hoe magic_staff harvest_scythe magnifying sunflower_wand spirit_lantern berry_light".split(" "),
  costume: "none banana kirito naruto luffy goku dino cyber druid alchemist samurai astronaut reaper".split(" "),
};

export function normalizeAppearance(value) {
  if (typeof value === "string") {
    try { value = JSON.parse(value); } catch { return null; }
  }
  const raw = value?.custom;
  if (!raw || typeof raw !== "object") return null;
  const custom = {};
  for (const [key, allowed] of Object.entries(options)) {
    if (allowed.includes(raw[key])) custom[key] = raw[key];
  }
  for (const key of ["skinColor", "hairColor", "shirtColor", "pantsColor"]) {
    if (typeof raw[key] === "string" && /^#[0-9a-f]{6}$/i.test(raw[key])) custom[key] = raw[key];
  }
  if (!Object.keys(custom).length) return null;
  return { gender: value.gender === "farmer_f" ? "farmer_f" : "farmer_m", custom };
}

// Existing installations predate character portraits. Do not run DDL on reads.
let columnReady = false;
export async function ensureAppearanceColumn() {
  if (columnReady) return;
  const check = await query(
    "SELECT 1 FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'player_scores' AND column_name = 'appearance'"
  );
  if (!check.rows.length) {
    await query("ALTER TABLE player_scores ADD COLUMN IF NOT EXISTS appearance JSONB");
  }
  columnReady = true;
}

// For an old run, never guess which of two different outfits belongs to it.
function rememberLook(matches, key, look) {
  if (!matches.has(key)) matches.set(key, look);
  else if (JSON.stringify(matches.get(key)) !== JSON.stringify(look)) matches.set(key, null);
}

async function legacyLooks(ids) {
  const matches = new Map();
  if (!ids.length) return matches;
  try {
    const result = await query(
      `SELECT user_id, slot_data->'player'->>'name' AS character_name,
              slot_data->'player'->>'gender' AS gender, slot_data->'player'->'custom' AS custom
       FROM user_save_slots WHERE user_id IN (${ids.map(() => "?").join(", ")})`,
      ids
    );
    for (const row of result.rows) {
      if (!row.character_name) continue;
      const key = row.user_id + ":" + row.character_name;
      let custom = row.custom;
      if (typeof custom === "string") {
        try { custom = JSON.parse(custom); } catch { continue; }
      }
      const look = normalizeAppearance({ gender: row.gender, custom });
      rememberLook(matches, key, look);
    }
  } catch (error) {
    // A world that has never saved to the cloud may not have the slots table.
    if (error.code !== "42P01") throw error;
  }
  return matches;
}

export async function getLeaderboard({ admin = false } = {}) {
  // Read both generations of player_scores. Never return raw database rows.
  const { rows } = await query(
    `SELECT ps.*, u.username FROM player_scores ps
     LEFT JOIN users u ON u.id = ps.user_id
     ORDER BY ps.score DESC, ps.created_at DESC, ps.id DESC LIMIT 200`
  );
  const ids = new Set(rows.filter(row => row.username && row.user_id && !row.appearance).map(row => row.user_id));
  const saves = await legacyLooks([...ids]);
  const otherRuns = new Map();
  for (const row of rows) {
    const look = normalizeAppearance(row.appearance);
    if (row.username && row.user_id && look) {
      rememberLook(otherRuns, row.user_id + ":" + row.player_name, look);
    }
  }
  return rows.map(row => {
    const snapshot = normalizeAppearance(row.appearance);
    const key = row.user_id + ":" + row.player_name;
    const saved = saves.get(key);
    const reference = saves.has(key) ? null : otherRuns.get(key);
    return {
      id: row.id, player_name: row.player_name,
      username: !admin && row.username?.includes("@") ? "ซ่อนชื่อบัญชี" : row.username || null,
      score: Number(row.score), trophy: row.trophy, created_at: row.created_at,
      island_completed: row.island_completed,
      appearance: snapshot || saved || reference || null,
      source: snapshot ? "score" : saved ? "save" : reference ? "reference" : "default",
    };
  });
}
