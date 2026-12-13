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
  if (['scores', 'leaderboard', 'admin/scores'].includes(name)) {
    const board = path.join(__dirname, '..', 'lib', 'leaderboard.js');
    const helper = fs.readFileSync(board, 'utf8').replace(/^import .*;$/gm, '').replace(/^export /gm, '');
    vm.runInNewContext(helper, sandbox, { filename: board });
  }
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


// Run the actual session and password handlers with disposable cookies and an
// in-memory SQL database. Account data never comes from a developer's .env.
async function accountFixture(t) {
  const { DatabaseSync } = require('node:sqlite');
  const { randomBytes, createHmac, hkdfSync } = require('node:crypto');
  const bcrypt = require('bcryptjs');
  const password = () => randomBytes(18).toString('hex');
  const adminPass = password();
  const playerPass = password();
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(`
    CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, display_name TEXT,
      email TEXT, role TEXT, password_hash TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
    CREATE TABLE player_scores (id INTEGER PRIMARY KEY, user_id INTEGER, score INTEGER, trophy TEXT, island_completed TEXT, created_at TEXT);
    INSERT INTO player_scores (user_id, score) VALUES (2, 0), (2, 790), (3, 0);
  `);
  const insert = db.prepare('INSERT INTO users (id,username,display_name,email,role,password_hash) VALUES (?,?,?,?,?,?)');
  const adminHash = await bcrypt.hash(adminPass, 4);
  const playerHash = await bcrypt.hash(playerPass, 4);
  insert.run(1, 'mod', 'แอดมิน', 'mod@example.test', 'admin', adminHash);
  insert.run(2, 'rice_field', 'ต้นข้าว', 'rice@example.test', 'user', playerHash);
  insert.run(3, 'cloud', 'ฟ้า', 'cloud@example.test', 'user', 'OAUTH_GOOGLE');
  insert.run(4, 'helper', 'รอง', 'helper@example.test', 'admin', 'OAUTH_GOOGLE');
  const query = async (sql, args = []) => ({ rows: db.prepare(sql).all(...args) });
  const key = password();
  const authFile = path.join(__dirname, '..', 'lib', 'auth.js');
  const source = fs.readFileSync(authFile, 'utf8')
    .replace(/^import .*;$/gm, '')
    .replace(/^export async function /gm, 'async function ');
  const jose = await import('jose');
  function client() {
    const jar = new Map();
    const auth = {
      ...jose, createHmac, hkdfSync, TextEncoder, Uint8Array, URL, process: { env: { JWT_SECRET: key } },
      query, cookies: async () => ({
        get: name => jar.get(name), set: (name, value) => jar.set(name, { value }),
      }),
    };
    vm.runInNewContext(source, auth, { filename: authFile });
    const handler = name => Object.assign(route(name, null, query), {
      bcrypt, setSession: auth.setSession, getSession: auth.getSession,
    });
    const admin = handler('admin/users');
    const login = (name, pass) => handler('login').POST(request('login', 'POST', { username_email: name, password: pass }));
    const patch = (userId, newPassword, adminPassword = adminPass) =>
      admin.PATCH(request('admin/users', 'PATCH', { userId, newPassword, adminPassword }));
    return { jar, auth, handler, login, admin, patch };
  }
  return { db, client, query, adminPass, playerPass, password, playerHash };
}

test('profile and directory use the current database role, fail closed and never expose a credential', async t => {
  const fx = await accountFixture(t);
  const { auth, login, handler, admin, jar } = fx.client();
  assert.equal((await login('mod', fx.adminPass)).status, 200);
  const payload = await auth.decrypt(jar.get('session').value);
  assert.equal(payload.user, undefined);
  assert.deepEqual(Object.keys(payload).sort(), ['exp', 'iat', 'id', 'tag']);
  for (const role of ['admin', null, 'user']) {
    fx.db.prepare('UPDATE users SET role = ? WHERE id = 1').run(role);
    const { user } = await (await handler('me').GET()).json();
    assert.equal(user.role, role || 'user');
    assert.equal('password_hash' in user, false);
    const result = await admin.GET(request('admin/users', 'GET'));
    assert.equal(result.status, role === 'admin' ? 200 : 403);
  }
  auth.query = async () => { throw new Error('offline'); };
  assert.equal((await (await handler('me').GET()).json()).user, null);
  assert.equal((await admin.GET(request('admin/users', 'GET'))).status, 500);
  auth.query = fx.query;
  fx.db.exec('DELETE FROM users WHERE id = 1');
  assert.equal(await auth.getSession(), null);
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

test('admin directory searches literal names and emails, pages results and never returns hashes', async t => {
  const fx = await accountFixture(t);
  const { login, admin } = fx.client();
  await login('mod', fx.adminPass);
  const list = async (params = {}) => {
    const res = await admin.GET(request('admin/users?' + new URLSearchParams(params), 'GET'));
    assert.equal(res.status, 200);
    assert.match(res.headers.get('Cache-Control'), /no-store/);
    const data = await res.json();
    assert.doesNotMatch(JSON.stringify(data), /password_hash|OAUTH_GOOGLE|\$2[aby]\$/);
    return data;
  };
  const all = await list();
  assert.equal(all.total, 4);
  assert.deepEqual(all.users.filter(u => u.canReset).map(u => u.id), [2]);
  assert.deepEqual(all.users.filter(u => u.self).map(u => u.id), [1]);
  assert.equal(all.users.find(u => u.id === 3).bestScore, 0);
  assert.equal(all.users.find(u => u.id === 1).bestScore, null);
  for (const q of ['ต้นข้าว', 'RICE@EXAMPLE.TEST', '_']) {
    const result = await list({ q, role: 'player' });
    assert.equal(result.total, 1);
    assert.equal(result.users[0].bestScore, 790);
    assert.equal(result.users[0].attempts, 2);
  }
  assert.equal((await list({ q: '%' })).total, 0);
  assert.equal((await list({ role: 'admin' })).total, 2);
  for (let n = 5; n <= 18; n++) {
    fx.db.prepare("INSERT INTO users (id, username, role, password_hash) VALUES (?, ?, 'user', ?)").run(n, 'player' + n, fx.playerHash);
  }
  const first = await list();
  const second = await list({ page: 2 });
  assert.equal(first.users.length, 12);
  assert.equal(second.users.length, 6);
  assert.equal(new Set([...first.users, ...second.users].map(u => u.id)).size, 18);
  assert.equal((await list({ page: 100 })).page, 2);
  for (const params of ['page=0', 'role=test', 'q=' + 'x'.repeat(101)]) {
    assert.equal((await admin.GET(request('admin/users?' + params, 'GET'))).status, 400);
  }
});

test('guest, regular user, revoked admin and invalid resets cannot change any password', async t => {
  const fx = await accountFixture(t);
  const { login, admin, patch } = fx.client();
  const password = fx.password();
  const snapshot = () => JSON.stringify(fx.db.prepare('SELECT * FROM users ORDER BY id').all());
  const before = snapshot();
  assert.equal((await admin.GET(request('admin/users', 'GET'))).status, 401);
  assert.equal((await patch(2, password)).status, 401);
  await login('rice_field', fx.playerPass);
  assert.equal((await admin.GET(request('admin/users', 'GET'))).status, 403);
  assert.equal((await patch(2, password)).status, 403);
  await login('mod', fx.adminPass);
  for (const id of [1, 3, 4, 999]) assert.equal((await patch(id, password)).status, 403);
  for (const id of [0, -1, 2.5, '2', 2147483648]) assert.equal((await patch(id, password)).status, 400);
  for (const value of [null, {}, 'short', ' '.repeat(10), 'ก'.repeat(25), fx.playerPass, fx.adminPass]) {
    assert.equal((await patch(2, value)).status, 400);
  }
  assert.equal((await patch(2, password, fx.password())).status, 403);
  const foreign = request('admin/users', 'PATCH', { userId: 2, newPassword: password, adminPassword: fx.adminPass });
  foreign.headers.set('origin', 'https://elsewhere.example.test');
  assert.equal((await admin.PATCH(foreign)).status, 403);
  foreign.headers.set('sec-fetch-site', 'cross-site');
  foreign.headers.set('origin', 'http://localhost');
  assert.equal((await admin.PATCH(foreign)).status, 403);
  assert.equal(before === snapshot(), true);
  fx.db.exec("UPDATE users SET role = 'user' WHERE id = 1");
  assert.equal((await patch(2, password)).status, 403);
});

test('reset changes only the intended credential, preserves scores, invalidates old sessions and accepts the new password', async t => {
  const fx = await accountFixture(t);
  const mod = fx.client(), a = fx.client(), b = fx.client();
  await mod.login('mod', fx.adminPass);
  await a.login('rice_field', fx.playerPass);
  await b.login('rice_field', fx.playerPass);
  const newPass = fx.password();
  // Next may rewrite the request URL to localhost while the browser and
  // the original Host header refer to the same loopback address.
  const req = request('admin/users', 'PATCH', { userId: 2, newPassword: newPass, adminPassword: fx.adminPass });
  req.headers.set('host', '127.0.0.1:3000');
  req.headers.set('origin', 'http://127.0.0.1:3000');
  req.headers.set('sec-fetch-site', 'same-origin');
  const response = await mod.admin.PATCH(req);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
  const row = fx.db.prepare('SELECT * FROM users WHERE id = 2').get();
  assert.ok(row.password_hash !== fx.playerHash && row.password_hash !== newPass);
  assert.equal(row.role, 'user');
  assert.equal(await a.auth.getSession(), null);
  assert.equal(await b.auth.getSession(), null);
  assert.equal((await mod.auth.getSession()).user.id, 1);
  assert.equal((await a.login('rice_field', fx.playerPass)).status, 401);
  assert.equal((await a.login('rice_field', newPass)).status, 200);
  const profile = await (await a.handler('me').GET()).json();
  assert.equal(profile.user.stats.highestScore, 790);
  assert.equal(profile.user.stats.history.length, 2);
  assert.equal((await b.login('rice_field', newPass)).status, 200);
  const changed = await a.handler('change-password').POST(request('change-password', 'POST', {
    currentPassword: newPass, newPassword: fx.password(),
  }));
  assert.equal(changed.status, 200);
  assert.equal((await a.auth.getSession()).user.id, 2);
  assert.equal(await b.auth.getSession(), null);
});

test('password update is conditional on the current admin and player roles and password hashes', async t => {
  const fx = await accountFixture(t);
  const mod = fx.client();
  await mod.login('mod', fx.adminPass);
  mod.admin.query = (sql, values) => {
    if (sql.includes('UPDATE users')) fx.db.exec("UPDATE users SET role = 'admin' WHERE id = 2");
    return fx.query(sql, values);
  };
  assert.equal((await mod.patch(2, fx.password())).status, 409);
  assert.ok(fx.db.prepare('SELECT password_hash FROM users WHERE id = 2').get().password_hash === fx.playerHash);
});

test('a Google-only admin needs a recent login and cannot reset a Google-only player', async t => {
  const fx = await accountFixture(t);
  const mod = fx.client();
  await mod.auth.setSession(4, 'OAUTH_GOOGLE');
  const current = await mod.auth.getSession();
  mod.admin.getSession = async () => ({ ...current, iat: current.iat - 901 });
  assert.equal((await mod.patch(2, fx.password(), null)).status, 403);
  mod.admin.getSession = mod.auth.getSession;
  assert.equal((await mod.patch(3, fx.password(), null)).status, 403);
  assert.equal((await mod.patch(2, fx.password(), null)).status, 200);
});

test('normal registration followed by sign in issues a working player session', async t => {
  const fx = await accountFixture(t);
  const c = fx.client();
  const data = { username: 'greenhouse', email: 'farm@example.test', password: fx.password() };
  const signup = c.handler('register');
  const create = () => signup.POST(request('register', 'POST', data));
  assert.equal((await create()).status, 201);
  assert.equal((await create()).status, 400);
  assert.equal((await c.login(data.email, data.password)).status, 200);
  const { user } = await c.auth.getSession();
  assert.equal(user.username, data.username);
  assert.equal(user.role, 'user');
});

function googleCallback(client, profile) {
  const cb = client.handler('auth/callback/google');
  Object.assign(cb, {
    URLSearchParams, AbortSignal,
    process: { env: { GOOGLE_CLIENT_ID: 'fixture', GOOGLE_CLIENT_SECRET: 'fixture' } },
    console: { error() {} },
    fetch: async (url, options) => {
      if (url === 'https://oauth2.googleapis.com/token') {
        assert.equal(options.body.get('redirect_uri'), 'http://localhost:3000/api/auth/callback/google');
        return Response.json({ access_token: 'fixture' });
      }
      assert.equal(url, 'https://www.googleapis.com/oauth2/v2/userinfo');
      assert.equal(options.headers.Authorization, 'Bearer fixture');
      return Response.json(profile);
    },
  });
  return cb;
}

function completeGoogle(cb, queryString = 'code=fixture') {
  const req = request('auth/callback/google?' + queryString, 'GET');
  req.headers.set('host', 'localhost:3000');
  return cb.GET(req);
}

test('Google callback creates a verified player once, handles username collisions and reuses the account', async t => {
  const fx = await accountFixture(t);
  const c = fx.client();
  const profile = { email: 'rice_field@google.example.test', verified_email: true, name: 'ต้นอ่อน' };
  const cb = googleCallback(c, profile);
  for (let i = 0; i < 2; i++) {
    c.jar.clear();
    const res = await completeGoogle(cb);
    assert.equal(res.status, 307);
    assert.equal(res.headers.get('location'), 'http://localhost:3000/game');
    const { user, googleOnly } = await c.auth.getSession();
    assert.equal(user.email, profile.email);
    assert.equal(user.display_name, profile.name);
    assert.notEqual(user.username, 'rice_field');
    assert.equal(googleOnly, true);
    assert.equal(user.role, 'user');
  }
  assert.equal(fx.db.prepare('SELECT COUNT(*) AS n FROM users WHERE email = ?').get(profile.email).n, 1);
});

test('Google callback falls back to the login page for cancellation, invalid tokens, unverified profiles and offline services', async t => {
  const fx = await accountFixture(t);
  const c = fx.client();
  const profile = { email: 'rice@example.test', verified_email: false };
  const cb = googleCallback(c, profile);
  const expectFailure = async (reason, params) => {
    const res = await completeGoogle(cb, params);
    assert.equal(res.status, 307);
    assert.equal(res.headers.get('location'), 'http://localhost:3000/auth/login?error=' + reason);
    assert.equal(await c.auth.getSession(), null);
  };
  await expectFailure('google_cancelled', 'error=access_denied');
  await expectFailure('google_profile_failed');
  profile.verified_email = true;
  cb.query = async () => { throw Object.assign(new Error(), { code: 'DB_UNAVAILABLE' }); };
  await expectFailure('database_unavailable');
  cb.query = fx.query;
  cb.setSession = async () => { throw new Error('No cookie'); };
  await expectFailure('server_error');
  cb.fetch = async () => Response.json({ error: 'invalid_grant' }, { status: 400 });
  await expectFailure('google_auth_failed');
  cb.fetch = async () => { throw Object.assign(new TypeError('fetch failed'), { cause: { code: 'EACCES' } }); };
  await expectFailure('google_unavailable');
});

test('database connection errors are sanitized and sign-up and login return a useful 503', async () => {
  const file = path.join(__dirname, '..', 'lib', 'db.js');
  const source = fs.readFileSync(file, 'utf8')
    .replace(/^import .*;$/gm, '')
    .replace(/^export async function /gm, 'async function ');
  const logs = [];
  const sandbox = {
    db: { connect: async () => { throw { error: { code: 'EACCES', detail: 'sensitive' } }; } },
    console: { error: (...args) => logs.push(args) },
  };
  vm.runInNewContext(source, sandbox, { filename: file });
  for (const endpoint of ['register', 'login']) {
    const auth = route(endpoint, null, sandbox.query);
    const res = await auth.POST(request(endpoint, 'POST', {
      username_email: 'fixture', username: 'fixture', email: 'user@example.test', password: 'fixture',
    }));
    assert.equal(res.status, 503);
    assert.match((await res.json()).error, /ฐานข้อมูล/);
  }
  assert.equal(logs.length, 2);
  assert.doesNotMatch(JSON.stringify(logs), /sensitive/);
});

function boardFixture(t) {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(`
    CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, role TEXT, email TEXT);
    CREATE TABLE player_scores (id INTEGER PRIMARY KEY, user_id INTEGER, player_name TEXT,
      score INTEGER, trophy TEXT, island_completed TEXT, total_questions INTEGER,
      time_spent_seconds INTEGER, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
    CREATE TABLE user_save_slots (user_id INTEGER, slot_data TEXT);
    INSERT INTO users VALUES (42, 'farmer', 'user', 'hidden@example.test'), (44, 'second', 'user', null);
  `);
  let alterations = 0;
  async function query(sql, values = []) {
    if (sql.includes('information_schema.columns')) return { rows: [] };
    if (sql.startsWith('ALTER TABLE')) {
      alterations++;
      assert.match(sql, /ADD COLUMN IF NOT EXISTS appearance JSONB/);
      db.exec('ALTER TABLE player_scores ADD COLUMN appearance TEXT');
      return { rows: [] };
    }
    return { rows: db.prepare(sql).all(...values) };
  }
  const submit = route('scores', session, query);
  const board = route('leaderboard', null, query);
  return {
    db, query, alterations: () => alterations,
    read: async () => (await (await board.GET()).json()).scores,
    post: async data => submit.POST(request('scores', 'POST', data)),
  };
}

test('leaderboard reads old scores without DDL, exposes only public fields and requires an unambiguous save match', async t => {
  const f = boardFixture(t);
  f.db.exec(`
    INSERT INTO player_scores (user_id,player_name,score,trophy) VALUES
      (42,'ข้าว',800,'Gold'), (42,'คล้ายกัน',700,'Novice'), (NULL,'ข้าว',300,'Novice');
  `);
  const save = (id, hairColor) => f.db.prepare('INSERT INTO user_save_slots VALUES (?,?)').run(id,
    JSON.stringify({ inventory: ['private'], player: { name: 'ข้าว', gender: 'farmer_f',
      custom: { hairColor, hat: 'crown', note: 'private', shirtColor: 'url(unsafe)' } } }));
  save(44, '#abcdef');
  save(42, '#ee1133');
  const scores = await f.read();
  assert.equal(f.alterations(), 0);
  assert.equal(scores[0].player_name, 'ข้าว');
  assert.equal(scores[0].username, 'farmer');
  assert.equal(scores[0].source, 'save');
  assert.deepEqual(scores[0].appearance.custom, { hat: 'crown', hairColor: '#ee1133' });
  assert.equal(scores[1].source, 'default');
  assert.equal(scores[2].username, null);
  assert.equal(scores[2].appearance, null);
  assert.doesNotMatch(JSON.stringify(scores), /user_id|email|hidden|private|unsafe|slot_data/);
  save(42, '#1133ee');
  assert.equal((await f.read())[0].appearance, null);
});

test('new score snapshots never follow later outfit changes, guests retain their own look and cannot claim a username', async t => {
  const f = boardFixture(t);
  const run = { player_name: 'ข้าว', score: 750, trophy: 'Gold', username: 'spoofed', user_id: 44,
    appearance: { gender: 'farmer_f', custom: { hairColor: '#7788ee', shirt: 'vest', tool: 'watering_can', secret: 'omit' } } };
  assert.equal((await f.post(run)).status, 201);
  run.appearance.custom.shirt = 'plaid';
  assert.equal((await f.post(run)).status, 201);
  assert.equal(f.alterations(), 1);
  const rows = await f.read();
  assert.deepEqual(rows.map(r => r.appearance.custom.shirt), ['plaid', 'vest']);
  assert.ok(rows.every(r => r.username === 'farmer' && r.source === 'score' && !r.appearance.custom.secret));
  run.score = 999;
  const existingSchema = async (sql, values) => sql.includes('information_schema.columns')
    ? { rows: [{}] } : f.query(sql, values);
  const guest = route('scores', null, existingSchema);
  assert.equal((await guest.POST(request('scores', 'POST', run))).status, 201);
  const [top] = await f.read();
  assert.equal(top.username, null);
  assert.equal(top.appearance.custom.hairColor, '#7788ee');
});

test('email-like account names are private on the public board and visible to a verified admin', async t => {
  const f = boardFixture(t);
  f.db.exec(`
    UPDATE users SET username = 'private@example.test' WHERE id = 42;
    UPDATE users SET role = 'admin' WHERE id = 44;
    INSERT INTO player_scores (user_id,player_name,score,trophy) VALUES (42,'ฟ้า',800,'Gold');
  `);
  const [entry] = await f.read();
  assert.equal(entry.player_name, 'ฟ้า');
  assert.doesNotMatch(JSON.stringify(entry), /example.test|user_id|slot_data|password/);
  const admin = route('admin/scores', { user: { id: 44, role: 'admin' } }, f.query);
  const res = await admin.GET(request('admin/scores', 'GET'));
  assert.equal(res.status, 200);
  assert.equal((await res.json()).scores[0].username, 'private@example.test');
});

test('new wardrobe items survive a public score snapshot without exposing unrelated fields', async t => {
  const f = boardFixture(t);
  const custom = { hat: 'mushroom', hairStyle: 'braidcrown', backItem: 'bloom_pack', tool: 'berry_light' };
  const result = await f.post({ player_name: 'มะลิ', score: 750, trophy: 'Gold',
    appearance: { gender: 'farmer_f', custom: { ...custom, privateField: 'ignore' } } });
  assert.equal(result.status, 201);
  assert.deepEqual((await f.read())[0].appearance.custom, custom);
});

test('slot sync accepts newer saves only, isolates owners and respects local deletions', async () => {
  const { mergeCloudWithLocalSlots } = await import('../lib/slot-sync.mjs');
  const records = new Map();
  const storage = {getItem: key => records.get(key),setItem: (key,value) => records.set(key,value),removeItem: key => records.delete(key)};
  const slot = (id, ms) => ({ userId:id, updatedAt:new Date(ms).toISOString(), player:{name:"Rice"}, totalScore:ms });
  const merge = rows => mergeCloudWithLocalSlots(42, rows, storage);
  assert.equal(merge({1:slot(42,200),2:slot(11,300)})[1].totalScore,200);
  assert.equal(merge({1:slot(42,100)})[1].totalScore,200);
  assert.equal(merge({2:slot(11,300)})[2],null);
  const key = "harvest_frontier_u_42_save_slot_1";
  storage.removeItem(key);
  storage.setItem(key+'__deleted_at','400');
  assert.equal(merge({1:slot(42,350)})[1],null);
  assert.equal(merge({1:slot(42,450)})[1].totalScore,450);
  assert.equal(storage.getItem(key+'__deleted_at'),undefined);
});

test('slot requests from a previous account cannot overwrite or delete the current one',async () => {
  let calls=0;
  const slots = route('save-slots',session,async () => { calls++; });
  assert.equal((await slots.PUT(request('save-slots','PUT',{slotId:1,slotData:{userId:9911}}))).status,409);
  assert.equal((await slots.DELETE(request('save-slots?slot=1&userId=9911','DELETE'))).status,409);
  assert.equal(calls,0);
});

test('historical outfits only follow a single unambiguous look from this player’s other runs', async t => {
  const f = boardFixture(t);
  f.db.exec("INSERT INTO player_scores (user_id,player_name,score,trophy) VALUES (42,'Fern',800,'Gold'),(NULL,'Fern',650,'Gold')");
  const add = hat => f.post({player_name:'Fern',score:500,trophy:'Gold',appearance:{gender:'farmer_f',custom:{hat}}});
  await add('lotus_pin');
  let list = await f.read();
  assert.equal(list[0].source,'reference');
  assert.equal(list[0].appearance.custom.hat,'lotus_pin');
  assert.equal(list[1].appearance,null);
  await add('straw');
  list=await f.read();
  assert.equal(list[0].source,'default');
  assert.equal(list[0].appearance,null);
  assert.equal(list[2].source,'score');
});

test('stale cloud writes report a conflict and invalid timestamps are rejected', async () => {
  let writes = 0;
  const endpoint = route('save-slots', session, async sql => {
    if (sql.includes('INSERT INTO')) {
      writes++;
      assert.match(sql,/EXCLUDED\.slot_data->>'updatedAt'/);
    }
    return {rows:[]};
  });
  const save = updatedAt => endpoint.PUT(request('save-slots', 'PUT', {slotId:1,slotData:{updatedAt}}));
  assert.equal((await save("bad-date")).status,400);
  assert.equal((await save("2026-12-12T05:30:00.000Z")).status,409);
  assert.equal(writes,1);
});
