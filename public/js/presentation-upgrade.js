(function (global) {
  "use strict";
  function apply(Engine) {
    if (global.__HF_PRESENTATION_APPLIED__) return;
    const proto = Engine.prototype;
    const domains = ["ดินและน้ำ", "พฤกษศาสตร์", "ภูมิอากาศ", "การจัดการศัตรูพืช IPM"];
    const origUpdate = proto.update, origDraw = proto.draw;
    const origWeather = proto.getRoomWeatherConfig;
    const origDrawWeather = proto.drawWeatherEffects;
    const origReport = proto.renderAssessmentReport;
    const origAssessmentModal = proto.toggleAssessmentModal;
    const origJournal = proto.renderStoryJournal;
    const origSubmit = proto.submitAnswer, origFinishQuiz = proto.finishQuizSession;
    const origSave = proto.saveCurrentSlot, origLoadRoom = proto.loadRoom;
    const origToggleMap = proto.toggleMapUI;
    const origDeleteSlot = proto.deleteSaveSlot;

    function recordChapterBossClear(engine, chapter, score, grade, isMastery = false) {
      if (!engine || engine._judgeDemo) return;
      const ch = Number(chapter) || 1;
      const qScore = Number.isFinite(Number(score)) ? Number(score) : null;
      const g = grade || (qScore === 10 ? "S (สมบูรณ์แบบ)" : qScore >= 8 ? "A (ยอดเยี่ยม)" : "B (ผ่านเกณฑ์)");
      engine.chapterRecords = engine.chapterRecords || { 1: null, 2: null, 3: null, 4: null };
      engine.chapterRecords[ch] = {
        cleared: true,
        quizScore: isMastery ? null : qScore,
        mastery: isMastery,
        grade: g,
        bossScore: Number(engine.totalScore) || 0,
        trophy: isMastery
          ? `โค่นบอสบทที่ ${ch} ตั้งแต่เปิดบท (${qScore !== null ? `${qScore}/10 - ` : ""}เกรด ${g})`
          : `พิชิตบทที่ ${ch}${qScore !== null ? ` (${qScore}/10 - เกรด ${g})` : ""}`,
        clearedAt: new Date().toISOString()
      };
      engine.minigamesCompleted = engine.minigamesCompleted || {};
      engine.minigamesCompleted[`ch${ch}_boss`] = true;
    }
    const pixelGlyphs = {
      "0": ["111", "101", "101", "101", "111"], "1": ["010", "110", "010", "010", "111"],
      "2": ["111", "001", "111", "100", "111"], "3": ["111", "001", "111", "001", "111"],
      "4": ["101", "101", "111", "001", "001"], "5": ["111", "100", "111", "001", "111"],
      "6": ["111", "100", "111", "101", "111"], "7": ["111", "001", "010", "010", "010"],
      "8": ["111", "101", "111", "101", "111"], "9": ["111", "101", "111", "001", "111"],
      "-": ["000", "000", "111", "000", "000"], C: ["111", "100", "100", "100", "111"],
      R: ["110", "101", "110", "101", "101"], I: ["111", "010", "010", "010", "111"], T: ["111", "010", "010", "010", "010"]
    };
    function pixelText(ctx, text, x, y, scale, color) {
      for (let c = 0; c < text.length; c++) {
        const glyph = pixelGlyphs[text[c]];
        if (!glyph) continue;
        for (let row = 0; row < 5; row++) for (let col = 0; col < 3; col++) if (glyph[row][col] === "1") {
          ctx.fillStyle = "#141421"; ctx.fillRect(Math.round(x + (c * 4 + col) * scale + 1), Math.round(y + row * scale + 1), scale + 1, scale + 1);
          ctx.fillStyle = color; ctx.fillRect(Math.round(x + (c * 4 + col) * scale), Math.round(y + row * scale), scale, scale);
        }
      }
    }
    const mapCenters = [[244, 181], [708, 181], [244, 354], [708, 354]];

    proto.getWorldMapNodes = function () {
      if (this._atlasNodesSource === this.WORLD_MAP && this._atlasNodes) return this._atlasNodes;
      const nodes = [];
      for (let chapter = 1; chapter <= 4; chapter++) {
        const rooms = Object.keys(this.WORLD_MAP || {}).filter(id => (this.WORLD_MAP[id].chapter || 1) === chapter)
          .sort((a, b) => (this.WORLD_MAP[a].stageNum || 99) - (this.WORLD_MAP[b].stageNum || 99));
        rooms.forEach((id, index) => {
          const row = Math.floor(index / 5), col = row % 2 ? 4 - index % 5 : index % 5;
          const center = mapCenters[chapter - 1];
          nodes.push({ id, chapter, index, x: index === 10 ? center[0] + 176 : center[0] - 152 + col * 72,
            y: index === 10 ? center[1] + 46 : center[1] - 20 + row * 48 });
        });
      }
      this._atlasNodesSource = this.WORLD_MAP; this._atlasNodes = nodes;
      return nodes;
    };

    proto.getWorldMapStageState = function (node) {
      const c = node.chapter, stage = this.WORLD_MAP[node.id]?.stageNum || node.index + 1;
      const done = this.minigamesCompleted || {};
      const boss = c === 1 ? this.chapter2Unlocked : c === 2 ? this.chapter3Unlocked : done[`ch${c}_boss`];
      const cleared = Boolean(this.assessmentStats?.chapters?.[c]?.skippedByMastery ||
        (node.index === 10 ? boss : done[`ch${c}_${stage}`] || (stage === 10 && boss)));
      const discovered = Boolean(this.roomsDiscovered?.[node.id] || node.id === this.currentRoomId);
      // Discovery is historical. Travel to an unfinished room needs the current run's path.
      const unlocked = c === 1 || Boolean(this[`chapter${c}Unlocked`]);
      let routeOpen = true;
      for (let i = 1; i <= node.index; i++) {
        if (!done[`ch${c}_${i}`]) { routeOpen = false; break; }
      }
      return { cleared, discovered, accessible: unlocked && (cleared || (routeOpen && (discovered || node.index === 0))) };
    };

    proto._getAtlasIsland = function (chapter, clearCount, total) {
      if (!this._atlasArt) this._atlasArt = new Map();
      const key = `${chapter}|${clearCount}|${total}`;
      if (this._atlasArt.has(key)) return this._atlasArt.get(key);
      const canvas = document.createElement("canvas"); canvas.width = 204; canvas.height = 76;
      const ctx = canvas.getContext?.("2d");
      if (!ctx) return null;
      const purple = ["#665b78", "#765481", "#a26957", "#6b536b"][chapter - 1];
      const ratio = clearCount / Math.max(1, total);
      for (let y = 0; y < 76; y++) for (let x = 0; x < 204; x++) {
        const dx = (x - 102) / 99, dy = (y - 30) / 29;
        const bend = chapter === 2 ? dy + dx * 0.32 : chapter === 3 ? dy + Math.sin(x * 0.08) * 0.25 : dy;
        const shape = dx * dx + bend * bend + Math.sin(x * (chapter === 4 ? 0.32 : 0.16) + chapter) * (chapter === 4 ? 0.24 : 0.1) + Math.cos(y * 0.5) * 0.06;
        if (shape > 1 || y > 61 + Math.sin(x * 0.12) * 7) continue;
        const green = x / 204 < ratio;
        const dither = (x * 13 + y * 7) % 17 < 2;
        ctx.fillStyle = y > 49 ? "#29334b" : y > 42 ? "#485264" : green ? (dither ? "#95ce83" : "#448765") : (dither ? "#a68aa2" : purple);
        ctx.fillRect(x, y, 1, 1);
      }
      for (let i = 0; i < 11; i++) {
        const x = 22 + i * 15, y = 14 + i % 3 * 8;
        ctx.fillStyle = "#273b48"; ctx.fillRect(x + 2, y + 7, 2, 8);
        ctx.fillStyle = x / 204 < ratio ? "#a8da93" : "#b78aa9";
        if (chapter === 3) for (let h = 0; h < 6; h++) { ctx.fillStyle = h < 2 ? "#d9e8df" : "#789e9b"; ctx.fillRect(x + 4 - h, y + h, h * 2 + 1, 1); }
        else if (chapter === 1) { ctx.fillRect(x - 2, y + 1, 12, 7); ctx.fillStyle = "#e0d2b5"; ctx.fillRect(x + 1, y + 2, 2, 5); }
        else if (chapter === 4) { ctx.fillRect(x - 3, y, 12, 4); ctx.fillRect(x, y - 2, 6, 2); }
        else { ctx.fillRect(x, y + 1, 7, 6); ctx.fillRect(x + 2, y - 1, 3, 2); }
      }
      if (this._atlasArt.size >= 16) this._atlasArt.delete(this._atlasArt.keys().next().value);
      this._atlasArt.set(key, canvas); return canvas;
    };

    proto._ensureAtlasUI = function () {
      if (this._atlasUI) return this._atlasUI;
      const layer = document.createElement("div"); layer.id = "hf-world-atlas";
      layer.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:110;color:#e4f4ed;font-family:Prompt,sans-serif";
      const place = (el, x, y, w) => {
        el.style.position = "absolute"; el.style.left = `${x / 9.6}%`; el.style.top = `${y / 5.4}%`;
        if (w) el.style.width = `${w / 9.6}%`;
        layer.appendChild(el); return el;
      };
      const title = document.createElement("div"); title.textContent = "HARVEST ATLAS · หมู่เกาะแห่งปัญญา";
      title.style.cssText = "font-size:clamp(13px,1.5vw,25px);font-weight:800;color:#f5e5b6"; place(title, 28, 18, 610);
      const button = (label, action, x, y, w) => {
        const el = document.createElement("button"); el.type = "button"; el.className = "retro-btn-sm";
        el.textContent = label; el.style.pointerEvents = "auto"; el.onclick = action; return place(el, x, y, w);
      };
      button("🎤 Judge Demo Tour", () => this.startJudgeDemoTour(), 644, 16, 218).classList.add("practice-only");
      button("✕ [M]", () => this.toggleMapUI(), 874, 16, 62);
      const chapterLabels = [];
      for (let c = 1; c <= 4; c++) {
        const label = document.createElement("div");
        label.style.cssText = "font-size:clamp(11px,1.25vw,20px);font-weight:700;white-space:nowrap";
        place(label, mapCenters[c - 1][0] - 193, mapCenters[c - 1][1] - 70, 400); chapterLabels.push(label);
      }
      const buttons = this.getWorldMapNodes().map(node => {
        const el = button(node.index === 10 ? "B" : String(node.index + 1), () => {
          this.selectedMapRoomId = node.id; this._atlasDigest = null; this._syncAtlasUI();
        }, node.x - 11, node.y - 11, 23);
        el.style.padding = "0"; el.style.height = "4.3%"; el.style.fontSize = "clamp(10px,1vw,17px)";
        el.style.borderRadius = "4px"; el.title = this.WORLD_MAP[node.id].nameTh || node.id;
        el.setAttribute("aria-label", `บท ${node.chapter} ${node.index === 10 ? "บอส" : `ด่าน ${node.index + 1}`} ${el.title}`);
        return { el, node };
      });
      const detail = document.createElement("div"); detail.style.cssText = "font-size:clamp(11px,1.1vw,18px);line-height:1.6;white-space:pre-line";
      place(detail, 28, 450, 710);
      const travel = button("เดินทาง", () => this.fastTravelToSelectedRoom(), 770, 456, 160);
      const legend = document.createElement("div"); legend.textContent = "เขียว: ผ่านแล้ว · ฟ้า: สำรวจแล้ว · ม่วง: ยังไม่ผ่าน · ลูกศร: เลือกด่าน · Enter: เดินทาง";
      legend.style.fontSize = "clamp(9px,0.95vw,15px)"; place(legend, 28, 510, 910);
      (document.getElementById("ui-layer") || document.body).appendChild(layer);
      this._atlasUI = { layer, buttons, chapterLabels, detail, travel };
      return this._atlasUI;
    };

    proto._syncAtlasUI = function () {
      const ui = this._ensureAtlasUI(), nodes = this.getWorldMapNodes();
      const digest = `${this.selectedMapRoomId}|${this.currentRoomId}|${nodes.map(n => {
        const s = this.getWorldMapStageState(n); return `${+s.cleared}${+s.discovered}${+s.accessible}`;
      }).join("")}`;
      if (digest === this._atlasDigest) return;
      this._atlasDigest = digest;
      ui.buttons.forEach(({ el, node }) => {
        const state = this.getWorldMapStageState(node), selected = node.id === this.selectedMapRoomId;
        el.style.background = state.cleared ? "#2c785b" : state.discovered ? "#285c77" : "#473b59";
        el.style.borderColor = selected ? "#fde68a" : state.cleared ? "#90d98d" : "#9f86b4";
        el.setAttribute("aria-pressed", String(selected));
      });
      ui.chapterLabels.forEach((el, i) => {
        const group = nodes.filter(n => n.chapter === i + 1), cleared = group.filter(n => this.getWorldMapStageState(n).cleared).length;
        el.textContent = `${i + 1} · ${domains[i]}  ${cleared}/${group.length}`;
      });
      const selected = nodes.find(n => n.id === this.selectedMapRoomId) || nodes[0];
      if (!selected) return;
      const state = this.getWorldMapStageState(selected);
      ui.detail.textContent = `${this.WORLD_MAP[selected.id].nameTh || this.WORLD_MAP[selected.id].name || selected.id}\n${state.cleared ? "ฟื้นฟูแล้ว" : state.discovered ? "สำรวจแล้ว · ยังไม่ผ่านบทเรียน" : "ยังไม่ได้สำรวจ"}`;
      ui.travel.disabled = !state.accessible;
      ui.travel.textContent = state.accessible ? "เดินทาง [Enter]" : "ยังไม่เปิดเส้นทาง";
    };

    proto.drawMapUI = function () {
      const ctx = this.ctx, t = global.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 0 : this._visualTick || 0;
      ctx.save(); ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = "#0c192c"; ctx.fillRect(0, 0, 960, 540);
      for (let i = 0; i < 55; i++) {
        ctx.fillStyle = i % 3 ? "#244154" : "#38576a";
        ctx.fillRect((i * 113) % 950, 64 + i * 79 % 374, 2, 2);
      }
      const nodes = this.getWorldMapNodes();
      for (let c = 1; c <= 4; c++) {
        const group = nodes.filter(n => n.chapter === c), count = group.filter(n => this.getWorldMapStageState(n).cleared).length;
        const center = mapCenters[c - 1], art = this._getAtlasIsland(c, count, group.length);
        if (art) ctx.drawImage(art, center[0] - 204, center[1] - 58, 408, 152);
        for (let i = 1; i < group.length; i++) {
          const a = group[i - 1], b = group[i];
          ctx.strokeStyle = this.getWorldMapStageState(a).cleared ? "#8cce94" : "#a38ba4";
          ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const current = nodes.find(n => n.id === this.currentRoomId);
      if (current) {
        const pulse = Math.round(Math.sin(t / 12) * 2);
        ctx.fillStyle = "#ffe7a2";
        ctx.fillRect(current.x - 6, current.y - 24 + pulse, 12, 4);
        ctx.fillRect(current.x - 4, current.y - 20 + pulse, 8, 3);
        ctx.fillRect(current.x - 2, current.y - 17 + pulse, 4, 3);
      }
      ctx.fillStyle = "#132537"; ctx.fillRect(16, 442, 928, 61);
      ctx.restore();
      const ui = this._ensureAtlasUI(); ui.layer.style.display = "block"; this._syncAtlasUI();
    };

    proto.toggleMapUI = function () {
      const res = origToggleMap.apply(this, arguments);
      if (this.gameState === "MAP") {
        this._atlasHiddenUI = ["admin-quick-bar", "floating-tags-container"].map(id => {
          const el = document.getElementById(id), visibility = el?.style.visibility;
          if (el) el.style.visibility = "hidden"; return { el, visibility };
        });
        this._atlasDigest = null; this._syncAtlasUI();
      } else {
        for (const { el, visibility } of this._atlasHiddenUI || []) if (el) el.style.visibility = visibility;
        this._atlasHiddenUI = null;
      }
      if (this._atlasUI) this._atlasUI.layer.style.display = this.gameState === "MAP" ? "block" : "none";
      return res;
    };
    proto.handleMapKeyboardNav = function (event) {
      const nodes = this.getWorldMapNodes();
      const index = Math.max(0, nodes.findIndex(n => n.id === this.selectedMapRoomId));
      const delta = { ArrowRight: 1, KeyD: 1, ArrowLeft: -1, KeyA: -1, ArrowUp: -5, KeyW: -5, ArrowDown: 5, KeyS: 5 }[event.code];
      if (!delta || !nodes.length) return;
      event.preventDefault?.();
      this.selectedMapRoomId = nodes[(index + delta + nodes.length) % nodes.length].id;
      this._syncAtlasUI();
    };
    proto.handleMapMouseDown = proto.handleMapMouseMove = proto.handleMapMouseUp = function () {};
    proto.handleMapWheel = function (event) { if (this.gameState === "MAP") event.preventDefault(); };
    proto.fastTravelToSelectedRoom = function () {
      const node = this.getWorldMapNodes().find(n => n.id === this.selectedMapRoomId);
      if (!node || !this.getWorldMapStageState(node).accessible) return;
      this.toggleMapUI(); this.loadRoom(node.id, 120);
    };

    proto.spawnBossImpact = function (correct, damage = 10) {
      this._hitStopAt = performance.now(); this._hitStopUntil = this._hitStopAt + 40;
      const effects = this._wowFx || (this._wowFx = []);
      const boss = (this.entities || []).find(e => e.type === "boss");
      const bx = boss ? Math.max(570, Math.min(850, boss.x - (this.cameraX || 0) + boss.width / 2)) : 760;
      const hx = this.player ? Math.max(110, Math.min(450, this.player.x - (this.cameraX || 0) + 16)) : 220;
      const critical = correct && (this._combatCombo || 0) >= 3;
      effects.push({ type: correct ? "strike" : "projectile", age: 0, life: correct ? 46 : 58,
        x: bx, target: hx, damage, critical, color: ["#c294ff", "#aceb87", "#7edeea", "#f59b99"][(this.activeBossChapter || 1) - 1] });
      if (effects.length > 24) effects.splice(0, effects.length - 24);
      this._wowShake = correct ? critical ? 10 : 4 : 18;
      if (!correct) this.bossCastTimer = Math.max(54, this.bossCastTimer || 0);
    };

    // Store only points earned under the new rules. Unattributed legacy totals stay intact.
    proto.awardChapterPoints = function (key, points) {
      if (this._judgeDemo || this.isPracticeSession?.() || this.minigamesCompleted?.[key]) return;
      this.earnedPoints ||= {};
      if (this.earnedPoints[key]) return;
      this.earnedPoints[key] = points;
      this.totalScore = (Number(this.totalScore) || 0) + points;
    };

    proto.clearChapterPoints = function (chapter) {
      for (const [key, points] of Object.entries(this.earnedPoints || {})) {
        if (!key.startsWith("ch" + chapter + "_")) continue;
        this.totalScore = Math.max(0, (Number(this.totalScore) || 0) - points);
        delete this.earnedPoints[key];
      }
    };

    // Chapter 1 originally saved only when the result card was dismissed.
    const checkSoil = proto.checkCh1Minigame;
    proto.checkCh1Minigame = function () {
      const puzzle = this.ch1Mg;
      if (!puzzle?.active) return;
      const result = checkSoil.apply(this, arguments);
      if (!puzzle.active) {
        const key = "ch1_" + puzzle.stageNum;
        this.awardChapterPoints(key, 120);
        this.minigamesCompleted ||= {};
        this.minigamesCompleted[key] = true;
        this.saveCurrentSlot();
      }
      return result;
    };

    const showCredits = proto.showEndCredits;
    if (showCredits) proto.showEndCredits = function () {
      const result = showCredits.apply(this, arguments);
      const label = document.getElementById("credits-score-value");
      if (label) label.innerText = (this.totalScore || 0).toLocaleString() + " แต้ม";
      return result;
    };

    proto.submitAnswer = function () {
      const accepted = this.gameState === "BOSS_QUIZ" && this.isBossBattleMode && !this.isSubmittingQuizAnswer;
      const score = this.bossQuizScore || 0, hp = this.bossHp || 0;
      // Keep combo feedback but settle points only once, after a passing post-test.
      const before = this.totalScore;
      const boss = this.isBossBattleMode;
      const res = origSubmit.apply(this, arguments);
      if (boss) this.totalScore = before;
      if (accepted && this.isSubmittingQuizAnswer) {
        this._bossCombatFx = [];
        this.spawnBossImpact((this.bossQuizScore || 0) > score, Math.max(0, hp - (this.bossHp || 0)));
      }
      return res;
    };

    proto._drawBossImpacts = function () {
      let ctx = this.ctx;
      if (!this._wowOverlay && this._wowFx?.length) {
        const canvas = document.createElement("canvas"); canvas.width = 960; canvas.height = 540;
        canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none;z-index:1200";
        if (canvas.getContext) { (document.getElementById("ui-layer") || document.body).appendChild(canvas); this._wowOverlay = canvas; }
      }
      if (this._wowOverlay) {
        ctx = this._wowOverlay.getContext("2d"); ctx.clearRect(0, 0, 960, 540);
        this._wowOverlay.style.display = this._wowFx?.length && this.gameState === "BOSS_QUIZ" ? "block" : "none";
      }
      if (!ctx || this.gameState !== "BOSS_QUIZ") return;
      ctx.save(); ctx.imageSmoothingEnabled = false;
      for (const fx of this._wowFx || []) {
        const a = fx.age;
        ctx.globalAlpha = Math.min(1, (fx.life - a) / 12);
        if (fx.type === "strike") {
          if (a < 18) for (let i = -12; i <= 12; i++) {
            ctx.fillStyle = Math.abs(i) < 7 ? "#fff8db" : "#f6c868";
            ctx.fillRect(fx.x + i * 5, 222 - i * 4, 7, 4);
            if (fx.critical) ctx.fillRect(fx.x + i * 5, 230 + i * 4, 7, 4);
          }
          pixelText(ctx, `-${fx.damage}`, fx.x - 24, 174 - a, 3, fx.critical ? "#fde68a" : "#b4f1b1");
          if (fx.critical) pixelText(ctx, "CRIT", fx.x - 32, 148 - a, 2, "#fde68a");
          for (let i = 0; i < 10; i++) {
            ctx.fillStyle = i % 2 ? "#fff1b8" : fx.color;
            ctx.fillRect(Math.round(fx.x + Math.cos(i * 2.4) * a * 3), Math.round(225 + Math.sin(i * 2.4) * a * 2), 3, 3);
          }
        } else {
          const p = Math.min(1, Math.max(0, (a - 10) / 24)), x = fx.x + (fx.target - fx.x) * p;
          for (let j = 0; j < 7; j++) {
            ctx.fillStyle = j % 2 ? fx.color : "#fff1d2";
            ctx.fillRect(Math.round(x + j * 8), Math.round(244 + Math.sin(a / 4 + j) * 7), 12 - j, 8 - j / 2);
          }
          if (a > 32) for (let i = 0; i < 24; i++) {
            const angle = i * Math.PI / 12, radius = (a - 32) * 5;
            ctx.fillStyle = fx.color;
            ctx.fillRect(Math.round(fx.target + Math.cos(angle) * radius), Math.round(350 + Math.sin(angle) * radius * 0.28), 5, 3);
          }
        }
      }
      ctx.restore();
    };

    proto._clearJudgeDemoStage = function () {
      for (const { el, visibility } of this._atlasHiddenUI || []) if (el) el.style.visibility = visibility;
      this._atlasHiddenUI = null;
      clearInterval(this.quizInterval); clearTimeout(this._quizNextTimeout);
      this.quizInterval = this._quizNextTimeout = null;
      this._quizQuestionToken = (this._quizQuestionToken || 0) + 1;
      this._clearHintChoreography?.(true);
      this._finishIslandRestoration(true);
      this.cancelActiveCutscene?.();
      this.stopCh1MinigameLoop?.(); this.stopCh2MinigameLoop?.(); this.closeCh34Minigame?.(false);
      if (this.ch1Mg) this.ch1Mg.active = false;
      if (this.ch2Mg) this.ch2Mg.active = false;
      this._prologueState = null; this.onDialogueEnd = null; this._cameraZoom = 1;
      this.isProloguePreTest = false; this.isSubmittingQuizAnswer = false;
      this._restorationReportPending = false; this._assessmentResumeState = undefined;
      this._wowFx = []; this._bossCombatFx = []; this._setBossEnrage(false);
      for (const id of ["modal-boss-quiz", "modal-ch1-minigame", "modal-ch2-minigame", "modal-minigame-result", "modal-knowledge-card", "modal-boss-rematch", "modal-story-journal", "modal-assessment-report", "dialogue-box", "chapter-transition-overlay", "end-credits-overlay", "boss-retreat-fade-overlay"]) {
        document.getElementById(id)?.classList.add("hidden");
      }
      if (this._atlasUI) this._atlasUI.layer.style.display = "none";
      this.gameState = "PLAYING";
    };

    proto.startJudgeDemoTour = function () {
      if (!this.isPracticeSession?.() || this._judgeDemo || !["PLAYING", "MAP", "MAIN_MENU"].includes(this.gameState)) return false;
      const fields = ["earnedPoints", "currentRoomId", "cameraX", "totalScore", "roomsDiscovered", "inventory", "bossHp", "chapter2Unlocked", "chapter3Unlocked", "chapter4Unlocked", "minigamesCompleted", "assessmentStats", "cutscenesSeen", "chapterRecords", "player", "entities", "npcAppearances", "bossConfronted", "activeBossChapter", "isBossBattleMode", "bossQuizScore", "currentQuestionIdx", "quizQuestionDurationSec", "bossRetryAttempt", "selectedMapRoomId", "_userCameraZoomCurrent", "_userCameraZoomTarget"];
      const snapshot = {};
      fields.forEach(key => { snapshot[key] = this[key] === undefined ? undefined : JSON.parse(JSON.stringify(this[key])); });
      const ui = {};
      for (const id of ["hud-top", "hud-bottom-right", "admin-quick-bar", "main-menu-overlay"]) {
        const el = document.getElementById(id); if (el) ui[id] = { hidden: el.classList.contains("hidden"), visibility: el.style.visibility };
      }
      this._judgeDemo = { step: 0, snapshot, ui, previousState: this.gameState, bgmPlaying: Boolean(this.sound?.bgmPlaying) };
      const bar = document.createElement("div"); bar.id = "hf-judge-demo-bar";
      const banner = document.getElementById("hud-notification-banner");
      if (banner) {
        this._judgeDemo.bannerTop = banner.style.top;
        banner.style.top = "max(12%, 92px)";
      }
      bar.style.cssText = "position:absolute;left:2%;right:2%;top:2%;z-index:20000;pointer-events:auto;background:#102b34f5;border:2px solid #e7c887;border-radius:8px;padding:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;color:#fff1cc;font-family:Prompt,sans-serif;font-size:clamp(11px,1.1vw,18px)";
      const label = document.createElement("span"); label.id = "hf-judge-demo-label"; label.style.flex = "1"; bar.appendChild(label);
      for (const [text, action] of [["← ก่อนหน้า", () => this.advanceJudgeDemo(-1)], ["ถัดไป →", () => this.advanceJudgeDemo(1)], ["จบการสาธิต", () => this.stopJudgeDemoTour()]]) {
        const button = document.createElement("button"); button.type = "button"; button.className = "retro-btn-sm"; button.textContent = text; button.onclick = action; bar.appendChild(button);
      }
      (document.getElementById("ui-layer") || document.body).appendChild(bar);
      this._showJudgeDemoStep(); return true;
    };

    proto._showJudgeDemoStep = function () {
      if (!this._judgeDemo) return;
      this._clearJudgeDemoStage();
      const step = this._judgeDemo.step;
      const names = ["บทนำและ Pre-Test", "ดินและน้ำ", "พฤกษศาสตร์", "ภูมิอากาศ", "IPM", "บอส Phase 2 และตัวช่วย", "ฟื้นฟูทั้ง 4 เกาะ", "รายงานพัฒนาการ"];
      const label = document.getElementById("hf-judge-demo-label");
      if (label) label.textContent = `🎤 DEMO ${step + 1}/8 · ${names[step]} · ไม่บันทึกคะแนน`;
      document.getElementById("main-menu-overlay")?.classList.add("hidden");
      if (step === 0) this.startChapterProloguePreTest(1);
      else if (step >= 1 && step <= 4) {
        const rooms = ["holy_chapel", "ch2_stage_4", "ch3_stage_5", "ch4_stage_2"];
        this.loadRoom(rooms[step - 1], 150);
        if (step === 1) this.openCh1Minigame(1);
        else if (step === 2) this.openCh2Minigame(4);
        else this.openCh34Minigame(step, step === 3 ? 5 : 2);
      } else if (step === 5) {
        this.loadRoom("ch4_stage_10", 150); this.startCh4BossBattle();
        this.currentQuestionIdx = 7; this.bossHp = 30; this.loadQuestion();
        this.spawnBossImpact(true, 10);
      } else if (step === 6) this.startIslandRestoration(4, null, true);
      else this.toggleAssessmentModal(true);
      document.getElementById("admin-quick-bar")?.classList.add("hidden");
    };

    proto.advanceJudgeDemo = function (direction = 1) {
      if (!this._judgeDemo) return;
      this._judgeDemo.step = (this._judgeDemo.step + direction + 8) % 8;
      this._showJudgeDemoStep();
    };

    proto.stopJudgeDemoTour = function () {
      const tour = this._judgeDemo; if (!tour) return;
      this._clearJudgeDemoStage();
      Object.keys(tour.snapshot).forEach(key => { this[key] = tour.snapshot[key] === undefined ? undefined : JSON.parse(JSON.stringify(tour.snapshot[key])); });
      this.loadRoom(tour.snapshot.currentRoomId, tour.snapshot.player?.x || 150);
      Object.keys(tour.snapshot).forEach(key => { this[key] = tour.snapshot[key]; });
      this.initRoomWeather?.(this.WORLD_MAP[this.currentRoomId]);
      this._judgeDemo = null;
      const banner = document.getElementById("hud-notification-banner");
      if (banner) banner.style.top = tour.bannerTop || "";
      this.gameState = tour.previousState;
      if (this.gameState === "MAP") {
        this._atlasHiddenUI = ["admin-quick-bar", "floating-tags-container"].map(id => {
          const el = document.getElementById(id), visibility = el?.style.visibility;
          if (el) el.style.visibility = "hidden"; return { el, visibility };
        });
      }
      document.getElementById("hf-judge-demo-bar")?.remove();
      for (const [id, state] of Object.entries(tour.ui)) {
        const el = document.getElementById(id);
        if (el) { el.classList[state.hidden ? "add" : "remove"]("hidden"); el.style.visibility = state.visibility; }
      }
      if (!tour.bgmPlaying) this.sound?.stopBGM();
      if (this._atlasUI) this._atlasUI.layer.style.display = this.gameState === "MAP" ? "block" : "none";
      this._atlasDigest = null;
    };

    proto._persistExtendedSlotFields = function () {
      if (this._judgeDemo || !this.currentSaveSlot || typeof this.getSaveSlotKey !== "function" || typeof global.localStorage === "undefined") {
        return;
      }
      try {
        const key = this.getSaveSlotKey(this.currentSaveSlot);
        const raw = global.localStorage.getItem(key);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        parsed.bossResetPending = this.bossResetPending || null;
        parsed.earnedPoints = this.earnedPoints || {};
        // A prologue is staged in the boss room. Resume the lesson at its actual entrance.
        const prologue = this._prologueState;
        if (prologue?.active && !this.assessmentStats?.chapters?.[prologue.chapter]?.skippedByMastery) {
          parsed.currentRoomId = prologue.chapter === 1 ? "holy_chapel" : `ch${prologue.chapter}_stage_1`;
          const entrance = this.WORLD_MAP[parsed.currentRoomId];
          if (entrance) parsed.currentRoomName = entrance.shortNameTh || entrance.nameTh || entrance.name;
        }
        parsed.chapter2Unlocked = Boolean(this.chapter2Unlocked);
        parsed.chapter3Unlocked = Boolean(this.chapter3Unlocked);
        parsed.chapter4Unlocked = Boolean(this.chapter4Unlocked);
        parsed.minigamesCompleted = Object.assign({}, parsed.minigamesCompleted || {}, this.minigamesCompleted || {});
        parsed.cutscenesSeen = Object.assign({}, this.cutscenesSeen || {});
        parsed.chapterRecords = Object.assign({ 1: null, 2: null, 3: null, 4: null }, parsed.chapterRecords || {}, this.chapterRecords || {});
        parsed.updatedAt = new Date().toISOString();
        global.localStorage.removeItem(`${key}__deleted_at`);
        global.localStorage.setItem(key, JSON.stringify(parsed));

        this.queueSlotWrite?.(this.currentSaveSlot, parsed);
      } catch {}
    };

    proto.saveCurrentSlot = function () {
      if (this._judgeDemo || this._restoringSlot) return;
      const res = origSave.apply(this, arguments);
      this._persistExtendedSlotFields();
      return res;
    };

    proto.recordMasteryClear = function (chapter, score, grade) {
      recordChapterBossClear(this, chapter, score, grade, true);
    };

    if (typeof origDeleteSlot === "function") {
      proto.deleteSaveSlot = function (slotId) {
        const key = typeof this.getSaveSlotKey === "function" ? this.getSaveSlotKey(slotId) : null;
        if (this.currentSaveSlot === slotId) {
          this.chapterRecords = { 1: null, 2: null, 3: null, 4: null };
        }
        const res = origDeleteSlot.apply(this, arguments);
        if (key && typeof global.localStorage !== "undefined") {
          try {
            global.localStorage.setItem(`${key}__deleted_at`, String(Date.now()));
          } catch {}
        }
        this.queueSlotWrite?.(slotId, null);
        return res;
      };
    }
    proto.finishQuizSession = function () {
      if (!this._judgeDemo) {
        const correct = this.bossQuizScore;
        if (this.isBossBattleMode && !this.isProloguePreTest && Number.isInteger(correct) && correct >= 6 && correct <= 10) {
          this.awardChapterPoints("ch" + (this.activeBossChapter || 1) + "_boss", correct * 100);
        }
        return origFinishQuiz.apply(this, arguments);
      }
      this._clearJudgeDemoStage(); this.advanceJudgeDemo(1);
    };
    proto.loadRoom = function () {
      this._wowFx = []; this._wowShake = 0;
      this._ecosystem = null;
      const res = origLoadRoom.apply(this, arguments);
      this._atlasDigest = null;
      return res;
    };

    proto._setBossEnrage = function (active) {
      if (active && this._bossEnraged && this.sound?.bgmPlaying && this.sound.bgmInterval !== this._enrageTimer) {
        clearInterval(this._enrageTimer);
        this._bossEnraged = false;
      }
      if (Boolean(this._bossEnraged) === active) return;
      this._bossEnraged = active;
      const sound = this.sound;
      if (!sound) return;
      if (active) {
        this._enrageResumeBgm = Boolean(sound.bgmPlaying);
        if (!this._enrageResumeBgm) return;
        sound.stopBGM();
        sound.bgmPlaying = true;
        let note = 0;
        const melody = [262, 311, 392, 523, 466, 392, 311, 392];
        this._enrageTimer = setInterval(() => {
          if (!sound.bgmPlaying || !sound.ctx || sound.bgmVol <= 0 || sound.masterVol <= 0) return;
          const now = sound.ctx.currentTime;
          const osc = sound.ctx.createOscillator(), gain = sound.ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(melody[note++ % melody.length], now);
          gain.gain.setValueAtTime(0.035, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
          osc.connect(gain); gain.connect(sound.bgmGain);
          osc.start(now); osc.stop(now + 0.17);
          osc.onended = () => { osc.disconnect(); gain.disconnect(); };
        }, 180);
        sound.bgmInterval = this._enrageTimer;
      } else {
        clearInterval(this._enrageTimer);
        this._enrageTimer = null;
        const resume = this._enrageResumeBgm && sound.bgmPlaying;
        sound.stopBGM();
        if (resume) sound.startBGM();
        this._enrageResumeBgm = false;
      }
    };

    proto.getRoomWeatherConfig = function (room) {
      const ch = room && Number(room.chapter || 1);
      if (this.isIslandRestored ? this.isIslandRestored(ch) : this.cutscenesSeen?.[`purification_${ch}`]) {
        return { type: "petal_breeze", label: "แสงทองและกลีบดอกไม้แห่งการฟื้นฟู", count: 36,
          primary: "#fbcfe8", secondary: "#fde68a", windX: 0.7, speedY: 0.5,
          hasMist: false, lightningChance: 0 };
      }
      return origWeather.apply(this, arguments);
    };

    proto.drawWeatherEffects = function () {
      if (this.weatherConfig?.type !== "petal_breeze") return origDrawWeather.apply(this, arguments);
      this.ctx.save();
      this.ctx.fillStyle = "rgba(253,230,138,0.08)";
      this.ctx.fillRect(0, 0, 960, 440);
      for (const p of this.weatherParticles || []) {
        this.ctx.fillStyle = p.color;
        this.ctx.fillRect(Math.round(p.x), Math.round(p.y), 4, 2);
        this.ctx.fillRect(Math.round(p.x) + 2, Math.round(p.y) + 2, 4, 2);
      }
      this.ctx.restore();
    };

    // Eight beats per island, locked to the score instead of the frame rate.
    const shotMs = 4800;
    const islandNames = ["เกาะการเกษตร", "เกาะพืชพรรณ", "เกาะฤดูกาล", "เกาะศัตรูพืช · สมดุลที่กลับคืน"];
    const returnLines = [
      ["ปีนี้ข้าวเต็มยุ้งเลย!", "เก็บเมล็ดไว้ปลูกรอบหน้าด้วยนะ"],
      ["ดูสิ ต้นที่เราปลูกออกดอกแล้ว", "ผึ้งกลับมากันทั้งฝูงเลย"],
      ["หิมะละลายแล้ว น้ำเต็มคลองเลย", "พรุ่งนี้ไปลงกล้ากันนะ"],
      ["เต่าทองช่วยดูแลสวนให้เรา", "คืนนี้กินข้าวด้วยกันนะ"]
    ];
    const memories = [
      "ดินที่เคยแตกระแหง เลี้ยงคนทั้งหมู่บ้านได้อีกครั้ง",
      "ต้นกล้าเล็ก ๆ ที่เราช่วยกันดูแล กลายเป็นร่มเงาให้ทุกคน",
      "เมื่อรู้จักรอฝนและเก็บน้ำไว้ใช้ ฤดูแล้งก็ผ่านไปได้",
      "ใต้แสงโคมคืนนี้ มีที่นั่งว่างรอเธออยู่เสมอ"
    ];
    let homecomingAudio;
    function loadHomecoming(sound) {
      if (!sound?.ctx?.decodeAudioData || !global.fetch) return null;
      if (!homecomingAudio) {
        homecomingAudio = global.fetch("/audio/homecoming.wav?v=1")
          .then(res => { if (!res.ok) throw Error("score unavailable"); return res.arrayBuffer(); })
          .then(data => sound.ctx.decodeAudioData(data))
          .catch(() => { homecomingAudio = null; return null; });
      }
      return homecomingAudio;
    }
    proto.prepareHomecoming = function () { loadHomecoming(this.sound); };

    function stopCue(scene) {
      const cue = scene.cue;
      if (!cue) return;
      scene.cue = null;
      const now = cue.context.currentTime;
      cue.gain.gain.cancelScheduledValues(now);
      cue.gain.gain.setTargetAtTime(0, now, .018);
      cue.source.stop(now + .09);
    }
    async function playCue(engine, scene) {
      const sound = engine.sound;
      if (!sound?.bgmGain || !sound.ctx || sound.masterVol === 0 || sound.bgmVol === 0) return;
      const track = await loadHomecoming(sound);
      if (!track || engine._restoration !== scene || scene.cue || document.hidden) return;
      const ac = sound.ctx;
      const time = Math.max(0, (performance.now()-scene.started)/1000);
      const duration = scene.durationMs/1000 - time;
      if (duration < .12 || ac.state === "closed") return;
      if (scene.resumeMusic && sound.bgmPlaying) sound.stopBGM();
      const source = ac.createBufferSource(), gain = ac.createGain();
      source.buffer = track;
      source.connect(gain); gain.connect(sound.bgmGain);
      const at = ac.currentTime;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(.82, at+.06);
      gain.gain.setValueAtTime(.82, at + Math.max(.07,duration-.48));
      gain.gain.linearRampToValueAtTime(0, at+duration);
      const cue = { source, gain, context: ac };
      scene.cue = cue;
      source.onended = () => {
        if (scene.cue === cue) scene.cue = null;
        source.disconnect(); gain.disconnect();
      };
      const offset = scene.chapter===4 ? 0 : (scene.chapter-1)*shotMs/1000;
      source.start(at, offset+time, duration);
    }

    function markShot(scene) {
      const i=scene.chapter===4 ? Math.min(3,Math.floor(scene.elapsed/shotMs)) : scene.chapter-1;
      const closing=scene.chapter===4 && scene.elapsed>=3.74*shotMs;
      if(scene.island!==i || scene.closing!==closing) {
        scene.island=i;
        scene.closing=closing;
        scene.title.textContent="0"+(i+1)+"   /   "+islandNames[i];
        scene.caption.textContent=closing ? "ยินดีต้อนรับกลับบ้าน  "+scene.hero : memories[i];
        scene.panel.classList.toggle("return-home",closing);
        scene.panel.setAttribute("data-island",String(i+1));
      }
      scene.meter.style.transform="scaleX("+Math.min(1,scene.elapsed/scene.durationMs)+")";
    }
    proto.startIslandRestoration = function (chapter, onComplete, replay = false) {
      if (this._restoration) return false;
      this._setBossEnrage(false);
      const reduced = Boolean(global.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
      const scene=this._restoration = { chapter, replay, onComplete, previousState:this.gameState,
        reduced, shotMs, durationMs:shotMs*(chapter===4?4:1), elapsed:0, cameraX:this.cameraX,
        lines:returnLines, hero:this.player?.name || "ผู้กล้า", art:new Map(),
        started:performance.now(), resumeMusic:Boolean(this.sound?.bgmPlaying) };
      scene.hiddenUI = ["hud-top","admin-quick-bar","hud-bottom-right","floating-tags-container",
        "hud-notification-banner","hud-view-mode-toast","dialogue-box","cutscene-hud-bar"].map(id => {
        const el=document.getElementById(id), visibility=el?.style.visibility;
        if(el)el.style.visibility="hidden";
        return {el,visibility};
      });
      this.gameState="ISLAND_RESTORATION";
      this.syncStoryFrame?.();
      this.clearHeldInputs?.();
      const panel=scene.panel=document.createElement("div");
      panel.id="hf-restoration-controls";
      function add(tag,cls) {
        const node=document.createElement(tag);
        node.className=cls;panel.appendChild(node);
        return node;
      }
      scene.title=add("div","hf-shot-title");
      scene.bubble=add("div","hf-town-line");scene.bubble.hidden=true;
      scene.caption=add("div","hf-shot-caption");
      scene.caption.id="hf-restoration-caption";scene.caption.setAttribute("aria-live","polite");
      scene.meter=add("div","hf-shot-meter");
      const skip=add("button","hf-shot-skip");
      skip.type="button";skip.textContent="ข้ามฉาก  [Esc]";
      skip.onclick=()=>this._finishIslandRestoration();
      (document.getElementById("ui-layer")||document.body).appendChild(panel);
      markShot(scene);
      this._restorationEscape=event=>{
        if(event.code!=="Escape")return;
        event.preventDefault();event.stopImmediatePropagation();
        this._finishIslandRestoration();
      };
      global.addEventListener("keydown",this._restorationEscape,true);
      scene.visibility=()=>{
        if(document.hidden){
          scene.pausedAt=performance.now();
          stopCue(scene);
        } else if(scene.pausedAt!=null){
          scene.started+=performance.now()-scene.pausedAt;
          scene.pausedAt=null;
          playCue(this,scene);
        }
      };
      if (this.sound && this.sound.masterVol !== 0 && this.sound.bgmVol !== 0 &&
          (!this.sound.ctx || this.sound.ctx.state === "suspended")) {
        try { this.sound.init?.(); } catch { /* Audio unavailable, keep the story playing. */ }
      }
      document.addEventListener?.("visibilitychange",scene.visibility);
      if (document.hidden) scene.pausedAt = scene.started;
      playCue(this,scene);
      return true;
    };

    proto._finishIslandRestoration = function (cancelled = false) {
      const scene = this._restoration;
      if (!scene) return;
      this._restoration = null;
      this.stopCharacterVoice?.();
      stopCue(scene);
      document.removeEventListener?.("visibilitychange",scene.visibility);
      scene.art.clear();
      if (!cancelled && scene.resumeMusic && this.sound && !this.sound.bgmPlaying) this.sound.startBGM();
      for (const { el, visibility } of scene.hiddenUI) if (el) el.style.visibility = visibility;
      document.getElementById("hf-restoration-controls")?.remove();
      global.removeEventListener("keydown", this._restorationEscape, true);
      this._restorationEscape = null;
      this.cameraX = scene.cameraX;
      this.gameState = scene.previousState;
      if (cancelled || scene.replay) return;
      this.cutscenesSeen = this.cutscenesSeen || {};
      for (let c = scene.chapter === 4 ? 1 : scene.chapter; c <= scene.chapter; c++) {
        this.cutscenesSeen[`purification_${c}`] = true;
      }
      if (typeof scene.onComplete === "function") scene.onComplete();
      if (typeof this.initRoomWeather === "function") this.initRoomWeather(this.WORLD_MAP[this.currentRoomId]);
      if (typeof this.saveCurrentSlot === "function") this.saveCurrentSlot();
      this._restorationReportPending = true;
    };

    proto.update = function () {
      if (this.touchControls) {
        const hide = this.gameState !== "PLAYING" || Boolean(this._judgeDemo);
        if (this.touchControls.hidden !== hide) this.touchControls.hidden = hide;
      }
      this._visualTick = (this._visualTick || 0) + 1;
      if (this._wowShake > 0) this._wowShake--;
      if (this._wowFx) this._wowFx = this._wowFx.filter(fx => ++fx.age < fx.life);
      const demoButton = document.getElementById("btn-judge-demo");
      if (demoButton && !this._judgeDemoBound) { demoButton.onclick = () => this.startJudgeDemoTour(); this._judgeDemoBound = true; }
      if (this._atlasUI && this.gameState !== "MAP") this._atlasUI.layer.style.display = "none";
      if (this._restoration) {
        const scene = this._restoration;
        if (scene.pausedAt != null) return;
        scene.elapsed=Math.min(scene.durationMs,Math.max(0,performance.now()-scene.started));
        markShot(scene);
        if (scene.elapsed >= scene.durationMs) this._finishIslandRestoration();
        return;
      }
      const battle = this.gameState === "BOSS_QUIZ" && this.isBossBattleMode;
      this._setBossEnrage(Boolean(battle && ((this.bossHp <= 40) ||
        this.currentQuestionIdx >= (this.activeQuizQuestions?.length || 10) - 3 || this.quizQuestionDurationSec === 5)));
      const res = origUpdate.apply(this, arguments);
      if (this._restorationReportPending && ["PLAYING", "CREDITS"].includes(this.gameState)) {
        this._restorationReportPending = false;
        this.toggleAssessmentModal(true);
      }
      return res;
    };

    proto.draw = function () {
      const ctx = this.ctx, scene = this._restoration;
      if (scene) {
        if(this._wowOverlay)this._wowOverlay.style.display="none";
        this.drawHomecoming?.(scene);
        return;
      }
      if (this.gameState === "MAP") { if (this._wowOverlay) this._wowOverlay.style.display = "none"; return; }
      ctx.save();
      if ((this._bossEnraged || this._wowShake > 0) && !(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
        const shake = Math.min(5, (this._wowShake || 0) * 0.25 + (this._bossEnraged ? 1 : 0));
        ctx.translate(Math.round(Math.sin(this._visualTick * 2.3) * shake), Math.round(Math.cos(this._visualTick * 1.7) * shake * 0.5));
      }
      const res = origDraw.apply(this, arguments);
      ctx.restore();
      this._drawBossImpacts();
      return res;
    };

    for (const [method, chapter] of [["triggerBossFleeAndUnlockChapter2", 1],
      ["triggerCh2BossFleeAndUnlockChapter3", 2], ["triggerCh3BossVictory", 3], ["triggerCh4BossVictory", 4]]) {
      const original = proto[method];
      proto[method] = function () {
        const args = arguments;
        if (this._judgeDemo) { this.advanceJudgeDemo(1); return; }
        return this.startIslandRestoration(chapter, () => {
          recordChapterBossClear(this, chapter, args[0], args[1], false);
          return original.apply(this, args);
        });
      };
    }

    proto.toggleAssessmentModal = function (forceShow) {
      const modal = document.getElementById("modal-assessment-report");
      if (!modal) return;
      const show = typeof forceShow === "boolean" ? forceShow : modal.classList.contains("hidden");
      if (show && this._assessmentResumeState === undefined) {
        this._assessmentResumeState = this.gameState;
        this.gameState = "ASSESSMENT_REPORT";
      }
      modal.style.zIndex = "10001";
      const res = origAssessmentModal.call(this, show);
      if (!show && this._assessmentResumeState !== undefined) {
        this.gameState = this._assessmentResumeState;
        this._assessmentResumeState = undefined;
      }
      return res;
    };

    proto.renderAssessmentReport = function () {
      const res = origReport.apply(this, arguments);
      const body = document.getElementById("assessment-report-body");
      if (!body) return res;
      const chapters = this._ensureAssessmentStats().chapters;
      let preTotal = 0, postTotal = 0, paired = 0;
      const cards = domains.map((name, i) => {
        const s = chapters[i + 1];
        const pre = Number.isFinite(s.preTest) ? Math.max(0, Math.min(10, s.preTest)) : null;
        const post = Number.isFinite(s.postTest) ? Math.max(0, Math.min(10, s.postTest)) : null;
        if (pre !== null && post !== null) { paired++; preTotal += pre; postTotal += post; }
        const bars = [["ก่อนเรียน", pre, "#38bdf8"], ["หลังเรียน", post, "#34d399"]].map(([label, value, color]) =>
          `<div>${label}: ${value === null ? "ยังไม่มีผล" : `${value}/10`}<div style="height:12px;background:#1e293b;margin:4px 0 10px"><div role="meter" aria-label="${name} ${label}" aria-valuemin="0" aria-valuemax="10" ${value === null ? "" : `aria-valuenow="${value}"`} style="height:100%;width:${(value || 0) * 10}%;background:${color}"></div></div></div>`).join("");
        const gain = pre !== null && post !== null ? (post - pre) * 10 : null;
        return `<section style="border:1px solid #475569;padding:12px;border-radius:8px"><b>${name}</b>${bars}<small>${gain === null ? "รอผลทดสอบทั้งสองครั้ง" : `เปลี่ยนแปลง ${gain >= 0 ? "+" : ""}${gain} จุดเปอร์เซ็นต์`}</small></section>`;
      }).join("");
      const gain = paired ? Math.round((postTotal - preTotal) * 10 / paired) : null;
      body.insertAdjacentHTML("beforeend", `<h3>ใบสรุปพัฒนาการเรียนรู้ 4 ทักษะ</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px">${cards}</div><p>${paired ? `ค่าเฉลี่ยจาก ${paired}/4 บทที่มีผลครบ: ก่อนเรียน ${Math.round(preTotal * 10 / paired)}% → หลังเรียน ${Math.round(postTotal * 10 / paired)}% (${gain >= 0 ? "+" : ""}${gain} จุดเปอร์เซ็นต์)` : "ยังไม่มีบทที่มีผลก่อนเรียนและหลังเรียนครบคู่"}</p><p>ใช้คะแนนหลังเรียนที่ดีที่สุดตามระบบบันทึกเดิม</p>`);
      return res;
    };

    proto.renderStoryJournal = function () {
      const res = origJournal.apply(this, arguments);
      const root = document.getElementById("story-journal-content");
      if (!this.isPracticeSession?.() && root?.querySelectorAll) {
        const nodes = this.getWorldMapNodes();
        for (const button of root.querySelectorAll(".sj-stage-jump-btn")) {
          const node = nodes.find(n => n.id === button.dataset.room);
          button.disabled = !node || !this.getWorldMapStageState(node).accessible;
        }
      }
      if (!root || document.getElementById("hf-restoration-replays")) return res;
      const practice = Boolean(this.isPracticeSession?.());
      if (practice || this.cutscenesSeen?.purification_4) this.prepareHomecoming();
      const card = document.createElement("div"); card.id = "hf-restoration-replays";
      const demo = document.createElement("button"); demo.type = "button"; demo.className = "retro-btn-sm";
      demo.textContent = "🎤 Judge Demo Tour";
      demo.onclick = () => { this.toggleStoryJournal(false); this.startJudgeDemoTour(); };
      if (practice) card.appendChild(demo);
      for (let c = 1; c <= 4; c++) {
        if (!this.cutscenesSeen?.[`purification_${c}`] && !(practice && c === 4)) continue;
        const button = document.createElement("button"); button.className = "retro-btn-sm";
        button.textContent = c === 4 ? "ชมฉากจบ · บ้านที่เราปลูก" : `ชมการฟื้นฟูเกาะ ${c}`;
        button.onclick = () => {
          document.getElementById("modal-story-journal")?.classList.add("hidden");
          this.startIslandRestoration(c, null, true);
        };
        card.appendChild(button);
      }
      if (card.children.length) root.appendChild(card);
      return res;
    };

    for (const method of ["returnToMainMenu", "resetGameProgressState", "destroy", "continueGameInSlot"]) {
      const original = proto[method];
      proto[method] = function () {
        const preSaved = method === "continueGameInSlot" && typeof this.getSlotData === "function"
          ? this.getSlotData(arguments[0])
          : null;
        this._endChapterTitle?.(true);
        this._endStoryTurns=null;
        this._storyBoss=false;
        this._storyFrame="";
        document.getElementById("ui-layer")?.classList.remove("hf-story-frame");
        document.getElementById("hf-story-bar")?.classList.add("hidden");
        this._closeMasteryChoice?.();
        this._ecosystem = null;
        if (this._judgeDemo) this.stopJudgeDemoTour();
        for (const { el, visibility } of this._atlasHiddenUI || []) if (el) el.style.visibility = visibility;
        this._atlasHiddenUI = null;
        this._wowFx = []; this._wowShake = 0;
        this._hitStopUntil = 0; this._renderSnapshot = null;
        if (this._wowOverlay) this._wowOverlay.style.display = "none";
        if (this._atlasUI) this._atlasUI.layer.style.display = "none";
        if (method === "destroy") {
          this._atlasUI?.layer.remove(); this._atlasUI = null;
          this._wowOverlay?.remove(); this._wowOverlay = null;
          this._atlasArt?.clear();
          this._atlasNodes = this._atlasNodesSource = null;
          const button = document.getElementById("btn-judge-demo"); if (button) button.onclick = null;
        }
        this._finishIslandRestoration(true);
        this._restorationReportPending = false;
        this._assessmentResumeState = undefined;
        document.getElementById("modal-assessment-report")?.classList.add("hidden");
        this._setBossEnrage(false);
        if (method === "returnToMainMenu" || method === "destroy") {
          if (this.sound) this.sound.stopBGM();
          if (this.stopCh1MinigameLoop) this.stopCh1MinigameLoop();
          if (this.stopCh2MinigameLoop) this.stopCh2MinigameLoop();
        }
        // Inner extensions restore fields in stages. Never publish a half-restored slot.
        let res;
        const wasRestoring = this._restoringSlot;
        this._restoringSlot = wasRestoring || (method === "continueGameInSlot" && !!preSaved);
        try { res = original.apply(this, arguments); }
        finally { this._restoringSlot = wasRestoring; }
        if (method === "resetGameProgressState") {
          this.bossResetPending = null;
          this.earnedPoints = {};
          this.chapterRecords = { 1: null, 2: null, 3: null, 4: null };
          if (this.minigamesCompleted) {
            this.minigamesCompleted.ch1_boss = false;
            this.minigamesCompleted.ch2_boss = false;
            this.minigamesCompleted.ch3_boss = false;
            this.minigamesCompleted.ch4_boss = false;
          }
        }
        if (method === "continueGameInSlot") {
          if (preSaved) {
            this.minigamesCompleted = this.minigamesCompleted || {};
            for (const k of ["ch1_boss", "ch2_boss", "ch3_boss", "ch4_boss"]) {
              if (preSaved.minigamesCompleted?.[k] === true) this.minigamesCompleted[k] = true;
            }
            this.cutscenesSeen = Object.assign({}, this.cutscenesSeen || {}, preSaved.cutscenesSeen || {});
            this.chapterRecords = Object.assign({ 1: null, 2: null, 3: null, 4: null }, preSaved.chapterRecords || {});
            this.earnedPoints = Object.fromEntries(Object.entries(preSaved.earnedPoints || {}).filter(
              ([key, points]) => /^ch[1-4]_(?:[1-9]|10|boss)$/.test(key) && Number.isInteger(points) && points > 0 && points <= 1000
            ));
            const pending = preSaved.bossResetPending;
            if ([1, 2, 3, 4].includes(pending)) this.resetChapterToStart(pending);
            else this.saveCurrentSlot();
          }
          if (this.initRoomWeather) {
            this.initRoomWeather(this.WORLD_MAP[this.currentRoomId]);
          }
        }
        return res;
      };
    }
    global.__HF_PRESENTATION_APPLIED__ = true;
  }
  (function wait() {
    if (global.TerraQuestSuperEngine && global.__HF_PROLOGUE_PACK_APPLIED__ && global.__HF_CH34_APPLIED__ &&
        global.__HF_BOSS_ART_APPLIED__ && global.__HF_GRAPHICS_UPGRADE_APPLIED__) apply(global.TerraQuestSuperEngine);
    else setTimeout(wait, 20);
  })();
})(typeof window !== "undefined" ? window : globalThis);
