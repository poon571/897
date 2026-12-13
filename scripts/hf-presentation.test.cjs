const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
function mockContext() {
  const calls = [];
  return new Proxy({ calls, measureText: text => ({ width: String(text).length * 8 }),
    fillRect(...args) { calls.push(['fillRect', ...args, this.fillStyle]); },
    createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }),
    getImageData: (_, __, width, height) => ({ data: new Uint8ClampedArray(width * height * 4) }) }, {
    get(target, key) { if (key in target) return target[key]; return (...args) => { calls.push([key, ...args]); }; }
  });
}
function harness(real = false, canvas = false) {
  let now = 0, id = 0;
  const frames = new Map(), timers = new Map(), elements = new Map(), listeners = new Map();
  function element(tag) {
    const classes = new Set(['hidden']);
    const attrs = new Map();
    const el = { style: {}, children: [], classList: { add: x => classes.add(x), remove: x => classes.delete(x), contains: x => classes.has(x),
      toggle(x, force = !classes.has(x)) { if (force) classes.add(x); else classes.delete(x); return force; } },
      setAttribute: (k, v) => attrs.set(k, v), getAttribute: k => attrs.get(k),
      append(...items) { for (const item of items) this.appendChild(item); },
      appendChild(item) { this.children.push(item); if (item.id) elements.set(item.id, item); },
      remove() { elements.delete(this.id); }, insertAdjacentHTML(_, html) { this.html = (this.html || '') + html; } };
    if (tag === 'canvas' && canvas) { const ctx = mockContext(); el.getContext = () => ctx; }
    return el;
  }
  const document = { createElement: element, getElementById: id => elements.get(id) || null, body: element() };
  for (const id of ['ui-layer', 'modal-assessment-report', 'assessment-report-body', 'story-journal-content']) {
    const el = element(); el.id = id; elements.set(id, el);
  }
  const motionPreference = { matches: false };
  const c = { console, document, Uint8Array, Uint8ClampedArray, Intl, Date, Math,
    performance: { now: () => now }, devicePixelRatio: 1, matchMedia: () => motionPreference,
    setTimeout: () => 0, clearTimeout() {},
    setInterval(fn) { timers.set(++id, fn); return id; }, clearInterval: id => timers.delete(id),
    requestAnimationFrame(fn) { frames.set(++id, fn); return id; }, cancelAnimationFrame: id => frames.delete(id),
    addEventListener: (key, fn) => listeners.set(key, fn), removeEventListener: key => listeners.delete(key) };
  c.window = c; c.globalThis = c;
  vm.createContext(c);
  const load = file => vm.runInContext(fs.readFileSync(path.join(root, 'public/js', file), 'utf8'), c, { filename: file });
  if (real) load('main.js');
  else c.TerraQuestSuperEngine = function () {};
  load('graphics-upgrade.js');
  return { c, load, frames, timers, elements, listeners, advance(time) {
    now = time; const pending = [...frames.values()]; frames.clear(); for (const fn of pending) fn(time);
  } };
}
function presentation() {
  const h = harness(), p = h.c.TerraQuestSuperEngine.prototype;
  Object.assign(p, {
    update() {}, draw() {}, getRoomWeatherConfig: () => ({ type: 'toxic_mist' }), drawWeatherEffects() {},
    loadRoom(id, x) { this.currentRoomId = id; if (this.player) this.player.x = x; if (this.roomsDiscovered) this.roomsDiscovered[id] = true; },
    submitAnswer() {
      if (this.isSubmittingQuizAnswer) return;
      this.isSubmittingQuizAnswer = true;
      if (this._testCorrect) { this.bossQuizScore++; this.bossHp -= 10; this._combatCombo = (this._combatCombo || 0) + 1; }
    },
    finishQuizSession() { this.finishedRealQuiz = true; },
    _getEffectiveCameraTransform: () => ({ zoom: 1, active: false }),
    renderAssessmentReport() { h.elements.get('assessment-report-body').html = ''; }, renderStoryJournal() {},
    toggleAssessmentModal(show) { h.elements.get('modal-assessment-report').classList[show ? 'remove' : 'add']('hidden'); if (show) this.renderAssessmentReport(); },
    _ensureAssessmentStats() { return this.assessmentStats; },
    initRoomWeather(room) { this.weatherConfig = this.getRoomWeatherConfig(room); },
    saveCurrentSlot() { this.saves = (this.saves || 0) + 1; },
    triggerBossFleeAndUnlockChapter2() { this.endpoint = 1; this.gameState = 'PLAYING'; },
    triggerCh2BossFleeAndUnlockChapter3() { this.endpoint = 2; this.gameState = 'PLAYING'; },
    triggerCh3BossVictory() { this.endpoint = 3; this.gameState = 'PLAYING'; },
    triggerCh4BossVictory() { this.endpoint = 4; this.gameState = 'CREDITS'; },
    returnToMainMenu() { this.gameState = 'MAIN_MENU'; }, resetGameProgressState() {}, destroy() { this.isDestroyed = true; }, continueGameInSlot() {}
  });
  h.c.__HF_PROLOGUE_PACK_APPLIED__ = h.c.__HF_BOSS_ART_APPLIED__ = h.c.__HF_CH34_APPLIED__ = true;
  h.load('presentation-upgrade.js');
  h.engine = Object.assign(Object.create(p), { gameState: 'PLAYING', cameraX: 32,
    currentRoomId: 'room', WORLD_MAP: { room: { chapter: 3, width: 1920 } }, cutscenesSeen: {},
    assessmentStats: { chapters: { 1: { preTest: 2, postTest: 8 }, 2: { preTest: null, postTest: 9 },
      3: { preTest: 0, postTest: 6 }, 4: { preTest: null, postTest: null } } } });
  return h;
}
test('all page scripts apply in load order and are idempotent', () => {
  const h = harness(true);
  for (const file of ['chapter2-expansion.js', 'art-backgrounds-upgrade.js', 'boss-art-upgrade.js',
    'cutscene-engine.js', 'reliability-upgrade.js', 'boss-lifelines-and-prologue.js', 'field-labs.js', 'chapter3-4-expansion.js', 'presentation-upgrade.js', 'learning-guide.js', 'field-workshop.js']) h.load(file);
  for (const flag of ['GRAPHICS_UPGRADE', 'CHAPTER2', 'ART_BACKGROUNDS', 'BOSS_ART', 'CUTSCENE_ENGINE', 'RELIABILITY', 'PROLOGUE_PACK', 'CH34', 'PRESENTATION', 'LEARNING_GUIDE', 'FIELD_WORKSHOP']) {
    assert.equal(h.c[`__HF_${flag}_APPLIED__`], true, flag);
  }
  const p = h.c.TerraQuestSuperEngine.prototype, update = p.update;
  h.load('presentation-upgrade.js'); assert.equal(p.update, update);
  const start = p.startBossBattle;
  h.load('learning-guide.js'); assert.equal(p.startBossBattle, start);
  const page = fs.readFileSync(path.join(root, 'app/game/page.js'), 'utf8');
  assert.match(page, /window\.__HF_CH34_APPLIED__ &&/);
  assert.match(page, /window\.__HF_PRESENTATION_APPLIED__ &&/);
  assert.match(page, /window\.__HF_LEARNING_GUIDE_APPLIED__ &&/);
  assert.match(page, /window\.__HF_FIELD_WORKSHOP_APPLIED__/);
  const draw = p.drawCh2MinigameCanvas;
  h.load('field-workshop.js'); assert.equal(p.drawCh2MinigameCanvas, draw);
});
test('fixed accumulator runs 600 updates over 10 seconds at 30, 60, 144 and 240 Hz', () => {
  const { c } = harness();
  for (const hz of [30, 60, 144, 240]) {
    let ticks = 0; const clock = {};
    for (let i = 0; i <= hz * 10; i++) c.HFadvanceFixedClock(clock, i * 1000 / hz, () => ticks++);
    assert.equal(ticks, 600, String(hz));
    c.HFadvanceFixedClock(clock, 100000, () => ticks++);
    assert.equal(ticks, 606, 'long suspension catches up at most six steps');
  }
});
test('main loop, Ch1 and Ch2 simulate equally at 60, 144 and 240 Hz and cancel', () => {
  for (const hz of [60, 144, 240]) {
    const h = harness(true); h.load('chapter2-expansion.js');
    const e = Object.create(h.c.TerraQuestSuperEngine.prototype);
    e.canvas = { width: 960, height: 540, getBoundingClientRect: () => ({ width: 960, height: 540 }) };
    let updates = 0, logic = 0;
    e.update = () => updates++; e.draw = () => {};
    e.gameLoop();
    e.ch1Mg = { active: true, tick: 0 }; e.ch2Mg = { active: true, tick: 0 };
    e.drawCh1MinigameCanvas = e.drawCh2MinigameCanvas = () => {};
    e.tickCh2MinigameLogic = () => logic++;
    e.startCh1MinigameLoop(); e.startCh2MinigameLoop();
    for (let i = 1; i <= hz; i++) h.advance(i * 1000 / hz);
    assert.equal(updates, 60); assert.equal(e.ch1Mg.tick, 60); assert.equal(e.ch2Mg.tick, 60); assert.equal(logic, 60);
    e.stopCh1MinigameLoop(); e.stopCh2MinigameLoop();
    h.c.cancelAnimationFrame(e._mainRafId); assert.equal(h.frames.size, 0);
  }
});
test('quantizer thresholds alpha, snaps palette, outlines once without growing', () => {
  const { c } = harness(), data = new Uint8ClampedArray(5 * 5 * 4);
  data.set([255, 127, 17, 120], (2 * 5 + 2) * 4);
  data.set([255, 127, 17, 119], 0);
  const buf = { canvas: { width: 5, height: 5 }, ctx: { getImageData: () => ({ data }), putImageData() {} } };
  c.HFquantizeAndOutlineBuffer(buf);
  assert.deepEqual([...data.slice(48, 52)], [248, 120, 16, 255]);
  assert.equal(data[3], 0);
  assert.equal([...data].filter((v, i) => i % 4 === 3 && v === 255).length, 5);
  for (let i = 3; i < data.length; i += 4) assert.ok(data[i] === 0 || data[i] === 255);
});
test('victory skip commits once, restores weather, then opens report; replay is non-mutating', () => {
  const h = presentation(), e = h.engine;
  e.triggerCh3BossVictory(8, 'A'); assert.equal(e.endpoint, undefined);
  e._finishIslandRestoration(); e._finishIslandRestoration();
  assert.equal(e.endpoint, 3); assert.equal(e.saves, 1);
  assert.equal(e.weatherConfig.type, 'petal_breeze'); assert.equal(e.cameraX, 32);
  e.update(); assert.equal(e.gameState, 'ASSESSMENT_REPORT');
  e.toggleAssessmentModal(false); assert.equal(e.gameState, 'PLAYING');
  const flags = JSON.stringify(e.cutscenesSeen), saves = e.saves;
  e.startIslandRestoration(4, () => assert.fail('replay endpoint'), true);
  e.update(); e._finishIslandRestoration();
  assert.equal(JSON.stringify(e.cutscenesSeen), flags); assert.equal(e.saves, saves); assert.equal(e.cameraX, 32);
  assert.equal(h.listeners.size, 0);
});
test('finale completion and skip both restore four islands; cancellation never unlocks', () => {
  for (const skip of [false, true]) {
    const { engine: e, advance } = presentation();
    e.triggerCh4BossVictory(10, 'S');
    if (skip) e._finishIslandRestoration();
    else {
      for(let n=0; n<4; n++){
        advance(n*4800);e.update();
        assert.equal(e._restoration.island,n);
        advance(n*4800+4799);e.update();
        assert.equal(e._restoration.island,n);
        assert.equal(e.endpoint,undefined);
      }
      advance(19200);e.update();
    }
    assert.equal(e.endpoint, 4);
    assert.equal(Object.keys(e.cutscenesSeen).length, 4);
    assert.equal(e.gameState, 'CREDITS');
    e.update(); assert.equal(e.gameState, 'ASSESSMENT_REPORT');
    e.toggleAssessmentModal(false); assert.equal(e.gameState, 'CREDITS');
  }
  const { engine: e } = presentation();
  e.triggerCh3BossVictory(8, 'A'); e.returnToMainMenu();
  assert.equal(e.endpoint, undefined); assert.equal(Object.keys(e.cutscenesSeen).length, 0);
});
test('enrage triggers on low HP, last three questions or rematch and cleans audio', () => {
  for (const condition of [{ bossHp: 40 }, { currentQuestionIdx: 7 }, { quizQuestionDurationSec: 5 }]) {
    const h = presentation(), e = h.engine;
    e.sound = { bgmPlaying: true, bgmInterval: null, stopBGM() { this.bgmPlaying = false; h.c.clearInterval(this.bgmInterval); this.bgmInterval = null; }, startBGM() { this.bgmPlaying = true; } };
    Object.assign(e, { gameState: 'BOSS_QUIZ', isBossBattleMode: true, bossHp: 100, currentQuestionIdx: 0, quizQuestionDurationSec: 20 }, condition);
    e.update(); assert.equal(e._bossEnraged, true); assert.equal(h.timers.size, 1);
    e.sound.stopBGM(); e.sound.startBGM(); e.update(); assert.equal(h.timers.size, 1);
    e.gameState = 'PLAYING'; e.update(); assert.equal(e._bossEnraged, false); assert.equal(h.timers.size, 0);
    e.gameState = 'BOSS_QUIZ'; e.update(); e.destroy(); assert.equal(h.timers.size, 0);
  }
});
test('report uses paired measured scores, retains zero, and never fabricates missing values', () => {
  const h = presentation(), e = h.engine;
  e.renderAssessmentReport(); const html = h.elements.get('assessment-report-body').html;
  assert.match(html, /ก่อนเรียน: 0\/10/); assert.match(html, /2\/4 บท/);
  assert.match(html, /ก่อนเรียน 10% → หลังเรียน 70% \(\+60 จุดเปอร์เซ็นต์\)/);
  assert.match(html, /ยังไม่มีผล/);
});

function world() {
  const h = harness(true, true);
  for (const file of ['chapter2-expansion.js', 'art-backgrounds-upgrade.js', 'boss-art-upgrade.js',
    'cutscene-engine.js', 'reliability-upgrade.js', 'boss-lifelines-and-prologue.js', 'field-labs.js', 'chapter3-4-expansion.js', 'presentation-upgrade.js', 'learning-guide.js', 'field-workshop.js']) h.load(file);
  const e = Object.create(h.c.TerraQuestSuperEngine.prototype);
  Object.assign(e, { ctx: mockContext(), currentRoomId: 'holy_chapel', cameraX: 0, groundY: 440, gameState: 'PLAYING',
    minigamesCompleted: {}, roomsDiscovered: { holy_chapel: true }, cutscenesSeen: {}, settings: {}, player: { custom: {}, isGrounded: true } });
  e.defineWorldMap(); h.engine = e; return h;
}
test('atlas contains all 41 rooms, routes and real completion states without unlocking unseen rooms', () => {
  const { engine: e } = world(), nodes = e.getWorldMapNodes();
  assert.equal(nodes.length, 41); assert.equal(new Set(nodes.map(n => n.id)).size, 41);
  assert.deepEqual([1, 2, 3, 4].map(c => nodes.filter(n => n.chapter === c).length), [11, 10, 10, 10]);
  const unseen = nodes.find(n => n.chapter === 4 && n.index === 4);
  assert.equal(e.getWorldMapStageState(unseen).accessible, false);
  e.chapter4Unlocked = true; assert.equal(e.getWorldMapStageState(unseen).accessible, false);
  e.minigamesCompleted.ch4_5 = true;
  assert.equal(e.getWorldMapStageState(unseen).cleared, true); assert.equal(e.getWorldMapStageState(unseen).accessible, true);
  e.drawMapUI(); assert.equal(e._atlasUI.buttons.length, 41);
  e.selectedMapRoomId = nodes[0].id; e.handleMapKeyboardNav({ code: 'ArrowRight', preventDefault() {} });
  assert.equal(e.selectedMapRoomId, nodes[1].id);
  assert.equal(e._atlasUI.travel.disabled, true);
});
test('all 41 rooms get unique seeded life art, bounded caches and drawable day/night life', () => {
  const { engine: e } = world(); const seeds = new Set();
  for (const node of e.getWorldMapNodes()) {
    e.currentRoomId = node.id; e._visualTick = 120;
    const art = e._getRoomLifeArt(); assert.ok(art.canvas); seeds.add(art.seed);
    e.drawWorldLife(false); e.drawWorldLife(true);
    assert.ok(e._roomLifeCache.size <= 12);
  }
  assert.equal(seeds.size, 41);
  for (let count = 0; count <= 11; count++) for (let c = 1; c <= 4; c++) e._getAtlasIsland(c, count, c === 1 ? 11 : 10);
  assert.ok(e._atlasArt.size <= 16);
  assert.ok(e.ctx.calls.filter(call => call[0] === 'drawImage').length >= 82);
});
test('jump, fall, land and NPC tending use quantized cached poses with follow-through', () => {
  const { engine: e } = world();
  const draw = (state, frame = 0, hero = true) => e.drawProceduralSprite(e.ctx, 180, 360, 32, 48, 'farmer_f', state, frame, true, hero);
  e.player.isGrounded = false; e.player.vy = -4; draw('idle');
  e.player.vy = 4; draw('idle');
  e.player.isGrounded = true; e.player._landTimer = 8; draw('walk');
  draw('idle', 250, false);
  const keys = [...e._spriteCache.keys()].join('\n');
  assert.match(keys, /jump/); assert.match(keys, /fall/); assert.match(keys, /land/); assert.match(keys, /tend/);
  const count = e._spriteCache.size; draw('idle', 250, false); assert.equal(e._spriteCache.size, count);
  const transforms = [...e._spriteCache.values()].flatMap(c => c.getContext('2d').calls).filter(c => c[0] === 'scale');
  assert.ok(transforms.some(c => c[1] === 0.94 && c[2] === 1.08));
  assert.ok(transforms.some(c => Math.abs(c[1] - 1.18) < 1e-6 && Math.abs(c[2] - 0.82) < 1e-6));
});
test('correct/critical/wrong answers emit one bounded effect and expire on simulation ticks', () => {
  const { engine: e } = presentation();
  Object.assign(e, { gameState: 'BOSS_QUIZ', isBossBattleMode: true, bossQuizScore: 2, bossHp: 80, _combatCombo: 2, _testCorrect: true });
  e.submitAnswer(0); assert.equal(e._wowFx.length, 1); assert.equal(e._wowFx[0].critical, true); assert.equal(e._wowFx[0].damage, 10);
  e.submitAnswer(0); assert.equal(e._wowFx.length, 1);
  e.isSubmittingQuizAnswer = false; e._testCorrect = false; e.submitAnswer(-1);
  assert.equal(e._wowFx[1].type, 'projectile'); assert.equal(e.bossCastTimer, 54);
  for (let i = 0; i < 58; i++) e.update();
  assert.equal(e._wowFx.length, 0); assert.equal(e._wowShake, 0);
  for (let i = 0; i < 50; i++) e.spawnBossImpact(false);
  assert.equal(e._wowFx.length, 24);
  e.loadRoom('room', 50); assert.equal(e._wowFx.length, 0);
});
test('demo suppresses saves, quiz endpoints and restores nested progress and position on exit', () => {
  const h = presentation(), e = h.engine;
  Object.assign(e, { totalScore: 320, roomsDiscovered: { room: true }, minigamesCompleted: { ch3_1: true }, player: { x: 42, name: 'Tester', custom: { hat: 'straw' } }, entities: [{ id: 'npc' }] });
  e.WORLD_MAP.demo = { chapter: 1, width: 960 };
  e.startChapterProloguePreTest = function () { this.loadRoom('demo', 300); this.gameState = 'PROLOGUE_CUTSCENE'; this.saveCurrentSlot(); };
  const snapshot = JSON.stringify({ score: e.totalScore, rooms: e.roomsDiscovered, done: e.minigamesCompleted, player: e.player });
  assert.equal(e.startJudgeDemoTour(), false);
  e.isPracticeSession = () => true;
  assert.equal(e.startJudgeDemoTour(), true);
  e.totalScore = 999; e.minigamesCompleted.ch3_2 = true; e.player.custom.hat = 'crown'; e.saveCurrentSlot();
  assert.equal(e.saves, undefined);
  e.advanceJudgeDemo = () => {}; e.finishQuizSession(); assert.equal(e.finishedRealQuiz, undefined);
  e.stopJudgeDemoTour(); assert.equal(e._judgeDemo, null); assert.equal(e.gameState, 'PLAYING');
  assert.equal(JSON.stringify({ score: e.totalScore, rooms: e.roomsDiscovered, done: e.minigamesCompleted, player: e.player }), snapshot);
  e.saveCurrentSlot(); assert.equal(e.saves, 1); assert.equal(h.elements.has('hf-judge-demo-bar'), false);
});

test('ch4_boss and chapterRecords survive continueGameInSlot and wipe cleanly on reset/delete', () => {
  const h = presentation(), p = h.c.TerraQuestSuperEngine.prototype;
  const store = new Map();
  h.c.localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k)
  };
  p.getSaveSlotKey = id => `slot_${id}`;
  p.getSlotData = id => { const raw = store.get(`slot_${id}`); return raw ? JSON.parse(raw) : null; };
  p.saveCurrentSlot = function () {
    store.set(`slot_${this.currentSaveSlot}`, JSON.stringify({
      totalScore: this.totalScore || 0,
      minigamesCompleted: this.minigamesCompleted || {},
      chapter2Unlocked: !!this.chapter2Unlocked,
      chapter3Unlocked: !!this.chapter3Unlocked,
      chapter4Unlocked: !!this.chapter4Unlocked
    }));
  };
  p.deleteSaveSlot = function (id) {
    store.delete(`slot_${id}`);
    if (this.currentSaveSlot === id) this.resetGameProgressState();
  };
  h.c.__HF_PRESENTATION_APPLIED__ = false;
  h.load('presentation-upgrade.js');
  const e = Object.create(p);
  Object.assign(e, {
    gameState: 'PLAYING', currentRoomId: 'ch4_stage_10', currentSaveSlot: 1, totalScore: 3400,
    WORLD_MAP: { ch4_stage_10: { chapter: 4, width: 1920 } }, cutscenesSeen: {}, minigamesCompleted: {}
  });
  e.triggerCh4BossVictory(9, 'A');
  e._finishIslandRestoration();
  assert.equal(e.minigamesCompleted.ch4_boss, true);
  assert.equal(e.chapterRecords[4].cleared, true);
  assert.equal(e.chapterRecords[4].quizScore, 9);

  e.resetGameProgressState();
  assert.equal(e.minigamesCompleted.ch4_boss, false);
  assert.equal(e.chapterRecords[4], null);

  e.continueGameInSlot(1);
  assert.equal(e.minigamesCompleted.ch4_boss, true);
  assert.equal(e.chapterRecords[4].cleared, true);
  assert.equal(e.chapterRecords[4].bossScore, 3400);

  e.deleteSaveSlot(1);
  assert.equal(store.has('slot_1'), false);
  assert.ok(store.has('slot_1__deleted_at'));
  assert.equal(e.minigamesCompleted.ch4_boss, false);
  assert.equal(e.chapterRecords[4], null);
});

function campaign(ch) {
  const h = world(), e = h.engine;
  const nodes = e.getWorldMapNodes().filter(n => n.chapter === ch);
  for (const n of nodes) e.roomsDiscovered[n.id] = true;
  for (let n = 1; n <= 10; n++) e.minigamesCompleted['ch' + ch + '_' + n] = true;
  Object.assign(e, {
    keys: {}, entities: [], currentRoomId: nodes.at(-1).id, activeBossChapter: ch, isBossBattleMode: true,
    gameState: 'BOSS_QUIZ', sound: {}, bossQuizScore: 0, bossRetryAttempt: 0,
    chapter2Unlocked: ch >= 2, chapter3Unlocked: ch >= 3, chapter4Unlocked: ch >= 4,
    loadRoom(id) { this.currentRoomId = id; }, openDialogue(name, lines) { this.lines = lines; },
    playMultiSpeakerDialogue() {}, spawnParticles() {}, showNotification() {}, loadQuestion() {},
    saveCurrentSlot() { this.savedPending = this.bossResetPending; }
  });
  return { ...h, nodes };
}

test('all four retreats and lost 5s rematches reset the route without losing exploration or measured zero', () => {
  for (const ch of [1, 2, 3, 4]) for (const rematch of [false, true]) {
    const { engine: e, nodes, c } = campaign(ch);
    const row = e._ensureAssessmentStats().chapters[ch];
    row.preTest = 4;
    e.minigamesCompleted.ch9_1 = true;
    e.finishQuizSession();
    assert.equal(e.savedPending, ch);
    assert.equal(row.postTest, 0);
    e.onDialogueEnd();
    assert.equal(e.gameState, 'BOSS_REMATCH_OFFER');
    if (rematch) {
      e[c.TerraQuestSuperEngine.BOSS_REMATCH_PROFILES[ch].battleMethod] = () => {};
      e.acceptBossRematch();
      assert.equal(e.quizQuestionDurationSec, 5);
      e.bossQuizScore = 5;
      e.finishQuizSession();
      assert.ok(e.lines.length >= 7);
      e.onDialogueEnd();
    } else {
      e.declineBossRematch();
      assert.equal(e.gameState, 'BOSS_RETREAT_CUTSCENE');
      e.confirmBossRetreatRestart();
    }
    assert.equal(e.savedPending, null);
    assert.equal(e.currentRoomId, nodes[0].id);
    assert.equal(e.quizQuestionDurationSec, 20);
    assert.equal(row.preTest, 4);
    assert.equal(row.postTest, rematch ? 5 : 0);
    assert.equal(e.minigamesCompleted.ch9_1, true);
    for (const n of nodes.slice(1)) {
      assert.equal(e.getWorldMapStageState(n).discovered, true);
      assert.equal(e.getWorldMapStageState(n).accessible, false);
      e.selectedMapRoomId = n.id;
      e.fastTravelToSelectedRoom();
      assert.equal(e.currentRoomId, nodes[0].id);
    }
    e.minigamesCompleted['ch' + ch + '_1'] = true;
    assert.equal(e.getWorldMapStageState(nodes[1]).accessible, true);
    assert.equal(e.getWorldMapStageState(nodes.at(-1)).accessible, false);
  }
});

test('winning the rematch clears pending reset, keeps the best real post-test and rank', () => {
  const { engine: e } = campaign(3);
  e.bossResetPending = 3;
  e.bossQuizScore = 6;
  e.bossRetryAttempt = 1;
  e.finishQuizSession();
  assert.equal(e.savedPending, null);
  const row = e.assessmentStats.chapters[3];
  assert.equal(row.postTest, 6);
  assert.equal(e.totalScore, 600);
  e.bossQuizScore = 10; e.finishQuizSession();
  e.bossQuizScore = 7; e.finishQuizSession();
  assert.equal(row.postTest, 10);
  assert.equal(e.totalScore, 600, 'Repeated victory callbacks cannot duplicate the award');
  assert.equal(row.bestRank, 'S+');
});

test('mastery requires an explicit 8+ choice, creates no fake pair, and old copied results are ignored', () => {
  for (const ch of [1, 2, 3, 4]) for (const score of [0, 6, 7, 8, 10]) for (const skip of [false, true]) {
    const { engine: e, elements, c, nodes } = campaign(ch);
    for (const id of ['modal-mastery', 'mastery-play', 'mastery-skip', 'mastery-points']) {
      const el = c.document.createElement('button');
      el.focus = () => {}; el.querySelectorAll = () => [];
      elements.set(id, el);
    }
    e.minigamesCompleted = {};
    e.isProloguePreTest = true;
    e.prologueChapter = ch;
    e.bossQuizScore = score;
    e.totalScore = 300;
    e._prologueState = { chapter: ch, active: true };
    e.finishQuizSession();
    const row = e.assessmentStats.chapters[ch];
    assert.equal(row.preTest, score);
    assert.equal(row.postTest, null);
    assert.equal(e._masteryChoice != null, score >= 8);
    assert.equal(e.chapterRecords?.[ch], undefined);
    e.chooseMastery(skip);
    assert.equal(e.totalScore, 300);
    assert.equal(row.skippedByMastery, skip && score >= 8);
    if (skip && score >= 8) {
      assert.equal(e.chapterRecords[ch].quizScore, null);
      assert.equal(e.minigamesCompleted['ch' + ch + '_boss'], true);
      assert.equal(row.postTest, null);
      row.postTest = score;
      e._ensureAssessmentStats();
      assert.equal(row.postTest, null);
    } else if (score >= 8) assert.equal(e.currentRoomId, nodes[0].id);
    else assert.equal(e._prologueState.phase, 'dialogue');
  }
});

test('all 18 experiments reject defaults, accept a solution, and complete once without an idle timer', () => {
  const { c, engine: e } = world();
  const E = c.TerraQuestSuperEngine, rules = E.CH34_MINIGAME_RULES;
  const labs = new Set();
  let saves = 0, results = 0;
  e.saveCurrentSlot = () => saves++;
  e.showMinigameResult = opts => { results++; assert.equal(opts.stars, 2); };
  e.drawCh34Minigame = () => {};
  for (const spec of Object.values(E.CH34_STAGE_META)) {
    const state = rules.initialState(spec), lab = state.lab;
    assert.equal(rules.evaluate(spec, state).ok, false, spec.key);
    const mg = e.ch34Mg = { spec, state, active: true, frame: null };
    e.testCh34Experiment();
    assert.equal(mg.active, true);
    assert.ok(state.feedback);
    if (lab) {
      labs.add(lab.scene);
      mg.hitboxes = c.HFFieldLabs.render(mockContext(), lab, 1);
      for (const b of mg.hitboxes) {
        assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.w <= 640 && b.y + b.h <= 260);
      }
      const act = id => e.changeCh34Field(id);
      switch (lab.scene) {
        case 'calendar': lab.order.forEach((crop, i) => { act(i); act(3 + crop); }); break;
        case 'drain':
          lab.raised.forEach((high, i) => { if (!high) act(i); });
          lab.open.forEach((open, i) => { if (!open) act(i + 3); });
          assert.equal(rules.evaluate(spec, state).ok, false);
          act(6); break;
        case 'land': for (let i = 0; i < 10; i++) { act(Math.floor(i / 3)); act(4 + i); } break;
        case 'tank': [0, 1, 2, 3, 4, 4, 4, 5, 6, 7].forEach(act); break;
        case 'damage': lab.order.forEach(act); break;
        case 'predators': lab.order.forEach((bug, i) => { if (bug) act(i); }); break;
        case 'traps': [0, 3, 9, 1, 6].forEach(act); break;
      }
      c.HFFieldLabs.render(mockContext(), lab, 10);
    } else {
      rules.fieldsFor(spec).forEach((f, i) => {
        for (let n = 0; n < f.values.length && state.values[i] !== f.target; n++) e.changeCh34Field(i);
      });
    }
    assert.equal(rules.evaluate(spec, state).ok, true, spec.key);
    e.testCh34Experiment(); e.testCh34Experiment();
    assert.equal(e.minigamesCompleted[spec.key], true);
  }
  assert.equal(labs.size, 7);
  assert.equal(results, 18);
  assert.equal(saves, 18);
  assert.equal(e.totalScore, 18 * 120);
});

test('the world reacts once to each new plot, carries growth across rooms and respects reduced motion', () => {
  const { engine: e, c } = world();
  let notes = 0;
  e.showNotification = () => notes++;
  c.matchMedia("(prefers-reduced-motion: reduce)").matches = true;
  for (const ch of [1, 2, 3, 4]) {
    const rooms = e.getWorldMapNodes().filter(n => n.chapter === ch);
    e.currentRoomId = rooms[0].id;
    assert.equal(e._ecosystemFrame().cleared, false);
    e.minigamesCompleted['ch' + ch + '_1'] = true;
    assert.equal(e._ecosystemFrame().cleared, true);
    assert.equal(e._ecosystemFrame().bloom, 1);
    e.drawWorldLife(true);
    assert.equal(notes, ch);
    e.currentRoomId = rooms[1].id;
    assert.ok(e._ecosystemFrame().health > 0);
    assert.equal(e._ecosystemFrame().cleared, false);
  }
});

test('reload after a loss writes only the reset slot, retains measured results and isolates other slots', async () => {
  for (const ch of [1, 2, 3, 4]) {
    const { engine: e, c, nodes } = campaign(ch);
    const store = new Map(), uploads = [];
    c.localStorage = {
      getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v),
      removeItem: k => store.delete(k)
    };
    c.AbortSignal = AbortSignal;
    vm.runInContext(fs.readFileSync(path.join(root, 'lib/slot-sync.mjs'), 'utf8').replace(/^export /gm, ''), c);
    c.installGameSlots(c.TerraQuestSuperEngine.prototype);
    c.fetch = async (_, req) => { uploads.push(JSON.parse(req.body).slotData); return { ok: true, json: async () => ({ok: true}) }; };
    delete e.saveCurrentSlot;
    Object.assign(e, { currentSaveSlot: 2, currentUser: { id: 1 }, bossQuizScore: 3,
      sound: { playCoin() {}, startBGM() {}, playWrong() {} },
      closeSaveSlotsModal() {}, randomizeAllNpcAppearances() {}, initRoomWeather() {} });
    const untouched = e.getSaveSlotKey(1);
    store.set(untouched, '{"old":true}');
    e._ensureAssessmentStats().chapters[ch].preTest = 0;
    e.earnedPoints = { ["ch"+ch+"_1"]: 120 };
    e.totalScore = 550;
    e.finishQuizSession();
    assert.equal(e.getSlotData(2).bossResetPending, ch);
    await new Promise(resolve => setImmediate(resolve));
    uploads.length = 0;
    e.continueGameInSlot(2);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(uploads.length, 1);
    const saved = e.getSlotData(2);
    assert.equal(saved.totalScore, 430);
    assert.equal(saved.bossResetPending, null);
    assert.equal(saved.currentRoomId, nodes[0].id);
    assert.equal(saved.assessmentStats.chapters[ch].preTest, 0);
    assert.equal(saved.assessmentStats.chapters[ch].postTest, 3);
    assert.equal(e.getWorldMapStageState(nodes.at(-1)).accessible, false);
    assert.equal(store.get(untouched), '{"old":true}');
  }
});

test('all four existing boss question sets still pass the engine audit', () => {
  const E = world().c.TerraQuestSuperEngine;
  for (let c = 1; c <= 4; c++) {
    const audit = E.auditBossQuestionSet(E['CH' + c + '_BOSS_QUESTIONS']);
    assert.ok(audit.ok, audit.errors.join(', '));
  }
});

test('campaign portal and right-edge transitions require a boss clear while the test menu remains independent', () => {
  for (const ch of [1, 2, 3]) {
    const { engine: e } = campaign(ch);
    e.currentSaveSlot = 1;
    e.gameState = 'PLAYING';
    let entered = 0;
    e.startChapterProloguePreTest = n => { entered = n; };
    e.startChapterTransition(ch + 1);
    assert.equal(entered, 0);
    e['chapter' + (ch + 1) + 'Unlocked'] = true;
    e.startChapterTransition(ch + 1);
    assert.equal(entered, ch + 1);
  }
});

test('walking, turning and camera movement keep a single NPC tool and a time-based gait', () => {
  const { engine: e } = world();
  const npc = { id: 'vendetta', type: 'npc', width: 32, height: 48, y: 392, state: 'walk', custom: {} };
  e.entities = [npc];
  e._renderTime = 600;
  const tools = () => [...new Set([...e._spriteCache.keys()].map(k => k.split('|').at(-1)))];
  for (let i = 0; i < 50; i++) {
    npc.x = 380 + i; npc.facingRight = i < 25; e.cameraX = i * 0.5;
    e.drawEntities();
  }
  assert.equal(e._spriteCache.size, 1, 'changing position at a frozen time must reuse the pose');
  const first = tools()[0];
  assert.ok(['watering_can', 'magnifying', 'spirit_lantern'].includes(first));
  assert.equal(npc.custom.tool, undefined);
  e.entities = [{ ...npc, custom: {} }];
  for (let i = 0; i < 24; i++) {
    e.entities[0].x += 1;
    e._renderTime += 50;
    e.drawEntities();
  }
  assert.ok(e._spriteCache.size > 1 && e._spriteCache.size <= 16);
  assert.deepEqual(tools(), [first]);
  for (const tool of ['golden_hoe', 'none']) {
    e._spriteCache.clear();
    e.entities[0].custom = { tool };
    e.drawEntities();
    assert.deepEqual(tools(), [tool]);
  }
});

test('floating labels reuse nodes and track movement, zoom, interaction and completion', () => {
  const { engine: e, c, elements } = world();
  const root = c.document.createElement('div');
  root.hidden = false;
  elements.set('floating-tags-container', root);
  Object.assign(e.player, { x: 60, y: 392, width: 32, name: 'Player' });
  e.entities = [{ type: 'npc', x: 224, width: 32, y: 392, name: 'Sage' },
    { type: 'minigame_ch1_1', name: 'Plot', x: 650, y: 400, width: 52 }];
  e.updateFloatingTags();
  assert.equal(root.children.length, 3);
  const npc = root.children[1];
  assert.equal(npc.style.left, '25%');
  e._lastCamTransform = { active: true, zoom: 1.5, focusX: 480, focusY: 270 };
  e.updateFloatingTags();
  assert.equal(npc.style.left, '12.5%');
  e.entities[0].x = 384;
  e.minigamesCompleted.ch1_1 = true;
  for (let i = 0; i < 120; i++) e.updateFloatingTags();
  assert.equal(npc.style.left, '37.5%');
  assert.equal(root.children.length, 3);
  assert.equal(root.children[2].children.length, 1);
  e.player.x = 384;
  e.updateFloatingTags();
  assert.ok(root.children.some(el => el.className === 'floating-nametag tag-prompt'));
  e.gameState = 'DIALOGUE'; e.updateFloatingTags();
  assert.equal(root.hidden, true);
  e.gameState = 'PLAYING'; e.updateFloatingTags();
  assert.equal(root.hidden, false);
});

test('world canvas resizes on demand, hides cleanly and leaves minigame simulation at 60 Hz', () => {
  const h = harness(true), e = Object.create(h.c.TerraQuestSuperEngine.prototype);
  let resize, reads = 0, draws = 0, ticks = 0, disconnected = false;
  h.c.ResizeObserver = class {
    constructor(callback) { resize = callback; }
    observe() {}
    disconnect() { disconnected = true; }
  };
  let rect = { width: 1280, height: 720 };
  e.canvas = { getBoundingClientRect() { reads++; return rect; } };
  e.gameState = 'MINIGAME';
  e.draw = () => draws++;
  e.update = () => ticks++;
  e.gameLoop();
  for (let i = 1; i <= 144; i++) h.advance(i * 1000 / 144);
  assert.equal(ticks, 60);
  assert.ok(draws >= 9 && draws <= 11);
  assert.equal(reads, 1);
  assert.equal(e.canvas.width, 1280);
  e.gameState = 'PLAYING';
  rect = { width: 3840, height: 2160 }; resize(); h.advance(1017);
  assert.equal(reads, 2);
  assert.equal(e.canvas.width, 1920);
  assert.equal(e.canvas.height, 1080);
  const previous = draws;
  h.c.document.hidden = true; h.advance(1100);
  assert.equal(draws, previous);
  h.c.document.hidden = false; h.advance(1117);
  assert.equal(draws, previous + 1);
  e.destroy();
  assert.equal(disconnected, true);
  assert.equal(h.frames.size, 0);
});

function solveStage(ch, stage, s) {
  switch (ch * 10 + stage) {
    case 11: Object.assign(s, { mineral: 45, water: 25, air: 25, organic: 5 }); break;
    case 12: s.order = [0, 1, 2, 3, 4]; break;
    case 13: s.plots.forEach(p => p.ph = 6.5); break;
    case 14:
      s.seeds.forEach(seed => seed.picked = seed.sinks);
      Object.assign(s, { moisture: 65, temp: 28, light: 'filtered' }); break;
    case 15: s.time = 'morning'; s.plots.forEach(p => p.value = p.expected); break;
    case 16:
      s.items.forEach(i => i.selected = i.good);
      Object.assign(s, { wormRole: 'aeration', mycoRole: 'phosphorus' }); break;
    case 17: s.cases.forEach(c => c.chosen = c.expected); break;
    case 18: s.measures.forEach(m => m.active = m.good); break;
    case 19: s.seasons = s.families.map(f => f.id); s.plowTiming = 'flowering'; break;
    case 20:
      Object.assign(s, { harvestTime: 'morning', vaultTemp: -18, vaultMoist: 5 });
      s.crates.forEach(c => c.action = c.good ? 'keep' : 'discard'); break;
    case 21: Object.keys(s.placed).forEach(k => s.placed[k] = true); break;
    case 22: s.grid.forEach((row, i) => row[0] = row[3] = ['leaf', 'fruit', 'root'][i]); break;
    case 23: s.shadeNet = true; Object.values(s.pots).forEach(p => p.zone = p.need); break;
    case 24: Object.assign(s, { xylemDir: 'up', phloemUp: true, phloemDown: true }); break;
    case 25: s.food = 100; s.moisture = 65; break;
    case 26: s.poleLeft = s.poleRight = s.crossBeam = s.netMesh = s.guided = true; break;
    case 27: s.flowers.fill(true); break;
    case 28: s.branches.forEach(b => b.cut = b.bad); s.tipped = true; break;
    case 29: s.airStep = 4; s.match = { basil: 'cutting', lime: 'layering', mango: 'grafting' }; break;
    case 30: s.step = 5; break;
  }
}

test('all 20 early minigames reject their initial state and accept a valid solution', () => {
  const { engine: e } = world();
  for (const ch of [1, 2]) {
    const catalog = e['getCh' + ch + 'MinigameCatalog']();
    for (let n = 1; n <= 10; n++) {
      const spec = catalog[n], s = spec.initState();
      assert.equal(spec.evaluate(s).ok, false, spec.ribbon);
      solveStage(ch, n, s);
      assert.equal(spec.evaluate(s).ok, true, spec.ribbon);
    }
  }
});

test('practice stays untimed after hints, pretests and retries, timed mode restores both deadlines', () => {
  const h = world(), { engine: e, c, elements, timers } = h;
  const bar = { style: {} };
  for (const id of ['quiz-timer-counter', 'boss-quiz-timer-fill', 'quiz-question-text', 'quiz-question-index', 'quiz-feedback-box']) {
    elements.set(id, c.document.createElement('div'));
  }
  elements.get('boss-quiz-timer-fill').closest = () => bar;
  c.document.querySelectorAll = () => [];
  const layer = elements.get('ui-layer');
  layer.setAttribute('data-practice', '');
  Object.assign(e, { gameState: 'BOSS_QUIZ', isBossBattleMode: true, currentQuestionIdx: 0, _pack14UiBound: true,
    activeQuizQuestions: [{ q: 'test', options: ['a','b','c','d'], correct: 0 }], _syncLifelinesUi() {} });
  const submitted = [];
  e.submitAnswer = n => submitted.push(n);
  for (const duration of [20, 5]) {
    e.quizQuestionDurationSec = duration;
    e.isProloguePreTest = duration === 20;
    e.loadQuestion();
    assert.equal(e.pauseQuizTimer(), false);
    assert.equal(e.resumeQuizTimer(), false);
    assert.equal(e.quizInterval, null);
    assert.equal(e._quizDeadlineMs, null);
    assert.equal(bar.style.display, 'none');
    assert.match(elements.get('quiz-timer-counter').innerText, /ไม่จำกัดเวลา/);
    h.advance(45000);
    for (const tick of [...timers.values()]) tick();
    assert.deepEqual(submitted, []);
  }
  elements.set('ui-layer', c.document.createElement('div'));
  for (const duration of [20, 5]) {
    e.quizQuestionDurationSec = duration;
    e.loadQuestion();
    assert.equal(bar.style.display, '');
    assert.equal(e.quizTimer, duration);
    const tick = timers.get(e.quizInterval);
    h.advance(e._quizDeadlineMs - 1); tick();
    assert.equal(e.quizTimer, 1);
    h.advance(e._quizDeadlineMs); tick();
    assert.equal(e.quizInterval, null);
  }
  assert.deepEqual(submitted, [-1, -1]);
});

test('chapter 2 replay or rapid double submit cannot grant another 120 points', () => {
  const { engine: e } = world();
  const spec = e.getCh2MinigameCatalog()[1], state = spec.initState();
  solveStage(2, 1, state);
  Object.assign(e, { ch2Mg: { spec, state, stageNum: 1, active: true }, totalScore: 0,
    saveCurrentSlot() {}, updateCh2HudQuest() {}, showMinigameResult() {} });
  e.checkCh2Minigame(); e.checkCh2Minigame();
  e.ch2Mg.active = true;
  e.checkCh2Minigame();
  assert.equal(e.totalScore, 120);
});


test('chapter 2 returns to play after restoration even when started by a dialogue callback', () => {
  const { engine: e } = campaign(2);
  e.gameState = 'DIALOGUE';
  e.sound = null;
  e.updateCh2HudQuest = () => {};
  e.triggerCh2BossFleeAndUnlockChapter3(7, 'B');
  e._finishIslandRestoration();
  assert.equal(e.gameState, 'PLAYING');
  assert.equal(e.chapter3Unlocked, true);
  assert.equal(e._restorationReportPending, true);
});

test('final credits use the actual quiz result and a single score request, with no writes in practice', async () => {
  for (const mode of ['normal', 'error', 'practice']) {
    const { engine: e, elements, c } = campaign(4);
    for (const id of ['credits-quiz-score', 'credits-saving-text', 'btn-return-home']) {
      elements.set(id, c.document.createElement('div'));
    }
    if (mode === 'practice') elements.get('ui-layer').setAttribute('data-practice', '');
    const posts = [];
    c.fetch = async (url, opts) => { posts.push([url, JSON.parse(opts.body)]); return { ok: mode !== 'error' }; };
    e.triggerCh4BossVictory(7, 'B');
    e._finishIslandRestoration();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(posts.length, mode === 'practice' ? 0 : 1);
    if (posts.length) {
      assert.equal(posts[0][0], '/api/scores');
      assert.equal(posts[0][1].island_completed, 'island_4');
    }
    assert.equal(elements.get('credits-quiz-score').innerText, '7 / 10 ข้อ');
    assert.equal(elements.get('btn-return-home').classList.contains('hidden'), false);
    assert.match(elements.get('credits-saving-text').innerText,
      mode === 'practice' ? /โหมดทดสอบ/ : mode === 'error' ? /ผิดพลาด/ : /เรียบร้อย/);
  }
});

test('unverified plot settings give no correct badge before the first check or after a change', () => {
  const { engine: e, c } = world();
  const E = c.TerraQuestSuperEngine, rules = E.CH34_MINIGAME_RULES;
  const spec = E.CH34_STAGE_META.ch3_stage_3, state = rules.initialState(spec);
  e.drawCh34Minigame = () => {};
  e.ch34Mg = { spec, state, active: true };
  state.values[0] = spec.fields[0].target;
  state.values[1] = (spec.fields[1].target + 1) % spec.fields[1].values.length;
  assert.equal(state.checked, null);
  e.testCh34Experiment();
  assert.equal(state.checked[0], true);
  assert.equal(state.checked[1], false);
  e.changeCh34Field(1);
  assert.equal(state.checked[0], true);
  assert.equal(state.checked[1], null);
});


test('explicit practice jumps work without granting credit or bypassing regular progression', () => {
  const { engine: e, elements } = world();
  Object.assign(e, { currentRoomId: 'ch3_stage_1', keys: {}, entities: [], worldWidth: 1800,
    showToastFeedback() {}, initReliabilityHandlers() {}, initRoomWeather() {}, applyNpcAppearances() {} });
  Object.assign(e.player, { x: 200, width: 32, height: 48 });
  e.loadRoom('ch3_stage_2', 100, { practiceJump: true });
  assert.equal(e.currentRoomId, 'ch3_stage_1');
  elements.get('ui-layer').setAttribute('data-practice', '');
  e.loadRoom('ch3_stage_2', 100);
  assert.equal(e.currentRoomId, 'ch3_stage_1');
  e.loadRoom('ch3_stage_2', 100, { practiceJump: true });
  assert.equal(e.currentRoomId, 'ch3_stage_2');
  assert.ok(!e.minigamesCompleted.ch3_1);
});


test('normal play ignores developer actions even when a UI listener calls them', () => {
  const { engine: e, elements, c } = world();
  const modal = c.document.createElement('div');
  elements.set('modal-boss-test', modal);
  const sentinel = { active: true };
  Object.assign(e, { currentSaveSlot: 3, _prologueState: sentinel, totalScore: 350,
    minigamesCompleted: { ch1_1: true }, sound: { playCoin() {} } });
  e.toggleBossTestModal(true);
  e.testFightBoss(4);
  e.adminStepStage(1);
  e.adminTestBossOutcome(true);
  e.adminResetAllProgress();
  assert.equal(e.startJudgeDemoTour(), false);
  assert.equal(modal.classList.contains('hidden'), true);
  assert.equal(e.gameState, 'PLAYING');
  assert.equal(e.currentRoomId, 'holy_chapel');
  assert.equal(e._prologueState, sentinel);
  assert.equal(e.totalScore, 350);
  assert.equal(e.minigamesCompleted.ch1_1, true);
  elements.get('ui-layer').setAttribute('data-practice', '');
  e.currentSaveSlot = null;
  e.toggleBossTestModal(true);
  assert.equal(modal.classList.contains('hidden'), false);
});


test('all 38 puzzles have their own example with a retry hint and two distinct actions', () => {
  const { c } = world(), { lessons, glossary } = c.TerraQuestSuperEngine.LEARNING_GUIDE;
  assert.equal(Object.keys(lessons).length, 38);
  assert.equal(new Set(Object.values(lessons).map(l => l.title)).size, 38);
  for (let chapter = 1; chapter <= 4; ++chapter) {
    for (let stage = 1; stage <= (chapter < 3 ? 10 : 9); stage++) {
      const lesson = lessons[chapter + '-' + stage];
      assert.ok(lesson.title && lesson.goal && lesson.tip);
      assert.equal(lesson.steps.length, 2);
      for (const row of lesson.steps) {
        assert.equal(row.length, 5);
        assert.ok(row.every(text => text.trim().length > 0));
        assert.notEqual(row[1], row[2]);
      }
    }
    assert.ok(glossary.some(([ch]) => ch === chapter));
  }
});

test('each boss bank passes the official audit and practice shuffling preserves answer keys', () => {
  const { c } = world(), E = c.TerraQuestSuperEngine;
  for (let chapter = 1; chapter <= 4; chapter++) {
    const bank = E['CH' + chapter + '_BOSS_QUESTIONS'];
    const before = JSON.stringify(bank);
    const focus = E.LEARNING_GUIDE.trainingSet(bank, [{ qNum: 2 }, { qNum: 5 }, { qNum: 9 }, { qNum: 10 }]);
    assert.equal(focus.every(q => [1, 4, 8, 9].some(index => bank[index].q === q.q)), true);
    const audit = E.auditBossQuestionSet(bank);
    assert.equal(audit.ok, true, JSON.stringify(audit));
    assert.equal(bank.length, 10);
    assert.equal(new Set(bank.map(q => q.topic)).size, 10);
    for (const q of bank) {
      assert.ok(q.topic && q.exp);
      assert.ok(q.q.length + q.options.join('').length <= 190, q.q);
    }
    for (let n = 0; n < 12; n++) {
      const drill = E.LEARNING_GUIDE.trainingSet(bank);
      assert.equal(new Set(drill.map(q => q.q)).size, 3);
      for (const item of drill) {
        const source = bank.find(q => q.q === item.q);
        assert.equal(item.choices.filter(a => a.right).length, 1);
        assert.equal(item.choices.find(a => a.right).text, source.options[source.correct]);
        item.solved = true;
      }
    }
    assert.equal(JSON.stringify(bank), before);
  }
});

function guideHarness() {
  const h = harness(true), E = h.c.TerraQuestSuperEngine;
  const doc = h.c.document, create = doc.createElement, events = {};
  h.elements.set('game-viewport-wrapper', create('div'));
  doc.createElement = tag => {
    const el = create(tag);
    if (tag === 'dialog') Object.assign(el, {
      showModal() {}, close() {}, addEventListener(name, handler) { events[name] = handler; },
      querySelector: () => ({ focus() {}, classList: { add() {} } })
    });
    return el;
  };
  const calls = [];
  Object.assign(E.prototype, {
    clearHeldInputs() {}, isPracticeSession() { return this.practice; },
    startBossBattle() { calls.push('boss'); this.gameState = 'BOSS_QUIZ'; },
    openCh2Minigame(stageNum) {
      this.gameState = 'MINIGAME';
      this.ch2Mg = { stageNum, active: true, state: { food: 42 } };
    },
    stopCh2MinigameLoop() { calls.push('pause'); },
    startCh2MinigameLoop() { calls.push('resume'); },
    returnToMainMenu() { this.gameState = 'MAIN_MENU'; }
  });
  E.CH1_BOSS_QUESTIONS = [{ topic: 'soil', q: 'soil', exp: 'soil', correct: 1, options: ['a','b'] }];
  h.c.__HF_PRESENTATION_APPLIED__ = true;
  h.load('learning-guide.js');
  const engine = Object.assign(Object.create(E.prototype), { gameState: 'PLAYING', totalScore: 60 });
  const press = guide => events.click({ target: { closest: () => ({ dataset: { guide } }) } });
  return { engine, calls, press };
}

test('lesson, hints and glossary pause live work, return to it once, and clean up on exit', () => {
  const { engine: e, calls, press } = guideHarness();
  e.openCh2Minigame(5);
  const initial = e.ch2Mg;
  assert.deepEqual(calls, ['pause']);
  press('try2'); assert.equal(e._learningGuide.step, 0);
  press('try1'); press('book'); press('back'); assert.equal(e._learningGuide.step, 1);
  press('try1'); press('finish'); press('finish');
  assert.equal(e.ch2Mg, initial); assert.equal(e.ch2Mg.state.food, 42);
  assert.equal(e.totalScore, 60);
  assert.deepEqual(calls, ['pause', 'resume']);
  e.openLearningGuide(); assert.equal(e._learningGuide.quick, true);
  e.returnToMainMenu();
  assert.equal(e._learningGuide, null);
  assert.deepEqual(calls, ['pause', 'resume', 'pause']);
  e.minigamesCompleted = { ch2_5: true };
  e.openCh2Minigame(5);
  assert.equal(e._learningGuide, null);
});

test('boss review starts combat only once and stays out of pretests, practice and rematches', () => {
  const { engine: e, calls, press } = guideHarness();
  e.startBossBattle(); e.startBossBattle();
  assert.equal(e.gameState, 'FIELD_GUIDE');
  assert.equal(e._learningGuide.view, 'review');
  press('drill'); press('back'); assert.deepEqual(calls, []);
  press('start'); press('start'); assert.deepEqual(calls, ['boss']);
  for (const flag of ['isProloguePreTest', 'practice', 'bossRetryAttempt']) {
    e[flag] = 1; e.startBossBattle(); e[flag] = 0;
    assert.equal(e._learningGuide, null);
  }
  assert.equal(calls.length, 4);
});

test('workshop draws all 20 initial boards at HiDPI without changing puzzle state', () => {
  const {engine:e, elements, c} = world();
  c.devicePixelRatio = 2;
  for (const ch of [1,2]) {
    const canvas = c.document.createElement('canvas');
    canvas.getBoundingClientRect = () => ({width: 680, height: 260});
    elements.set('ch'+ch+'-mg-canvas',canvas);
    const catalog = e['getCh'+ch+'MinigameCatalog']();
    for (let n = 1; n <= 10; n++) {
      const mg = {active:true,stageNum:n,state:catalog[n].initState(),tick:0};
      e['ch'+ch+'Mg'] = mg;
      const initial = JSON.stringify(mg.state);
      const draw = () => e['drawCh'+ch+'MinigameCanvas']();
      draw();
      assert.equal(canvas.width,1360);
      assert.equal(canvas.height,520);
      const ctx = canvas.getContext('2d');
      const first = ctx.calls.length;
      draw();
      assert.equal(ctx.calls.length,first,'should reuse a still frame');
      mg.tick = 12; draw();
      const animated = ch === 2 && [4,5,7].includes(n);
      assert.equal(ctx.calls.length > first,animated);
      mg.paintDirty = true; draw();
      assert.ok(ctx.calls.length > first);
      assert.equal(JSON.stringify(mg.state),initial);
      if (ch === 2) {
        assert.equal(mg.hitboxes.length,[5,18,4,3,1,1,5,9,1,0][n-1]);
        for (const b of mg.hitboxes) {
          assert.ok(b.x >= 0 && b.y >= 0 && b.x+b.w <= 680 && b.y+b.h <= 260);
          assert.equal(typeof b.onClick,'function');
        }
      }
    }
  }
});

test('workshop canvas taps map to the same chapter 2 cell at different viewport scales', () => {
  const {engine:e, elements, c} = world();
  const canvas = c.document.createElement('canvas');
  elements.set('ch2-mg-canvas',canvas);
  const picked = [];
  e.applyCh2CanvasAction = action => picked.push([action.row,action.col]);
  for (const scale of [0.5, 1, 1.75]) {
    canvas.getBoundingClientRect = () => ({width:680*scale,height:260*scale,left:42,top:20});
    e.ch2Mg = {active:true,stageNum:2,state:e.getCh2MinigameCatalog()[2].initState(),tick:0};
    e.drawCh2MinigameCanvas();
    e.handleCh2CanvasClick({clientX:42 + (201 + 84*3)*scale,clientY:20 + (49 + 79*2)*scale});
  }
  assert.deepEqual(picked,[[2,3],[2,3],[2,3]]);
});

test('all four victories attach the active character to the score without serializing the rest of the player', async () => {
  const victories = ['triggerBossFleeAndUnlockChapter2', 'triggerCh2BossFleeAndUnlockChapter3',
    'triggerCh3BossVictory', 'triggerCh4BossVictory'];
  for (const [i, victory] of victories.entries()) {
    const { c, engine: e, elements } = campaign(i + 1);
    for (const id of ['credits-quiz-score', 'credits-saving-text', 'btn-return-home']) {
      elements.set(id, c.document.createElement('div'));
    }
    const look = { gender: 'farmer_f', custom: { hat: 'sprout', shirt: 'poncho', hairColor: '#1155dd' } };
    Object.assign(e.player, look, { name: 'ต้นกล้า', unrelated: 'private' });
    e.sound = { playShoot() {}, playVictory() {} };
    e.updateCh2HudQuest = () => {};
    const writes = [];
    c.fetch = async (url, options) => {
      if (url === '/api/scores') writes.push(JSON.parse(options.body));
      return { ok: true };
    };
    e[victory](9, 'A');
    e._finishIslandRestoration();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(writes.length, 1);
    assert.deepEqual(writes[0].appearance, look);
    assert.equal(writes[0].player_name, 'ต้นกล้า');
    assert.equal(writes[0].island_completed, 'island_' + (i + 1));
    assert.doesNotMatch(JSON.stringify(writes), /private/);
  }
});

test('portrait renderer shares cached pixel frames for identical looks and separates poses and costumes', () => {
  const { c } = harness(false, true);
  const look = { gender: 'farmer_m', custom: { hat: 'straw', tool: 'watering_can' } };
  const original = JSON.stringify(look);
  const frames = ['idle', 'walk', 'sit', 'climb'].map(pose => c.HFCharacterFrame(look, pose, 1));
  assert.equal(new Set(frames).size, 4);
  assert.ok(frames.every(f => f.width === 64 && f.height === 80));
  assert.equal(c.HFCharacterFrame(look, 'sit', 1), frames[2]);
  assert.notEqual(c.HFCharacterFrame(look, 'climb', 2), frames[3]);
  assert.notEqual(c.HFCharacterFrame({ ...look, custom: { costume: 'dino' } }, 'walk', 1), frames[1]);
  assert.equal(JSON.stringify(look), original);
});

test('climbing replaces swinging arms with two separate grips in every frame', () => {
  const { c } = harness(false, true);
  // Identify hand-sized fills in the skin palette, including the walking hand shadow.
  const skinColor = '#d4a070';
  const skin = new Set([skinColor, 'rgb(192,140,92)', 'rgb(184,132,84)']);
  for (const outfit of [{ hat: 'beret', shirtColor: '#684c96' }, { costume: 'dino' }]) {
    const look = { gender: 'farmer_m', custom: { ...outfit, skinColor, tool: 'watering_can' } };
    const positions = new Set();
    for (let frame = 0; frame < 8; frame++) {
      const ctx = c.HFCharacterFrame(look, 'climb', frame).getContext('2d');
      const hands = ctx.calls.filter(([op, , , w, h, fill]) =>
        op === 'fillRect' && skin.has(fill) && w >= 4 && w <= 5 && h >= 3);
      assert.equal(hands.length, 2, 'extra or missing hand at frame ' + frame);
      const [high, low] = hands.sort((a, b) => a[2] - b[2]);
      assert.ok(high[2] + high[4] < low[2], 'grips must not overlap');
      // Canvas center is 20 logical pixels from the wall, mirrored for the left edge.
      assert.ok(hands.every(([, x, , w]) => x > 10 && x + w <= 20));
      assert.ok(hands.some(([, x, , w]) => x + w === 20), 'one hand stays on the wall');
      positions.add([high[1], high[2], low[1], low[2]].join());
    }
    assert.ok(positions.size >= 4, 'grips must move with the climb');
  }
});

test('all wardrobe controls produce distinct layers per category without mutating the saved look', () => {
  const { c } = harness(false, true);
  const markup = fs.readFileSync(path.join(root, 'app/game/page.js'), 'utf8');
  const fields = { hair: 'hairStyle', back: 'backItem' };
  for (const [key, count] of Object.entries({ hat: 24, hair: 28, shirt: 10, pants: 8, back: 9, tool: 9, costume: 13 })) {
    const choices = [...markup.matchAll(new RegExp('<OutfitOption[^>]+data-' + key + '="([^"]+)"', 'g'))];
    assert.equal(choices.length, count);
    const images = new Set();
    for (const [, option] of choices) {
      const custom = Object.freeze({ backItem: 'none', [fields[key] || key]: option });
      const frame = c.HFCharacterFrame({ gender: 'farmer_f', custom });
      const rects = frame.getContext('2d').calls.filter(op => op[0] === 'fillRect');
      assert.ok(rects.length > 20);
      assert.ok(rects.every(([, x, y, w, h]) => [x, y, w, h].every(Number.isInteger)));
      images.add(JSON.stringify(rects));
    }
    assert.equal(images.size, count, key + ' must have different artwork for every option');
  }
});

test('all room panoramas, menu and wardrobe stay within a shared eight-entry cache', () => {
  const { engine: e } = world();
  const keys = new Set();
  for (const [id, room] of Object.entries(e.WORLD_MAP)) {
    e.currentRoomId = id;
    e.drawThematicBackground(room.theme);
    const art = [...e._artBgCache.values()].at(-1);
    assert.equal(art.skyCanvas.width, 480);
    assert.equal(art.midCanvas.height, 220);
    keys.add([...e._artBgCache.keys()].at(-1));
    assert.ok(e._artBgCache.size <= 8);
  }
  assert.equal(keys.size, 41);
  e.drawMenuScene();
  e.drawStudioLandscape();
  const first = e._artBgCache.get('studio');
  assert.equal(first.height, 270);
  e.drawStudioLandscape();
  assert.equal(e._artBgCache.get('studio'), first);
  assert.equal(e._artBgCache.size, 8);
});

test('four guardians reuse idle parts and switch frames for enrage, cast, hit and defeat', () => {
  const { engine: e } = world();
  const types = ['drawDemonSprite', 'drawFloraArchfiendSprite', 'drawSeasonArchfiendSprite', 'drawOverlordFinalBossSprite'];
  for (const name of types) {
    const paint = (state, time) => {
      e[name](e.ctx, 50, 40, 168, 252, state, time, true);
      return [...e._bossSpriteCache.values()].at(-1);
    };
    e._bossEnraged = false;
    const idle = paint('idle', 0);
    assert.ok(idle.parts.some(p => p.name === 'head'));
    assert.ok(idle.parts.every(p => p.canvas.width === 112 && p.canvas.height === 140));
    assert.equal(paint('idle', 30), idle);
    e._bossEnraged = true;
    assert.notEqual(paint('idle', 50), idle);
    assert.notEqual(paint('cast', 51), paint('cast', 64));
    assert.ok(paint('hit', 80).canvas);
    assert.ok(paint('defeat', 90).canvas);
    assert.ok(e._bossSpriteCache.size <= 96);
  }
});

test('homecoming renders the four populated streets and frees them after replay', () => {
  const { engine: e, advance } = world();
  Object.assign(e.player, { name: 'ต้นกล้า', vx: 0, dx: 0 });
  const original = JSON.stringify(e.player);
  e.startIslandRestoration(4, null, true);
  const scene = e._restoration;
  const lines = new Set();
  for (const ms of [1080, 3500, 5880, 8300, 10680, 13100, 15480, 17900]) {
    advance(ms); e.update(); e.draw();
    assert.equal(scene.bubble.hidden, false);
    lines.add(scene.bubble.textContent);
  }
  assert.equal(lines.size, 8);
  assert.equal(scene.art.size, 4);
  advance(18200); e.update(); e.draw();
  assert.match(scene.caption.textContent, /ต้นกล้า/);
  assert.equal(scene.bubble.hidden, true);
  e._finishIslandRestoration();
  assert.equal(scene.art.size, 0);
  assert.equal(JSON.stringify(e.player), original);
  assert.equal(e.gameState, 'PLAYING');
  assert.equal(Object.keys(e.cutscenesSeen).length, 0);
});

test('the homecoming score fits four shots, pauses when hidden and stops on skip', async () => {
  const wav = fs.readFileSync(path.join(root, 'public/audio/homecoming.wav'));
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.readUInt32LE(40), wav.length - 44);
  assert.equal((wav.length - 44) / wav.readUInt32LE(28), 19.2);
  const { c, engine: e, advance } = presentation();
  const cues = [];
  let stops = 0;
  c.fetch = async () => ({ ok: true, arrayBuffer: async () => wav });
  e.sound = {
    bgmGain: {}, bgmPlaying: true,
    stopBGM() { this.bgmPlaying = false; }, startBGM() { this.bgmPlaying = true; },
    ctx: { currentTime: 1, state: 'running', decodeAudioData: async () => ({}),
      createBufferSource: () => ({ connect() {}, start(...args) { cues.push(args); }, stop() { stops++; }, disconnect() {} }),
      createGain: () => ({ gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {}, setTargetAtTime() {} }, connect() {}, disconnect() {} })
    }
  };
  e.startIslandRestoration(4, null, true);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(cues, [[1, 0, 19.2]]);
  assert.equal(e.sound.bgmPlaying, false);
  advance(2500); e.update();
  c.document.hidden = true; e._restoration.visibility();
  advance(30000); e.update();
  assert.equal(e._restoration.elapsed, 2500);
  c.document.hidden = false; e._restoration.visibility();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(cues[1], [1, 2.5, 16.7]);
  e._finishIslandRestoration();
  assert.equal(stops, 2);
  assert.equal(e.sound.bgmPlaying, true);
  e.sound.bgmVol = 0;
  e.startIslandRestoration(4, null, true);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(cues.length, 2);
  e._finishIslandRestoration();
});

test('only practice or a completed finale can preview Homecoming in the journal', () => {
  for (const [practice, seen] of [[false, false], [true, false], [false, true]]) {
    const { engine: e, elements } = presentation();
    e.isPracticeSession = () => practice;
    e.cutscenesSeen.purification_4 = seen;
    e.renderStoryJournal();
    const buttons = elements.get('hf-restoration-replays')?.children || [];
    const replay = buttons.find(b => b.textContent.includes('บ้านที่เราปลูก'));
    assert.equal(!!replay, practice || seen);
    replay?.onclick();
    if (replay) assert.equal(e._restoration.replay, true);
    e._finishIslandRestoration();
    assert.equal(e.cutscenesSeen.purification_4, seen);
    assert.equal(e.saves, undefined);
  }
});

test('chapter 2 has ten reachable review stations with two questions each', () => {
  const {engine: e, c} = world();
  const trials = c.TerraQuestSuperEngine.CH2_ROOM_TRIALS;
  for (let i = 1; i <= 10; i++) {
    const id = 'ch2_stage_' + i;
    const room = e.WORLD_MAP[id];
    const stations = room.entities.filter(ent => ent.type === 'altar');
    assert.equal(stations.length, 1, id);
    assert.ok(stations[0].x < room.width - 100);
    assert.ok(trials[id].questions.length >= 2);
    for (const q of trials[id].questions) {
      assert.equal(new Set(q.options).size, 4);
      assert.ok(q.exp && q.options[q.correct]);
    }
  }
});

test('chapter 1 awards once before leaving the results card, and wrong mixtures earn nothing', () => {
  const {engine: e} = world();
  e.totalScore = 80;
  const done = [];
  e.showMinigameResult = () => {};
  e.saveCurrentSlot = () => done.push([e.totalScore,e.minigamesCompleted.ch1_1]);
  e.updateCh1MinigameStatus = () => ({ok:false});
  e.showToastFeedback = () => {};
  e.ch1Mg = {stageNum:1, active:true, spec:{}};
  e.checkCh1Minigame();
  assert.equal(done.length, 0);
  e.updateCh1MinigameStatus = () => ({ok:true});
  e.checkCh1Minigame();
  assert.deepEqual(done, [[200,true]]);
  e.ch1Mg.active = true;
  e.checkCh1Minigame();
  assert.equal(e.totalScore, 200);
});

test('chapter resets remove only that chapter’s points, also after reloading the loss', () => {
  for(const ch of [1,2,3,4]) {
    const {engine: e} = campaign(ch);
    e.totalScore = 530;
    const key = 'ch'+ch+'_1';
    e.minigamesCompleted[key] = false;
    e.awardChapterPoints(key,120);
    e.awardChapterPoints(key,120);
    assert.equal(e.totalScore,650);
    e.minigamesCompleted[key] = true;
    e.resetChapterToStart(ch);
    assert.equal(e.totalScore,530);
    assert.equal(e.earnedPoints[key],undefined);
    e.awardChapterPoints(key,120);
    assert.equal(e.totalScore,650);
  }
});

test('practice and failed attempts give no ranking points', () => {
  const {engine:e} = campaign(3);
  e.totalScore = 170;
  e.bossQuizScore = 5;
  e.finishQuizSession();
  assert.equal(e.totalScore,170);
  e.isPracticeSession = () => true;
  e.bossQuizScore = 10;
  e.awardChapterPoints('ch4_2',120);
  e.finishQuizSession();
  assert.equal(e.totalScore,170);
});

test('opening the game reads the account cloud slots before rendering on a new device', async () => {
  const { engine:e, c, elements } = world();
  const calls = [], store = new Map();
  c.AbortSignal = AbortSignal;
  c.localStorage = { getItem:k=>store.get(k), setItem:(k,v)=>store.set(k,v), removeItem:k=>store.delete(k) };
  c.fetch = async (url) => {
    calls.push(url);
    const data = url === '/api/me' ? {user:{id:77,username:'Farmer'}} :
      {userId:77, slots:{1:{userId:77,slotId:1,player:{name:'ข้าว'},totalScore:270}}};
    return {ok:true, json:async()=>data};
  };
  for (const id of ['modal-save-slots','save-slots-container','save-slots-account-badge']) {
    const el=c.document.createElement('div');
    el.replaceChildren=()=>{};
    el.querySelector=()=>el;
    elements.set(id,el);
  }
  let displayed;
  e.sound={playCoin(){}};
  e.renderSaveSlots=()=>{displayed=e.getSlotData(1)};
  vm.runInContext(fs.readFileSync(path.join(root,'lib/slot-sync.mjs'),'utf8').replace(/^export /gm,''),c);
  c.installGameSlots(c.TerraQuestSuperEngine.prototype);
  await e.openSaveSlotsModal();
  assert.deepEqual(calls,['/api/me','/api/save-slots']);
  assert.equal(displayed.totalScore,270);
  assert.equal(displayed.player.name,'ข้าว');
  assert.equal(store.has('harvest_frontier_guest_save_slot_1'),false);
});

test('altar review button is wired into the actual game page and every new chapter 2 trial', () => {
  assert.match(fs.readFileSync(path.join(root,'app/game/page.js'),'utf8'),/id="btn-altar-start-quiz"/);
  const {engine:e,c,elements}=world();
  for(const id of ['modal-altar-trial','altar-trial-title','altar-trial-icon','altar-trial-name','altar-trial-topic','altar-trial-desc','btn-altar-start-quiz']) {
    elements.set(id,c.document.createElement('div'));
  }
  e.sound={playCorrect(){}};
  e.keys={};
  e.loadQuestion=()=>{};
  for(const n of [2,4,6,8]) {
    e.currentRoomId='ch2_stage_'+n;
    e.openAltarTrial(e.WORLD_MAP[e.currentRoomId].entities.find(x=>x.type==='altar'));
    assert.equal(elements.get('btn-altar-start-quiz').hidden,false);
    e.startAltarQuiz();
    assert.equal(e.isBossBattleMode,false);
    assert.equal(e.activeQuizQuestions.length,2);
    assert.equal(e.currentQuizTopic,c.TerraQuestSuperEngine.CH2_ROOM_TRIALS[e.currentRoomId].topic);
  }
});
