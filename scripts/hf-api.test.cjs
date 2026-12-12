// Exercise the real HTTP handlers with Next's Request/Response classes.
// No application DB, cookies or account are loaded into this test context.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { NextRequest, NextResponse } = require('next/server');

function route(name, session, query) {
  const file = path.join(__dirname, '..', 'app', 'api', name, 'route.js');
  const source = fs.readFileSync(file, 'utf8')
    .replace(/^import .*;$/gm, '')
    .replace(/^export async function /gm, 'async function ');
  const sandbox = { NextResponse, URL, console, getSession: async () => session, query };
  vm.runInNewContext(source, sandbox, { filename: file });
  return sandbox;
}

const session = { user: { id: 42, role: 'player' } };
const request = (endpoint, method, body) => new NextRequest('http://localhost/api/' + endpoint, {
  method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
});

test('guest has empty slots and no admin access, invalid score data never reaches the database', async () => {
  let queries = 0;
  const query = async () => { queries++; };
  const slots = route('save-slots', null, query);
  assert.deepEqual((await (await slots.GET()).json()).slots, { 1: null, 2: null, 3: null });
  assert.equal((await slots.PUT(request('save-slots', 'PUT', {}))).status, 401);
  assert.equal((await route('admin/scores', null, query).GET()).status, 401);
  assert.equal((await route('scores', null, query).POST(request('scores', 'POST', {}))).status, 400);
  assert.equal(queries, 0);
});

test('save API round-trips a measured zero, updates a single slot and deletes only that slot', async () => {
  const store = new Map();
  const slots = route('save-slots', session, async (sql, params) => {
    if (sql.includes('CREATE TABLE')) return;
    assert.equal(params[0], session.user.id);
    if (sql.includes('INSERT INTO')) store.set(params[1], params[2]);
    else if (sql.includes('DELETE FROM')) store.delete(params[1]);
    else if (sql.includes('SELECT')) return { rows: [...store].map(([slot_id, slot_data]) => ({ slot_id, slot_data })) };
    else throw new Error('Unexpected query');
  });
  const save = async (slotId, slotData) => (await slots.PUT(request('save-slots', 'PUT', { slotId, slotData }))).status;
  assert.equal(await save(4, {}), 400);
  assert.equal(await save(2, { name: 'separate' }), 200);
  assert.equal(await save(1, { name: 'first' }), 200);
  const updated = { assessmentStats: { chapters: { 3: { preTest: 0, postTest: 7 } } } };
  assert.equal(await save(1, updated), 200);
  assert.deepEqual((await (await slots.GET()).json()).slots[1], updated);
  assert.equal((await slots.DELETE(request('save-slots?slot=1', 'DELETE'))).status, 200);
  assert.deepEqual((await (await slots.GET()).json()).slots, { 1: null, 2: { name: 'separate' }, 3: null });
});

test('score and profile APIs preserve the chapter, best score and attempt count', async () => {
  const rows = [];
  const query = async (sql, args) => {
    if (sql.includes('INSERT INTO player_scores')) {
      const [, score, trophy, userId, island_completed, total] = args;
      assert.equal(userId, session.user.id);
      assert.equal(total, 10);
      rows.push({ score, trophy, island_completed });
    } else if (sql.includes('FROM users')) return { rows: [session.user] };
    else if (sql.includes('FROM player_scores')) return { rows: rows.slice().sort((a,b) => b.score - a.score) };
    else throw new Error('Unexpected query');
  };
  const scores = route('scores', session, query);
  for (const [island, score] of [[1, 600], [4, 800], [4, 700]]) {
    const response = await scores.POST(request('scores', 'POST', {
      player_name: 'Fixture', score, trophy: 'Clear', island_completed: 'island_' + island, total_questions: 10
    }));
    assert.equal(response.status, 201);
  }
  const { user } = await (await route('me', session, query).GET()).json();
  assert.equal(user.stats.highestScore, 800);
  assert.equal(user.stats.islandsCompleted, 2);
  assert.equal(user.stats.islands[4].attempts, 2);
  assert.equal(user.stats.islands[4].score, 800);
  assert.equal(user.stats.islands[1].attempts, 1);
});


test('profile requires a verified role and synchronizes a revoked admin session', async () => {
  const old = { user: { id: 42, role: 'admin' } };
  for (const dbRole of [null, 'user', 'admin', 'offline', 'missing']) {
    const me = route('me', old, async sql => {
      if (!sql.includes('FROM users') || dbRole === 'missing') return { rows: [] };
      if (dbRole === 'offline') throw new Error('Offline');
      return { rows: [{ role: dbRole }] };
    });
    let updated;
    me.setSession = async user => { updated = user; };
    const { user } = await (await me.GET()).json();
    assert.equal(user.role, dbRole === 'admin' ? 'admin' : 'user');
    if (dbRole === 'user' || dbRole === null) assert.equal(updated.role, 'user');
    else assert.equal(updated, undefined);
  }
});

test('admin score reads and deletes require a current admin role in the database', async () => {
  const old = { user: { id: 42, role: 'admin' } };
  for (const method of ['GET', 'DELETE']) {
    for (const role of ['user', 'admin', null]) {
      const queries = [];
      const scores = route('admin/scores', old, async (sql, params) => {
        queries.push(sql);
        if (sql.includes('SELECT role')) {
          assert.equal(params[0], 42);
          return { rows: role ? [{ role }] : [] };
        }
        return { rows: [] };
      });
      const result = await scores[method](request('admin/scores?id=5', method));
      assert.equal(result.status, role === 'admin' ? 200 : 401);
      assert.match(queries[0], /SELECT role FROM users/);
      assert.equal(queries.length, role === 'admin' ? 2 : 1);
    }
  }
});

test('registration explicitly creates a player even if the schema default differs', async () => {
  let insert;
  const register = route('register', null, async sql => {
    if (sql.includes('INSERT INTO users')) insert = sql;
    return { rows: [] };
  });
  register.bcrypt = { genSalt: async () => 'salt', hash: async () => 'hashed' };
  const response = await register.POST(request('register', 'POST', {
    username: 'fixture', email: 'player@example.test', password: 'fixture', role: 'admin'
  }));
  assert.equal(response.status, 201);
  assert.match(insert, /password_hash, role\) VALUES \(\?, \?, \?, 'user'\)/);
});

test('session signatures require a configured key and reject tokens after rotation', async () => {
  const { hkdfSync, randomBytes } = require('node:crypto');
  const file = path.join(__dirname, '..', 'lib', 'auth.js');
  const source = fs.readFileSync(file, 'utf8')
    .replace(/^import .*;$/gm, '')
    .replace(/^export async function /gm, 'async function ');
  const env = {};
  const auth = { ...(await import('jose')), hkdfSync, TextEncoder, Uint8Array, URL, process: { env } };
  vm.runInNewContext(source, auth, { filename: file });
  await assert.rejects(auth.encrypt(session), /No session signing key/);
  const material = randomBytes(32).toString('hex');
  env.POSTGRES_URL = 'postgres://user:' + material + '@localhost/example';
  const legacy = await auth.encrypt(session);
  env.POSTGRES_PASSWORD = material;
  delete env.POSTGRES_URL;
  assert.equal((await auth.decrypt(legacy)).user.id, 42);
  env.JWT_SECRET = randomBytes(32).toString('hex');
  assert.equal(await auth.decrypt(legacy), null);
  const signed = await auth.encrypt(session);
  delete env.POSTGRES_PASSWORD;
  assert.equal((await auth.decrypt(signed)).user.id, 42);
  env.JWT_SECRET = randomBytes(32).toString('hex');
  assert.equal(await auth.decrypt(signed), null);
});

test('Google login uses the configured cloud origin except on exact loopback hosts', async () => {
  const login = route('auth/google', null, null);
  login.process = { env: {
    GOOGLE_CLIENT_ID: 'fixture', GOOGLE_CLIENT_SECRET: 'fixture', NEXT_PUBLIC_APP_URL: 'https://game.example.test/'
  } };
  for (const [host, expected] of [
    ['127.0.0.1:3000', 'http://localhost:3000'], ['localhost', 'http://localhost'],
    ['localhost.example.test', 'https://game.example.test'], ['game.example.test', 'https://game.example.test']
  ]) {
    const req = request('auth/google', 'GET');
    req.headers.set('x-forwarded-host', host);
    const response = await login.GET(req);
    const url = new URL(response.headers.get('location'));
    assert.equal(url.searchParams.get('redirect_uri'), expected + '/api/auth/callback/google');
  }
});
