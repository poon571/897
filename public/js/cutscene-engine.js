/* ==============================================================================
   HARVEST FRONTIER — PHASE 4: REUSABLE CUTSCENE SYSTEM (v2.7.0)
   Clean lifecycle (preparing/playing/finishing/completed/skipped/cancelled),
   Thai grapheme-cluster typewriter dialogue, single-shot endpoints, save-safe
   cutscenesSeen flags, and Story Journal non-mutating Replay support.
   ============================================================================== */
(function (global) {
  "use strict";
  if (global.__HF_CUTSCENE_ENGINE_APPLIED__) return;

  function splitThaiGraphemes(text) {
    const str = String(text || "");
    if (!str) return [""];
    if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
      try {
        const seg = new Intl.Segmenter("th", { granularity: "grapheme" });
        return Array.from(seg.segment(str), (s) => s.segment);
      } catch (e) {}
    }
    // Fallback combining-mark grouping for Thai vowels & tone marks
    const clusters = [];
    const combiningRe = /[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E\u0300-\u036F]/;
    for (const ch of str) {
      if (clusters.length > 0 && combiningRe.test(ch)) {
        clusters[clusters.length - 1] += ch;
      } else {
        clusters.push(ch);
      }
    }
    return clusters;
  }

  function prefersReducedMotion() {
    return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function ensureCutsceneDOM() {
    if (typeof document === "undefined" || typeof document.getElementById !== "function") return null;
    let bar = document.getElementById("cutscene-hud-bar");
    if (bar) return bar;
    const uiLayer = document.getElementById("ui-layer") || document.body;
    if (!uiLayer || typeof document.createElement !== "function" || typeof uiLayer.appendChild !== "function") return null;

    bar = document.createElement("div");
    bar.id = "cutscene-hud-bar";
    bar.className = "cutscene-hud-bar hidden";
    bar.innerHTML =
      `<div class="cutscene-letterbox cutscene-letterbox-top" aria-hidden="true"></div>` +
      `<div class="cutscene-letterbox cutscene-letterbox-bottom" aria-hidden="true"></div>` +
      `<div class="cutscene-controls-bar">` +
      `  <span id="cutscene-scene-tag" class="cutscene-scene-tag">บันทึกการเดินทาง</span>` +
      `  <button id="btn-cutscene-skip" type="button" class="cutscene-skip-btn" title="ข้ามฉากคัตซีน [Esc]">ข้ามฉาก  [Esc]</button>` +
      `</div>`;
    uiLayer.appendChild(bar);
    return bar;
  }

  function buildSceneCatalog(engine, ctxData) {
    const heroName = (engine.player && engine.player.name) || "ผู้กล้า";
    const startX = (engine.player && typeof engine.player.x === "number") ? engine.player.x : 150;
    const score = (ctxData && typeof ctxData.score === "number") ? ctxData.score : 8;
    const grade = (ctxData && ctxData.grade) ? ctxData.grade : (score === 10 ? "S (สมบูรณ์แบบ)" : score >= 8 ? "A (ยอดเยี่ยม)" : "B (ผ่านเกณฑ์)");

    return {
      ch1_intro: {
        id: "ch1_intro",
        title: "01   /   เมล็ดพันธุ์ในกระเป๋า",
        roomId: "holy_chapel",
        commands: [
          { type: "fade", alpha: 0.9, durationMs: 280 },
          { type: "wait", ms: 160 },
          { type: "camera", x: 180, speed: 5 },
          { type: "fade", alpha: 0, durationMs: 380 },
          { type: "moveActor", target: "player", x: Math.min(460, Math.max(240, startX + 110)), speed: 3.5 },
          { type: "face", target: "player", facingRight: true },
          { type: "anim", target: "player", state: "interact", duration: 18 },
          {
            type: "dialogue",
            speaker: heroName,
            icon: "🌱",
            lines: [
              "ในกระเป๋าฉันมีเมล็ดข้าวอยู่กำมือเดียว… ถ้าดินตรงนี้ยังมีชีวิต เราน่าจะเริ่มต้นใหม่ได้",
              "ควันไฟตรงท้ายทุ่งนั่นคงเป็นบ้านคน ลองไปถามปราชญ์ประจำด่านว่าควรเตรียมดินยังไงดีกว่า"
            ]
          },
          { type: "camera", x: 0, speed: 6 }
        ]
      },
      ch1_boss_intro: {
        id: "ch1_boss_intro",
        title: "01   /   ผู้เฝ้าคัมภีร์",
        roomId: "boss_ruins",
        commands: [
          { type: "camera", x: 380, speed: 7 },
          { type: "face", target: "player", facingRight: true },
          { type: "sfx", method: "playWrong" },
          { type: "anim", target: "boss", state: "cast", duration: 36 },
          {
            type: "dialogue",
            speaker: "ปีศาจแห่งความไม่รู้ (The Demon of Ignorance)",
            icon: "👹",
            lines: [
              "ข้าเฝ้าคัมภีร์เล่มนี้มานานเท่าที่ผืนดินเบื้องล่างแห้งแล้ง",
              "ชาวบ้านเคยเชื่อว่าแค่หว่านเมล็ดลงไป ฝนก็จะจัดการทุกอย่างเอง แล้วดูทุ่งของพวกเขาตอนนี้สิ",
              "เจ้าผ่านมาสิบด่านแล้ว ลองบอกข้าทีว่าชาวนาจะทำอย่างไรให้ดินกลับมาเลี้ยงคนได้",
              "สิบคำถาม ตอบถูกอย่างน้อยหกข้อ แล้วข้าจะคืนคัมภีร์ให้หมู่บ้าน"
            ]
          }
        ]
      },
      ch1_boss_victory: {
        id: "ch1_boss_victory",
        title: "01   /   เมื่อดินหายใจอีกครั้ง",
        roomId: "boss_ruins",
        commands: [
          { type: "camera", x: 350, speed: 7 },
          { type: "sfx", method: "playVictory" },
          { type: "anim", target: "boss", state: "defeat", duration: 60 },
          {
            type: "dialogue",
            speaker: "ปีศาจแห่งความไม่รู้ (The Demon of Ignorance)",
            icon: "👹",
            lines: [
              `เจ้าตอบถูก ${score} จาก 10 ข้อ ได้เกรด ${grade}… ข้ายอมรับว่าคัมภีร์เล่มนี้อยู่ในมือเจ้าจะมีประโยชน์กว่า`,
              "ฟังสิ… น้ำไหลเข้าร่องนาแล้ว เสียงนั้นหายไปจากที่นี่นานเหลือเกิน",
              "แต่ต้นไม้บนเกาะพืชพรรณยังถูกเถาวัลย์ทมิฬรัดไว้ ถ้าเจ้าอยากช่วยพวกเขา จงผ่านประตูทางขวาไป"
            ]
          }
        ]
      }
    };
  }

  function applyCutsceneEngine(Engine) {
    if (global.__HF_CUTSCENE_ENGINE_APPLIED__) return;
    const proto = Engine.prototype;

    const origResetProgress = proto.resetGameProgressState;
    const origSaveSlot = proto.saveCurrentSlot;
    const origContinueSlot = proto.continueGameInSlot;
    const origFinishCustom = proto.finishCustomizationAndPlay;
    const origStartBossConfrontation = proto.startBossConfrontation;
    const origFinishQuizSession = proto.finishQuizSession;
    const origOpenDialogue = proto.openDialogue;
    const origCloseDialogue = proto.closeDialogue;
    const origUpdate = proto.update;
    const origDraw = proto.draw;
    const origRenderStoryJournal = proto.renderStoryJournal;
    const origReturnToMenu = proto.returnToMainMenu;
    const origDestroy = proto.destroy;

    proto._initCutsceneDirector = function () {
      if (!this.cutscenesSeen) this.cutscenesSeen = {};
      if (!this.cutsceneDirector) {
        this.cutsceneDirector = {
          status: "idle", // idle | preparing | playing | finishing
          outcome: null,  // completed | skipped | cancelled | failed
          sceneId: null,
          commands: [],
          cmdIdx: 0,
          waitMs: 0,
          fadeAlpha: 0,
          fadeStart: 0,
          fadeTarget: 0,
          fadeElapsed: 0,
          fadeDuration: 0,
          isReplay: false,
          snapshot: null,
          onDone: null,
          endpointCalled: false
        };
      }
      if (!this._dialogueTypeState) {
        this._dialogueTypeState = {
          clusters: [],
          shownCount: 0,
          fullText: "",
          finished: true,
          tickAccum: 0
        };
      }
      const bar = ensureCutsceneDOM();
      if (bar && !bar._csBound) {
        bar._csBound = true;
        const skipBtn = document.getElementById("btn-cutscene-skip");
        if (skipBtn) {
          skipBtn.addEventListener("click", () => this.skipActiveCutscene());
        }
      }
    };

    proto._setTypewriterLine = function (text) {
      if (!this._dialogueTypeState) this._initCutsceneDirector();
      const raw = String(text || "");
      this.playCharacterLine?.(raw, this._voiceSpeaker);
      const clusters = splitThaiGraphemes(raw);
      const instant = prefersReducedMotion() || clusters.length <= 2;
      this._dialogueTypeState = {
        clusters,
        shownCount: instant ? clusters.length : 1,
        fullText: raw,
        finished: instant,
        tickAccum: 0
      };
      if (typeof document !== "undefined") {
        const textEl = document.getElementById("dialogue-text-stream");
        if (textEl) {
          textEl.innerText = instant ? raw : (clusters[0] || "");
        }
      }
    };

    proto._tickDialogueTypewriter = function (dtMs) {
      const ts = this._dialogueTypeState;
      if (!ts || ts.finished) return;
      ts.tickAccum += dtMs || 16.67;
      // 24 clusters/sec for brisk readable Thai text
      const step = Math.floor(ts.tickAccum / 28);
      if (step <= 0) return;
      ts.tickAccum -= step * 28;
      ts.shownCount = Math.min(ts.clusters.length, ts.shownCount + step);
      if (ts.shownCount >= ts.clusters.length) {
        ts.finished = true;
      }
      if (typeof document !== "undefined") {
        const textEl = document.getElementById("dialogue-text-stream");
        if (textEl) {
          textEl.innerText = ts.finished ? ts.fullText : ts.clusters.slice(0, ts.shownCount).join("");
        }
      }
    };

    proto.openDialogue = function (speaker, text, icon) {
      this._initCutsceneDirector();
      const res = typeof origOpenDialogue === "function" ? origOpenDialogue.apply(this, arguments) : undefined;
      this._voiceSpeaker = speaker;
      const hero=speaker===this.player?.name || speaker==="ผู้กล้า";
      this._storyBoss=!hero && /จอมมาร|ราชัน|อสูร|ปีศาจ|บอส/.test(speaker||"");
      const portrait=document.getElementById("hf-speaker-art");
      const face=portrait?.getContext?.("2d");
      if(face){
        const ch=this._prologueState?.active ? this._prologueState.chapter : this.WORLD_MAP?.[this.currentRoomId]?.chapter || 1;
        const method=["drawDemonSprite","drawFloraArchfiendSprite","drawSeasonArchfiendSprite","drawOverlordFinalBossSprite"][ch-1];
        face.clearRect(0,0,112,112);
        face.imageSmoothingEnabled=false;
        portrait.hidden=true;
        if(hero && global.HFCharacterFrame){
          const sprite=global.HFCharacterFrame({gender:this.player?.gender,custom:this.player?.custom||{}});
          if(sprite){face.drawImage(sprite,12,7,42,42,0,0,112,112);portrait.hidden=false;}
        }else if(this._storyBoss && this[method]){
          // Use a separate motion clock so a portrait cannot restart a combat pose.
          const actor=Object.create(this);
          actor._bossArtMotion=new Map();
          actor._bossArtClock=null;
          actor.settings={particles:false};
          actor.bossHitTimer=actor.bossCastTimer=actor.bossDefeatAnim=0;
          actor[method](face,-4,24,120,180,"idle",0,true);
          portrait.hidden=false;
        }
      }
      if (this.dialogueLines && this.dialogueLines.length > 0) {
        this._setTypewriterLine(this.dialogueLines[0]);
      }
      return res;
    };

    proto.closeDialogue = function () {
      this._initCutsceneDirector();
      // First press completes current typing line instead of skipping ahead!
      if (this._dialogueTypeState && !this._dialogueTypeState.finished) {
        this._dialogueTypeState.shownCount = this._dialogueTypeState.clusters.length;
        this._dialogueTypeState.finished = true;
        if (typeof document !== "undefined") {
          const textEl = document.getElementById("dialogue-text-stream");
          if (textEl) textEl.innerText = this._dialogueTypeState.fullText;
        }
        return;
      }

      this.stopCharacterVoice?.();
      const prevIdx = this.dialogueIndex || 0;
      const linesLen = Array.isArray(this.dialogueLines) ? this.dialogueLines.length : 0;
      const advancingToNextLine = prevIdx + 1 < linesLen;

      const res = typeof origCloseDialogue === "function" ? origCloseDialogue.apply(this, arguments) : undefined;

      if (advancingToNextLine && this.dialogueLines && this.dialogueLines[this.dialogueIndex]) {
        this._setTypewriterLine(this.dialogueLines[this.dialogueIndex]);
      }
      return res;
    };

    proto.startCutsceneScene = function (sceneId, opts = {}) {
      this._initCutsceneDirector();
      const cd = this.cutsceneDirector;
      if (cd.status === "preparing" || cd.status === "playing" || cd.status === "finishing") {
        return false; // Prevent overlapping scenes
      }

      const catalog = buildSceneCatalog(this, opts.data);
      const spec = catalog[sceneId];
      if (!spec) {
        cd.status = "idle";
        cd.outcome = "failed";
        return false;
      }

      cd.status = "preparing";
      cd.outcome = null;
      cd.sceneId = sceneId;
      cd.commands = spec.commands.map((c) => ({ ...c }));
      cd.cmdIdx = -1;
      cd.waitMs = 0;
      cd.fadeAlpha = 0;
      cd.fadeDuration = 0;
      cd.isReplay = Boolean(opts.isReplay);
      cd.onDone = typeof opts.onComplete === "function" ? opts.onComplete : null;
      cd.endpointCalled = false;

      // Clear held keys immediately
      if (this.keys) {
        Object.keys(this.keys).forEach((k) => { this.keys[k] = false; });
      }
      if (this.player) {
        this.player.vx = 0;
        this.player.dx = 0;
      }

      // Snapshot player/camera/room for clean non-mutating Replay
      cd.snapshot = {
        gameState: this.gameState === "CUTSCENE" ? "PLAYING" : this.gameState,
        currentRoomId: this.currentRoomId,
        playerX: this.player ? this.player.x : 150,
        playerY: this.player ? this.player.y : 392,
        facingRight: this.player ? this.player.facingRight : true,
        cameraX: this.cameraX || 0,
        bossDefeatAnim: this.bossDefeatAnim || 0,
        bossCastTimer: this.bossCastTimer || 0
      };

      if (opts.isReplay && spec.roomId && this.currentRoomId !== spec.roomId && typeof this.loadRoom === "function") {
        this.loadRoom(spec.roomId);
      }

      if (typeof document !== "undefined") {
        const bar = document.getElementById("cutscene-hud-bar");
        const tag = document.getElementById("cutscene-scene-tag");
        if (tag) tag.innerText = spec.title;
        if (bar) bar.classList.remove("hidden");
      }

      this.gameState = "CUTSCENE";
      this.resumeState = "CUTSCENE";
      cd.status = "playing";
      this._stepCutsceneDirector();
      return true;
    };

    proto._stepCutsceneDirector = function () {
      const cd = this.cutsceneDirector;
      if (!cd || cd.status !== "playing") return;

      cd.cmdIdx++;
      if (cd.cmdIdx >= cd.commands.length) {
        this._finishCutsceneDirector("completed");
        return;
      }

      const cmd = cd.commands[cd.cmdIdx];
      cd.waitMs = 0;

      if (cmd.type === "fade") {
        cd.fadeStart = cd.fadeAlpha;
        cd.fadeTarget = typeof cmd.alpha === "number" ? cmd.alpha : 0;
        cd.fadeElapsed = 0;
        cd.fadeDuration = prefersReducedMotion() ? 0 : Math.max(0, cmd.durationMs || 250);
        if (cd.fadeDuration === 0) {
          cd.fadeAlpha = cd.fadeTarget;
          this._stepCutsceneDirector();
        }
      } else if (cmd.type === "wait") {
        cd.waitMs = prefersReducedMotion() ? Math.min(80, cmd.ms || 0) : Math.max(0, cmd.ms || 0);
        if (cd.waitMs === 0) this._stepCutsceneDirector();
      } else if (cmd.type === "camera") {
        if (prefersReducedMotion()) {
          this.cameraX = Math.max(0, Math.round(cmd.x || 0));
          this._stepCutsceneDirector();
        } else {
          cd.camStart = this.cameraX || 0;
          cd.targetCamX = Math.max(0, Math.round(cmd.x || 0));
          cd.panMs = Math.min(1200,Math.max(480, Math.abs(cd.targetCamX-cd.camStart)*16.67/(cmd.speed||5)));
          cd.panTime = 0;
        }
      } else if (cmd.type === "moveActor") {
        if (cmd.target === "player" && this.player) {
          if (prefersReducedMotion()) {
            this.player.x = cmd.x;
            this.player.state = "idle";
            this._stepCutsceneDirector();
          } else {
            cd.actorTargetX = cmd.x;
            cd.actorSpeed = cmd.speed || 3;
          }
        } else {
          this._stepCutsceneDirector();
        }
      } else if (cmd.type === "face") {
        if (cmd.target === "player" && this.player) {
          this.player.facingRight = cmd.facingRight !== false;
        }
        this._stepCutsceneDirector();
      } else if (cmd.type === "anim") {
        if (cmd.target === "player" && this.player) {
          this.player._interactTimer = cmd.duration || 18;
        } else if (cmd.target === "boss") {
          if (cmd.state === "cast") this.bossCastTimer = cmd.duration || 36;
          if (cmd.state === "defeat") this.bossDefeatAnim = cmd.duration || 60;
        }
        this._stepCutsceneDirector();
      } else if (cmd.type === "sfx") {
        if (this.sound && cmd.method && typeof this.sound[cmd.method] === "function") {
          this.sound[cmd.method]();
        }
        this._stepCutsceneDirector();
      } else if (cmd.type === "dialogue") {
        this.resumeState = "CUTSCENE";
        this.onDialogueEnd = () => {
          this.onDialogueEnd = null;
          if (cd.status === "playing") {
            this.gameState = "CUTSCENE";
            this._stepCutsceneDirector();
          }
        };
        this.openDialogue(cmd.speaker, cmd.lines, cmd.icon);
      } else if (cmd.type === "confirm") {
        this._stepCutsceneDirector();
      } else {
        this._stepCutsceneDirector();
      }
    };

    proto._tickCutsceneDirector = function (dtMs) {
      const cd = this.cutsceneDirector;
      if (!cd || cd.status !== "playing") return;
      const cmd = cd.commands[cd.cmdIdx];
      if (!cmd) return;

      if (cmd.type === "fade") {
        cd.fadeElapsed += dtMs;
        const p = cd.fadeDuration > 0 ? Math.min(1, cd.fadeElapsed / cd.fadeDuration) : 1;
        cd.fadeAlpha = cd.fadeStart + (cd.fadeTarget - cd.fadeStart) * p;
        if (p >= 1) this._stepCutsceneDirector();
      } else if (cmd.type === "wait") {
        cd.waitMs -= dtMs;
        if (cd.waitMs <= 0) this._stepCutsceneDirector();
      } else if (cmd.type === "camera") {
        cd.panTime += dtMs;
        const t=Math.min(1,cd.panTime/cd.panMs);
        this.cameraX=cd.camStart+(cd.targetCamX-cd.camStart)*t*t*(3-2*t);
        if(t===1)this._stepCutsceneDirector();
      } else if (cmd.type === "moveActor" && this.player) {
        const diff = cd.actorTargetX - this.player.x;
        const step = (cd.actorSpeed || 3) * (dtMs / 16.67);
        if (Math.abs(diff) <= step) {
          this.player.x = cd.actorTargetX;
          this.player.state = "idle";
          this._stepCutsceneDirector();
        } else {
          this.player.state = "walk";
          this.player.facingRight = diff > 0;
          this.player.x += Math.sign(diff) * step;
          this.player.frameCount = (this.player.frameCount || 0) + 1;
        }
      }
    };

    proto._finishCutsceneDirector = function (outcome) {
      const cd = this.cutsceneDirector;
      if (!cd || cd.status === "idle" || cd.status === "finishing") return;
      this.stopCharacterVoice?.();
      cd.status = "finishing";
      cd.outcome = outcome;
      cd.fadeAlpha = 0;

      this.onDialogueEnd = null;
      this.dialogueLines = [];
      this.dialogueIndex = 0;
      if (this._dialogueTypeState) this._dialogueTypeState.finished = true;

      if (typeof document !== "undefined") {
        const bar = document.getElementById("cutscene-hud-bar");
        if (bar) bar.classList.add("hidden");
        const boxEl = document.getElementById("dialogue-box");
        if (boxEl) boxEl.classList.add("hidden");
      }

      if (this.player) {
        this.player.state = "idle";
        this.player.vx = 0;
        this.player.dx = 0;
      }
      if (this.keys) {
        Object.keys(this.keys).forEach((k) => { this.keys[k] = false; });
      }

      const wasReplay = cd.isReplay;
      const snap = cd.snapshot;
      const sceneId = cd.sceneId;
      const onDone = cd.onDone;
      const alreadyCalled = cd.endpointCalled;
      cd.onDone = null;
      cd.commands = [];
      cd.sceneId = null;

      if (wasReplay && snap) {
        if (snap.currentRoomId && this.currentRoomId !== snap.currentRoomId && typeof this.loadRoom === "function") {
          this.loadRoom(snap.currentRoomId);
        }
        if (this.player) {
          this.player.x = snap.playerX;
          this.player.y = snap.playerY;
          this.player.facingRight = snap.facingRight;
          this.player.state = "idle";
        }
        this.cameraX = snap.cameraX;
        this.bossDefeatAnim = snap.bossDefeatAnim || 0;
        this.bossCastTimer = snap.bossCastTimer || 0;
        this.resumeState = "PLAYING";
        this.gameState = snap.gameState && snap.gameState !== "CUTSCENE" ? snap.gameState : "PLAYING";
        cd.status = "idle";
        if (outcome === "skipped" && typeof this.showToastFeedback === "function") {
          this.showToastFeedback("⏭️ จบการรับชมคัตซีนย้อนหลังแล้ว", "info");
        }
        return;
      }

      if (outcome !== "cancelled" && sceneId) {
        this.cutscenesSeen = this.cutscenesSeen || {};
        this.cutscenesSeen[sceneId] = true;
        if (typeof this.saveCurrentSlot === "function") this.saveCurrentSlot();
      }

      this.resumeState = "PLAYING";
      this.gameState = "PLAYING";
      cd.status = "idle";

      if (outcome !== "cancelled" && !alreadyCalled && typeof onDone === "function") {
        cd.endpointCalled = true;
        onDone(outcome);
      }
    };

    proto.skipActiveCutscene = function () {
      this._initCutsceneDirector();
      const cd = this.cutsceneDirector;
      if (cd.status === "playing" || cd.status === "preparing") {
        this._finishCutsceneDirector("skipped");
      }
    };

    proto.cancelActiveCutscene = function () {
      this._initCutsceneDirector();
      const cd = this.cutsceneDirector;
      if (cd.status === "playing" || cd.status === "preparing") {
        this._finishCutsceneDirector("cancelled");
      }
    };

    // Hook into main loop cleanly without adding a second RAF
    proto.update = function () {
      this._initCutsceneDirector();
      this._tickDialogueTypewriter(this._frameDtMs || 16.67);

      const cd = this.cutsceneDirector;
      if ((this.gameState === "CUTSCENE" || (this.gameState === "DIALOGUE" && this.resumeState === "CUTSCENE")) && cd && cd.status === "playing") {
        if ((this.bossCastTimer || 0) > 0) this.bossCastTimer--;
        if ((this.bossDefeatAnim || 0) > 0) this.bossDefeatAnim--;
        if (this.player && (this.player._interactTimer || 0) > 0) this.player._interactTimer--;
        if (this.keys) Object.keys(this.keys).forEach((k) => { this.keys[k] = false; });
        if (this.gameState === "CUTSCENE") {
          this._tickCutsceneDirector(this._frameDtMs || 16.67);
        }
        return;
      }
      if (typeof origUpdate === "function") return origUpdate.apply(this, arguments);
    };

    proto.draw = function () {
      const res = typeof origDraw === "function" ? origDraw.apply(this, arguments) : undefined;
      const cd = this.cutsceneDirector;
      if (this.ctx && cd && cd.status === "playing" && cd.fadeAlpha > 0.01) {
        this.ctx.save();
        this.ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(1, Math.max(0, cd.fadeAlpha))})`;
        this.ctx.fillRect(0, 0, 960, 540);
        this.ctx.restore();
      }
      return res;
    };

    // Real Scene Integrations
    proto.finishCustomizationAndPlay = function () {
      const res = typeof origFinishCustom === "function" ? origFinishCustom.apply(this, arguments) : undefined;
      this._initCutsceneDirector();
      if (!this.cutscenesSeen.ch1_intro && this.currentRoomId === "holy_chapel") {
        this.startCutsceneScene("ch1_intro", { isReplay: false });
      }
      return res;
    };

    proto.startBossConfrontation = function () {
      this._initCutsceneDirector();
      if (this.gameState === "BOSS_QUIZ" || this.gameState === "DIALOGUE" || this.gameState === "CUTSCENE") return;
      this.startCutsceneScene("ch1_boss_intro", {
        isReplay: false,
        onComplete: () => {
          this.startBossBattle();
        }
      });
    };

    proto.finishQuizSession = function () {
      this._initCutsceneDirector();
      const score = this.bossQuizScore || 0;
      const isCh1BossWin = this.isBossBattleMode && (this.activeBossChapter || 1) === 1 && score >= 6;
      if (!isCh1BossWin) {
        if (typeof origFinishQuizSession === "function") return origFinishQuizSession.apply(this, arguments);
        return;
      }

      const modal = typeof document !== "undefined" ? document.getElementById("modal-boss-quiz") : null;
      if (modal) modal.classList.add("hidden");
      const grade = score === 10 ? "S (สมบูรณ์แบบ)" : score >= 8 ? "A (ยอดเยี่ยม)" : "B (ผ่านเกณฑ์)";
      if (this.sound && typeof this.sound.playVictory === "function") this.sound.playVictory();

      let endpointRan = false;
      this.startCutsceneScene("ch1_boss_victory", {
        isReplay: false,
        data: { score, grade },
        onComplete: () => {
          if (endpointRan) return;
          endpointRan = true;
          this.triggerBossFleeAndUnlockChapter2(score, grade);
        }
      });
    };

    // Story Journal Replay Panel (non-mutating)
    proto.renderStoryJournal = function () {
      const res = typeof origRenderStoryJournal === "function" ? origRenderStoryJournal.apply(this, arguments) : undefined;
      if (typeof document === "undefined") return res;
      const container = document.getElementById("story-journal-content");
      if (!container || document.getElementById("sj-cutscene-replay-card")) return res;

      const card = document.createElement("div");
      card.id = "sj-cutscene-replay-card";
      card.style.cssText = "background: rgba(16, 42, 34, 0.85); border: 1px solid #ffd166; border-radius: 10px; padding: 12px 16px;";
      card.innerHTML =
        `<div style="font-weight: 800; color: #ffd166; font-size: 14.5px; margin-bottom: 8px;">🎬 ชมฉากคัตซีนเนื้อเรื่องย้อนหลัง (Replay — ไม่เปลี่ยนความคืบหน้า)</div>` +
        `<div style="display: flex; gap: 8px; flex-wrap: wrap;">` +
        `  <button type="button" class="retro-btn-sm" data-replay-cs="ch1_intro" style="background: linear-gradient(180deg, #1b4d3e, #0f3026); border-color: #52b788; padding: 7px 12px;">🌱 1. เปิดฉากบทที่ 1</button>` +
        `  <button type="button" class="retro-btn-sm" data-replay-cs="ch1_boss_intro" style="background: linear-gradient(180deg, #4c1d95, #2e1065); border-color: #c084fc; padding: 7px 12px;">👹 2. เปิดตัวปีศาจแห่งความไม่รู้</button>` +
        `  <button type="button" class="retro-btn-sm" data-replay-cs="ch1_boss_victory" style="background: linear-gradient(180deg, #065f46, #064e3b); border-color: #34d399; padding: 7px 12px;">✨ 3. ชนะบอส & เปิดประตูบท 2</button>` +
        `</div>`;
      container.insertBefore(card, container.firstChild);

      card.querySelectorAll("[data-replay-cs]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-replay-cs");
          const modal = document.getElementById("modal-story-journal");
          if (modal) modal.classList.add("hidden");
          this.startCutsceneScene(id, { isReplay: true });
        });
      });
      return res;
    };

    // Save Format Compatibility (preserves legacy saves cleanly)
    proto.resetGameProgressState = function () {
      const res = typeof origResetProgress === "function" ? origResetProgress.apply(this, arguments) : undefined;
      this.cutscenesSeen = {};
      return res;
    };

    proto.saveCurrentSlot = function () {
      const res = typeof origSaveSlot === "function" ? origSaveSlot.apply(this, arguments) : undefined;
      if (this.currentSaveSlot && typeof localStorage !== "undefined") {
        try {
          const key = this.getSaveSlotKey(this.currentSaveSlot);
          const raw = localStorage.getItem(key);
          if (raw) {
            const parsed = JSON.parse(raw);
            parsed.cutscenesSeen = { ...(this.cutscenesSeen || {}) };
            localStorage.setItem(key, JSON.stringify(parsed));
          }
        } catch (e) {}
      }
      return res;
    };

    proto.continueGameInSlot = function (slotId) {
      const preData = typeof this.getSlotData === "function" ? this.getSlotData(slotId) : null;
      const res = typeof origContinueSlot === "function" ? origContinueSlot.apply(this, arguments) : undefined;
      if (preData && preData.cutscenesSeen && typeof preData.cutscenesSeen === "object") {
        this.cutscenesSeen = { ...preData.cutscenesSeen };
      } else if (!this.cutscenesSeen) {
        this.cutscenesSeen = {};
      }
      return res;
    };

    proto.returnToMainMenu = function () {
      this.cancelActiveCutscene();
      return typeof origReturnToMenu === "function" ? origReturnToMenu.apply(this, arguments) : undefined;
    };

    proto.destroy = function () {
      this.cancelActiveCutscene();
      if (typeof origDestroy === "function") return origDestroy.apply(this, arguments);
    };

    if (global.gameEngine && global.gameEngine instanceof Engine) {
      global.gameEngine._initCutsceneDirector();
    }
    global.__HF_CUTSCENE_ENGINE_APPLIED__ = true;
  }

  (function wait() {
    if (global.TerraQuestSuperEngine && global.TerraQuestSuperEngine.prototype && global.__HF_CHAPTER2_APPLIED__) {
      applyCutsceneEngine(global.TerraQuestSuperEngine);
    } else if (typeof setTimeout === "function") {
      setTimeout(wait, 20);
    }
  })();
})(typeof window !== "undefined" ? window : globalThis);
