/* ==============================================================================
   HARVEST FRONTIER — GRAPHICS, CHARACTER ANIMATION & PERFORMANCE UPGRADE (v2.3.0)
   Pure HTML5 Canvas 2D Anime-Inspired Pixel Art, 8-Frame Gait, Layered Caching,
   Greenhouse Field Journal Landmarks & Lifecycle Safety.
   Loaded right after /js/main.js without modifying main.js's 11,822-line file.
   ============================================================================== */
(function (global) {
  "use strict";
  if (global.__HF_GRAPHICS_UPGRADE_APPLIED__) return;

  const FIXED_STEP_MS = 1000 / 60;
  const motionPreference = global.matchMedia?.("(prefers-reduced-motion: reduce)");
  const npcTools = ["watering_can", "spirit_lantern", "magnifying"];
  global.HFadvanceFixedClock = function (clock, now, tick) {
    if (clock.last === undefined) { clock.last = now; clock.accumulator = 0; clock.alpha = 0; return; }
    clock.accumulator += Math.max(0, Math.min(100, now - clock.last));
    clock.last = now;
    while (clock.accumulator + 1e-7 >= FIXED_STEP_MS) {
      clock.accumulator -= FIXED_STEP_MS;
      tick();
    }
    clock.alpha = Math.max(0, Math.min(1, clock.accumulator / FIXED_STEP_MS));
  };

  global.HFquantizeAndOutlineBuffer = function (buf) {
    const w = buf.canvas.width, h = buf.canvas.height;
    const img = buf.ctx.getImageData(0, 0, w, h), d = img.data;
    const solid = new Uint8Array(w * h);
    for (let p = 0; p < solid.length; p++) {
      const i = p * 4;
      if (d[i + 3] >= 120) {
        d[i] = (d[i] >> 3) << 3;
        d[i + 1] = (d[i + 1] >> 3) << 3;
        d[i + 2] = (d[i + 2] >> 3) << 3;
        d[i + 3] = 255;
        solid[p] = 1;
      } else d[i + 3] = 0;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = y * w + x;
      if (!solid[p] && ((x > 0 && solid[p - 1]) || (x + 1 < w && solid[p + 1]) ||
          (y > 0 && solid[p - w]) || (y + 1 < h && solid[p + w]))) {
        const i = p * 4;
        d[i] = d[i + 1] = 16; d[i + 2] = 24; d[i + 3] = 255;
      }
    }
    buf.ctx.putImageData(img, 0, 0);
  };

  /* ===== COLOR & PIXEL HELPERS ===== */
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function hexToRgb(hex) {
    if (!hex || typeof hex !== "string") return { r: 120, g: 120, b: 120 };
    const clean = hex.replace("#", "").trim();
    if (clean.length === 3) {
      return {
        r: parseInt(clean[0] + clean[0], 16) || 0,
        g: parseInt(clean[1] + clean[1], 16) || 0,
        b: parseInt(clean[2] + clean[2], 16) || 0
      };
    }
    const num = parseInt(clean.slice(0, 6), 16);
    if (Number.isNaN(num)) return { r: 120, g: 120, b: 120 };
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function shadeColor(hex, delta) {
    const { r, g, b } = hexToRgb(hex);
    return (
      "rgb(" +
      clamp(Math.round(r + delta), 0, 255) +
      "," +
      clamp(Math.round(g + delta), 0, 255) +
      "," +
      clamp(Math.round(b + delta), 0, 255) +
      ")"
    );
  }

  function hashSeed(str) {
    let h = 2166136261;
    const s = String(str || "default");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function seededRand(seed, step) {
    let x = (seed + Math.imul(step + 1, 374761393)) >>> 0;
    x ^= x >> 13;
    x = Math.imul(x, 1274126177) >>> 0;
    x ^= x >> 16;
    return (x >>> 0) / 4294967296;
  }

  function createOffscreenBuffer(w, h, readPixels = false) {
    if (typeof document === "undefined" || typeof document.createElement !== "function") {
      return null;
    }
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = typeof c.getContext === "function" ? c.getContext("2d", readPixels ? { willReadFrequently: true } : undefined) : null;
    if (!ctx || typeof ctx.fillRect !== "function" || typeof ctx.save !== "function") {
      return null;
    }
    ctx.imageSmoothingEnabled = false;
    return { canvas: c, ctx };
  }

  function setBoundedCache(map, key, value, maxEntries) {
    if (map.has(key)) map.delete(key);
    else if (map.size >= maxEntries) {
      const oldestKey = map.keys().next().value;
      map.delete(oldestKey);
    }
    map.set(key, value);
  }

  function pxRect(ctx, x, y, w, h, fill) {
    if (fill) ctx.fillStyle = fill;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function pxCluster(ctx, x, y, r, colorDark, colorMid, colorHi) {
    ctx.fillStyle = colorDark;
    ctx.beginPath();
    ctx.arc(x, y + 1, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colorMid;
    ctx.beginPath();
    ctx.arc(x - r * 0.14, y - r * 0.12, r * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colorHi;
    ctx.beginPath();
    ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  /* ===== POSE KINEMATICS TABLE (6 IDLE, 8 WALK, 8 RUN, JUMP, FALL, LAND) ===== */
  // Pose coordinates are expressed relative to foot-ground origin (0, 0), facing RIGHT (+X).
  function getCharacterPose(pose, frameIdx) {
    if ((pose === "walk" || pose === "run") && frameIdx % 1) {
      const a = getCharacterPose(pose, Math.floor(frameIdx)), b = getCharacterPose(pose, (Math.floor(frameIdx) + 1) % 8);
      const t = frameIdx % 1;
      for (const key of Object.keys(a)) if (typeof a[key] === "number") a[key] += (b[key] - a[key]) * t;
      return a;
    }
    if (pose === "tend") {
      const reach = [0, 2, 4, 5, 4, 2, 0, -1][frameIdx % 8];
      return { bodyY: reach * 0.3, lean: reach * 0.5, fLegX: 3, fLegY: 0, bLegX: -3, bLegY: 0,
        fArmA: -3 - reach, fArmB: reach * 0.5, bArmA: 2, bArmB: 0,
        capeLift: reach * 0.3, hairLag: -reach * 0.2, blink: frameIdx === 6 };
    }
    if (pose === "jump") {
      return {
        bodyY: -2,
        lean: 1,
        fLegX: 3, fLegY: -3, fKneeBend: 2, fFootPitch: -1,
        bLegX: -5, bLegY: -1, bKneeBend: 1, bFootPitch: 1,
        fArmA: -4, fArmB: -3, bArmA: 4, bArmB: -2,
        capeLift: 4, hairLag: -2, blink: false
      };
    }
    if (pose === "fall") {
      return {
        bodyY: 0,
        lean: -1,
        fLegX: 4, fLegY: 0, fKneeBend: 0, fFootPitch: 1,
        bLegX: -4, bLegY: -2, bKneeBend: 1, bFootPitch: 0,
        fArmA: -6, fArmB: -6, bArmA: 6, bArmB: -5,
        capeLift: -6, hairLag: -4, blink: false
      };
    }
    if (pose === "land") {
      return {
        bodyY: 2.5,
        lean: 1.5,
        fLegX: 3, fLegY: 0, fKneeBend: 2, fFootPitch: 0,
        bLegX: -3, bLegY: 0, bKneeBend: 2, bFootPitch: 0,
        fArmA: 3, fArmB: 1, bArmA: -3, bArmB: 1,
        capeLift: 2, hairLag: 1, blink: false
      };
    }
    if (pose === "interact") {
      const f = frameIdx % 3;
      const wave = f === 0 ? -5 : f === 1 ? -8 : -4;
      return {
        bodyY: -0.5,
        lean: 1.5,
        fLegX: 2.5, fLegY: 0, fKneeBend: 0, fFootPitch: 0,
        bLegX: -2.5, bLegY: 0, bKneeBend: 0, bFootPitch: 0,
        fArmA: wave, fArmB: -4, bArmA: 2, bArmB: 0,
        capeLift: 1.5, hairLag: -0.5, blink: false
      };
    }
    if (pose === "walk") {
      // 8-frame true gait: Contact -> Down -> Passing -> High -> OppContact -> OppDown -> OppPassing -> OppHigh
      const f = frameIdx % 8;
      const poses = [
        { bodyY: 0,  lean: 0.5, fLegX: 5,  fLegY: 0,  bLegX: -5, bLegY: -1, fArmA: -4, fArmB: 1,  bArmA: 5,  bArmB: 0,  capeLift: 1, hairLag: -1 },
        { bodyY: 1,  lean: 0.5, fLegX: 3,  fLegY: 0,  bLegX: -3, bLegY: -1, fArmA: -2, fArmB: 1,  bArmA: 3,  bArmB: 0,  capeLift: 2, hairLag: -1 },
        { bodyY: 0,  lean: 0.5, fLegX: 0,  fLegY: 0,  bLegX: 1,  bLegY: -2, fArmA: 1,  fArmB: 0,  bArmA: -1, bArmB: 1,  capeLift: 1, hairLag: -1 },
        { bodyY: -1, lean: 0.5, fLegX: -3, fLegY: 0,  bLegX: 4,  bLegY: -1, fArmA: 4,  fArmB: -1, bArmA: -4, bArmB: 1,  capeLift: 0, hairLag: -1 },
        { bodyY: 0,  lean: 0.5, fLegX: -5, fLegY: -1, bLegX: 5,  bLegY: 0,  fArmA: 5,  fArmB: 0,  bArmA: -4, bArmB: 1,  capeLift: 1, hairLag: -1 },
        { bodyY: 1,  lean: 0.5, fLegX: -3, fLegY: -1, bLegX: 3,  bLegY: 0,  fArmA: 3,  fArmB: 0,  bArmA: -2, bArmB: 1,  capeLift: 2, hairLag: -1 },
        { bodyY: 0,  lean: 0.5, fLegX: 1,  fLegY: -2, bLegX: 0,  bLegY: 0,  fArmA: -1, fArmB: 1,  bArmA: 1,  bArmB: 0,  capeLift: 1, hairLag: -1 },
        { bodyY: -1, lean: 0.5, fLegX: 4,  fLegY: -1, bLegX: -3, bLegY: 0,  fArmA: -4, fArmB: 1,  bArmA: 4,  bArmB: -1, capeLift: 0, hairLag: -1 }
      ];
      return { ...poses[f], fKneeBend: f === 2 || f === 6 ? 1 : 0, bKneeBend: 0, fFootPitch: 0, bFootPitch: 0, blink: false };
    }
    if (pose === "run") {
      const f = frameIdx % 8;
      const poses = [
        { bodyY: -1, lean: 2,   fLegX: 7,  fLegY: -2, bLegX: -6, bLegY: -2, fArmA: -6, fArmB: -2, bArmA: 6,  bArmB: -1, capeLift: 3, hairLag: -3 },
        { bodyY: 1,  lean: 2.5, fLegX: 4,  fLegY: 0,  bLegX: -5, bLegY: -2, fArmA: -3, fArmB: -1, bArmA: 4,  bArmB: -1, capeLift: 4, hairLag: -3 },
        { bodyY: 0,  lean: 2,   fLegX: 0,  fLegY: 0,  bLegX: 2,  bLegY: -3, fArmA: 2,  fArmB: -1, bArmA: -2, bArmB: -1, capeLift: 3, hairLag: -2 },
        { bodyY: -2, lean: 2,   fLegX: -4, fLegY: -1, bLegX: 6,  bLegY: -2, fArmA: 6,  fArmB: -2, bArmA: -5, bArmB: -1, capeLift: 2, hairLag: -3 },
        { bodyY: -1, lean: 2,   fLegX: -6, fLegY: -2, bLegX: 7,  bLegY: -2, fArmA: 6,  fArmB: -1, bArmA: -6, bArmB: -2, capeLift: 3, hairLag: -3 },
        { bodyY: 1,  lean: 2.5, fLegX: -5, fLegY: -2, bLegX: 4,  bLegY: 0,  fArmA: 4,  fArmB: -1, bArmA: -3, bArmB: -1, capeLift: 4, hairLag: -3 },
        { bodyY: 0,  lean: 2,   fLegX: 2,  fLegY: -3, bLegX: 0,  bLegY: 0,  fArmA: -2, fArmB: -1, bArmA: 2,  bArmB: -1, capeLift: 3, hairLag: -2 },
        { bodyY: -2, lean: 2,   fLegX: 6,  fLegY: -2, bLegX: -4, bLegY: -1, fArmA: -5, fArmB: -1, bArmA: 6,  bArmB: -2, capeLift: 2, hairLag: -3 }
      ];
      return { ...poses[f], fKneeBend: 1, bKneeBend: 1, fFootPitch: 0, bFootPitch: 0, blink: false };
    }
    // 6-frame Idle breathing + gentle scarf/hair drift + brief blink on frame 4
    const f = frameIdx % 16;
    const breath = Math.sin(f * Math.PI / 8);
    return {
      bodyY: Math.round(breath),
      lean: 0,
      fLegX: 2.5, fLegY: 0, fKneeBend: 0, fFootPitch: 0,
      bLegX: -2.5, bLegY: 0, bKneeBend: 0, bFootPitch: 0,
      fArmA: Math.sin(f * Math.PI / 8 - 0.8), fArmB: breath * 0.5, bArmA: 0, bArmB: breath * 0.5,
      capeLift: Math.sin(f * Math.PI / 8 - 1) * 2,
      hairLag: Math.sin(f * Math.PI / 8 - 1.6),
      blink: f === 12
    };
  }

  function resolveAnimState(engine, rawState, frameCount, isHero) {
    if (isHero && engine && engine.player) {
      const p = engine.player;
      if (engine.gameState === "PLAYING") {
        if (!p.isGrounded) {
          const pose = (p.vy || 0) >= 0.6 ? "fall" : "jump";
          return { pose, frameIdx: Math.floor(frameCount / 8) % 2 };
        }
        if ((p._landTimer || 0) > 0) {
          return { pose: "land", frameIdx: Math.min(3, Math.floor((8 - p._landTimer) / 2)) };
        }
        if ((p._interactTimer || 0) > 0 && rawState === "idle") {
          return { pose: "interact", frameIdx: Math.floor((18 - p._interactTimer) / 6) % 3 };
        }
      } else if (engine.gameState === "CUTSCENE" && (p._interactTimer || 0) > 0 && rawState === "idle") {
        return { pose: "interact", frameIdx: Math.floor((18 - p._interactTimer) / 6) % 3 };
      }
    }
    if (rawState === "interact") return { pose: "interact", frameIdx: Math.floor(frameCount / 6) % 3 };
    if (rawState === "run") return { pose: "run", frameIdx: (Math.floor(frameCount / 2) % 16) / 2 };
    if (rawState === "walk") return { pose: "walk", frameIdx: (Math.floor(frameCount / 2.5) % 16) / 2 };
    if (rawState === "jump") return { pose: "jump", frameIdx: Math.floor(frameCount / 8) % 2 };
    if (!isHero && frameCount % 300 >= 240) return { pose: "tend", frameIdx: Math.floor(frameCount / 8) % 8 };
    return { pose: "idle", frameIdx: Math.floor(frameCount / 9) % 16 };
  }

  /* ===== ANIME-INSPIRED PIXEL ART CHARACTER RENDERER (v2.4.0 REMAKE) ===== */
  function drawOutlinedRect(ctx, x, y, w, h, fill, outline = "#14111d") {
    pxRect(ctx, x - 1, y - 1, w + 2, h + 2, outline);
    pxRect(ctx, x, y, w, h, fill);
  }

  function renderBackItemPixelArt(ctx, backItem, isF, lean, bodyY, k) {
    if (!backItem || backItem === "none") return;
    const flap = Math.sin(((k.frameIdx || 0) / 6) * Math.PI * 2) * 2.2;
    const lag = k.hairLag || 0;
    const outline = "#14111d";

    if (backItem === "hero_cape") {
      const capeMain = isF ? "#7c3aed" : "#2563eb";
      const capeDark = isF ? "#4c1d95" : "#1e3a8a";
      const capeHi = isF ? "#a78bfa" : "#60a5fa";
      const capeTrim = "#ffd166";
      ctx.fillStyle = outline;
      ctx.beginPath();
      ctx.moveTo(-7 + lean, -26 + bodyY);
      ctx.lineTo(-21 + lean + lag, -8 + bodyY + k.capeLift * 0.45);
      ctx.lineTo(-17 + lean, -3 + bodyY + k.capeLift * 0.25);
      ctx.lineTo(-3 + lean, -6 + bodyY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = capeDark;
      ctx.beginPath();
      ctx.moveTo(-7 + lean, -25 + bodyY);
      ctx.lineTo(-19 + lean + lag, -8 + bodyY + k.capeLift * 0.4);
      ctx.lineTo(-16 + lean, -4 + bodyY + k.capeLift * 0.2);
      ctx.lineTo(-4 + lean, -7 + bodyY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = capeMain;
      ctx.beginPath();
      ctx.moveTo(-7 + lean, -25 + bodyY);
      ctx.lineTo(-16 + lean + lag * 0.8, -9 + bodyY + k.capeLift * 0.3);
      ctx.lineTo(-5 + lean, -8 + bodyY);
      ctx.closePath();
      ctx.fill();
      pxRect(ctx, -12 + lean + lag * 0.4, -22 + bodyY, 4, 8, capeHi);
      pxRect(ctx, -18 + lean + lag * 0.6, -8 + bodyY + k.capeLift * 0.22, 8, 2, capeTrim);
      pxRect(ctx, -8 + lean, -25 + bodyY, 3, 3, capeTrim);
      return;
    }

    if (backItem === "wings_angel") {
      const bx = -7 + lean;
      const by = -23 + bodyY - flap * 0.6;
      const wingLight = "#f8fafc";
      const wingMid = "#cbd5e1";
      const wingGold = "#fde047";
      ctx.fillStyle = outline;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx - 18, by - 14 - flap);
      ctx.lineTo(bx - 21, by - 5 - flap * 0.5);
      ctx.lineTo(bx - 16, by + 6);
      ctx.lineTo(bx - 6, by + 9);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = wingMid;
      ctx.beginPath();
      ctx.moveTo(bx - 1, by);
      ctx.lineTo(bx - 16, by - 12 - flap);
      ctx.lineTo(bx - 19, by - 4 - flap * 0.5);
      ctx.lineTo(bx - 14, by + 5);
      ctx.lineTo(bx - 5, by + 7);
      ctx.closePath();
      ctx.fill();
      pxRect(ctx, bx - 14, by - 9 - flap * 0.7, 11, 3, wingLight);
      pxRect(ctx, bx - 12, by - 4 - flap * 0.4, 9, 3, wingLight);
      pxRect(ctx, bx - 9, by + 1, 7, 3, wingLight);
      pxRect(ctx, bx - 4, by - 2, 3, 4, wingGold);
      return;
    }

    if (backItem === "wings_fairy") {
      const bx = -7 + lean;
      const by = -22 + bodyY;
      ctx.save();
      ctx.fillStyle = "rgba(45, 212, 191, 0.78)";
      ctx.strokeStyle = "#a7f3d0";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(bx - 10, by - 8 - flap * 0.6, 10, 6, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(167, 139, 250, 0.75)";
      ctx.beginPath();
      ctx.ellipse(bx - 8, by + 2 + flap * 0.4, 8, 4.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      pxRect(ctx, bx - 12, by - 9 - flap * 0.5, 2, 2, "#fef08a");
      pxRect(ctx, bx - 16, by - 6 - flap * 0.5, 2, 2, "#ffffff");
      ctx.restore();
      return;
    }

    if (backItem === "wings_demon") {
      const bx = -7 + lean;
      const by = -23 + bodyY - flap * 0.4;
      ctx.fillStyle = outline;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx - 16, by - 14 - flap);
      ctx.lineTo(bx - 21, by - 3 - flap * 0.4);
      ctx.lineTo(bx - 15, by + 2);
      ctx.lineTo(bx - 12, by + 8);
      ctx.lineTo(bx - 6, by + 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#7f1d1d";
      ctx.beginPath();
      ctx.moveTo(bx - 1, by + 1);
      ctx.lineTo(bx - 14, by - 11 - flap);
      ctx.lineTo(bx - 18, by - 3 - flap * 0.4);
      ctx.lineTo(bx - 12, by + 5);
      ctx.lineTo(bx - 5, by + 3);
      ctx.closePath();
      ctx.fill();
      pxRect(ctx, bx - 16, by - 14 - flap, 2, 3, "#dc2626");
      pxRect(ctx, bx - 10, by - 6 - flap * 0.4, 7, 2, "#3f0d12");
      return;
    }

    if (backItem === "backpack") {
      const bx = -16 + lean;
      const by = -27 + bodyY;
      drawOutlinedRect(ctx, bx, by, 8, 13, "#7c4a24", outline);
      pxRect(ctx, bx + 1, by + 1, 6, 4, "#9c6032");
      pxRect(ctx, bx + 1, by + 7, 5, 4, "#5c3416");
      pxRect(ctx, bx + 3, by + 4, 2, 2, "#ffd166"); // brass clasp
      drawOutlinedRect(ctx, bx, by - 4, 8, 4, "#2d6a4f", outline); // bedroll
      pxRect(ctx, bx + 2, by - 3, 2, 2, "#52b788");
      return;
    }

    if (backItem === "seed_basket") {
      const bx = -16 + lean;
      const by = -24 + bodyY;
      drawOutlinedRect(ctx, bx, by, 9, 10, "#b47b38", outline);
      pxRect(ctx, bx + 1, by + 2, 7, 2, "#8f5d24");
      pxRect(ctx, bx + 1, by + 6, 7, 2, "#8f5d24");
      // Wheat & sprouts peeking out of basket
      pxRect(ctx, bx + 1, by - 6, 2, 6, "#facc15");
      pxRect(ctx, bx + 4, by - 8, 2, 8, "#fde047");
      pxRect(ctx, bx + 6, by - 5, 2, 5, "#4ade80");
      pxRect(ctx, bx + 6, by - 7, 3, 2, "#22c55e");
      return;
    }

    if (backItem === "katana_back") {
      const bx = -8 + lean;
      const by = -26 + bodyY;
      // Two crossed katanas behind shoulders
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(-0.48);
      pxRect(ctx, -1, -18, 3, 28, outline);
      pxRect(ctx, 0, -17, 1, 26, "#334155");
      pxRect(ctx, 0, -17, 1, 6, "#dc2626");
      pxRect(ctx, -2, -11, 5, 2, "#ffd166");
      ctx.restore();
      ctx.save();
      ctx.translate(bx + 6, by + 1);
      ctx.rotate(0.45);
      pxRect(ctx, -1, -17, 3, 26, outline);
      pxRect(ctx, 0, -16, 1, 24, "#1e293b");
      pxRect(ctx, 0, -16, 1, 5, "#38bdf8");
      pxRect(ctx, -2, -10, 5, 2, "#e2e8f0");
      ctx.restore();
    }
  }

  function renderToolPixelArt(ctx, tool, lean, bodyY, k) {
    if (!tool || tool === "none") return;
    const handX = Math.round(-7 + lean + k.fArmA * 0.95) + 2;
    const handY = Math.round(-25 + bodyY + 11 + k.fArmB);
    const outline = "#14111d";
    const sway = k.fArmB * 0.06;

    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(sway);

    if (tool === "watering_can") {
      pxRect(ctx, -2, -5, 4, 2, "#ffd166"); // arch handle
      drawOutlinedRect(ctx, -2, -3, 8, 7, "#0d9488", outline);
      pxRect(ctx, -1, -2, 6, 2, "#2dd4bf");
      pxRect(ctx, 6, -3, 5, 2, "#0f766e"); // spout
      pxRect(ctx, 10, -5, 2, 3, "#ffd166"); // sprinkler rose
    } else if (tool === "golden_hoe") {
      pxRect(ctx, -1, -14, 3, 22, outline);
      pxRect(ctx, 0, -13, 1, 20, "#92400e");
      drawOutlinedRect(ctx, -1, -15, 9, 4, "#f59e0b", outline);
      pxRect(ctx, 4, -14, 4, 5, "#fde047");
    } else if (tool === "magic_staff") {
      pxRect(ctx, -1, -18, 3, 28, outline);
      pxRect(ctx, 0, -17, 1, 26, "#78350f");
      drawOutlinedRect(ctx, -2, -23, 5, 5, "#10b981", outline);
      pxRect(ctx, -1, -22, 2, 2, "#a7f3d0");
      pxRect(ctx, 3, -24, 3, 2, "#4ade80"); // leaf motif
    } else if (tool === "harvest_scythe") {
      pxRect(ctx, -1, -18, 3, 29, outline);
      pxRect(ctx, 0, -17, 1, 27, "#451a03");
      pxRect(ctx, 0, -13, 2, 4, "#dc2626");
      ctx.fillStyle = outline;
      ctx.beginPath();
      ctx.moveTo(0, -19);
      ctx.lineTo(13, -15);
      ctx.lineTo(11, -7);
      ctx.lineTo(5, -13);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(1, -18);
      ctx.lineTo(11, -15);
      ctx.lineTo(10, -9);
      ctx.lineTo(4, -14);
      ctx.closePath();
      ctx.fill();
    } else if (tool === "magnifying") {
      pxRect(ctx, -1, -6, 3, 9, "#78350f");
      ctx.fillStyle = "#d97706";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(3, -10, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#bae6fd";
      ctx.beginPath();
      ctx.arc(3, -10, 3.2, 0, Math.PI * 2);
      ctx.fill();
      pxRect(ctx, 1, -12, 2, 1, "#ffffff");
    } else if (tool === "sunflower_wand") {
      pxRect(ctx, -1, -14, 3, 22, "#15803d");
      pxRect(ctx, 1, -7, 3, 2, "#4ade80");
      // Petals
      pxRect(ctx, -3, -21, 7, 7, "#facc15");
      pxRect(ctx, -4, -19, 9, 3, "#fde047");
      pxRect(ctx, -1, -19, 3, 3, "#78350f");
    } else if (tool === "spirit_lantern") {
      pxRect(ctx, -1, -16, 3, 22, "#5c3a21");
      pxRect(ctx, 0, -16, 7, 2, "#5c3a21");
      pxRect(ctx, 5, -14, 1, 3, "#94a3b8");
      drawOutlinedRect(ctx, 2, -11, 7, 8, "#fbbf24", outline);
      pxRect(ctx, 3, -10, 5, 6, "#fef08a");
      pxRect(ctx, 4, -8, 3, 2, "#ffffff");
    }

    ctx.restore();
  }

  function renderPantsAndLegPixelArt(ctx, custom, hipX, legOffX, legOffY, isBack, bodyY, pColor, pDark, skin, skinShadow, outline) {
    const lx = Math.round(hipX + legOffX);
    const ly = Math.round(-11 + bodyY * 0.3);
    const footY = Math.round(legOffY);
    const pants = custom.pants || "jeans";
    const thighCol = isBack ? pDark : pColor;
    const pHi = shadeColor(pColor, 20);
    let bootColor = "#6f4421";
    if (pants === "skirt" || pants === "overall_skirt") bootColor = "#5c1a24";
    else if (pants === "cargo") bootColor = "#262b30";
    else if (pants === "greaves") bootColor = "#64748b";
    else if (pants === "joggers") bootColor = "#ef4444";
    else if (pants === "hakama") bootColor = "#1e1b18";
    const bootDark = shadeColor(bootColor, -28);
    const bootLite = shadeColor(bootColor, 26);
    const bCol = isBack ? bootDark : bootColor;

    if (pants === "shorts") {
      pxRect(ctx, lx - 3, ly, 6, 4, thighCol);
      pxRect(ctx, lx - 3, ly + 3, 6, 1, isBack ? pDark : pHi);
      pxRect(ctx, lx - 2, ly + 4, 4, Math.max(2, footY - ly - 6), isBack ? skinShadow : skin);
      pxRect(ctx, lx - 2, footY - 6, 4, 2, "#f8fafc"); // ankle socks
    } else if (pants === "skirt" || pants === "overall_skirt") {
      pxRect(ctx, lx - 2, ly + 2, 4, Math.max(3, footY - ly - 4), isBack ? skinShadow : skin);
      // Knee-high socks
      pxRect(ctx, lx - 2, Math.max(ly + 3, footY - 8), 4, 5, isBack ? "#cbd5e1" : "#f8fafc");
      pxRect(ctx, lx - 2, Math.max(ly + 3, footY - 8), 4, 1, pants === "overall_skirt" ? "#16a34a" : "#e11d48");
    } else if (pants === "hakama") {
      pxRect(ctx, lx - 4, ly - 1, 8, Math.max(5, footY - ly - 2), thighCol);
      if (!isBack) pxRect(ctx, lx, ly, 1, Math.max(4, footY - ly - 3), pDark); // pleat fold
      // Tabi sandal
      pxRect(ctx, lx - 2, footY - 4, 5, 3, "#f8fafc");
      pxRect(ctx, lx - 2, footY - 1, 6, 1, outline);
      return;
    } else if (pants === "greaves") {
      pxRect(ctx, lx - 2, ly, 5, Math.max(4, footY - ly - 2), isBack ? "#475569" : "#94a3b8");
      pxRect(ctx, lx - 3, ly + 3, 6, 3, isBack ? "#64748b" : "#cbd5e1"); // knee cop
      if (!isBack) pxRect(ctx, lx - 1, ly + 3, 2, 1, "#ffffff");
    } else if (pants === "joggers") {
      pxRect(ctx, lx - 2, ly, 5, Math.max(4, footY - ly - 3), thighCol);
      if (!isBack) pxRect(ctx, lx - 2, ly + 1, 1, Math.max(3, footY - ly - 4), "#38bdf8");
      pxRect(ctx, lx - 2, footY - 5, 5, 2, "#f8fafc"); // ribbed cuff
    } else {
      pxRect(ctx, lx - 2, ly, 5, Math.max(4, footY - ly - 2), thighCol);
      if (!isBack && pants === "jeans") {
        pxRect(ctx, lx, ly + 1, 1, Math.max(3, footY - ly - 5), pHi);
        pxRect(ctx, lx - 2, footY - 5, 5, 1, pHi);
      } else if (!isBack && pants === "cargo") {
        pxRect(ctx, lx - 3, ly + 3, 3, 4, pDark);
        pxRect(ctx, lx - 2, ly + 3, 2, 1, "#ffd166");
      }
    }
    // Sculpted pixel boot
    pxRect(ctx, lx - 2, footY - 4, 5, 2, isBack ? bCol : bootLite);
    pxRect(ctx, lx - 2, footY - 3, 6, 3, bCol);
    pxRect(ctx, lx - 2, footY - 1, 7, 1, outline);
  }

  function renderTorsoAndShirtPixelArt(ctx, custom, lean, bodyY, sColor, sDark, sLite, pColor, skin, skinWarm, outline) {
    const shirt = custom.shirt || "overalls";
    const tx = Math.round(-9 + lean);
    const ty = Math.round(-26 + bodyY);
    pxRect(ctx, tx - 1, ty - 1, 20, 16, outline);
    pxRect(ctx, tx, ty, 18, 14, sColor);
    pxRect(ctx, tx, ty, 5, 14, sDark);
    pxRect(ctx, tx + 11, ty + 1, 6, 4, sLite);
    pxRect(ctx, tx + 7, ty, 5, 2, skinWarm);
    pxRect(ctx, tx + 8, ty, 3, 1, skin);

    if (shirt === "overalls") {
      pxRect(ctx, tx + 2, ty, 3, 12, pColor);
      pxRect(ctx, tx + 12, ty, 3, 12, pColor);
      pxRect(ctx, tx + 1, ty + 7, 16, 6, pColor);
      pxRect(ctx, tx + 1, ty + 7, 16, 1, shadeColor(pColor, 26));
      pxRect(ctx, tx + 6, ty + 9, 6, 3, shadeColor(pColor, -18)); // front bib pocket
      pxRect(ctx, tx + 2, ty + 6, 3, 2, "#ffd166");
      pxRect(ctx, tx + 12, ty + 6, 3, 2, "#ffd166");
    } else if (shirt === "plaid") {
      pxRect(ctx, tx, ty + 4, 18, 2, "rgba(255,255,255,0.3)");
      pxRect(ctx, tx, ty + 9, 18, 2, "rgba(0,0,0,0.22)");
      pxRect(ctx, tx + 5, ty, 2, 14, "rgba(255,255,255,0.25)");
      pxRect(ctx, tx + 11, ty, 2, 14, "rgba(255,255,255,0.25)");
      pxRect(ctx, tx + 8, ty + 2, 2, 9, "#e2e8f0");
    } else if (shirt === "armor") {
      pxRect(ctx, tx + 1, ty + 1, 16, 11, "#6d4218");
      pxRect(ctx, tx + 2, ty + 2, 14, 9, "#8a5624");
      pxRect(ctx, tx - 1, ty, 5, 4, "#94a3b8"); // steel pauldron
      pxRect(ctx, tx + 14, ty, 5, 4, "#cbd5e1");
      pxRect(ctx, tx + 6, ty + 3, 6, 5, "#d49b28");
      pxRect(ctx, tx + 7, ty + 4, 4, 3, "#ffeaa7");
    } else if (shirt === "vest") {
      pxRect(ctx, tx + 5, ty, 8, 13, "#f8fafc");
      pxRect(ctx, tx + 8, ty + 2, 2, 7, "#dc2626"); // silk cravat
      pxRect(ctx, tx, ty, 6, 13, sColor);
      pxRect(ctx, tx + 12, ty, 6, 13, sColor);
      pxRect(ctx, tx + 3, ty + 8, 4, 1, "#ffd166"); // pocket watch chain
    } else if (shirt === "tunic") {
      pxRect(ctx, tx + 8, ty + 2, 2, 5, "#f8fafc"); // laced front
      pxRect(ctx, tx - 1, ty + 12, 20, 4, sDark);
      pxRect(ctx, tx - 1, ty + 15, 20, 1, "#ffd166");
    } else if (shirt === "hoodie") {
      // Draped hood + kangaroo pocket + drawstrings
      pxRect(ctx, tx - 3, ty - 1, 6, 5, sDark);
      pxRect(ctx, tx + 6, ty + 2, 2, 5, "#f8fafc");
      pxRect(ctx, tx + 10, ty + 2, 2, 5, "#f8fafc");
      pxRect(ctx, tx + 3, ty + 7, 12, 5, sDark);
      pxRect(ctx, tx, ty + 12, 18, 2, sLite);
    } else if (shirt === "haori") {
      pxRect(ctx, tx + 6, ty, 6, 13, "#0f172a"); // inner kimono
      pxRect(ctx, tx + 6, ty + 1, 2, 6, "#f8fafc");
      pxRect(ctx, tx + 10, ty + 1, 2, 6, "#f8fafc");
      pxRect(ctx, tx + 7, ty + 5, 4, 1, "#ffd166"); // haori-himo cord
      pxRect(ctx, tx, ty + 12, 18, 2, "#ffd166");
    } else if (shirt === "labcoat") {
      pxRect(ctx, tx, ty, 18, 15, "#f8fafc");
      pxRect(ctx, tx, ty, 4, 15, "#cbd5e1");
      pxRect(ctx, tx + 5, ty, 8, 11, sColor); // inner shirt
      pxRect(ctx, tx + 2, ty + 6, 4, 4, "#e2e8f0"); // coat pocket + pens
      pxRect(ctx, tx + 3, ty + 5, 1, 2, "#ef4444");
      pxRect(ctx, tx + 4, ty + 5, 1, 2, "#3b82f6");
      pxRect(ctx, tx + 11, ty + 4, 3, 3, "#10b981"); // id badge
    } else if (shirt === "royal") {
      pxRect(ctx, tx - 1, ty - 1, 5, 3, "#ffd166"); // gold epaulets
      pxRect(ctx, tx + 14, ty - 1, 5, 3, "#ffd166");
      pxRect(ctx, tx + 7, ty + 1, 4, 11, "#fef08a"); // center embroidery
      pxRect(ctx, tx + 2, ty + 1, 14, 2, "#f8fafc"); // ermine collar
      pxRect(ctx, tx + 8, ty + 4, 2, 2, "#ef4444"); // ruby brooch
    } else if (shirt === "poncho") {
      pxRect(ctx, tx - 2, ty, 22, 12, sColor);
      pxRect(ctx, tx - 2, ty + 7, 22, 2, "#ffd166");
      pxRect(ctx, tx - 2, ty + 9, 22, 2, "#52b788");
      for (let f = 0; f < 22; f += 3) {
        pxRect(ctx, tx - 2 + f, ty + 12, 2, 3, "#fde68a"); // fringe tassels
      }
    }

    // Belt & gold clasp (skip over labcoat/poncho hem)
    if (shirt !== "poncho" && shirt !== "labcoat") {
      pxRect(ctx, tx, ty + 11, 18, 3, "#3b2313");
      pxRect(ctx, tx + 7, ty + 11, 5, 3, "#ffd166");
    }
  }

  // Climbing replaces both swinging arms. Keep the grips at different heights
  // even at mid-stride, when the hands used to land on the very same pixels.
  function renderClimbingArm(ctx, custom, k, far) {
    const phase = k.frameIdx * Math.PI / 4;
    const lift = Math.round(3 * Math.sin(phase)) * (far ? 1 : -1);
    // Leave clearance for wide hairstyles beside the upper hand.
    const release = Math.max(0, Math.round(Math.cos(phase + Math.PI / 4) * (far ? 1 : -2)));
    const shoulderX = far ? 7 : -5;
    const shoulderY = -24 + k.bodyY;
    const elbowX = far ? 13 : 5;
    const elbowY = (far ? -25 : -19) + k.bodyY - Math.round(lift / 2);
    const handX = 16 - release;
    const handY = (far ? -36 : -24) - lift;
    const skin = custom.skinColor || "#ffeaa7";
    const cloth = custom.shirt === "labcoat" ? "#f8fafc" : custom.shirtColor || "#2a5298";
    const sleeve = custom.shirt === "vest" ? skin : cloth;

    // Trace both bones before filling so the elbow has one continuous outline.
    function segment(x, y, endX, endY, pad, color) {
      const steps = Math.max(Math.abs(endX - x), Math.abs(endY - y), 1);
      for (let i = 0; i <= steps; i++) {
        pxRect(ctx, x + (endX - x) * i / steps - 2 - pad,
          y + (endY - y) * i / steps - 2 - pad, 4 + 2 * pad, 4 + 2 * pad, color);
      }
    }
    for (const pad of [1, 0]) {
      const color = pad ? "#14111d" : far ? shadeColor(sleeve, -32) : sleeve;
      segment(shoulderX, shoulderY, elbowX, elbowY, pad, color);
      segment(elbowX, elbowY, handX, handY + 2, pad, color);
    }
    drawOutlinedRect(ctx, handX, handY, 4, 4, far ? shadeColor(skin, -20) : skin);
  }

  function renderAnimePixelCharacter(ctx, ox, oy, gender, pose, frameIdx, isHero, custom) {
    ctx.save();
    ctx.translate(ox, oy); // Foot-ground origin (0, 0), facing RIGHT (+X)

    const isF = Boolean(gender && typeof gender === "string" && gender.includes("f"));
    const climbing = pose === "climb";
    const k = getCharacterPose(climbing ? "walk" : pose, frameIdx);
    k.frameIdx = frameIdx || 0;
    const follow = Math.sin((frameIdx || 0) * Math.PI / 4 - 0.9);
    k.hairLag += follow * (pose === "run" || pose === "fall" ? 1.5 : 0.5);
    k.capeLift += Math.sin((frameIdx || 0) * Math.PI / 4 - 1.7);
    if (pose === "jump") ctx.scale(0.94, 1.08);
    else if (pose === "fall") ctx.scale(0.96, 1.05);
    else if (pose === "land") { const squash = [0.18, 0.12, 0.05, 0][frameIdx % 4]; ctx.scale(1 + squash, 1 - squash); }
    const bodyY = k.bodyY;
    const lean = k.lean;

    // 1. PRESERVED + REWORKED FULL-BODY COSTUMES (WITH 8-FRAME POSE ARTICULATION)
    if (custom.costume && custom.costume !== "none") {
      renderCostumePixelArt(ctx, custom.costume, k, isHero, frameIdx);
      if (climbing) {
        renderClimbingArm(ctx, custom, k, true);
        renderClimbingArm(ctx, custom, k, false);
      }
      ctx.restore();
      return;
    }

    const skin = custom.skinColor || "#ffeaa7";
    const skinShadow = shadeColor(skin, -28);
    const skinWarm = shadeColor(skin, -12);
    const hColor = custom.hairColor || "#e17055";
    const hDark = shadeColor(hColor, -42);
    const hLite = shadeColor(hColor, 34);
    const sColor = custom.shirtColor || "#2a5298";
    const sDark = shadeColor(sColor, -36);
    const sLite = shadeColor(sColor, 26);
    const pColor = custom.pantsColor || "#1a252c";
    const pDark = shadeColor(pColor, -26);
    const outline = "#14111d";

    const drawArm = (shoulderX, armA, armB, isBack) => {
      if (climbing) return renderClimbingArm(ctx, custom, k, isBack);
      const sx = Math.round(shoulderX + lean);
      const sy = Math.round(-25 + bodyY);
      const shirt = custom.shirt || "overalls";
      const sleeveBase = shirt === "vest" ? (isBack ? skinShadow : skin) : shirt === "labcoat" ? "#f8fafc" : isBack ? sDark : sColor;
      const sleeveShade = shirt === "labcoat" ? "#cbd5e1" : isBack ? sDark : shadeColor(sColor, -20);
      const handCol = isBack ? skinShadow : skin;

      pxRect(ctx, sx + armA * 0.45 - 1, sy - 1, 6, 9, outline);
      pxRect(ctx, sx + armA * 0.45, sy, 4, 7, sleeveBase);
      pxRect(ctx, sx + armA * 0.45, sy + 5, 4, 2, sleeveShade);
      pxRect(ctx, sx + armA * 0.85, sy + 6 + armB, 4, 5, sleeveBase);
      pxRect(ctx, sx + armA * 0.95, sy + 10 + armB, 4, 3, handCol);
      pxRect(ctx, sx + armA * 0.95, sy + 12 + armB, 4, 1, skinShadow);
    };

    // LAYER 1: BACK HAIR (behind back items & shoulders)
    const hStyle = custom.hairStyle || "short";
    if (hStyle === "long" || hStyle === "wavy" || hStyle === "hime" || hStyle === "wolfcut" || hStyle === "halfup") {
      const len = hStyle === "hime" ? 22 : hStyle === "wolfcut" ? 17 : 20;
      const bw = hStyle === "wolfcut" ? 23 : 21;
      const bx = -12 + lean + k.hairLag;
      pxRect(ctx, bx - 1, -41 + bodyY, bw + 2, len + 2, outline);
      pxRect(ctx, bx, -40 + bodyY, bw, len, hDark);
      pxRect(ctx, bx + 2, -37 + bodyY, bw - 5, Math.max(4, len - 5), hColor);
      if (hStyle === "wolfcut") {
        pxRect(ctx, bx - 3, -27 + bodyY, 4, 5, hDark);
        pxRect(ctx, bx + bw - 1, -28 + bodyY, 3, 5, hDark);
      }
    } else if (hStyle === "ultra") {
      const bx = -13 + lean + k.hairLag;
      pxRect(ctx, bx - 1, -41 + bodyY, 24, 36, outline);
      pxRect(ctx, bx, -40 + bodyY, 22, 34, hDark);
      pxRect(ctx, bx + 2, -37 + bodyY, 17, 29, hColor);
    } else if (hStyle === "ponytail") {
      const tx = -16 + lean + k.hairLag;
      drawOutlinedRect(ctx, tx, -43 + bodyY, 7, 16, hDark, outline);
      drawOutlinedRect(ctx, tx - 2 + k.hairLag * 0.4, -34 + bodyY, 5, 10, hColor, outline);
    }

    // LAYER 2: BACK ITEM / CAPE / WINGS / BACKPACK
    const backItem = custom.backItem !== undefined ? custom.backItem : isHero ? "hero_cape" : "none";
    renderBackItemPixelArt(ctx, backItem, isF, lean, bodyY, k);

    // LAYER 3: BACK ARM & BACK LEG
    drawArm(6, k.bArmA, k.bArmB, true);
    renderPantsAndLegPixelArt(ctx, custom, -2, k.bLegX, k.bLegY, true, bodyY, pColor, pDark, skin, skinShadow, outline);

    // LAYER 4: FRONT LEG
    renderPantsAndLegPixelArt(ctx, custom, 2, k.fLegX, k.fLegY, false, bodyY, pColor, pDark, skin, skinShadow, outline);

    // Pleated skirt flare above legs
    if (custom.pants === "skirt" || custom.pants === "overall_skirt") {
      ctx.fillStyle = pDark;
      ctx.beginPath();
      ctx.moveTo(-10 + lean, -15 + bodyY);
      ctx.lineTo(10 + lean, -15 + bodyY);
      ctx.lineTo(13 + lean, -7 + bodyY);
      ctx.lineTo(-12 + lean, -7 + bodyY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = pColor;
      ctx.beginPath();
      ctx.moveTo(-9 + lean, -15 + bodyY);
      ctx.lineTo(9 + lean, -15 + bodyY);
      ctx.lineTo(11 + lean, -8 + bodyY);
      ctx.lineTo(-10 + lean, -8 + bodyY);
      ctx.closePath();
      ctx.fill();
      pxRect(ctx, -4 + lean, -14 + bodyY, 2, 6, pDark);
      pxRect(ctx, 3 + lean, -14 + bodyY, 2, 6, pDark);
      pxRect(ctx, -10 + lean, -9 + bodyY, 21, 1, custom.pants === "overall_skirt" ? "#ffd166" : shadeColor(pColor, 28));
    }

    // LAYER 5: SHADED TORSO & 10 SHIRT VARIANTS
    renderTorsoAndShirtPixelArt(ctx, custom, lean, bodyY, sColor, sDark, sLite, pColor, skin, skinWarm, outline);

    // LAYER 6: SCULPTED ANIME HEAD, NECK SHADOW & EXPRESSIVE EYES
    const hx = Math.round(-8 + lean);
    const hy = Math.round(-43 + bodyY);
    pxRect(ctx, hx + 5, hy + 15, 6, 3, skinShadow);
    pxRect(ctx, hx - 1, hy - 1, 18, 17, outline);
    pxRect(ctx, hx, hy, 16, 15, skin);
    pxRect(ctx, hx, hy + 1, 3, 13, skinWarm);
    pxRect(ctx, hx + 2, hy + 13, 12, 2, skinShadow);
    pxRect(ctx, hx - 1, hy + 7, 2, 4, skinWarm);

    if (custom.hat !== "glasses" && hStyle !== "emo") {
      if (k.blink) {
        pxRect(ctx, hx + 6, hy + 8, 3, 1, outline);
        pxRect(ctx, hx + 12, hy + 8, 3, 1, outline);
      } else {
        pxRect(ctx, hx + 6, hy + 4, 3, 1, hDark);
        pxRect(ctx, hx + 12, hy + 4, 3, 1, hDark);
        pxRect(ctx, hx + 6, hy + 6, 3, 4, "#ffffff");
        pxRect(ctx, hx + 7, hy + 6, 2, 4, "#1e1b2e");
        pxRect(ctx, hx + 7, hy + 6, 1, 1, "#ffffff");
        pxRect(ctx, hx + 12, hy + 6, 3, 4, "#ffffff");
        pxRect(ctx, hx + 13, hy + 6, 2, 4, "#1e1b2e");
        pxRect(ctx, hx + 13, hy + 6, 1, 1, "#ffffff");
      }
    } else if (hStyle === "emo") {
      pxRect(ctx, hx + 12, hy + 6, 3, 4, "#ffffff");
      pxRect(ctx, hx + 13, hy + 6, 2, 4, "#1e1b2e");
      pxRect(ctx, hx + 13, hy + 6, 1, 1, "#ffffff");
    }
    pxRect(ctx, hx + 4, hy + 10, 2, 1, "rgba(255, 107, 129, 0.45)");
    pxRect(ctx, hx + 14, hy + 10, 2, 1, "rgba(255, 107, 129, 0.45)");
    pxRect(ctx, hx + 10, hy + 12, 2, 1, skinShadow);

    // LAYER 7: ALL 24 HAIRSTYLES (REMAKED + 4 NEW)
    renderHairstylePixelArt(ctx, hx, hy, hStyle, hColor, hDark, hLite, k);

    // LAYER 8: ALL 20 HATS & HEADGEAR (REMAKED + 6 NEW)
    renderHatPixelArt(ctx, hx, hy, custom.hat || "none", hColor, frameIdx);

    // LAYER 9: FRONT ARM & HELD HAND TOOL
    drawArm(-7, k.fArmA, k.fArmB, false);
    renderToolPixelArt(ctx, custom.tool || "none", lean, bodyY, k);

    ctx.restore();
  }

  function renderHairstylePixelArt(ctx, hx, hy, hStyle, hColor, hDark, hLite, k) {
    const outline = "#14111d";

    // Seamless outer-only crown painter: draws top & upper-side outlines only (no bottom seam across forehead)
    const paintCrown = (topY = -3, h = 6, leftExt = 1, rightExt = 1) => {
      const x0 = hx - leftExt;
      const w = 16 + leftExt + rightExt;
      pxRect(ctx, x0 - 1, hy + topY - 1, w + 2, 1, outline);
      pxRect(ctx, x0 - 1, hy + topY, 1, h, outline);
      pxRect(ctx, x0 + w, hy + topY, 1, h, outline);
      pxRect(ctx, x0, hy + topY, w, h, hColor);
      pxRect(ctx, x0 + 3, hy + topY + 1, Math.max(4, w - 6), 2, hLite);
    };

    if (hStyle === "bald") {
      pxRect(ctx, hx + 4, hy + 1, 5, 2, "rgba(255,255,255,0.55)");
      pxRect(ctx, hx + 10, hy + 2, 2, 1, "rgba(255,255,255,0.35)");
      return;
    }

    if (hStyle === "buzz") {
      paintCrown(-2, 4, 0, 0);
      pxRect(ctx, hx - 1, hy + 1, 2, 6, hDark);
      pxRect(ctx, hx + 15, hy + 1, 1, 4, hDark);
      return;
    }

    if (hStyle === "mohawk") {
      // Shaved skin sides + centered tall punk crest
      drawOutlinedRect(ctx, hx + 4, hy - 10, 7, 12, hColor, outline);
      pxRect(ctx, hx + 6, hy - 9, 3, 9, hLite);
      pxRect(ctx, hx + 4, hy - 3, 2, 5, hDark);
      return;
    }

    if (hStyle === "afro") {
      ctx.fillStyle = outline;
      ctx.beginPath();
      ctx.ellipse(hx + 8, hy + 1, 15, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hDark;
      ctx.beginPath();
      ctx.ellipse(hx + 8, hy + 1, 14, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hColor;
      ctx.beginPath();
      ctx.ellipse(hx + 9, hy, 12, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      pxRect(ctx, hx + 6, hy - 8, 6, 3, hLite);
      return;
    }

    if (hStyle === "long" || hStyle === "ultra") {
      const drop = hStyle === "ultra" ? 31 : 19;
      paintCrown(-3, 6, 2, 1);
      pxRect(ctx, hx - 3, hy + 2, 1, drop, outline);
      pxRect(ctx, hx - 2, hy + 2, 5, drop, hColor);
      pxRect(ctx, hx - 1, hy + 7, 2, Math.max(4, drop - 10), hLite);
      pxRect(ctx, hx + 14, hy + 2, 3, drop - 3, hColor);
      pxRect(ctx, hx + 4, hy + 2, 3, 4, hColor);
      pxRect(ctx, hx + 10, hy + 2, 4, 3, hColor);
    } else if (hStyle === "spiky") {
      paintCrown(-2, 5, 1, 1);
      drawOutlinedRect(ctx, hx, hy - 6, 4, 5, hColor, outline);
      drawOutlinedRect(ctx, hx + 5, hy - 9, 5, 8, hLite, outline);
      drawOutlinedRect(ctx, hx + 11, hy - 7, 4, 6, hColor, outline);
      pxRect(ctx, hx, hy - 2, 16, 4, hColor); // blend base cleanly into spikes
      pxRect(ctx, hx + 2, hy + 1, 3, 3, hColor);
      pxRect(ctx, hx + 8, hy + 1, 3, 4, hColor);
      pxRect(ctx, hx + 13, hy + 1, 3, 5, hColor);
      pxRect(ctx, hx - 2, hy + 2, 3, 6, hDark);
    } else if (hStyle === "ponytail") {
      paintCrown(-3, 5, 1, 1);
      pxRect(ctx, hx - 2, hy + 2, 3, 6, hDark);
      pxRect(ctx, hx + 3, hy + 2, 3, 3, hColor);
      pxRect(ctx, hx + 11, hy + 2, 4, 4, hColor);
      pxRect(ctx, hx - 4, hy - 2, 3, 3, "#ffd166"); // tie
      pxRect(ctx, hx - 8 + k.hairLag, hy - 3, 5, 15, hColor);
      pxRect(ctx, hx - 7 + k.hairLag, hy + 1, 2, 8, hLite);
    } else if (hStyle === "bob") {
      paintCrown(-3, 6, 2, 2);
      pxRect(ctx, hx - 4, hy + 2, 1, 12, outline);
      pxRect(ctx, hx - 3, hy + 2, 5, 12, hColor);
      pxRect(ctx, hx + 14, hy + 2, 3, 11, hColor);
      pxRect(ctx, hx + 17, hy + 2, 1, 11, outline);
      pxRect(ctx, hx + 2, hy + 2, 12, 2, hColor);
      pxRect(ctx, hx - 1, hy + 13, 3, 1, outline);
    } else if (hStyle === "bun") {
      paintCrown(-2, 5, 1, 1);
      pxRect(ctx, hx - 2, hy + 2, 3, 6, hDark);
      pxRect(ctx, hx + 3, hy + 2, 4, 3, hColor);
      pxRect(ctx, hx + 11, hy + 2, 4, 3, hColor);
      drawOutlinedRect(ctx, hx + 4, hy - 8, 8, 6, hColor, outline);
      pxRect(ctx, hx + 5, hy - 7, 4, 2, hLite);
      pxRect(ctx, hx + 7, hy - 5, 2, 2, "#ffd166");
    } else if (hStyle === "twintail") {
      paintCrown(-3, 5, 1, 1);
      pxRect(ctx, hx + 2, hy + 2, 4, 3, hColor);
      pxRect(ctx, hx + 11, hy + 2, 4, 3, hColor);
      drawOutlinedRect(ctx, hx - 6 + k.hairLag, hy, 5, 16, hColor, outline);
      drawOutlinedRect(ctx, hx + 15, hy, 4, 16, hColor, outline);
      pxRect(ctx, hx - 5 + k.hairLag, hy + 5, 2, 7, hLite);
      pxRect(ctx, hx - 5 + k.hairLag, hy, 3, 2, "#ff4d6d");
      pxRect(ctx, hx + 16, hy, 3, 2, "#ff4d6d");
    } else if (hStyle === "undercut") {
      pxRect(ctx, hx - 1, hy + 1, 4, 7, hDark);
      paintCrown(-5, 6, 0, 2);
      pxRect(ctx, hx + 13, hy, 4, 3, hColor);
    } else if (hStyle === "wavy") {
      paintCrown(-3, 6, 2, 1);
      pxRect(ctx, hx - 3, hy + 2, 4, 8, hColor);
      pxRect(ctx, hx - 5 + k.hairLag, hy + 9, 5, 9, hColor);
      pxRect(ctx, hx + 14, hy + 2, 3, 11, hColor);
      pxRect(ctx, hx + 4, hy + 2, 4, 3, hColor);
      pxRect(ctx, hx + 10, hy + 2, 4, 3, hColor);
    } else if (hStyle === "sidebraid") {
      paintCrown(-3, 5, 1, 1);
      pxRect(ctx, hx - 2, hy + 2, 3, 7, hDark);
      pxRect(ctx, hx + 2, hy + 2, 11, 2, hColor);
      drawOutlinedRect(ctx, hx + 13, hy + 2, 5, 19, hColor, outline);
      pxRect(ctx, hx + 14, hy + 6, 3, 2, hDark);
      pxRect(ctx, hx + 14, hy + 11, 3, 2, hDark);
      pxRect(ctx, hx + 14, hy + 17, 3, 2, "#ffd166");
    } else if (hStyle === "hime") {
      paintCrown(-3, 6, 2, 1);
      pxRect(ctx, hx + 1, hy + 2, 14, 3, hColor);
      pxRect(ctx, hx - 4, hy + 2, 1, 18, outline);
      pxRect(ctx, hx - 3, hy + 2, 4, 19, hColor);
      pxRect(ctx, hx + 14, hy + 2, 3, 18, hColor);
    } else if (hStyle === "emo") {
      paintCrown(-3, 6, 1, 1);
      pxRect(ctx, hx - 2, hy + 2, 4, 11, hDark);
      pxRect(ctx, hx + 2, hy + 2, 10, 6, hColor);
      pxRect(ctx, hx + 3, hy + 7, 7, 3, hColor);
      pxRect(ctx, hx + 4, hy + 9, 4, 2, hDark);
      pxRect(ctx, hx + 5, hy + 4, 4, 2, hLite);
    } else if (hStyle === "odango") {
      paintCrown(-2, 5, 1, 1);
      pxRect(ctx, hx - 2, hy + 2, 3, 6, hDark);
      pxRect(ctx, hx + 3, hy + 2, 3, 3, hColor);
      pxRect(ctx, hx + 11, hy + 2, 4, 3, hColor);
      drawOutlinedRect(ctx, hx - 3, hy - 7, 6, 6, hColor, outline);
      drawOutlinedRect(ctx, hx + 13, hy - 7, 6, 6, hColor, outline);
      pxRect(ctx, hx - 1, hy - 5, 2, 2, "#ffd166");
      pxRect(ctx, hx + 15, hy - 5, 2, 2, "#ffd166");
    } else if (hStyle === "slick") {
      paintCrown(-4, 6, 1, 1);
      pxRect(ctx, hx - 2, hy + 1, 3, 7, hDark);
      pxRect(ctx, hx + 14, hy - 3, 3, 4, hColor);
    } else if (hStyle === "messy") {
      paintCrown(-3, 5, 1, 1);
      drawOutlinedRect(ctx, hx - 3, hy - 5, 5, 4, hColor, outline);
      drawOutlinedRect(ctx, hx + 5, hy - 7, 6, 5, hLite, outline);
      drawOutlinedRect(ctx, hx + 12, hy - 5, 5, 4, hColor, outline);
      pxRect(ctx, hx, hy - 2, 16, 4, hColor);
      pxRect(ctx, hx - 2, hy + 2, 3, 8, hDark);
      pxRect(ctx, hx + 4, hy + 1, 3, 4, hColor);
      pxRect(ctx, hx + 10, hy + 1, 2, 3, hDark);
      pxRect(ctx, hx + 14, hy + 2, 3, 8, hColor);
    } else if (hStyle === "ahoge") {
      paintCrown(-3, 5, 1, 1);
      pxRect(ctx, hx - 2, hy + 1, 4, 7, hDark);
      pxRect(ctx, hx + 4, hy + 2, 4, 3, hColor);
      pxRect(ctx, hx + 12, hy + 2, 3, 4, hColor);
      // Outlined bouncing anime antenna strand
      pxRect(ctx, hx + 5, hy - 10, 6, 4, outline);
      pxRect(ctx, hx + 6, hy - 8, 2, 6, hColor);
      pxRect(ctx, hx + 6, hy - 10, 5, 3, hLite);
      pxRect(ctx, hx + 10, hy - 8, 2, 2, hColor);
    } else if (hStyle === "wolfcut") {
      paintCrown(-3, 5, 2, 1);
      pxRect(ctx, hx + 1, hy + 2, 13, 3, hColor);
      pxRect(ctx, hx - 4, hy + 2, 5, 14, hColor);
      pxRect(ctx, hx - 6 + k.hairLag, hy + 10, 4, 7, hLite);
      pxRect(ctx, hx + 13, hy + 2, 4, 12, hColor);
    } else if (hStyle === "drill") {
      paintCrown(-3, 5, 1, 1);
      pxRect(ctx, hx + 2, hy + 2, 4, 3, hColor);
      pxRect(ctx, hx + 11, hy + 2, 4, 3, hColor);
      // Tapered coiled twin spiral drills + ribbons
      drawOutlinedRect(ctx, hx - 6 + k.hairLag, hy, 5, 7, hColor, outline);
      drawOutlinedRect(ctx, hx - 5 + k.hairLag, hy + 7, 4, 5, hColor, outline);
      drawOutlinedRect(ctx, hx - 4 + k.hairLag, hy + 12, 3, 4, hDark, outline);
      drawOutlinedRect(ctx, hx + 15, hy, 5, 7, hColor, outline);
      drawOutlinedRect(ctx, hx + 15, hy + 7, 4, 5, hColor, outline);
      drawOutlinedRect(ctx, hx + 16, hy + 12, 3, 4, hDark, outline);
      pxRect(ctx, hx - 5 + k.hairLag, hy + 4, 3, 1, hDark);
      pxRect(ctx, hx + 16, hy + 4, 3, 1, hDark);
      pxRect(ctx, hx - 5 + k.hairLag, hy - 1, 4, 2, "#fb7185");
      pxRect(ctx, hx + 15, hy - 1, 4, 2, "#fb7185");
    } else if (hStyle === "halfup") {
      paintCrown(-3, 5, 1, 1);
      pxRect(ctx, hx - 3, hy + 2, 4, 18, hColor);
      pxRect(ctx, hx + 14, hy + 2, 3, 15, hColor);
      pxRect(ctx, hx + 3, hy + 2, 4, 3, hColor);
      pxRect(ctx, hx + 11, hy + 2, 3, 3, hColor);
      drawOutlinedRect(ctx, hx - 5 + k.hairLag, hy - 3, 6, 5, hColor, outline);
      pxRect(ctx, hx - 7, hy - 2, 10, 2, "#ffd166"); // golden hairpin
      pxRect(ctx, hx - 8, hy - 3, 2, 3, "#f43f5e"); // red tassel
    } else {
      // Classic short hero hair
      paintCrown(-3, 5, 1, 1);
      pxRect(ctx, hx - 2, hy + 1, 3, 7, hDark);
      pxRect(ctx, hx + 3, hy + 2, 4, 3, hColor);
      pxRect(ctx, hx + 11, hy + 2, 4, 4, hColor);
    }
  }

  function renderHatPixelArt(ctx, hx, hy, hat, hColor, frameIdx) {
    if (!hat || hat === "none") return;
    const outline = "#14111d";
    const bob = Math.sin((frameIdx || 0) * 0.9) * 1.2;

    if (hat === "straw") {
      pxRect(ctx, hx - 8, hy - 4, 32, 6, outline);
      pxRect(ctx, hx - 7, hy - 3, 30, 4, "#e9c46a");
      pxRect(ctx, hx - 5, hy - 2, 26, 1, "#d4a373");
      drawOutlinedRect(ctx, hx - 1, hy - 10, 18, 7, "#f3d57b", outline);
      pxRect(ctx, hx + 2, hy - 9, 10, 2, "#fef08a");
      pxRect(ctx, hx - 1, hy - 5, 18, 2, "#2a9d8f");
    } else if (hat === "bandana") {
      drawOutlinedRect(ctx, hx - 1, hy - 2, 18, 4, "#e63946", outline);
      pxRect(ctx, hx + 2, hy - 1, 10, 1, "#ff758f");
      pxRect(ctx, hx - 6, hy, 5, 5, "#b91c1c");
      pxRect(ctx, hx - 8, hy + 3, 4, 4, "#e63946");
    } else if (hat === "crown") {
      pxRect(ctx, hx - 1, hy - 1, 18, 2, "#2d6a4f");
      pxRect(ctx, hx + 1, hy - 4, 4, 4, "#ff4d6d");
      pxRect(ctx, hx + 6, hy - 4, 4, 4, "#ffd166");
      pxRect(ctx, hx + 11, hy - 4, 4, 4, "#00f5d4");
      pxRect(ctx, hx + 7, hy - 3, 2, 2, "#ffffff");
    } else if (hat === "beret") {
      ctx.fillStyle = outline;
      ctx.beginPath();
      ctx.ellipse(hx + 7, hy - 3, 13, 6, -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#6d597a";
      ctx.beginPath();
      ctx.ellipse(hx + 7, hy - 3, 12, 5, -0.18, 0, Math.PI * 2);
      ctx.fill();
      pxRect(ctx, hx + 4, hy - 6, 7, 2, "#9a82ab");
      pxRect(ctx, hx + 6, hy - 10, 2, 3, "#4a3b59");
    } else if (hat === "circlet") {
      drawOutlinedRect(ctx, hx, hy, 16, 3, "#ffd166", outline);
      pxRect(ctx, hx + 7, hy - 1, 3, 4, "#00f5d4");
      pxRect(ctx, hx + 8, hy, 1, 2, "#ffffff");
    } else if (hat === "witch") {
      drawOutlinedRect(ctx, hx - 6, hy - 2, 28, 4, "#4a154b", outline);
      ctx.fillStyle = outline;
      ctx.beginPath();
      ctx.moveTo(hx - 2, hy - 2);
      ctx.lineTo(hx + 10, hy - 19);
      ctx.lineTo(hx + 17, hy - 2);
      ctx.fill();
      ctx.fillStyle = "#5b1c5d";
      ctx.beginPath();
      ctx.moveTo(hx - 1, hy - 2);
      ctx.lineTo(hx + 10, hy - 18);
      ctx.lineTo(hx + 16, hy - 2);
      ctx.fill();
      pxRect(ctx, hx + 4, hy - 4, 8, 2, "#ffd166");
    } else if (hat === "knight") {
      drawOutlinedRect(ctx, hx - 1, hy - 5, 18, 14, "#64748b", outline);
      pxRect(ctx, hx + 2, hy - 4, 12, 3, "#cbd5e1");
      pxRect(ctx, hx + 4, hy + 1, 11, 3, "#0f172a");
      pxRect(ctx, hx + 5, hy - 12, 5, 7, "#ef4444");
      pxRect(ctx, hx + 3, hy - 11, 2, 4, "#dc2626");
    } else if (hat === "king") {
      ctx.fillStyle = outline;
      ctx.beginPath();
      ctx.moveTo(hx - 1, hy);
      ctx.lineTo(hx - 1, hy - 10);
      ctx.lineTo(hx + 4, hy - 5);
      ctx.lineTo(hx + 8, hy - 12);
      ctx.lineTo(hx + 12, hy - 5);
      ctx.lineTo(hx + 17, hy - 10);
      ctx.lineTo(hx + 17, hy);
      ctx.fill();
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.moveTo(hx, hy - 1);
      ctx.lineTo(hx, hy - 9);
      ctx.lineTo(hx + 4, hy - 4);
      ctx.lineTo(hx + 8, hy - 11);
      ctx.lineTo(hx + 12, hy - 4);
      ctx.lineTo(hx + 16, hy - 9);
      ctx.lineTo(hx + 16, hy - 1);
      ctx.fill();
      pxRect(ctx, hx + 7, hy - 5, 2, 2, "#ef4444");
      pxRect(ctx, hx + 1, hy - 4, 2, 2, "#10b981");
      pxRect(ctx, hx + 13, hy - 4, 2, 2, "#10b981");
    } else if (hat === "cowboy") {
      drawOutlinedRect(ctx, hx - 6, hy - 2, 28, 3, "#78350f", outline);
      pxRect(ctx, hx - 6, hy - 5, 3, 4, "#78350f");
      pxRect(ctx, hx + 19, hy - 5, 3, 4, "#78350f");
      drawOutlinedRect(ctx, hx, hy - 9, 16, 8, "#92400e", outline);
      pxRect(ctx, hx, hy - 3, 16, 2, "#3e2723");
      pxRect(ctx, hx + 7, hy - 3, 3, 2, "#ffd166");
    } else if (hat === "catears") {
      ctx.fillStyle = outline;
      ctx.beginPath();
      ctx.moveTo(hx - 1, hy - 1);
      ctx.lineTo(hx + 2, hy - 10);
      ctx.lineTo(hx + 7, hy - 1);
      ctx.moveTo(hx + 9, hy - 1);
      ctx.lineTo(hx + 14, hy - 10);
      ctx.lineTo(hx + 17, hy - 1);
      ctx.fill();
      ctx.fillStyle = hColor;
      ctx.beginPath();
      ctx.moveTo(hx, hy - 1);
      ctx.lineTo(hx + 2, hy - 9);
      ctx.lineTo(hx + 6, hy - 1);
      ctx.moveTo(hx + 10, hy - 1);
      ctx.lineTo(hx + 14, hy - 9);
      ctx.lineTo(hx + 16, hy - 1);
      ctx.fill();
      pxRect(ctx, hx + 2, hy - 5, 2, 3, "#ec4899");
      pxRect(ctx, hx + 12, hy - 5, 2, 3, "#ec4899");
    } else if (hat === "pirate") {
      ctx.fillStyle = outline;
      ctx.beginPath();
      ctx.moveTo(hx - 7, hy);
      ctx.lineTo(hx + 8, hy - 11);
      ctx.lineTo(hx + 23, hy);
      ctx.lineTo(hx + 8, hy - 4);
      ctx.fill();
      ctx.fillStyle = "#18181b";
      ctx.beginPath();
      ctx.moveTo(hx - 6, hy - 1);
      ctx.lineTo(hx + 8, hy - 10);
      ctx.lineTo(hx + 22, hy - 1);
      ctx.lineTo(hx + 8, hy - 4);
      ctx.fill();
      pxRect(ctx, hx + 7, hy - 7, 3, 2, "#ffd166");
      pxRect(ctx, hx - 2, hy - 3, 18, 1, "#dc2626");
    } else if (hat === "glasses") {
      drawOutlinedRect(ctx, hx + 2, hy + 5, 6, 4, "#0f172a", outline);
      drawOutlinedRect(ctx, hx + 10, hy + 5, 6, 4, "#0f172a", outline);
      pxRect(ctx, hx + 8, hy + 6, 2, 2, "#0f172a");
      pxRect(ctx, hx + 3, hy + 5, 2, 2, "#38bdf8");
      pxRect(ctx, hx + 11, hy + 5, 2, 2, "#38bdf8");
    } else if (hat === "santa") {
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(hx - 1, hy - 2);
      ctx.lineTo(hx + 18, hy - 13);
      ctx.lineTo(hx + 15, hy - 2);
      ctx.fill();
      drawOutlinedRect(ctx, hx - 2, hy - 3, 20, 3, "#ffffff", outline);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(hx + 19, hy - 13, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (hat === "foxmask") {
      // Kitsune mask worn slightly cocked on top-left of head
      drawOutlinedRect(ctx, hx - 3, hy - 9, 11, 9, "#f8fafc", outline);
      pxRect(ctx, hx - 3, hy - 12, 3, 3, "#f8fafc"); // fox ears
      pxRect(ctx, hx + 5, hy - 12, 3, 3, "#f8fafc");
      pxRect(ctx, hx - 2, hy - 11, 2, 2, "#ef4444");
      pxRect(ctx, hx + 6, hy - 11, 2, 2, "#ef4444");
      pxRect(ctx, hx - 1, hy - 6, 2, 2, "#ef4444"); // mask eyes & markings
      pxRect(ctx, hx + 4, hy - 6, 2, 2, "#ef4444");
      pxRect(ctx, hx + 1, hy - 3, 4, 1, "#ef4444");
    } else if (hat === "halo") {
      const hyGlow = Math.round(hy - 9 + bob);
      ctx.save();
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(hx + 8, hyGlow, 9, 3, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(254, 240, 138, 0.45)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(hx + 8, hyGlow, 10, 3.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (hat === "horns") {
      drawOutlinedRect(ctx, hx, hy - 8, 4, 7, "#991b1b", outline);
      drawOutlinedRect(ctx, hx + 12, hy - 8, 4, 7, "#991b1b", outline);
      pxRect(ctx, hx - 1, hy - 11, 3, 4, "#dc2626");
      pxRect(ctx, hx + 14, hy - 11, 3, 4, "#dc2626");
      pxRect(ctx, hx, hy - 10, 1, 2, "#fca5a5");
      pxRect(ctx, hx + 15, hy - 10, 1, 2, "#fca5a5");
    } else if (hat === "sprout") {
      pxRect(ctx, hx + 7, hy - 8, 2, 7, "#15803d");
      drawOutlinedRect(ctx, hx + 2, hy - 11, 5, 4, "#22c55e", outline);
      drawOutlinedRect(ctx, hx + 9, hy - 12, 5, 4, "#4ade80", outline);
      pxRect(ctx, hx + 10, hy - 11, 2, 2, "#bbf7d0");
    } else if (hat === "headset") {
      pxRect(ctx, hx - 1, hy - 4, 18, 3, "#1e293b");
      pxRect(ctx, hx + 2, hy - 4, 12, 1, "#38bdf8");
      drawOutlinedRect(ctx, hx - 3, hy + 3, 5, 8, "#0f172a", outline);
      pxRect(ctx, hx - 2, hy + 5, 3, 4, "#06b6d4");
      pxRect(ctx, hx + 1, hy + 10, 6, 1, "#64748b"); // mic boom
      pxRect(ctx, hx + 7, hy + 9, 2, 2, "#38bdf8");
    } else if (hat === "goggles") {
      pxRect(ctx, hx - 1, hy - 3, 18, 3, "#78350f");
      drawOutlinedRect(ctx, hx + 3, hy - 6, 5, 5, "#d97706", outline);
      drawOutlinedRect(ctx, hx + 10, hy - 6, 5, 5, "#d97706", outline);
      pxRect(ctx, hx + 4, hy - 5, 3, 3, "#38bdf8");
      pxRect(ctx, hx + 11, hy - 5, 3, 3, "#38bdf8");
      pxRect(ctx, hx + 4, hy - 5, 1, 1, "#ffffff");
      pxRect(ctx, hx + 11, hy - 5, 1, 1, "#ffffff");
    }
  }

  function renderCostumePixelArt(ctx, cost, k, isHero, frameIdx) {
    const legA = k.fLegX;
    const legB = k.bLegX;
    const by = k.bodyY;
    const lean = k.lean;
    const outline = "#14111d";

    if (cost === "banana") {
      pxRect(ctx, -5 + legB, -6, 3, 4, "#ffeaa7");
      pxRect(ctx, 2 + legA, -6, 3, 4, "#ffeaa7");
      drawOutlinedRect(ctx, -6 + legB, -3, 6, 3, "#ffd000", outline);
      drawOutlinedRect(ctx, 1 + legA, -3, 6, 3, "#ffd000", outline);
      ctx.fillStyle = outline;
      ctx.beginPath();
      ctx.moveTo(lean, -62 + by);
      ctx.quadraticCurveTo(22 + lean, -30 + by, 15, -1 + by);
      ctx.quadraticCurveTo(0, 5 + by, -15, -1 + by);
      ctx.quadraticCurveTo(-22 + lean, -30 + by, lean, -62 + by);
      ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(lean, -60 + by);
      ctx.quadraticCurveTo(20 + lean, -30 + by, 14, -2 + by);
      ctx.quadraticCurveTo(0, 4 + by, -14, -2 + by);
      ctx.quadraticCurveTo(-20 + lean, -30 + by, lean, -60 + by);
      ctx.fill();
      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(lean, -60 + by);
      ctx.quadraticCurveTo(8 + lean, -28 + by, 4, -2 + by);
      ctx.stroke();
      drawOutlinedRect(ctx, -3 + lean, -65 + by, 6, 5, "#2d6a4f", outline);
      ctx.fillStyle = "#ffeaa7";
      ctx.beginPath();
      ctx.ellipse(2 + lean, -32 + by, 7, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      pxRect(ctx, 0 + lean, -34 + by, 2, 3, "#1e1b18");
      pxRect(ctx, 5 + lean, -34 + by, 2, 3, "#1e1b18");
      return;
    }

    if (cost === "kirito") {
      // Twin Elucidator + Dark Repulser blades & billowing coat
      drawOutlinedRect(ctx, -14 + lean, -45 + by, 3, 29, "#27272a", outline);
      pxRect(ctx, -16 + lean, -39 + by, 7, 2, "#e2e8f0");
      drawOutlinedRect(ctx, 11 + lean, -45 + by, 3, 29, "#06b6d4", outline);
      pxRect(ctx, -6 + legB, -10, 4, 8, "#09090b");
      pxRect(ctx, 2 + legA, -10, 4, 8, "#09090b");
      drawOutlinedRect(ctx, -6 + legB, -3, 6, 3, "#27272a", outline);
      drawOutlinedRect(ctx, 2 + legA, -3, 6, 3, "#27272a", outline);
      drawOutlinedRect(ctx, -10 + lean, -26 + by, 20, 21, "#18181b", outline);
      pxRect(ctx, -8 + lean, -26 + by, 3, 16, "#e4e4e7");
      pxRect(ctx, 5 + lean, -26 + by, 3, 16, "#e4e4e7");
      pxRect(ctx, -7 + lean, -16 + by, 14, 2, "#94a3b8"); // chest strap
      drawOutlinedRect(ctx, -8 + lean, -42 + by, 16, 15, "#ffeaa7", outline);
      pxRect(ctx, -9 + lean, -45 + by, 18, 6, "#09090b");
      pxRect(ctx, -11 + lean, -42 + by, 4, 12, "#09090b");
      pxRect(ctx, 7 + lean, -42 + by, 4, 12, "#09090b");
      pxRect(ctx, 0 + lean, -35 + by, 2, 3, "#18181b");
      pxRect(ctx, 5 + lean, -35 + by, 2, 3, "#18181b");
      return;
    }

    if (cost === "naruto") {
      pxRect(ctx, -6 + legB, -10, 4, 7, "#f97316");
      pxRect(ctx, 2 + legA, -10, 4, 7, "#f97316");
      pxRect(ctx, -6 + legB, -3, 5, 3, "#1e40af");
      pxRect(ctx, 2 + legA, -3, 5, 3, "#1e40af");
      drawOutlinedRect(ctx, -10 + lean, -26 + by, 20, 16, "#f97316", outline);
      pxRect(ctx, -10 + lean, -26 + by, 20, 5, "#1e3a8a");
      pxRect(ctx, -2 + lean, -20 + by, 4, 4, "#dc2626"); // spiral crest
      drawOutlinedRect(ctx, -8 + lean, -42 + by, 16, 15, "#ffeaa7", outline);
      pxRect(ctx, -9 + lean, -46 + by, 18, 6, "#facc15");
      pxRect(ctx, -9 + lean, -41 + by, 18, 4, "#1e3a8a");
      pxRect(ctx, -4 + lean, -41 + by, 8, 3, "#cbd5e1");
      pxRect(ctx, -5 + lean, -33 + by, 3, 1, "#b45309"); // whisker marks
      pxRect(ctx, 1 + lean, -33 + by, 3, 1, "#b45309");
      pxRect(ctx, 0 + lean, -35 + by, 2, 3, "#0284c7");
      pxRect(ctx, 5 + lean, -35 + by, 2, 3, "#0284c7");
      return;
    }

    if (cost === "luffy") {
      pxRect(ctx, -6 + legB, -10, 4, 5, "#2563eb");
      pxRect(ctx, 2 + legA, -10, 4, 5, "#2563eb");
      pxRect(ctx, -6 + legB, -5, 5, 5, "#ffeaa7");
      pxRect(ctx, 2 + legA, -5, 5, 5, "#ffeaa7");
      pxRect(ctx, -9 + lean, -13 + by, 18, 3, "#eab308");
      drawOutlinedRect(ctx, -10 + lean, -26 + by, 20, 13, "#dc2626", outline);
      pxRect(ctx, -5 + lean, -26 + by, 10, 13, "#ffeaa7");
      drawOutlinedRect(ctx, -8 + lean, -42 + by, 16, 15, "#ffeaa7", outline);
      pxRect(ctx, -9 + lean, -43 + by, 18, 5, "#18181b");
      drawOutlinedRect(ctx, -15 + lean, -45 + by, 30, 4, "#fde047", outline);
      drawOutlinedRect(ctx, -9 + lean, -52 + by, 18, 8, "#fde047", outline);
      pxRect(ctx, -9 + lean, -46 + by, 18, 2, "#dc2626");
      pxRect(ctx, 0 + lean, -35 + by, 2, 3, "#18181b");
      pxRect(ctx, 5 + lean, -35 + by, 2, 3, "#18181b");
      return;
    }

    if (cost === "goku") {
      pxRect(ctx, -6 + legB, -10, 5, 9, "#1e3a8a");
      pxRect(ctx, 2 + legA, -10, 5, 9, "#1e3a8a");
      drawOutlinedRect(ctx, -10 + lean, -26 + by, 20, 15, "#ea580c", outline);
      pxRect(ctx, -10 + lean, -14 + by, 20, 3, "#1e3a8a");
      pxRect(ctx, -5 + lean, -26 + by, 10, 4, "#1e3a8a");
      drawOutlinedRect(ctx, -8 + lean, -42 + by, 16, 15, "#ffeaa7", outline);
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.moveTo(-12 + lean, -40 + by);
      ctx.lineTo(-18 + lean, -55 + by);
      ctx.lineTo(-5 + lean, -47 + by);
      ctx.lineTo(0 + lean, -60 + by);
      ctx.lineTo(8 + lean, -61 + by);
      ctx.lineTo(18 + lean, -54 + by);
      ctx.lineTo(11 + lean, -40 + by);
      ctx.fill();
      pxRect(ctx, 0 + lean, -35 + by, 2, 3, "#06b6d4");
      pxRect(ctx, 5 + lean, -35 + by, 2, 3, "#06b6d4");
      return;
    }

    if (cost === "dino") {
      pxRect(ctx, -15 + lean, -16 + by, 7, 10, "#15803d"); // spiky tail
      pxRect(ctx, -14 + lean, -24 + by, 4, 4, "#fde047"); // dorsal plate
      pxRect(ctx, -7 + legB, -10, 5, 9, "#22c55e");
      pxRect(ctx, 2 + legA, -10, 5, 9, "#22c55e");
      drawOutlinedRect(ctx, -11 + lean, -26 + by, 22, 16, "#22c55e", outline);
      pxRect(ctx, -6 + lean, -24 + by, 12, 12, "#86efac");
      drawOutlinedRect(ctx, -11 + lean, -47 + by, 22, 21, "#16a34a", outline);
      pxRect(ctx, -6 + lean, -41 + by, 12, 10, "#ffeaa7");
      pxRect(ctx, 0 + lean, -37 + by, 2, 3, "#1e1b18");
      pxRect(ctx, 4 + lean, -37 + by, 2, 3, "#1e1b18");
      return;
    }

    if (cost === "druid") {
      // Forest Arch-Druid: antlers + moss mantle + nature staff glow
      pxRect(ctx, -6 + legB, -10, 5, 9, "#3f6212");
      pxRect(ctx, 2 + legA, -10, 5, 9, "#3f6212");
      drawOutlinedRect(ctx, -11 + lean, -27 + by, 22, 17, "#166534", outline);
      pxRect(ctx, -9 + lean, -26 + by, 18, 6, "#86efac"); // moss collar
      pxRect(ctx, -4 + lean, -19 + by, 8, 8, "#78350f"); // bark breastplate
      drawOutlinedRect(ctx, -9 + lean, -44 + by, 18, 17, "#14532d", outline);
      pxRect(ctx, -6 + lean, -40 + by, 12, 11, "#1e1b18");
      pxRect(ctx, -1 + lean, -35 + by, 3, 2, "#fde047"); // glowing forest eyes
      pxRect(ctx, 5 + lean, -35 + by, 3, 2, "#fde047");
      // Antlers
      pxRect(ctx, -10 + lean, -54 + by, 3, 11, "#d6b37d");
      pxRect(ctx, -14 + lean, -53 + by, 4, 2, "#d6b37d");
      pxRect(ctx, 7 + lean, -54 + by, 3, 11, "#d6b37d");
      pxRect(ctx, 10 + lean, -53 + by, 4, 2, "#d6b37d");
      return;
    }

    if (cost === "alchemist") {
      pxRect(ctx, -6 + legB, -10, 4, 9, "#1e293b");
      pxRect(ctx, 2 + legA, -10, 4, 9, "#1e293b");
      drawOutlinedRect(ctx, -10 + lean, -26 + by, 20, 17, "#7f1d1d", outline);
      pxRect(ctx, -9 + lean, -16 + by, 18, 3, "#78350f");
      pxRect(ctx, -7 + lean, -18 + by, 4, 5, "#22d3ee"); // potion vial
      pxRect(ctx, 4 + lean, -18 + by, 4, 5, "#a855f7");
      drawOutlinedRect(ctx, -8 + lean, -42 + by, 16, 15, "#ffeaa7", outline);
      drawOutlinedRect(ctx, -13 + lean, -45 + by, 26, 4, "#3e2723", outline);
      drawOutlinedRect(ctx, -8 + lean, -54 + by, 16, 9, "#5d4037", outline);
      pxRect(ctx, -3 + lean, -48 + by, 4, 4, "#fbbf24"); // goggles on brim
      pxRect(ctx, 3 + lean, -48 + by, 4, 4, "#fbbf24");
      pxRect(ctx, -2 + lean, -47 + by, 2, 2, "#38bdf8");
      pxRect(ctx, 4 + lean, -47 + by, 2, 2, "#38bdf8");
      pxRect(ctx, 0 + lean, -35 + by, 2, 3, "#18181b");
      pxRect(ctx, 5 + lean, -35 + by, 2, 3, "#18181b");
      return;
    }

    if (cost === "samurai") {
      pxRect(ctx, -6 + legB, -10, 5, 9, "#1e1b18");
      pxRect(ctx, 2 + legA, -10, 5, 9, "#1e1b18");
      drawOutlinedRect(ctx, -11 + lean, -27 + by, 22, 17, "#991b1b", outline);
      pxRect(ctx, -9 + lean, -25 + by, 18, 3, "#ffd166"); // gold lacings
      pxRect(ctx, -9 + lean, -20 + by, 18, 3, "#ffd166");
      pxRect(ctx, -12 + lean, -13 + by, 24, 3, "#1e293b");
      pxRect(ctx, 8 + lean, -16 + by, 11, 3, "#cbd5e1"); // katana blade at hip
      drawOutlinedRect(ctx, -9 + lean, -44 + by, 18, 17, "#475569", outline); // kabuto helmet
      pxRect(ctx, -5 + lean, -39 + by, 11, 9, "#ffeaa7");
      pxRect(ctx, -2 + lean, -49 + by, 3, 6, "#ffd166"); // kabuto crest horns
      pxRect(ctx, 7 + lean, -49 + by, 3, 6, "#ffd166");
      pxRect(ctx, 0 + lean, -36 + by, 2, 3, "#18181b");
      pxRect(ctx, 5 + lean, -36 + by, 2, 3, "#18181b");
      return;
    }

    if (cost === "astronaut") {
      // Jetpack thruster
      drawOutlinedRect(ctx, -15 + lean, -26 + by, 5, 13, "#94a3b8", outline);
      pxRect(ctx, -14 + lean, -13 + by, 3, 3, frameIdx % 2 === 0 ? "#38bdf8" : "#f97316");
      pxRect(ctx, -7 + legB, -10, 5, 9, "#f8fafc");
      pxRect(ctx, 2 + legA, -10, 5, 9, "#f8fafc");
      drawOutlinedRect(ctx, -10 + lean, -27 + by, 20, 17, "#f8fafc", outline);
      pxRect(ctx, -4 + lean, -24 + by, 9, 6, "#cbd5e1"); // chest life-support module
      pxRect(ctx, -2 + lean, -22 + by, 2, 2, "#22c55e");
      pxRect(ctx, 2 + lean, -22 + by, 2, 2, "#ef4444");
      drawOutlinedRect(ctx, -10 + lean, -46 + by, 20, 19, "#f8fafc", outline);
      drawOutlinedRect(ctx, -4 + lean, -42 + by, 13, 11, "#f59e0b", outline); // gold reflective visor
      pxRect(ctx, 1 + lean, -40 + by, 5, 3, "#fef08a");
      return;
    }

    if (cost === "reaper") {
      drawOutlinedRect(ctx, -11 + lean, -27 + by, 22, 24, "#0f172a", outline);
      pxRect(ctx, -5 + lean, -25 + by, 10, 2, "#e2e8f0"); // skeletal ribs
      pxRect(ctx, -4 + lean, -21 + by, 8, 2, "#e2e8f0");
      pxRect(ctx, -3 + lean, -17 + by, 6, 2, "#cbd5e1");
      drawOutlinedRect(ctx, -10 + lean, -45 + by, 20, 18, "#020617", outline);
      pxRect(ctx, -5 + lean, -39 + by, 12, 10, "#1e1b4b");
      pxRect(ctx, -1 + lean, -35 + by, 3, 3, "#c084fc"); // arcane violet eyes
      pxRect(ctx, 5 + lean, -35 + by, 3, 3, "#c084fc");
      pxRect(ctx, 0 + lean, -34 + by, 1, 1, "#ffffff");
      pxRect(ctx, 6 + lean, -34 + by, 1, 1, "#ffffff");
      return;
    }

    // CYBER MECHA BOT (REMAKED)
    pxRect(ctx, -7 + legB, -11, 5, 10, "#1e293b");
    pxRect(ctx, 2 + legA, -11, 5, 10, "#1e293b");
    drawOutlinedRect(ctx, -8 + legB, -3, 7, 3, "#3b82f6", outline);
    drawOutlinedRect(ctx, 1 + legA, -3, 7, 3, "#3b82f6", outline);
    drawOutlinedRect(ctx, -11 + lean, -27 + by, 22, 16, "#1e293b", outline);
    pxRect(ctx, -9 + lean, -25 + by, 18, 12, "#2563eb");
    pxRect(ctx, -2 + lean, -23 + by, 6, 6, "#06b6d4"); // glowing core reactor
    pxRect(ctx, -1 + lean, -22 + by, 4, 4, "#ffffff");
    drawOutlinedRect(ctx, -9 + lean, -45 + by, 18, 17, "#1e293b", outline);
    pxRect(ctx, -6 + lean, -39 + by, 14, 5, "#06b6d4");
    pxRect(ctx, -4 + lean, -38 + by, 10, 1, "#ffffff");
  }

  // The leaderboard shares the dressing-room renderer, without creating an
  // engine, binding game inputs or polling for main.js outside the game.
  const portraitFrames = new Map();
  global.HFCharacterFrame = function (appearance, action = "idle", frame = 0) {
    const custom = appearance.custom;
    const key = JSON.stringify([appearance, action, frame]);
    if (portraitFrames.has(key)) return portraitFrames.get(key);
    const buf = createOffscreenBuffer(64, 80, true);
    if (!buf) return null;
    const ctx = buf.ctx;
    const sit = action === "sit", climb = action === "climb";
    const pose = sit ? "idle" : action;
    const dress = climb || sit ? { ...custom, tool: "none" } : custom;
    renderAnimePixelCharacter(ctx, 32, sit ? 80 : 72, appearance.gender, pose, frame, true, dress);
    const pants = custom.pantsColor || "#1a252c";
    if (sit) {
      const sleeve = custom.shirtColor || "#2a5298";
      const skin = custom.skinColor || "#ffeaa7";
      // Hips down, knees out and boot soles resting on the ground.
      ctx.clearRect(0, 69, 64, 11);
      drawOutlinedRect(ctx, 25, 66, 15, 5, shadeColor(pants, 20));
      drawOutlinedRect(ctx, 36, 63, 7, 8, pants);
      drawOutlinedRect(ctx, 41, 66, 6, 5, "#975b30");
      pxRect(ctx, 45, 67, 2, 4, "#422719");
      drawOutlinedRect(ctx, 26, 61, 5, 6, sleeve);
      pxRect(ctx, 29, 65, 5, 3, skin);
    }
    if (climb) {
      // Alternating grips and knees, following the same 8-step contact cycle.
      const reach = Math.round(5 * Math.sin(frame * Math.PI / 4));
      ctx.clearRect(0, 62, 64, 18);
      for (const side of [-1, 1]) {
        const rise = side * reach;
        const x = side === 1 ? 29 : 35;
        const color = side === 1 ? pants : shadeColor(pants, 23);
        drawOutlinedRect(ctx, x, 59, 10, 5, color);
        drawOutlinedRect(ctx, x + 6, 61, 5, 6 + rise, color);
        drawOutlinedRect(ctx, x + 6, 66 + rise, 8, 4, "#90502d");
      }
    }
    global.HFquantizeAndOutlineBuffer(buf);
    setBoundedCache(portraitFrames, key, buf.canvas, 180);
    return buf.canvas;
  };
  if (typeof document !== "undefined" && document.currentScript?.hasAttribute("data-hf-portraits")) return;

  /* ===== PROTOTYPE UPGRADES ON TerraQuestSuperEngine ===== */
  function applyGraphicsUpgrade(Engine) {
    if (global.__HF_GRAPHICS_UPGRADE_APPLIED__) return;
    const proto = Engine.prototype;
  const origGameLoop = proto.gameLoop;
  const origUpdate = proto.update;
  const origDestroy = proto.destroy;
  const origDrawThematicBackground = proto.drawThematicBackground;
  const origDrawFloatingIsland = proto.drawFloatingIsland;
  const origDrawEntities = proto.drawEntities;
  const origDrawCustomScene = proto.drawCustomizationScene;
  const origStartCustomScene = proto.startCustomizationScene;
  const origLoadRoom = proto.loadRoom;
  const origOpenCh1Minigame = proto.openCh1Minigame;
  const origDrawCh1MinigameCanvas = proto.drawCh1MinigameCanvas;
  const origShowMinigameResult = proto.showMinigameResult;
  const origApplySettings = proto.applySettings;
  const origHandleInteraction = proto.handleInteraction;

  proto._initGraphicsUpgradeCaches = function () {
    if (!this._spriteCache) this._spriteCache = new Map();
    if (!this._bgStaticCache) this._bgStaticCache = new Map();
  };

  // Resize only when CSS dimensions or device scale change. Sprites are authored at 2x.
  proto._syncWorldCanvas = function () {
    const canvas = this.canvas;
    if (!canvas) return;
    if (!this._canvasObserver && global.ResizeObserver) {
      this._canvasObserver = new global.ResizeObserver(() => { this._canvasSizeDirty = true; });
      this._canvasObserver.observe(canvas);
      this._canvasSizeDirty = true;
    }
    const dpr = Math.min(2, global.devicePixelRatio || 1);
    if (!this._canvasObserver || this._canvasSizeDirty || this._lastDpr !== dpr) {
      this._canvasSizeDirty = false;
      this._lastDpr = dpr;
      const rect = canvas.getBoundingClientRect?.();
      const width = clamp(Math.round((rect?.width || 960) * dpr), 960, 1920);
      const height = clamp(Math.round((rect?.height || 540) * dpr), 540, 1080);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
    }
    if (this.ctx) {
      this.ctx.setTransform(canvas.width / 960, 0, 0, canvas.height / 540, 0, 0);
      this.ctx.imageSmoothingEnabled = false;
    }
  };

  // 1. LIFECYCLE, LOOP DEDUPLICATION & FRAME DELTA CLAMP
  proto.gameLoop = function (token) {
    if (this.isDestroyed) return;
    if (token === undefined) {
      if (this._mainRafId && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(this._mainRafId);
      }
      this._loopToken = (this._loopToken || 0) + 1;
      token = this._loopToken;
      this._fixedClock = {};
    } else if (token !== this._loopToken) {
      return;
    }

    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    this._frameDtMs = FIXED_STEP_MS;

    const clock = this._fixedClock || (this._fixedClock = {});
    if (clock.last !== undefined && now - clock.last > 250) {
      clock.last = now; clock.accumulator = 0; clock.alpha = 0; this._renderSnapshot = null;
    }
    if (document.hidden) {
      clock.last = now; clock.accumulator = 0; clock.alpha = 0;
      this._renderSnapshot = null;
    } else global.HFadvanceFixedClock(clock, now, () => {
      const p = this.player;
      this._prevSpring = p?._spring || 0;
      this.prevPlayerX = p?.x; this.prevPlayerY = p?.y; this.prevCameraX = this.cameraX;
      const room = this.currentRoomId, state = this.gameState;
      if (now >= (this._hitStopUntil || 0)) this.update();
      this._renderSnapshot = { player: p, room, state };
    });
    // Each minigame draws its own canvas. Only the obscured world runs at a lower cadence.
    if (document.hidden || (this.gameState === "MINIGAME" && this._lastDrawState === "MINIGAME" &&
        now - this._lastWorldDraw < 100 && !this._canvasSizeDirty)) {
      if (!this.isDestroyed && token === this._loopToken) {
        this._mainRafId = requestAnimationFrame(() => this.gameLoop(token));
      }
      return;
    }
    this._lastDrawState = this.gameState;
    this._lastWorldDraw = now;
    this._syncWorldCanvas();
    this.alpha = clock.alpha || 0;
    this._renderTime = now;
    const p = this.player, snap = this._renderSnapshot;
    const x = p?.x, y = p?.y, camera = this.cameraX;
    const interpolate = snap && snap.player === p && snap.room === this.currentRoomId &&
      snap.state === this.gameState && this.gameState === "PLAYING" &&
      Number.isFinite(this.prevPlayerX) && Number.isFinite(this.prevPlayerY) && Number.isFinite(this.prevCameraX) &&
      Math.abs(x - this.prevPlayerX) < 80 && Math.abs(y - this.prevPlayerY) < 100 && Math.abs(camera - this.prevCameraX) < 160;
    try {
      if (interpolate) {
        p.x = this.prevPlayerX + (x - this.prevPlayerX) * this.alpha;
        p.y = this.prevPlayerY + (y - this.prevPlayerY) * this.alpha;
        this.cameraX = this.prevCameraX + (camera - this.prevCameraX) * this.alpha;
      }
      this.draw();
    } finally {
      if (p) { p.x = x; p.y = y; }
      this.cameraX = camera;
    }
    if (this.gameState === "MAP" && typeof this.drawMapUI === "function") {
      this.drawMapUI();
    }

    if (this.isDestroyed || token !== this._loopToken) return;
    this._mainRafId = requestAnimationFrame(() => this.gameLoop(token));
  };

  proto.destroy = function () {
    this._canvasObserver?.disconnect();
    this._canvasObserver = null;
    this._fixedClock = null; this._renderSnapshot = null; this._hitStopUntil = 0;
    this._loopToken = (this._loopToken || 0) + 1;
    if (this._mainRafId && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(this._mainRafId);
      this._mainRafId = null;
    }
    if (this.sound && typeof this.sound.stopBGM === "function") {
      this.sound.stopBGM();
    }
    if (typeof this.stopCh1MinigameLoop === "function") {
      this.stopCh1MinigameLoop();
    }
    if (this._spriteCache) this._spriteCache.clear();
    if (this._bgStaticCache) this._bgStaticCache.clear();
    if (typeof origDestroy === "function") origDestroy.call(this);
  };

  // Clear stuck movement keys when UI/modals pause exploration + emit real action particles
  proto.update = function () {
    if (this.gameState !== "PLAYING" && this.keys) {
      this.keys["ArrowLeft"] = false;
      this.keys["ArrowRight"] = false;
      this.keys["KeyA"] = false;
      this.keys["KeyD"] = false;
      this.keys["ShiftLeft"] = false;
    }

    const wasGrounded = this.player ? this.player.isGrounded : true;
    const oldCamera = this.cameraX, oldRoom = this.currentRoomId, oldFacing = this.player?.facingRight;
    origUpdate.call(this);

    if (this.gameState === "PLAYING" && this.player) {
      const p = this.player;
      if (oldRoom === this.currentRoomId && Number.isFinite(oldCamera) && Math.abs(this.cameraX - oldCamera) < 160) {
        this.cameraX = oldCamera + (this.cameraX - oldCamera) * (1 - Math.exp(-12 / 60));
      }
      if (oldFacing !== p.facingRight) p._turnAt = performance.now();
      p._springV = ((p._springV || 0) - (p._spring || 0) * 0.28) * 0.72;
      p._spring = (p._spring || 0) + p._springV;
      for (const npc of this.entities || []) if (npc.type === "npc") {
        const near = Math.abs(npc.x - p.x) < 140;
        if (near) {
          npc.facingRight = p.x >= npc.x;
          npc.state = "idle"; npc.dx = 0; npc.wanderTimer = 30;
          if (!npc._greetNear) npc._greetAt = performance.now();
        }
        npc._greetNear = near;
      }
      // Landing compression & subtle foot dust
      if (!wasGrounded && this.player.isGrounded) {
        this.player._landTimer = 8;
        this.player._spring = 0.18; this.player._springV = 0;
        this._spawnBoundedDust(this.player.x + 16 - this.cameraX, this.groundY - 2, 5, "#d4a373");
      } else if ((this.player._landTimer || 0) > 0) {
        this.player._landTimer--;
      }
      if ((this.player._interactTimer || 0) > 0) {
        this.player._interactTimer--;
      }

      if (
        this.player.isGrounded &&
        (this.player.state === "walk" || this.player.state === "run") &&
        (this.player.frameCount || 0) % (this.player.state === "run" ? 9 : 14) === 0
      ) {
        this._spawnBoundedDust(this.player.x + 16 - this.cameraX, this.groundY - 2, 2, "#e2e8f0");
      }
    }
    if ((this.bossCastTimer || 0) > 0) this.bossCastTimer--;
    if ((this.bossDefeatAnim || 0) > 0) this.bossDefeatAnim--;
  };

  proto.handleInteraction = function () {
    if (this.gameState === "PLAYING" && this.player) {
      this.player._interactTimer = 18;
    }
    if (typeof origHandleInteraction === "function") return origHandleInteraction.apply(this, arguments);
  };

  proto._spawnBoundedDust = function (sx, sy, count, color) {
    if (!this.settings || this.settings.particles === false) return;
    if (!this.particles) this.particles = [];
    if (this.particles.length >= 60) return;
    const roomCount = Math.min(count, 60 - this.particles.length);
    for (let i = 0; i < roomCount; i++) {
      this.particles.push({
        x: sx + (Math.random() - 0.5) * 14,
        y: sy - Math.random() * 4,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -0.4 - Math.random() * 0.9,
        life: 14 + Math.floor(Math.random() * 10),
        color
      });
    }
  };

  // 2. CACHED CHARACTER RENDERER ENTRY POINT
  proto.drawProceduralSprite = function (ctx, x, y, width, height, gender, state, frameCount, facingRight, isHero = false, customOptions = null, npc = null) {
    this._initGraphicsUpgradeCaches();
    const isF = Boolean(gender && typeof gender === "string" && gender.includes("f"));
    // Identity, not position, determines equipment and the idle animation offset.
    const seed = isHero ? 0 : hashSeed(npc?.id || npc?.name || gender);
    const fallbackTool = isHero ? "none" : npcTools[seed % npcTools.length];
    let custom = customOptions || (isHero && this.player && this.player.custom ? this.player.custom : {
      hat: "none",
      hairStyle: isF ? "long" : "short",
      hairColor: isF ? "#d63031" : "#e17055",
      shirt: "overalls",
      shirtColor: isF ? "#ff6b6b" : "#2a5298",
      pants: isF ? "skirt" : "jeans",
      pantsColor: "#1a252c",
      backItem: isHero ? "hero_cape" : "none",
      tool: fallbackTool,
      costume: "none"
    });

    if (!isHero && !custom.tool) custom = { ...custom, tool: fallbackTool };
    const backItem = custom.backItem !== undefined ? custom.backItem : isHero ? "hero_cape" : "none";
    const tool = custom.tool || "none";
    const reduced = motionPreference?.matches;
    const now = this._renderTime ?? performance.now();
    const frozen = now < (this._hitStopUntil || 0) ? this._hitStopAt : now;
    const phase = reduced ? 0 : this._renderTime === undefined ? frameCount || 0 :
      frozen * 0.06 + seed % 300;
    const { pose, frameIdx } = resolveAnimState(this, state, phase, isHero);
    const cacheKey = [
      isHero ? 1 : 0,
      isF ? 1 : 0,
      pose,
      frameIdx,
      custom.costume || "none",
      custom.skinColor || "#ffeaa7",
      custom.hairStyle || "short",
      custom.hairColor || "#e17055",
      custom.shirt || "overalls",
      custom.shirtColor || "#2a5298",
      custom.pants || "jeans",
      custom.pantsColor || "#1a252c",
      custom.hat || "none",
      backItem,
      tool
    ].join("|");

    let spriteCanvas = this._spriteCache.get(cacheKey);
    if (!spriteCanvas) {
      // 128x160 buffer represents 64x80 world pixels at crisp 2x pixel density
      const buf = createOffscreenBuffer(128, 160, true);
      if (buf) {
        buf.ctx.save();
        buf.ctx.scale(2, 2);
        renderAnimePixelCharacter(buf.ctx, 32, 72, gender, pose, frameIdx, isHero, custom);
        buf.ctx.restore();
        global.HFquantizeAndOutlineBuffer(buf);
        spriteCanvas = buf.canvas;
        setBoundedCache(this._spriteCache, cacheKey, spriteCanvas, 180);
      }
    }

    ctx.save();
    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;

    const footX = x + width / 2;
    const footY = y + height + (!reduced && state === "idle" ? Math.sin(frozen * 0.0026) * 0.45 : 0);
    const targetFace = facingRight ? 1 : -1;
    if (npc) npc._faceEase = (npc._faceEase ?? targetFace) + (targetFace - (npc._faceEase ?? targetFace)) *
      (1 - Math.exp(-Math.min(50, Math.max(0, now - (npc._faceTime ?? now))) / 40));
    if (npc) npc._faceTime = now;
    const turn = isHero && !reduced ? Math.max(0, 1 - (now - (this.player?._turnAt ?? -1000)) / 80) : 0;
    const springNow = this.player?._spring || 0;
    const spring = isHero && !reduced ? clamp(this._renderSnapshot ?
      (this._prevSpring || 0) + (springNow - (this._prevSpring || 0)) * this.alpha : springNow, -0.08, 0.22) : 0;
    const face = npc && !reduced ? (Math.abs(npc._faceEase) < 0.12 ? 0.12 * targetFace : npc._faceEase) : targetFace;
    const bakedLand = pose === "land" && isHero ? [0.18, 0.12, 0.05, 0][frameIdx % 4] : 0;
    const sx = face * (1 - turn * 0.18) * (1 + spring) / (1 + bakedLand);
    const sy = (1 + turn * 0.08) * (1 - spring) / (1 - bakedLand);

    // Crisp ground contact shadow
    ctx.fillStyle = "rgba(8, 12, 22, 0.34)";
    ctx.beginPath();
    ctx.ellipse(footX, footY + 1, isHero ? 15 : 13, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (spriteCanvas && typeof ctx.drawImage === "function") {
      ctx.translate(footX, footY);
      ctx.scale(sx, sy);
      // Draw centered around foot origin (32, 72 inside 64x80 logical box)
      ctx.drawImage(spriteCanvas, -32, -72, 64, 80);
    } else {
      // Minimal stub fallback when running inside headless test sandboxes without drawImage
      ctx.translate(footX, footY);
      ctx.scale(sx, sy);
      renderAnimePixelCharacter(ctx, 0, 0, gender, pose, frameIdx, isHero, custom);
    }

    ctx.imageSmoothingEnabled = prevSmooth;
    ctx.restore();
    if (!reduced && this.settings?.particles !== false) {
      ctx.save();
      if (npc && npc._greetNear && now - npc._greetAt < 900) {
        const age = (now - npc._greetAt) / 900, gy = Math.round(y - 8 - age * 14);
        ctx.globalAlpha = 1 - age; ctx.fillStyle = "#ffeaa0";
        ctx.fillRect(Math.round(footX) - 1, gy - 4, 2, 10); ctx.fillRect(Math.round(footX) - 5, gy, 10, 2);
      }
      if (isHero && this.WORLD_MAP?.[this.currentRoomId]?.seasonZone === "frost") {
        const age = (frozen % 2400) / 900;
        if (age < 1) for (let i = 0; i < 4; i++) {
          ctx.globalAlpha = (1 - age) * 0.5; ctx.fillStyle = "#d7f3ff";
          ctx.fillRect(Math.round(footX + targetFace * (12 + age * 24 + i * 3)), Math.round(y + 18 - age * 12 + Math.sin(i) * 3), 2 + i % 2, 2);
        }
      }
      ctx.restore();
    }
  };

  // 3. DRESSING ROOM PREVIEW (INTERACTIVE POSE + GREENHOUSE ATELIER STAGE)
  proto.drawCustomizationScene = function () {
    const cs = this.customizeScene;
    if (!cs) {
      if (typeof origDrawCustomScene === "function") origDrawCustomScene.call(this);
      return;
    }
    const ctx = this.ctx;
    const w = 960, h = 540;

    // Warm Greenhouse Night Atelier backdrop
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#0b1a16");
    grad.addColorStop(0.55, "#122b23");
    grad.addColorStop(1, "#1e1a16");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Greenhouse arched iron mullions
    ctx.strokeStyle = "rgba(167, 243, 208, 0.14)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const gx = i * 180 + 40;
      ctx.beginPath();
      ctx.moveTo(gx, 390);
      ctx.lineTo(gx, 95);
      ctx.quadraticCurveTo(gx + 90, 20, gx + 180, 95);
      ctx.lineTo(gx + 180, 390);
      ctx.stroke();
    }

    // Timber Deck Floor
    ctx.fillStyle = "#2b1b10";
    ctx.fillRect(0, 390, w, 150);
    ctx.fillStyle = "#452c1b";
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(0, 405 + i * 22, w, 2);
    }
    ctx.fillStyle = "#d49b28";
    ctx.fillRect(0, 388, w, 3);

    const spotX = cs.targetX + 16;
    const spotY = 388;

    ctx.save();
    ctx.translate(spotX, spotY);
    ctx.scale(2.3, 2.3);
    ctx.translate(-spotX, -spotY);

    const spotGrad = ctx.createRadialGradient(spotX, spotY, 8, spotX, spotY, 150);
    spotGrad.addColorStop(0, "rgba(255, 223, 109, 0.34)");
    spotGrad.addColorStop(0.55, "rgba(82, 183, 136, 0.14)");
    spotGrad.addColorStop(1, "rgba(255, 223, 109, 0)");
    ctx.fillStyle = spotGrad;
    ctx.beginPath();
    ctx.ellipse(spotX, spotY, 145, 42, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ornate woven rug stage
    ctx.fillStyle = "#1b4332";
    ctx.beginPath();
    ctx.ellipse(spotX, spotY, 68, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Support manual pose preview ("auto" | "idle" | "walk" | "run" | "jump")
    const previewCycle = cs.frameCount % 280;
    let previewState = "idle";
    if (cs.stage === "WALK_IN") {
      previewState = "walk";
    } else if (cs.previewPose && cs.previewPose !== "auto") {
      previewState = cs.previewPose;
    } else if (previewCycle > 205) {
      previewState = "run";
    } else if (previewCycle > 120) {
      previewState = "walk";
    }
    const jumpBounce = previewState === "jump" ? -Math.abs(Math.sin(cs.frameCount * 0.12)) * 9 : 0;

    this.drawProceduralSprite(
      ctx,
      cs.heroX,
      cs.heroY + jumpBounce,
      32,
      48,
      this.player.gender,
      previewState,
      cs.frameCount,
      cs.facingRight,
      true
    );

    if (cs.stage === "CUSTOMIZING") {
      const nameStr = this.player.name || "ผู้กล้า";
      ctx.font = "bold 11px 'Prompt', sans-serif";
      const tw = Math.max(54, ctx.measureText(nameStr).width);
      pxRect(ctx, spotX - tw / 2 - 8, cs.heroY - 22 + jumpBounce, tw + 16, 17, "rgba(10, 22, 18, 0.9)");
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 1;
      ctx.strokeRect(spotX - tw / 2 - 8, cs.heroY - 22 + jumpBounce, tw + 16, 17);
      ctx.fillStyle = "#ffd166";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(nameStr, spotX, cs.heroY - 13 + jumpBounce);

      // Compact stage pose pill below rug
      const costTag = this.player.custom && this.player.custom.costume && this.player.custom.costume !== "none"
        ? `COSTUME: ${this.player.custom.costume.toUpperCase()}`
        : `POSE: ${previewState.toUpperCase()}`;
      ctx.font = "bold 8px monospace";
      const cw = Math.max(66, ctx.measureText(costTag).width + 12);
      pxRect(ctx, spotX - cw / 2, spotY + 18, cw, 13, "rgba(9, 20, 17, 0.88)");
      ctx.fillStyle = "#a7f3d0";
      ctx.fillText(costTag, spotX, spotY + 24.5);
    }
    ctx.restore();

    if (cs.fadeAlpha > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.max(0, cs.fadeAlpha)})`;
      ctx.fillRect(0, 0, w, h);
    }
  };

  // 4. FLOATING ISLAND & FOLIAGE CLUSTERS (NO GENERIC SINGLE CIRCLES)
  proto.drawFloatingIsland = function (ctx, x, y, width, height, opts = {}) {
    if (typeof origDrawFloatingIsland === "function") {
      origDrawFloatingIsland.call(this, ctx, x, y, width, height, opts);
    }
    // Add crisp pixel-clustered leaves if it has a tree feature
    if (opts && opts.feature === "tree") {
      const tx = Math.round(x + width * 0.45);
      const mid = opts.foliageColor || "#2d6a4f";
      const dark = shadeColor(mid, -28);
      const lite = shadeColor(mid, 28);
      pxCluster(ctx, tx - 7, y - 19, 8, dark, mid, lite);
      pxCluster(ctx, tx + 7, y - 18, 7, dark, mid, lite);
      pxCluster(ctx, tx, y - 24, 9, dark, mid, lite);
    }
  };

  // 5. DETERMINISTIC LAYERED GROUND + ROOM DETAILS
  proto.drawThematicGround = function (theme) {
    const ctx = this.ctx;
    const gx = Math.round(0 - this.cameraX);
    const gy = this.groundY || 440;
    const ww = this.worldWidth || 2000;
    const frame = this._visualTick || (this.player ? this.player.frameCount || 0 : 0);
    const room = (this.WORLD_MAP && this.WORLD_MAP[this.currentRoomId]) || {};
    const seed = hashSeed(this.currentRoomId || theme);

    // Horizon contact band
    const blendGrad = ctx.createLinearGradient(0, gy - 10, 0, gy + 8);
    blendGrad.addColorStop(0, "rgba(0,0,0,0)");
    blendGrad.addColorStop(1, "rgba(0,0,0,0.24)");
    ctx.fillStyle = blendGrad;
    ctx.fillRect(gx, gy - 10, ww, 18);

    // Rich Soil Cross-Section (Humus -> Subsoil -> Bedrock)
    pxRect(ctx, gx, gy + 12, ww, 38, "#3e2213");
    pxRect(ctx, gx, gy + 50, ww, 30, "#2b160a");

    // Deterministic embedded stones & root tendrils (cull outside visible viewport 0..960)
    const startWorldX = Math.max(0, Math.floor((this.cameraX - 40) / 48) * 48);
    const endWorldX = Math.min(ww, this.cameraX + 1000);
    for (let wx = startWorldX; wx <= endWorldX; wx += 48) {
      const sx = Math.round(wx - this.cameraX);
      const r1 = seededRand(seed, wx);
      const r2 = seededRand(seed, wx + 17);
      // Subsoil pebble cluster
      pxRect(ctx, sx + Math.floor(r1 * 24), gy + 20 + Math.floor(r2 * 18), 8, 5, "#5c3b28");
      pxRect(ctx, sx + Math.floor(r1 * 24) + 1, gy + 21 + Math.floor(r2 * 18), 4, 2, "#7c5740");
      if (r1 > 0.45) {
        pxRect(ctx, sx + 12 + Math.floor(r2 * 20), gy + 36, 5, 3, "#472c1d");
      }
      // Subtle branching root fiber in soil cross-section
      if (r2 > 0.62) {
        pxRect(ctx, sx + 8, gy + 14, 2, 14, "#6e4728");
        pxRect(ctx, sx + 10, gy + 24, 5, 2, "#6e4728");
      }
    }

    // Island Underside Jagged Cliff Crags
    ctx.fillStyle = "#190c05";
    ctx.beginPath();
    ctx.moveTo(gx, gy + 72);
    for (let x = 0; x <= ww; x += 35) {
      const cragH = 72 + Math.sin(x * 0.04) * 14 + Math.cos(x * 0.08) * 8;
      ctx.lineTo(gx + x, gy + cragH);
    }
    ctx.lineTo(gx + ww, gy + 100);
    ctx.lineTo(gx, gy + 100);
    ctx.fill();

    // Hanging root vines beneath island (culled cleanly)
    ctx.strokeStyle = theme === "city" || theme === "lab" ? "rgba(76, 201, 240, 0.4)" : "#2d6a4f";
    ctx.lineWidth = 2;
    for (let wx = startWorldX; wx <= endWorldX; wx += 72) {
      const sx = wx - this.cameraX;
      const sway = Math.sin(frame * 0.035 + wx * 0.4) * 4;
      const vlen = 18 + (wx % 5) * 4;
      ctx.beginPath();
      ctx.moveTo(sx, gy + 70);
      ctx.quadraticCurveTo(sx + sway, gy + 70 + vlen * 0.5, sx + sway * 1.2, gy + 70 + vlen);
      ctx.stroke();
    }

    // Theme-specific Top Surface
    if (theme === "sanctum") {
      // Greenhouse Timber Deck + Brass Trim + Terracotta Edge Grass
      pxRect(ctx, gx, gy, ww, 14, "#7b4b24");
      pxRect(ctx, gx, gy, ww, 3, "#a47148");
      pxRect(ctx, gx, gy + 11, ww, 3, "#4f2f14");
      for (let wx = startWorldX; wx <= endWorldX; wx += 48) {
        const sx = Math.round(wx - this.cameraX);
        pxRect(ctx, sx, gy + 3, 2, 8, "#3e2213"); // plank seam
        pxRect(ctx, sx + 3, gy + 2, 2, 2, "#d49b28"); // brass nail
      }
      for (let wx = startWorldX; wx <= endWorldX; wx += 96) {
        const sx = Math.round(wx - this.cameraX);
        pxRect(ctx, sx + 14, gy - 3, 18, 3, "#40916c");
        pxRect(ctx, sx + 16, gy - 5, 5, 2, "#74c69d");
      }
    } else if (theme === "cathedral") {
      pxRect(ctx, gx, gy, ww, 14, "#c9955d");
      pxRect(ctx, gx, gy - 2, ww, 5, "#e9c46a");
      for (let wx = startWorldX; wx <= endWorldX; wx += 24) {
        const sx = Math.round(wx - this.cameraX);
        const sw = Math.round(Math.sin(frame * 0.06 + wx) * 1.5);
        pxRect(ctx, sx + sw, gy - 7, 2, 6, "#d97706");
        pxRect(ctx, sx + sw - 1, gy - 9, 4, 3, "#fbbf24");
      }
    } else if (theme === "canyon") {
      pxRect(ctx, gx, gy, ww, 14, "#8b2615");
      pxRect(ctx, gx, gy - 2, ww, 5, "#d96b27");
      for (let wx = startWorldX; wx <= endWorldX; wx += 36) {
        const sx = Math.round(wx - this.cameraX);
        pxRect(ctx, sx, gy - 5, 2, 5, "#b5834b");
        pxRect(ctx, sx + 4, gy - 4, 2, 4, "#dda15e");
      }
    } else if (theme === "cataclysm") {
      pxRect(ctx, gx, gy, ww, 14, "#140107");
      pxRect(ctx, gx, gy, ww, 2, "#ff0055");
      ctx.strokeStyle = "#ff4d6d";
      ctx.lineWidth = 2;
      for (let wx = startWorldX; wx <= endWorldX; wx += 48) {
        const sx = wx - this.cameraX;
        const glow = Math.sin(frame * 0.08 + wx) * 2;
        ctx.beginPath();
        ctx.moveTo(sx, gy + 2);
        ctx.lineTo(sx + 8, gy + 8 + glow);
        ctx.lineTo(sx + 18, gy + 12);
        ctx.stroke();
      }
    } else if (theme === "catacombs") {
      pxRect(ctx, gx, gy, ww, 14, "#2d1810");
      pxRect(ctx, gx, gy, ww, 3, "#2ec4b6");
      for (let wx = startWorldX; wx <= endWorldX; wx += 48) {
        pxRect(ctx, wx - this.cameraX + 10, gy - 2, 4, 2, "#00f5d4");
      }
    } else if (theme === "lab") {
      pxRect(ctx, gx, gy, ww, 14, "#092f23");
      pxRect(ctx, gx, gy, ww, 3, "#52b788");
      for (let wx = startWorldX; wx <= endWorldX; wx += 72) {
        pxRect(ctx, wx - this.cameraX + 12, gy - 1, 10, 3, "#fee440");
      }
    } else if (theme === "ch2_corrupted" || theme === "ch3_seasons" || theme === "ch4_pest_abyss") {
      const cLevel = room.corruptionLevel || 1;
      const chNum = room.chapter || 2;
      let soilFill = cLevel >= 7 ? "#1f091d" : "#27211d";
      let turfFill = cLevel >= 7 ? "#c026d3" : "#4d7c0f";
      let crackStroke = cLevel >= 6 ? "#ff0055" : "#a855f7";

      if (theme === "ch3_seasons") {
        const sZone = room.seasonZone || "drought";
        if (sZone === "drought") { soilFill = "#3b1506"; turfFill = "#ea580c"; crackStroke = "#fde047"; }
        else if (sZone === "monsoon") { soilFill = "#0f172a"; turfFill = "#0284c7"; crackStroke = "#38bdf8"; }
        else if (sZone === "frost") { soilFill = "#1e1b4b"; turfFill = "#67e8f9"; crackStroke = "#f43f5e"; }
        else { soilFill = "#1e0924"; turfFill = "#fb923c"; crackStroke = "#38bdf8"; }
      } else if (theme === "ch4_pest_abyss") {
        const pZone = room.pestZone || "chewing";
        if (pZone === "chewing") { soilFill = "#1c1917"; turfFill = "#65a30d"; crackStroke = "#eab308"; }
        else if (pZone === "sucking") { soilFill = "#091912"; turfFill = "#10b981"; crackStroke = "#facc15"; }
        else if (pZone === "pathogen") { soilFill = "#260814"; turfFill = "#ea580c"; crackStroke = "#c084fc"; }
        else { soilFill = "#14020b"; turfFill = "#e11d48"; crackStroke = "#a3e635"; }
      }

      pxRect(ctx, gx, gy, ww, 14, soilFill);
      pxRect(ctx, gx, gy - 2, ww, 4, turfFill);
      ctx.strokeStyle = crackStroke;
      ctx.lineWidth = 2;
      for (let wx = startWorldX; wx <= endWorldX; wx += 56) {
        const sx = wx - this.cameraX;
        ctx.beginPath();
        ctx.moveTo(sx, gy + 2);
        ctx.lineTo(sx + 9, gy + 10);
        ctx.lineTo(sx + 4, gy + 18);
        ctx.stroke();
      }
      // Preserved Signposts in Ch2-Ch4
      if (room.nextStageId) {
        const signX = gx + ww - 135;
        if (signX > -160 && signX < 1050) {
          pxRect(ctx, signX + 42, gy - 54, 8, 54, "#451a03");
          ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
          ctx.strokeStyle = "#00f5d4";
          ctx.lineWidth = 2;
          ctx.fillRect(signX - 30, gy - 82, 150, 32);
          ctx.strokeRect(signX - 30, gy - 82, 150, 32);
          ctx.fillStyle = "#00f5d4";
          ctx.font = "bold 12px 'Prompt', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`➡️ ด่าน ${chNum}-${(room.stageNum || 1) + 1} (เดินชิดขวา)`, signX + 45, gy - 62);
        }
      } else {
        const signX = gx + ww - 185;
        if (signX > -200 && signX < 1050) {
          const endLabels = {
            2: "🌀 เดินชิดขวา -> ไปบทที่ 3 (เกาะฤดูกาล)",
            3: "🌀 เดินชิดขวา -> ไปบทที่ 4 (เกาะศัตรูพืช)",
            4: "👹 สุดเขตเกาะสุดท้าย (ศึกตัดสินจอมมาร)"
          };
          pxRect(ctx, signX + 65, gy - 54, 8, 54, "#450a0a");
          ctx.fillStyle = "rgba(28, 5, 18, 0.94)";
          ctx.strokeStyle = "#ff2a5f";
          ctx.lineWidth = 2;
          ctx.fillRect(signX - 35, gy - 84, 205, 34);
          ctx.strokeRect(signX - 35, gy - 84, 205, 34);
          ctx.fillStyle = "#ffd166";
          ctx.font = "bold 11px 'Prompt', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(endLabels[chNum] || "🔥 สุดเขตเกาะ (ด่าน 10/10)", signX + 67, gy - 63);
        }
      }
      if (room.prevStageId) {
        const backX = gx + 30;
        if (backX > -150 && backX < 1000) {
          pxRect(ctx, backX + 35, gy - 48, 6, 48, "#451a03");
          ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 1.5;
          ctx.fillRect(backX - 10, gy - 72, 105, 26);
          ctx.strokeRect(backX - 10, gy - 72, 105, 26);
          ctx.fillStyle = "#cbd5e1";
          ctx.font = "bold 11px 'Prompt', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`⬅️ ด่าน ${chNum}-${(room.stageNum || 2) - 1}`, backX + 42, gy - 55);
        }
      }
    } else {
      // Muted Natural Greens & Layered Loam Soil Border
      pxRect(ctx, gx, gy, ww, 14, "#2d5a3c");
      pxRect(ctx, gx, gy - 2, ww, 5, "#4f8a5b");
      pxRect(ctx, gx, gy - 2, ww, 2, "#74c69d");
      for (let wx = startWorldX; wx <= endWorldX; wx += 24) {
        const sx = Math.round(wx - this.cameraX);
        const r = seededRand(seed, wx);
        const sw = Math.round(Math.sin(frame * 0.05 + wx) * 1.5);
        pxRect(ctx, sx + sw, gy - 6, 2, 5, "#52b788");
        pxRect(ctx, sx + 4 + sw, gy - 4, 2, 3, "#74c69d");
        if (r > 0.72) {
          pxRect(ctx, sx + 12, gy - 7, 3, 3, r > 0.86 ? "#ffd166" : "#fff1f2");
        }
      }
    }
  };

  // 6. CACHED STATIC BACKGROUNDS + DISTINCT RECOGNIZABLE LEARNING LANDMARKS
  proto.drawThematicBackground = function (theme) {
    this._initGraphicsUpgradeCaches();
    if (typeof origDrawThematicBackground === "function") {
      origDrawThematicBackground.call(this, theme);
    }
    if (this.settings && this.settings.vignette !== false && typeof this.ctx.drawImage === "function") {
      const room = (this.WORLD_MAP && this.WORLD_MAP[this.currentRoomId]) || {};
      const ch = room.chapter || 1;
      const key = `wash|${ch}|${theme}`;
      let washCanvas = this._bgStaticCache.get(key);
      if (!washCanvas) {
        const buf = createOffscreenBuffer(960, 540);
        if (buf) {
          const bctx = buf.ctx;
          // Restrained warm sunlight upper-left glow + soft atmospheric frame (never obscures gameplay)
          if (ch === 1 && theme !== "cataclysm") {
            const sun = bctx.createRadialGradient(140, 60, 20, 140, 60, 420);
            sun.addColorStop(0, "rgba(255, 245, 200, 0.14)");
            sun.addColorStop(1, "rgba(255, 245, 200, 0)");
            bctx.fillStyle = sun;
            bctx.fillRect(0, 0, 960, 540);
          }
          const vig = bctx.createRadialGradient(480, 270, 260, 480, 270, 580);
          vig.addColorStop(0, "rgba(0, 0, 0, 0)");
          vig.addColorStop(1, ch === 1 ? "rgba(8, 16, 14, 0.24)" : "rgba(6, 4, 12, 0.32)");
          bctx.fillStyle = vig;
          bctx.fillRect(0, 0, 960, 540);
          washCanvas = buf.canvas;
          setBoundedCache(this._bgStaticCache, key, washCanvas, 6);
        }
      }
      if (washCanvas) {
        this.ctx.drawImage(washCanvas, 0, 0, 960, 540);
      }
    }
  };

  proto.drawEntities = function () {
    const ctx = this.ctx;
    const sortedEnts = [...(this.entities || [])].sort(
      (a, b) => a.y + (a.height || 0) - (b.y + (b.height || 0))
    );
    const frame = this.player ? this.player.frameCount || 0 : 0;

    for (let i = 0; i < sortedEnts.length; i++) {
      const ent = sortedEnts[i];
      const rx = Math.round(ent.x - this.cameraX);
      if (rx < -240 || rx > 1200) continue; // Viewport culling for smooth performance

      if (ent.type === "npc") {
        this.drawProceduralSprite(
          ctx,
          rx,
          ent.y,
          ent.width,
          ent.height,
          ent.gender || "farmer_m",
          ent.state || "idle",
          this._visualTick || ent.frameCount || 0,
          ent.facingRight !== false,
          false,
          ent.custom,
          ent
        );
      } else if (ent.type === "boss") {
        // Boss arena contact shadow + 3.5x boss render
        ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
        ctx.beginPath();
        ctx.ellipse(rx + ent.width / 2, ent.y + ent.height + 2, 74, 14, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(rx + ent.width / 2, ent.y + ent.height);
        ctx.scale(3.5, 3.5);
        if (ent.id === "boss_ch2_flora") {
          this.drawFloraArchfiendSprite(ctx, -24, -72, 48, 72, "idle", frame, false);
        } else if (ent.id === "boss_ch3_seasons") {
          this.drawSeasonArchfiendSprite(ctx, -24, -72, 48, 72, "idle", frame, false);
        } else if (ent.id === "boss_ch4_overlord") {
          this.drawOverlordFinalBossSprite(ctx, -24, -72, 48, 72, "idle", frame, false);
        } else {
          this.drawDemonSprite(ctx, -24, -72, 48, 72, "idle", frame, false);
        }
        ctx.restore();
      } else if (ent.type === "altar") {
        // Stepped Carved Stone Agrarian Shrine with Golden Wheat Wreath & Warm Bio-Flame
        ctx.fillStyle = "rgba(0,0,0,0.3)";
        ctx.beginPath();
        ctx.ellipse(rx + ent.width / 2, ent.y + ent.height + 1, ent.width * 0.65, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Pedestal base & stone column
        pxRect(ctx, rx - 4, ent.y + ent.height - 10, ent.width + 8, 10, "#4a4e69");
        pxRect(ctx, rx - 4, ent.y + ent.height - 10, ent.width + 8, 2, "#9a8c98");
        pxRect(ctx, rx + 4, ent.y + 16, ent.width - 8, ent.height - 26, "#6c584c");
        pxRect(ctx, rx + 6, ent.y + 18, 4, ent.height - 30, "#8d7668"); // highlight left
        // Mossy cornice ledge + gold wheat emblem
        pxRect(ctx, rx - 3, ent.y + 10, ent.width + 6, 7, "#3a5a40");
        pxRect(ctx, rx - 3, ent.y + 10, ent.width + 6, 2, "#a3b18a");
        pxRect(ctx, rx + ent.width / 2 - 4, ent.y + 24, 8, 8, "#d49b28");
        pxRect(ctx, rx + ent.width / 2 - 2, ent.y + 26, 4, 4, "#ffdf6d");

        // Warm layered bio-flame above shrine
        const flameBob = Math.sin(frame * 0.14) * 2.5;
        const fx = rx + ent.width / 2;
        const fy = ent.y + 2 + flameBob;
        ctx.fillStyle = "rgba(255, 183, 3, 0.25)";
        ctx.beginPath();
        ctx.arc(fx, fy, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.arc(fx, fy, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(fx, fy - 1, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.type === "item") {
        // Banded Wooden Seed Crate with Brass Clasp
        const bob = Math.sin(frame * 0.1) * 3;
        pxRect(ctx, rx, ent.y + bob, ent.width, ent.height, "#8b5a2b");
        pxRect(ctx, rx, ent.y + bob, ent.width, 4, "#bc6c25");
        ctx.strokeStyle = "#d49b28";
        ctx.lineWidth = 2;
        ctx.strokeRect(rx, ent.y + bob, ent.width, ent.height);
        pxRect(ctx, rx + ent.width / 2 - 3, ent.y + bob + 6, 6, 5, "#ffdf6d");
      } else if (ent.type === "portal") {
        const isBoss = ent.id === "portal_boss";
        const isChGate =
          ent.id === "portal_chapter2" ||
          ent.id === "portal_chapter3" ||
          ent.id === "portal_chapter4";
        let isLocked = false;
        if (ent.reqMinigame && (!this.minigamesCompleted || !this.minigamesCompleted[ent.reqMinigame])) {
          isLocked = true;
        } else if (isBoss) {
          const reqs = ["ch1_1", "ch1_2", "ch1_3", "ch1_4", "ch1_5", "ch1_6", "ch1_7", "ch1_8", "ch1_9", "ch1_10"];
          if (reqs.some((k) => !this.minigamesCompleted || !this.minigamesCompleted[k])) {
            isLocked = true;
          }
        }

        if (isChGate) {
          const pulse = Math.sin(frame * 0.12) * 4;
          const gateGrad = ctx.createRadialGradient(
            rx + ent.width / 2,
            ent.y + ent.height / 2,
            6,
            rx + ent.width / 2,
            ent.y + ent.height / 2,
            48 + pulse
          );
          gateGrad.addColorStop(0, "#ffffff");
          gateGrad.addColorStop(0.45, "#00f5d4");
          gateGrad.addColorStop(0.8, "#9333ea");
          gateGrad.addColorStop(1, "rgba(147, 51, 234, 0)");
          ctx.fillStyle = gateGrad;
          ctx.beginPath();
          ctx.ellipse(rx + ent.width / 2, ent.y + ent.height / 2, 38 + pulse, 54 + pulse, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#52b788";
          ctx.lineWidth = 4;
          ctx.strokeRect(rx, ent.y, ent.width, ent.height);
        } else {
          // Archstone & Timber Garden Gate with Shimmer / Seal Bars
          ctx.fillStyle = "rgba(0,0,0,0.35)";
          ctx.beginPath();
          ctx.ellipse(rx + ent.width / 2, ent.y + ent.height + 1, ent.width * 0.65, 5, 0, 0, Math.PI * 2);
          ctx.fill();

          // Portal inner curtain
          pxRect(
            ctx,
            rx + 4,
            ent.y + 6,
            ent.width - 8,
            ent.height - 6,
            isLocked ? "#1f0910" : isBoss ? "#5c0f1d" : "#154032"
          );
          if (!isLocked) {
            const shimmerY = ent.y + 14 + ((frame * 1.2) % (ent.height - 20));
            pxRect(
              ctx,
              rx + 8,
              shimmerY,
              ent.width - 16,
              3,
              isBoss ? "rgba(255, 209, 102, 0.55)" : "rgba(116, 198, 157, 0.55)"
            );
          } else {
            // Iron seal bars
            pxRect(ctx, rx + 12, ent.y + 8, 3, ent.height - 10, "#475569");
            pxRect(ctx, rx + ent.width - 15, ent.y + 8, 3, ent.height - 10, "#475569");
            pxRect(ctx, rx + 5, ent.y + ent.height * 0.48, ent.width - 10, 4, "#991b1b");
          }

          // Stone/timber arch pillars + lintel
          pxRect(ctx, rx, ent.y, 6, ent.height, isLocked ? "#4a252a" : "#6b4f35");
          pxRect(ctx, rx + ent.width - 6, ent.y, 6, ent.height, isLocked ? "#4a252a" : "#6b4f35");
          pxRect(ctx, rx - 3, ent.y - 3, ent.width + 6, 9, isLocked ? "#7f1d1d" : isBoss ? "#991b1b" : "#386641");
          pxRect(ctx, rx - 3, ent.y - 3, ent.width + 6, 2, isLocked ? "#e71d36" : isBoss ? "#ffd166" : "#a7c957");

          // Clustered vine crest on top arch
          const leafDark = isLocked ? "#7f1d1d" : "#2d6a4f";
          const leafMid = isLocked ? "#b91c1c" : "#52b788";
          const leafHi = isLocked ? "#f87171" : "#95d5b2";
          pxCluster(ctx, rx + 6, ent.y + 4, 5, leafDark, leafMid, leafHi);
          pxCluster(ctx, rx + ent.width - 6, ent.y + 4, 5, leafDark, leafMid, leafHi);
          pxCluster(ctx, rx + ent.width / 2, ent.y - 2, 6, leafDark, leafMid, leafHi);

          if (isLocked) {
            ctx.font = "20px Arial";
            ctx.textAlign = "center";
            ctx.fillText("🔒", rx + ent.width / 2, ent.y + ent.height / 2 + 7);
          }
        }
      } else if (ent.type && ent.type.startsWith("minigame")) {
        // Distinct Field Research Workbench Station
        const minigameKey = ent.type.replace("minigame_", "");
        const isDone = Boolean(this.minigamesCompleted && this.minigamesCompleted[minigameKey]);
        const pulse = Math.sin(frame * 0.09) * 2.5;

        ctx.fillStyle = "rgba(0,0,0,0.32)";
        ctx.beginPath();
        ctx.ellipse(rx + ent.width / 2, ent.y + ent.height + 1, ent.width * 0.6, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Workbench legs, cross-brace, soil sample box & top plank
        pxRect(ctx, rx + 4, ent.y + 10, 6, ent.height - 10, "#5c3a21");
        pxRect(ctx, rx + ent.width - 10, ent.y + 10, 6, ent.height - 10, "#5c3a21");
        pxRect(ctx, rx + 10, ent.y + ent.height - 12, ent.width - 20, 4, "#432814");
        pxRect(ctx, rx - 3, ent.y + 4, ent.width + 6, 8, isDone ? "#1b4332" : "#8b5a2b");
        pxRect(ctx, rx - 3, ent.y + 4, ent.width + 6, 2, isDone ? "#52b788" : "#d49b28");
        // Small tabletop planter + research beaker prop
        pxRect(ctx, rx + 6, ent.y - 4, 16, 8, "#7f4f24");
        pxRect(ctx, rx + 9, ent.y - 8, 4, 4, "#52b788");
        pxRect(ctx, rx + 14, ent.y - 7, 4, 3, "#70e000");
        pxRect(ctx, rx + ent.width - 16, ent.y - 6, 8, 10, "rgba(186, 230, 253, 0.7)");
        pxRect(ctx, rx + ent.width - 15, ent.y - 1, 6, 4, isDone ? "#10b981" : "#38bdf8");

        // Floating Status Crystal Emblem
        const cx = rx + ent.width / 2;
        const cy = ent.y - 18 + pulse;
        ctx.fillStyle = isDone ? "rgba(16, 185, 129, 0.28)" : "rgba(255, 223, 109, 0.22)";
        ctx.beginPath();
        ctx.arc(cx, cy, isDone ? 16 : 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = "18px Arial";
        ctx.textAlign = "center";
        ctx.fillText(isDone ? "✅" : ent.icon || "🔬", cx, cy + 6);
      }
    }
  };

  // 5. v2.4.0 DRESSING ROOM CONTROLLERS (5-TAB GEAR + POSE PREVIEW + FULL SYNC)
  proto.startCustomizationScene = function () {
    if (typeof origStartCustomScene === "function") origStartCustomScene.apply(this, arguments);
    if (this.player && this.player.custom) {
      if (this.player.custom.backItem === undefined) this.player.custom.backItem = "hero_cape";
      if (this.player.custom.tool === undefined) this.player.custom.tool = "none";
    }
    if (this.customizeScene) {
      this.customizeScene.previewPose = this.customizeScene.previewPose || "auto";
    }
    if (typeof this.initCustomizationEvents === "function") this.initCustomizationEvents();
    if (typeof this.syncCustomizationUI === "function") this.syncCustomizationUI();
  };

  proto.initCustomizationEvents = function () {
    if (this._v240CustomBound || typeof document === "undefined") return;
    this._v240CustomBound = true;

    const ensureCustom = () => {
      if (!this.player) this.player = {};
      if (!this.player.custom) {
        this.player.custom = {
          hat: "none",
          hairStyle: "short",
          hairColor: "#e17055",
          skinColor: "#ffeaa7",
          shirt: "overalls",
          shirtColor: "#2a5298",
          pants: "jeans",
          pantsColor: "#1a252c",
          backItem: "hero_cape",
          tool: "none",
          costume: "none"
        };
      }
      if (this.player.custom.backItem === undefined) this.player.custom.backItem = "hero_cape";
      if (this.player.custom.tool === undefined) this.player.custom.tool = "none";
      return this.player.custom;
    };

    const playSfx = (name) => {
      if (!this.sound) return;
      if (name === "magic" && typeof this.sound.playCorrect === "function") this.sound.playCorrect();
      else if (typeof this.sound.playCoin === "function") this.sound.playCoin();
      else if (typeof this.sound.playSFX === "function") this.sound.playSFX(name);
    };

    const panes = ["head", "body", "bottom", "gear", "costume"];
    document.querySelectorAll(".custom-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        playSfx("blip");
        const tab = btn.dataset.tab;
        document.querySelectorAll(".custom-tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
        panes.forEach((p) => {
          const el = document.getElementById("pane-custom-" + p);
          if (el) el.classList.toggle("hidden", p !== tab);
        });
      });
    });

    document.querySelectorAll(".custom-pose-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        playSfx("blip");
        if (this.customizeScene) this.customizeScene.previewPose = btn.dataset.pose || "auto";
        document.querySelectorAll(".custom-pose-btn").forEach((b) => b.classList.toggle("active", b === btn));
      });
    });

    const bindOptGrid = (gridId, datasetKey, customField, resetsCostume) => {
      const grid = document.getElementById(gridId);
      if (!grid) return;
      grid.querySelectorAll(".custom-opt-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          playSfx("select");
          const c = ensureCustom();
          const val = btn.dataset[datasetKey];
          if (val !== undefined) c[customField] = val;
          if (resetsCostume) c.costume = "none";
          this.syncCustomizationUI();
        });
      });
    };

    bindOptGrid("grid-opt-hat", "hat", "hat", true);
    bindOptGrid("grid-opt-hair", "hair", "hairStyle", true);
    bindOptGrid("grid-opt-shirt", "shirt", "shirt", true);
    bindOptGrid("grid-opt-pants", "pants", "pants", true);
    bindOptGrid("grid-opt-back", "back", "backItem", true);
    bindOptGrid("grid-opt-tool", "tool", "tool", true);
    bindOptGrid("grid-opt-costume", "costume", "costume", false);

    const bindColorControl = (gridId, pickerId, customField) => {
      const grid = document.getElementById(gridId);
      if (grid) {
        grid.querySelectorAll(".custom-color-swatch").forEach((sw) => {
          sw.addEventListener("click", () => {
            playSfx("blip");
            const c = ensureCustom();
            if (sw.dataset.color) c[customField] = sw.dataset.color;
            c.costume = "none";
            this.syncCustomizationUI();
          });
        });
      }
      const picker = document.getElementById(pickerId);
      if (picker) {
        picker.addEventListener("input", () => {
          const c = ensureCustom();
          c[customField] = picker.value;
          c.costume = "none";
          this.syncCustomizationUI();
        });
      }
    };

    bindColorControl("grid-color-hair", "hair-color-picker", "hairColor");
    bindColorControl("grid-color-skin", "skin-color-picker", "skinColor");
    bindColorControl("grid-color-shirt", "shirt-color-picker", "shirtColor");
    bindColorControl("grid-color-pants", "pants-color-picker", "pantsColor");

    const randBtn = document.getElementById("btn-custom-random");
    if (randBtn) {
      randBtn.addEventListener("click", () => this.randomizeCustomization());
    }
    const turnBtn = document.getElementById("btn-custom-turn");
    if (turnBtn) {
      turnBtn.addEventListener("click", () => {
        playSfx("blip");
        if (this.customizeScene) this.customizeScene.facingRight = !this.customizeScene.facingRight;
      });
    }
    const confirmBtn = document.getElementById("btn-custom-confirm");
    if (confirmBtn) {
      confirmBtn.addEventListener("click", () => {
        if (typeof this.finishCustomizationAndPlay === "function") this.finishCustomizationAndPlay();
      });
    }

    this.syncCustomizationUI();
  };

  proto.randomizeCustomization = function () {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const hats = ["none", "straw", "bandana", "crown", "beret", "circlet", "witch", "knight", "king", "cowboy", "catears", "pirate", "glasses", "santa", "foxmask", "halo", "horns", "sprout", "headset", "goggles"];
    const hairs = ["short", "long", "spiky", "ponytail", "bob", "bun", "twintail", "afro", "undercut", "wavy", "mohawk", "sidebraid", "hime", "buzz", "bald", "emo", "ultra", "odango", "slick", "messy", "ahoge", "wolfcut", "drill", "halfup"];
    const hairColors = ["#e17055", "#2d3436", "#ffd166", "#ff4d6d", "#00f5d4", "#9d4edd", "#ff758f", "#52b788", "#f8f9fa", "#2563eb"];
    const skinColors = ["#ffeaa7", "#ffdfba", "#e0a96d", "#b87333", "#6b4226", "#d0e1fd", "#86efac", "#fca5a5"];
    const shirts = ["overalls", "plaid", "tunic", "armor", "vest", "hoodie", "haori", "labcoat", "royal", "poncho"];
    const shirtColors = ["#2a5298", "#2d6a4f", "#d90429", "#6b21a8", "#e85d04", "#212529", "#f8f9fa"];
    const pantsList = ["jeans", "shorts", "cargo", "skirt", "hakama", "greaves", "overall_skirt", "joggers"];
    const pantsColors = ["#1a252c", "#0f172a", "#8b5a2b", "#386641", "#e2e8f0", "#780000"];
    const backs = ["hero_cape", "none", "wings_angel", "wings_fairy", "wings_demon", "backpack", "seed_basket", "katana_back"];
    const tools = ["none", "watering_can", "golden_hoe", "magic_staff", "harvest_scythe", "magnifying", "sunflower_wand", "spirit_lantern"];
    const costumes = ["banana", "kirito", "naruto", "luffy", "goku", "dino", "cyber", "druid", "alchemist", "samurai", "astronaut", "reaper"];

    if (!this.player) this.player = {};
    this.player.custom = {
      hat: pick(hats),
      hairStyle: pick(hairs),
      hairColor: pick(hairColors),
      skinColor: pick(skinColors),
      shirt: pick(shirts),
      shirtColor: pick(shirtColors),
      pants: pick(pantsList),
      pantsColor: pick(pantsColors),
      backItem: pick(backs),
      tool: pick(tools),
      costume: Math.random() < 0.22 ? pick(costumes) : "none"
    };

    if (this.sound) {
      if (typeof this.sound.playCorrect === "function") this.sound.playCorrect();
      else if (typeof this.sound.playCoin === "function") this.sound.playCoin();
    }
    this.syncCustomizationUI();
  };

  proto.syncCustomizationUI = function () {
    if (typeof document === "undefined" || !this.player || !this.player.custom) return;
    const c = this.player.custom;
    if (c.backItem === undefined) c.backItem = "hero_cape";
    if (c.tool === undefined) c.tool = "none";

    const syncGrid = (gridId, datasetKey, activeVal) => {
      const grid = document.getElementById(gridId);
      if (!grid) return;
      grid.querySelectorAll(".custom-opt-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset[datasetKey] === activeVal);
      });
    };

    syncGrid("grid-opt-hat", "hat", c.hat || "none");
    syncGrid("grid-opt-hair", "hair", c.hairStyle || "short");
    syncGrid("grid-opt-shirt", "shirt", c.shirt || "overalls");
    syncGrid("grid-opt-pants", "pants", c.pants || "jeans");
    syncGrid("grid-opt-back", "back", c.backItem || "hero_cape");
    syncGrid("grid-opt-tool", "tool", c.tool || "none");
    syncGrid("grid-opt-costume", "costume", c.costume || "none");

    const syncColor = (gridId, pickerId, activeColor, fallback) => {
      const target = (activeColor || fallback).toLowerCase();
      const grid = document.getElementById(gridId);
      if (grid) {
        grid.querySelectorAll(".custom-color-swatch").forEach((sw) => {
          sw.classList.toggle("active", (sw.dataset.color || "").toLowerCase() === target);
        });
      }
      const picker = document.getElementById(pickerId);
      if (picker && /^#[0-9a-f]{6}$/i.test(target)) picker.value = target;
    };

    syncColor("grid-color-hair", "hair-color-picker", c.hairColor, "#e17055");
    syncColor("grid-color-skin", "skin-color-picker", c.skinColor, "#ffeaa7");
    syncColor("grid-color-shirt", "shirt-color-picker", c.shirtColor, "#2a5298");
    syncColor("grid-color-pants", "pants-color-picker", c.pantsColor, "#1a252c");

    const poseTarget = (this.customizeScene && this.customizeScene.previewPose) || "auto";
    document.querySelectorAll(".custom-pose-btn").forEach((btn) => {
      btn.classList.toggle("active", (btn.dataset.pose || "auto") === poseTarget);
    });
  };

  // 6. v2.5.0 CHAPTER-AWARE SKY CODEX (บันทึกปัญญาแยกตามบทที่ 1–4)
  const CHAPTER_CODEX_DATA = {
    1: {
      title: "📖 มหาบันทึกปัญญาเกษตร 10 ด่านพื้นฐาน (บทที่ 1 : เกาะเกษตรกรรม)",
      subtitle: "บทที่ 1 — เกาะเกษตรกรรมพื้นฐาน: โครงสร้างดิน น้ำ ปุ๋ยอินทรีย์ และการเก็บเกี่ยว",
      entries: [
        {
          roomId: "holy_chapel",
          minigameKey: "ch1_1",
          code: "1-1",
          heading: "ศูนย์วิเคราะห์เนื้อดินและองค์ประกอบดิน",
          bullets: [
            "สัดส่วนดินร่วนอุดมคติที่สมบูรณ์: แร่ธาตุ 45%, น้ำ 25%, อากาศ 25%, อินทรียวัตถุ (ฮิวมัส) 5%",
            "ช่องว่างอากาศ 25% สำคัญต่อการหายใจของราก และอินทรียวัตถุช่วยยึดเม็ดดินให้ร่วนซุย"
          ]
        },
        {
          roomId: "drawbridge",
          minigameKey: "ch1_2",
          code: "1-2",
          heading: "ลานเตรียมแปลงปลูกและไถตากดิน",
          bullets: [
            "ขั้นตอนมาตรฐาน 5 ขั้น: กำจัดวัชพืช → ไถดะตากดิน 7–14 วัน (ฆ่าเชื้อราและไข่แมลง) → ไถแปรพรวนดิน → ใส่ปุ๋ยคอก/ปุ๋ยหมัก → ยกร่องระบายน้ำ"
          ]
        },
        {
          roomId: "abandoned_village",
          minigameKey: "ch1_3",
          code: "1-3",
          heading: "สถานีวัดและปรับสมดุลกรด-ด่างของดิน (Soil pH)",
          bullets: [
            "ค่า pH ดินที่เหมาะสมกับพืชส่วนใหญ่คือ 6.0 – 7.0",
            "แก้ดินเปรี้ยวจัด (กรด) ด้วยปูนขาวหรือโดโลไมท์ และแก้ดินด่างด้วยกำมะถันผงหรืออินทรียวัตถุ"
          ]
        },
        {
          roomId: "rodenia_chapel",
          minigameKey: "ch1_4",
          code: "1-4",
          heading: "เรือนคัดเมล็ดพันธุ์และเพาะต้นกล้า",
          bullets: [
            "คัดเมล็ดพันธุ์ด้วยวิธีลอยน้ำ เลือกเฉพาะเมล็ดจมน้ำที่เต่งสมบูรณ์",
            "ปัจจัยการงอกของเมล็ด: ความชื้น (น้ำ), อุณหภูมิพอเหมาะ (25–30°C) และออกซิเจน พร้อมแสงเพียงพอป้องกันต้นกล้ายืด"
          ]
        },
        {
          roomId: "sewers",
          minigameKey: "ch1_5",
          code: "1-5",
          heading: "เขตชลประทานและหลักการให้น้ำพืช",
          bullets: [
            "เวลารดน้ำที่ดีที่สุดคือเช้าตรู่ (06:00 – 08:00 น.) พืชสังเคราะห์แสงได้ทันทีและใบแห้งไวลดเชื้อรา",
            "ระบบน้ำหยด (Drip) ประหยัดน้ำสูงสุด, มินิสปริงเกลอร์เหมาะกับผักใบ, และร่องน้ำตื้นเหมาะกับนาข้าว"
          ]
        },
        {
          roomId: "buried_church",
          minigameKey: "ch1_6",
          code: "1-6",
          heading: "อุโมงค์ปุ๋ยหมักอินทรีย์และสิ่งมีชีวิตในดิน",
          bullets: [
            "ปุ๋ยหมักชีวภาพผสมผสานเศษใบไม้แห้ง (คาร์บอน C), เศษพืชสด (ไนโตรเจน N), มูลสัตว์ และจุลินทรีย์",
            "ไส้เดือนดินช่วยพรวนดินสร้างโพรงอากาศ และเชื้อราดีไมคอร์ไรซาช่วยรากดูดซึมฟอสฟอรัสและน้ำ"
          ]
        },
        {
          roomId: "white_cathedral",
          minigameKey: "ch1_7",
          code: "1-7",
          heading: "ศาลาโภชนาการพืชและธาตุอาหารหลัก N-P-K",
          bullets: [
            "ไนโตรเจน (N) บำรุงใบและลำต้น • ฟอสฟอรัส (P) บำรุงรากและตาดอก • โพแทสเซียม (K) บำรุงผลและเมล็ดให้เต่งสะสมแป้งน้ำตาล"
          ]
        },
        {
          roomId: "canyon",
          minigameKey: "ch1_8",
          code: "1-8",
          heading: "เนินอนุรักษ์ดิน การคลุมดิน และหญ้าแฝก",
          bullets: [
            "การคลุมดินด้วยฟางข้าว (Mulching) รักษาความชื้นลดการระเหยน้ำได้ ~50%",
            "หญ้าแฝกรากหยั่งลึก 3–5 เมตรยึดหน้าดินร่วมกับนาขั้นบันไดและฝายชะลอน้ำ (Check Dam)"
          ]
        },
        {
          roomId: "pilgrimage",
          minigameKey: "ch1_9",
          code: "1-9",
          heading: "ทุ่งเกษตรหมุนเวียนและปุ๋ยพืชสดตระกูลถั่ว",
          bullets: [
            "ปลูกพืชหมุนเวียนสลับตระกูลเพื่อตัดวงจรโรคและแมลงศัตรูพืช",
            "ใช้พืชตระกูลถั่วที่มีไรโซเบียมในปมรากตรึงไนโตรเจน แล้วไถกลบเป็นปุ๋ยพืชสด"
          ]
        },
        {
          roomId: "lunar_gallery",
          minigameKey: "ch1_10",
          code: "1-10",
          heading: "วิหารการเก็บเกี่ยวและวิทยาการหลังการเก็บเกี่ยว",
          bullets: [
            "เก็บเกี่ยวช่วงเช้าอากาศเย็น คัดแยกผลผลิตที่เน่าเสียหรือมีแผลออกทันที",
            "เก็บรักษาเมล็ดพันธุ์ระยะยาวในห้องเย็นความชื้นต่ำ (ความชื้นเมล็ดราว 4–6%)"
          ]
        }
      ]
    },
    2: {
      title: "🌿 มหาบันทึกปัญญาเกษตรปูพื้น (บทที่ 2 : เกาะพืชพรรณ)",
      subtitle: "บทที่ 2 — ปูพื้น ประถม → ม.ปลาย/ปวช.3: อวัยวะพืช ผัก 3 ชนิด แสงแดด ท่อลำเลียง ปากใบ ค้างไม้เลื้อย ผสมเกสร แต่งกิ่ง ตอนกิ่ง",
      entries: [
        {
          roomId: "ch2_stage_1",
          minigameKey: "ch2_1",
          code: "2-1",
          heading: "สวนห้าอวัยวะแห่งต้นไม้ (ราก ลำต้น ใบ ดอก ผล)",
          bullets: [
            "ราก (Root) ยึดลำต้นและดูดน้ำ-ธาตุอาหาร • ลำต้น (Stem) ชูกิ่งใบและลำเลียงน้ำ-อาหาร",
            "ใบ (Leaf) ปรุงอาหารด้วยแสงแดด • ดอก (Flower) สืบพันธุ์ • ผลและเมล็ด (Fruit & Seed) หุ้มเมล็ดไว้ขยายพันธุ์ต้นใหม่"
          ]
        },
        {
          roomId: "ch2_stage_2",
          minigameKey: "ch2_2",
          code: "2-2",
          heading: "แปลงผักสวนครัว 3 ประเภทและหลักเว้นระยะปลูก",
          bullets: [
            "แบ่งตามส่วนที่กิน: ผักกินใบ (คะน้า/ผักบุ้ง), ผักกินผล (พริก/มะเขือเทศ), ผักกินหัว (แครอท/หัวไชเท้า)",
            "ไม่ปลูกชิดติดกันเกินไป เพื่อให้ลมโกรก แสงแดดส่องถึง ลดความอับชื้นและการเกิดเชื้อรา"
          ]
        },
        {
          roomId: "ch2_stage_3",
          minigameKey: "ch2_3",
          code: "2-3",
          heading: "การจัดมุมรับแสงแดดและสแลนพรางแสง",
          bullets: [
            "ผักกินผล (พริก/มะเขือเทศ) ชอบแดดจัด 6–8 ชม./วัน • สมุนไพร (สะระแหน่/ใบชะพลู) ชอบแดดรำไร 3–4 ชม.",
            "ใช้ตาข่ายกรองแสง (สแลน 50%) ช่วยลดความร้อนจัดตอนเที่ยง ป้องกันใบไหม้แดด"
          ]
        },
        {
          roomId: "ch2_stage_4",
          minigameKey: "ch2_4",
          code: "2-4",
          heading: "ท่อลำเลียงน้ำ (Xylem) และท่ออาหาร (Phloem)",
          bullets: [
            "Xylem (ไซเล็ม) ส่งน้ำและแร่ธาตุขึ้นทางเดียวจากรากไปสู่ลำต้นและใบ",
            "Phloem (โฟลเอ็ม) ส่งน้ำตาลที่ใบปรุงได้กระจายทั้งขึ้นเลี้ยงผล/ยอดอ่อน และลงมาเลี้ยงราก"
          ]
        },
        {
          roomId: "ch2_stage_5",
          minigameKey: "ch2_5",
          code: "2-5",
          heading: "ปากใบ (Stomata) และห้องครัวปรุงอาหารของพืช",
          bullets: [
            "ใบใช้น้ำ + ก๊าซ CO₂ + แสงแดด (ผ่านคลอโรฟิลล์) ปรุงเป็นน้ำตาลและปล่อยก๊าซออกซิเจน (O₂)",
            "ปากใบเปิดช่วงกลางวันที่มีแสงเพื่อรับ CO₂ และปิดช่วงกลางคืนหรือลมร้อนแล้งจัดเพื่อกันน้ำระเหย"
          ]
        },
        {
          roomId: "ch2_stage_6",
          minigameKey: "ch2_6",
          code: "2-6",
          heading: "ไม้เลื้อย การทำค้างไม้ไผ่ และการเอนหาแสง",
          bullets: [
            "ยอดอ่อนของพืชเอนหาแสงแดดเสมอ (Phototropism) ส่วนไม้เลื้อยอย่างแตงกวา-ถั่วฝักยาวใช้มือเกาะพันหลัก",
            "ทำค้างทรงตัว A หรือตาข่ายช่วยให้เถาไต่รับแดด ผลไม่วางติดดินแฉะจนเน่า และเก็บเกี่ยวง่าย"
          ]
        },
        {
          roomId: "ch2_stage_7",
          minigameKey: "ch2_7",
          code: "2-7",
          heading: "ส่วนประกอบดอกและพู่กันช่วยผสมเกสรติดผล",
          bullets: [
            "เมื่อขาดแมลงหรือฝนชะล้างทำให้ดอกร่วงไม่ติดลูก เกษตรกรใช้พู่กันป้ายละอองเรณูจากเกสรตัวผู้ไปแตะยอดเกสรตัวเมียในตอนเช้า"
          ]
        },
        {
          roomId: "ch2_stage_8",
          minigameKey: "ch2_8",
          code: "2-8",
          heading: "การตัดแต่งกิ่งไม้ผลและเทคนิคการเด็ดยอด",
          bullets: [
            "ตัดกิ่งแห้งตาย, กิ่งเป็นโรค, กิ่งไขว้ทับซ้อน และกิ่งกระโดงกลางพุ่มทิ้ง เพื่อเปิดแสงและระบายอากาศ",
            "เด็ดยอดอ่อนเพื่อหยุดการพุ่งยืดทางใบ กระตุ้นการแตกกิ่งแขนงและสะสมอาหารเพื่อออกดอก"
          ]
        },
        {
          roomId: "ch2_stage_9",
          minigameKey: "ch2_9",
          code: "2-9",
          heading: "การขยายพันธุ์พืช (เพาะเมล็ด ปักชำ ตอนกิ่ง ทาบกิ่ง)",
          bullets: [
            "ปักชำ: พืชกิ่งอ่อนออกรากไว (โหระพา) • ตอนกิ่ง: ควั่นเปลือก→ขูดเมือก→หุ้มขุยมะพร้าว→มัดเชือก (มะนาว)",
            "ทาบกิ่ง/ติดตา: ต่อยอดพันธุ์ดีบนต้นตอเพาะเมล็ด ได้ทั้งผลตรงแม่และรากแก้วแข็งแรงทนแล้ง (มะม่วง/ทุเรียน)"
          ]
        },
        {
          roomId: "ch2_stage_10",
          minigameKey: "ch2_10",
          code: "2-10",
          heading: "บัลลังก์มหาพฤกษา (แนวติวก่อนสอบปราบบอสบทที่ 2)",
          bullets: [
            "ทบทวนครบ 10 ด่านก่อนท้าประชัน 10 คำถามกับ 'ราชันย์เถาวัลย์ทมิฬ' (ผ่านที่ ≥ 6/10 ข้อ)",
            "แหล่งอ้างอิงหลัก: สสวท. SciMath, กรมส่งเสริมการเกษตร (DOAE), กรมป่าไม้, สารานุกรมไทยฯ และ ม.เกษตรศาสตร์"
          ]
        }
      ]
    },
    3: {
      title: "🌦️ มหาบันทึกปัญญาภูมิอากาศและฤดูกาล (บทที่ 3 : เกาะฤดูกาล)",
      subtitle: "บทที่ 3 — เกาะฤดูกาล: ภัยแล้ง ชลประทาน มรสุม น้ำท่วม การพังทลายของดิน น้ำค้างแข็ง และปฏิทินเพาะปลูก",
      entries: [
        {
          roomId: "ch3_stage_1",
          code: "3-1",
          heading: "ชายฝั่งสุริยะแผดเผา (ความร้อนจัดและการคายน้ำ)",
          bullets: [
            "เมื่อความชื้นสัมพัทธ์ต่ำมากและอากาศร้อนจัด พืชจะปิดปากใบเพื่อลดการสูญเสียน้ำ ส่งผลให้อัตราการสังเคราะห์แสงลดลง",
            "การพรางแสงด้วยตาข่ายกรองแสงและการคลุมโคนช่วยลดอุณหภูมิดินและลดอาการใบไหม้แดด"
          ]
        },
        {
          roomId: "ch3_stage_2",
          code: "3-2",
          heading: "แอ่งระเหยและคลองชลประทานมรณะ (การประหยัดน้ำและดินเค็ม)",
          bullets: [
            "การระเหยน้ำสูงในหน้าแล้งดึงเกลือใต้ดินสะสมบนผิวดิน ทำให้พืชเหี่ยวเฉาจากภาวะเค็มจัด",
            "ใช้ระบบน้ำหยด (Drip Irrigation) หรือสระน้ำในไร่นาร่วมกับการคลุมดินเพื่อลดอัตราการระเหย"
          ]
        },
        {
          roomId: "ch3_stage_3",
          code: "3-3",
          heading: "หุบเหวธรณีแตกระแหงและไฟป่าทมิฬ (อินทรียวัตถุและแนวกันไฟ)",
          bullets: [
            "การเผาตอซังและไฟป่าทำลายจุลินทรีย์ดิน ฮิวมัส และปล่อยก๊าซเรือนกระจกซ้ำเติมภาวะแห้งแล้ง",
            "ใช้การไถกลบเศษซากพืชร่วมกับน้ำหมักชีวภาพและทำแนวกันไฟแทนการเผา"
          ]
        },
        {
          roomId: "ch3_stage_4",
          code: "3-4",
          heading: "กำแพงเมฆมรสุมพิษทมิฬ (น้ำท่วมขังและภาวะขาดออกซิเจนที่ราก)",
          bullets: [
            "ช่วงเปลี่ยนผ่านจากแล้งสู่ฝนตกหนัก ดินที่อัดแน่นระบายน้ำไม่ทันจะเกิดน้ำขัง รากขาดออกซิเจนและเสี่ยงโรครากเน่า",
            "การยกร่องแปลงปลูกและขุดร่องระบายน้ำรอบแปลงช่วยป้องกันน้ำท่วมขังโคนต้น"
          ]
        },
        {
          roomId: "ch3_stage_5",
          code: "3-5",
          heading: "สันเขื่อนแตกและหุบเขาน้ำป่าทะลัก (การจัดการน้ำหลาก)",
          bullets: [
            "ระบบระบายน้ำ ฝายชะลอน้ำ และแก้มลิงช่วยหน่วงความเร็วกระแสน้ำหลากไม่ให้พัดพาพืชผลเสียหาย",
            "หลังน้ำลดควรรีบระบายน้ำ ฟื้นฟูสภาพดิน และงดใส่ปุ๋ยเคมีเข้มข้นขณะรากยังอ่อนแอ"
          ]
        },
        {
          roomId: "ch3_stage_6",
          code: "3-6",
          heading: "เนินดินถล่มและหน้าดินชะล้าง (Soil Erosion)",
          bullets: [
            "ฝนตกหนักบนพื้นที่ลาดชันที่ไร้สิ่งปกคลุมจะชะล้างหน้าดิน (Topsoil) และธาตุอาหารลงสู่ลำน้ำ",
            "ปลูกหญ้าแฝกขวางแนวลาดเท ร่วมกับทำขั้นบันไดและปลูกพืชคลุมดินเพื่อชะลอน้ำไหลบ่า"
          ]
        },
        {
          roomId: "ch3_stage_7",
          code: "3-7",
          heading: "ทุ่งน้ำค้างแข็งสีเลือด / แม่คะนิ้ง (Frost Injury)",
          bullets: [
            "อุณหภูมิลดต่ำใกล้ 0°C ทำให้เกิดผลึกน้ำแข็งภายในช่องว่างเซลล์และแทงทะลุเยื่อหุ้มเซลล์จนพืชไหม้ตาย",
            "ป้องกันด้วยการใช้ฟาง/ผ้าใบคลุมแปลงยามค่ำคืน และให้น้ำช่วงเช้าเมื่อแดดออกเพื่อให้ความชื้นช่วยปรับอุณหภูมิ"
          ]
        },
        {
          roomId: "ch3_stage_8",
          code: "3-8",
          heading: "ป่าผลึกน้ำแข็งปริแตกและพายุลูกเห็บ (โรงเรือนป้องกัน)",
          bullets: [
            "พายุลูกเห็บและลมกระโชกแรงสร้างแผลฉีกขาดบนกิ่งก้านและใบ เปิดทางให้เชื้อโรคพืชเข้าซ้ำเติม",
            "ปลูกไม้กันลมแนวรอบสวนและใช้โรงเรือนหลังคาพลาสติกหรือตาข่ายกันลูกเห็บสำหรับพืชมูลค่าสูง"
          ]
        },
        {
          roomId: "ch3_stage_9",
          code: "3-9",
          heading: "วิหารสุริยคติและปฏิทินฤดูกาล (ช่วงแสง Photoperiodism)",
          bullets: [
            "พืชตอบสนองต่อความยาวช่วงวัน (Photoperiodism): พืชวันสั้นออกดอกช่วงปลายปี (เช่น ข้าวพันธุ์ไวแสง) ส่วนพืชวันยาวชอบกลางวันยาว",
            "วางแผนปฏิทินเพาะปลูกให้ตรงฤดูกาลช่วยลดความเสี่ยงจากภัยธรรมชาติและได้ผลผลิตคุณภาพสูง"
          ]
        },
        {
          roomId: "ch3_stage_10",
          code: "3-10",
          heading: "จุดศูนย์กลางพายุสามฤดูวิปริต (สรุปเกษตรรับมือภูมิอากาศ)",
          bullets: [
            "หัวใจของเกษตรกรรมยุคใหม่คือการบริหารน้ำทั้งยามแล้งและยามท่วม การอนุรักษ์หน้าดิน และการเลือกพันธุ์พืชให้เหมาะกับฤดูกาล",
            "ด่านที่ 10 เป็นที่ประทับของบอสประจำเกาะฤดูกาล: อสูรวัฏจักรวิปริต (ราชันย์พายุสามฤดู)"
          ]
        }
      ]
    },
    4: {
      title: "🐛 มหาบันทึกปัญญาการจัดการศัตรูพืช (บทที่ 4 : เกาะแห่งศัตรูพืช)",
      subtitle: "บทที่ 4 — เกาะแห่งศัตรูพืช: แมลงปากกัด ปากดูด พาหะไวรัส ไรศัตรูพืช เชื้อโรคพืช และการจัดการ IPM",
      entries: [
        {
          roomId: "ch4_stage_1",
          code: "4-1",
          heading: "ชายฝั่งซากใบพรุนและกรามแมลงยักษ์ (แมลงปากกัด Chewing Insects)",
          bullets: [
            "แมลงปากกัด เช่น ตั๊กแตน หนอนผีเสื้อ และด้วงใบ ทำให้ใบแหว่งวิ่น ขาดพรุน หรือยอดขาด",
            "ควบคุมโดยชีววิธีด้วยแบคทีเรีย Bt (Bacillus thuringiensis) ที่ปลอดภัยต่อมนุษย์และแมลงตัวห้ำ-ตัวเบียน"
          ]
        },
        {
          roomId: "ch4_stage_2",
          code: "4-2",
          heading: "โพรงรังหนอนกระทู้และดักแด้ทมิฬ (วงจรชีวิตแมลงศัตรูพืช)",
          bullets: [
            "แมลงกลุ่มผีเสื้อมีวงจรชีวิตสมบูรณ์ 4 ระยะ: ไข่ → ตัวหนอน (ระยะทำลายพืชหนักสุด) → ดักแด้ → ตัวเต็มวัย",
            "ใช้กับดักแสงไฟและกับดักฟีโรโมนเพศเพื่อดักจับผีเสื้อตัวเต็มวัยก่อนวางไข่"
          ]
        },
        {
          roomId: "ch4_stage_3",
          code: "4-3",
          heading: "อุโมงค์ด้วงเจาะลำต้นและตอไม้กลวง (แมลงเจาะไชลำต้น)",
          bullets: [
            "หนอนด้วงหนวดยาวและด้วงงวงเจาะทำลายเนื้อไม้และท่อลำเลียง ทำให้ต้นโทรมและหักโค่นเมื่อลมแรง",
            "ตัดแต่งกิ่งที่ถูกทำลายออกเผาทำลายนอกแปลงและรักษาความสะอาดโคนต้น (Orchard Sanitation)"
          ]
        },
        {
          roomId: "ch4_stage_4",
          code: "4-4",
          heading: "บึงน้ำหวานเพลี้ยพิษและราดำ (แมลงปากดูดและโรคราดำ)",
          bullets: [
            "เพลี้ยอ่อนและเพลี้ยแป้งใช้ปากแบบเจาะดูดน้ำเลี้ยงจากยอดอ่อน และขับถ่ายมูลน้ำหวาน (Honeydew)",
            "มูลน้ำหวานชักนำให้มดมาคุ้มกันเพลี้ยและเกิดเชื้อราดำเกาะคลุมใบ ลดการสังเคราะห์ด้วยแสง (ใช้เต่าทองควบคุมได้ดี)"
          ]
        },
        {
          roomId: "ch4_stage_5",
          code: "4-5",
          heading: "หุบเขาใบหงิกเหลืองและหมอกไวรัสพืช (แมลงพาหะและไวรัสพืช)",
          bullets: [
            "แมลงหวี่ขาวและเพลี้ยกระโดดเป็นพาหะนำโรคไวรัส (เช่น ใบหงิกเหลือง โรคจู๋) ซึ่งไม่มีสารเคมีใดรักษาให้หายได้",
            "ป้องกันโดยใช้พันธุ์ต้านทาน ปลูกพืชล่อ กำจัดวัชพืชแหล่งอาศัย และถอนต้นเป็นโรคทิ้งทันที"
          ]
        },
        {
          roomId: "ch4_stage_6",
          code: "4-6",
          heading: "ป่าใยไรแดงและเข็มดูดน้ำเลี้ยง (ไรศัตรูพืช Spider Mites)",
          bullets: [
            "ไรแดงไม่ใช่แมลง (มี 8 ขา กลุ่มแมง) ชักใยคลุมใต้ใบและดูดคลอโรฟิลล์จนใบเหลือง-สีสำริด",
            "ระบาดหนักช่วงอากาศร้อนแห้ง แก้ได้ด้วยการใช้ไรตัวห้ำ รักษาความชื้นที่เหมาะสม หรือใช้น้ำสกัด/กำมะถันตามคำแนะนำ"
          ]
        },
        {
          roomId: "ch4_stage_7",
          code: "4-7",
          heading: "ดงเส้นใยราสนิมและแผลใบไหม้ (เชื้อราโรคพืช & ไตรโคเดอร์มา)",
          bullets: [
            "เชื้อราไฟทอปธอรา (Phytophthora) และราสนิมระบาดหนักเมื่ออากาศชื้นจัดและดินแฉะ",
            "ใช้เชื้อราปฏิปักษ์ไตรโคเดอร์มา (Trichoderma harzianum) คลุกดินและปุ๋ยหมักเพื่อยับยั้งเชื้อราก่อโรค"
          ]
        },
        {
          roomId: "ch4_stage_8",
          code: "4-8",
          heading: "เหวไส้เดือนฝอยรากปมและหนองแบคทีเรีย (ศัตรูพืชใต้ดิน)",
          bullets: [
            "ไส้เดือนฝอยรากปม (Root-Knot Nematodes) เจาะรากจนบวมเป็นปุ่มปม ทำให้ดูดน้ำและอาหารไม่ได้",
            "รอยแผลเปิดทางให้แบคทีเรียโรคเหี่ยวเขียวเข้าทำลาย ป้องกันโดยปลูกพืชหมุนเวียนกับดาวเรืองหรือปอเทืองและปรับปรุงอินทรียวัตถุ"
          ]
        },
        {
          roomId: "ch4_stage_9",
          code: "4-9",
          heading: "ป้อมปราการสารพิษตกค้างและดินตาย (การดื้อยาและการจัดการ IPM)",
          bullets: [
            "การใช้สารเคมีเกินขนาดต่อเนื่องฆ่าศัตรูธรรมชาติจนหมด และทำให้ศัตรูพืชกลายพันธุ์เป็นแมลงดื้อยา",
            "หลัก IPM (Integrated Pest Management) ใช้หลายวิธีร่วมกัน: เขตกรรม + กล + ชีววิธี และใช้สารเคมีอย่างถูกต้องเป็นทางเลือกสุดท้ายเมื่อเกินระดับเศรษฐกิจ"
          ]
        },
        {
          roomId: "ch4_stage_10",
          code: "4-10",
          heading: "บัลลังก์จอมมารแห่งความไม่รู้ (สรุปภูมิปัญญาทั้ง 4 เกาะ)",
          bullets: [
            "การเกษตรยั่งยืนเกิดจากการผสานความรู้ ดิน-น้ำ (บทที่ 1) + สรีรวิทยาพืช (บทที่ 2) + ภูมิอากาศ (บทที่ 3) + IPM (บทที่ 4)",
            "ด่านที่ 10 คือที่ประทับของบอสใหญ่สุด: จอมมารแห่งความไม่รู้ (ราชันย์ศัตรูพืชล้างผลาญ)"
          ]
        }
      ]
    }
  };

  function escapeCodexHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  proto.getCurrentCodexChapter = function () {
    const rid = this.currentRoomId || "holy_chapel";
    const room = this.WORLD_MAP && this.WORLD_MAP[rid];
    if (room && room.chapter) return Number(room.chapter) || 1;
    if (rid.startsWith("ch4_")) return 4;
    if (rid.startsWith("ch3_")) return 3;
    if (rid.startsWith("ch2_")) return 2;
    return 1;
  };

  proto.renderChapterCodex = function (forcedChapter) {
    if (typeof document === "undefined") return;
    const ch = Number(forcedChapter || this.getCurrentCodexChapter()) || 1;
    const data = CHAPTER_CODEX_DATA[ch] || CHAPTER_CODEX_DATA[1];
    const modal = document.getElementById("modal-codex");
    const win = modal && modal.querySelector ? modal.querySelector(".codex-window") : null;
    if (win) {
      if (typeof win.setAttribute === "function") win.setAttribute("data-chapter", String(ch));
      if (win.dataset) win.dataset.chapter = String(ch);
    }

    const titleEl =
      document.getElementById("codex-title-text") ||
      (modal && modal.querySelector ? modal.querySelector(".ribbon-text") : null);
    if (titleEl) titleEl.innerText = data.title;

    const pane = document.getElementById("codex-content-pane");
    if (!pane) return;

    const completed = this.minigamesCompleted || {};
    const curRoom = this.currentRoomId || "";
    const cardsHtml = data.entries
      .map((entry) => {
        const isCurrent = curRoom && entry.roomId === curRoom;
        const isDone = Boolean(entry.minigameKey && completed[entry.minigameKey]);
        const currentBadge = isCurrent ? `<span class="codex-stage-badge">📍 ด่านปัจจุบัน</span>` : "";
        const doneBadge = isDone ? `<span class="codex-done-badge">✅ ผ่านแล้ว</span>` : "";
        const bulletsHtml = entry.bullets.map((b) => `<li>${escapeCodexHtml(b)}</li>`).join("");
        return (
          `<article class="codex-entry-card${isCurrent ? " current-stage" : ""}" data-room-id="${escapeCodexHtml(entry.roomId)}">` +
          `<div class="codex-entry-header">` +
          `<h4>${escapeCodexHtml(entry.code)} ${escapeCodexHtml(entry.heading)}</h4>` +
          doneBadge +
          currentBadge +
          `</div>` +
          `<ul class="codex-entry-bullets">${bulletsHtml}</ul>` +
          `</article>`
        );
      })
      .join("");

    pane.innerHTML =
      `<div class="codex-chapter-banner">` +
      `<div class="codex-chapter-banner-title">${escapeCodexHtml(data.title)}</div>` +
      `<div class="codex-chapter-banner-sub">${escapeCodexHtml(data.subtitle)}</div>` +
      `</div>` +
      cardsHtml;
  };

  proto.toggleCodex = function () {
    if (typeof document === "undefined") return;
    const m = document.getElementById("modal-codex");
    if (!m) return;
    const isOpening = m.classList.contains("hidden");
    if (isOpening) {
      this.renderChapterCodex();
      m.classList.remove("hidden");
      const pane = document.getElementById("codex-content-pane");
      if (pane) pane.scrollTop = 0;
      if (this.keys) {
        Object.keys(this.keys).forEach((k) => {
          this.keys[k] = false;
        });
      }
      if (this.sound && typeof this.sound.playCoin === "function") {
        this.sound.playCoin();
      }
    } else {
      m.classList.add("hidden");
    }
  };

  proto.loadRoom = function () {
    this._renderSnapshot = null; this._hitStopUntil = 0;
    if (this.player) { this.player._spring = this.player._springV = 0; this.player._turnAt = -1000; }
    const res = typeof origLoadRoom === "function" ? origLoadRoom.apply(this, arguments) : undefined;
    if (typeof this.initMinigameExpandControls === "function") this.initMinigameExpandControls();
    if (typeof document !== "undefined") {
      const m = document.getElementById("modal-codex");
      if (m && !m.classList.contains("hidden")) {
        this.renderChapterCodex();
      }
    }
    return res;
  };

  // 7. v2.6.1 MINIGAME FULLSCREEN EXPAND / RESTORE + v2.6.2 HiDPI SHARPNESS (CH1 + CH2 UNIFIED)
  function syncMinigameHiDPI(canvas, logicalW, logicalH) {
    const dpr = Math.min(2.5, typeof window !== "undefined" && window.devicePixelRatio ? window.devicePixelRatio : 1);
    const rect = typeof canvas.getBoundingClientRect === "function" ? canvas.getBoundingClientRect() : null;
    const cssW = rect && rect.width > 0 ? rect.width : logicalW;
    const cssH = rect && rect.height > 0 ? rect.height : logicalH;
    const rawScale = Math.max(cssW / logicalW, cssH / logicalH) * dpr;
    const scale = Math.max(1, Math.min(3.5, rawScale));
    const targetW = Math.round(logicalW * scale);
    const targetH = Math.round(logicalH * scale);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    return { scaleX: targetW / logicalW, scaleY: targetH / logicalH, scale };
  }

  proto.drawCh1MinigameCanvas = function () {
    if (typeof origDrawCh1MinigameCanvas !== "function") return;
    const canvas = typeof document !== "undefined" ? document.getElementById("ch1-mg-canvas") : null;
    if (!canvas || !this.ch1Mg) return origDrawCh1MinigameCanvas.apply(this, arguments);
    const ctx = typeof canvas.getContext === "function" ? canvas.getContext("2d") : null;
    if (!ctx) return origDrawCh1MinigameCanvas.apply(this, arguments);

    const hi = syncMinigameHiDPI(canvas, 640, 185);
    ctx.save();
    if (typeof ctx.setTransform === "function") {
      ctx.setTransform(hi.scaleX, 0, 0, hi.scaleY, 0, 0);
    }
    ctx.imageSmoothingEnabled = true;
    if ("imageSmoothingQuality" in ctx) ctx.imageSmoothingQuality = "high";
    try {
      return origDrawCh1MinigameCanvas.apply(this, arguments);
    } finally {
      if (typeof ctx.setTransform === "function") ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.restore();
    }
  };

  proto.setMinigameExpanded = function (isExpanded) {
    this._mgExpanded = Boolean(isExpanded);
    if (typeof localStorage !== "undefined") {
      try {
        localStorage.setItem("hf_minigame_expanded", this._mgExpanded ? "1" : "0");
      } catch (e) {}
    }
    if (typeof document === "undefined") return;

    const pairs = [
      { modalId: "modal-ch1-minigame", winSel: ".ch1-mg-window", btnId: "btn-expand-ch1-mg" },
      { modalId: "modal-ch2-minigame", winSel: ".ch2-mg-window", btnId: "btn-expand-ch2-mg" },
      { modalId: "modal-minigame-result", winSel: ".minigame-result-card", btnId: "btn-expand-mg-result" }
    ];
    pairs.forEach((p) => {
      const modal = document.getElementById(p.modalId);
      if (modal) {
        modal.classList.toggle("mg-backdrop-expanded", this._mgExpanded);
        const win = modal.querySelector ? modal.querySelector(p.winSel) : null;
        if (win) win.classList.toggle("mg-expanded", this._mgExpanded);
      }
      const btn = document.getElementById(p.btnId);
      if (btn) {
        btn.innerText = this._mgExpanded ? "🗗 ย่อจอ" : "⛶ ขยายจอ";
        if (typeof btn.setAttribute === "function") {
          btn.setAttribute("aria-pressed", this._mgExpanded ? "true" : "false");
        }
      }
    });

    const redrawOpenMinigames = () => {
      if (this.ch1Mg && this.ch1Mg.active && typeof this.drawCh1MinigameCanvas === "function") {
        this.drawCh1MinigameCanvas();
      }
      if (this.ch2Mg && this.ch2Mg.active && typeof this.drawCh2MinigameCanvas === "function") {
        this.drawCh2MinigameCanvas();
      }
    };
    redrawOpenMinigames();
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(redrawOpenMinigames);
    }
  };

  proto.toggleMinigameExpand = function () {
    this.setMinigameExpanded(!this._mgExpanded);
    if (this.sound && typeof this.sound.playCoin === "function") {
      this.sound.playCoin();
    }
  };

  proto.initMinigameExpandControls = function () {
    if (this._mgExpanded === undefined && typeof localStorage !== "undefined") {
      try {
        this._mgExpanded = localStorage.getItem("hf_minigame_expanded") === "1";
      } catch (e) {
        this._mgExpanded = false;
      }
    }
    if (this._mgExpandBound || typeof document === "undefined") return;
    this._mgExpandBound = true;

    ["btn-expand-ch1-mg", "btn-expand-ch2-mg", "btn-expand-mg-result"].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn && !btn._mgExpandHooked) {
        btn._mgExpandHooked = true;
        btn.addEventListener("click", () => this.toggleMinigameExpand());
      }
    });

    if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
      this._onMgExpandKeydown = (e) => {
        if (!e || e.code !== "KeyF" || e.ctrlKey || e.altKey || e.metaKey) return;
        const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : "";
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        const ch1Open = (() => {
          const m = document.getElementById("modal-ch1-minigame");
          return Boolean(m && !m.classList.contains("hidden"));
        })();
        const ch2Open = (() => {
          const m = document.getElementById("modal-ch2-minigame");
          return Boolean(m && !m.classList.contains("hidden"));
        })();
        const resultOpen = (() => {
          const m = document.getElementById("modal-minigame-result");
          return Boolean(m && !m.classList.contains("hidden"));
        })();
        if (ch1Open || ch2Open || resultOpen) {
          this.toggleMinigameExpand();
        }
      };
      window.addEventListener("keydown", this._onMgExpandKeydown);
    }

    this.setMinigameExpanded(!!this._mgExpanded);
  };

  proto.startCh1MinigameLoop = function () {
    this.stopCh1MinigameLoop();
    const clock = { last: performance.now(), accumulator: 0 };
    const mg = this.ch1Mg;
    const step = (now) => {
      if (this.isDestroyed || this.ch1Mg !== mg || !mg.active) return;
      global.HFadvanceFixedClock(clock, now, () => {
        mg.tick = (mg.tick || 0) + 1;
        this.drawCh1MinigameCanvas();
      });
      mg.animFrame = requestAnimationFrame(step);
    };
    mg.animFrame = requestAnimationFrame(step);
  };

  proto.openCh1Minigame = function () {
    if (typeof this.initMinigameExpandControls === "function") this.initMinigameExpandControls();
    const res = typeof origOpenCh1Minigame === "function" ? origOpenCh1Minigame.apply(this, arguments) : undefined;
    if (typeof this.setMinigameExpanded === "function") this.setMinigameExpanded(!!this._mgExpanded);
    return res;
  };

  proto.showMinigameResult = function () {
    if (typeof this.initMinigameExpandControls === "function") this.initMinigameExpandControls();
    const res = typeof origShowMinigameResult === "function" ? origShowMinigameResult.apply(this, arguments) : undefined;
    if (typeof this.setMinigameExpanded === "function") this.setMinigameExpanded(!!this._mgExpanded);
    return res;
  };

  // 8. v2.6.3 GLOBAL FONT & GUI SCALING ENGINE (85% / 100% / 120% / 138%)
  const FONT_SCALE_PRESETS = {
    small:  { font: 0.85, ui: 0.90, label: "เล็ก (85%)" },
    normal: { font: 1.00, ui: 1.00, label: "ปกติ (100%)" },
    large:  { font: 1.20, ui: 1.12, label: "ใหญ่ (120%)" },
    xlarge: { font: 1.38, ui: 1.22, label: "ใหญ่พิเศษ (138%)" }
  };

  proto.applySettings = function () {
    const res = typeof origApplySettings === "function" ? origApplySettings.apply(this, arguments) : undefined;
    const rawKey = this.settings && this.settings.fontScale ? String(this.settings.fontScale) : "normal";
    const key = FONT_SCALE_PRESETS[rawKey] ? rawKey : "normal";
    const preset = FONT_SCALE_PRESETS[key];
    if (this.settings) this.settings.fontScale = key;

    if (typeof document !== "undefined") {
      if (document.body && document.body.classList) {
        document.body.classList.remove("font-scale-small", "font-scale-normal", "font-scale-large", "font-scale-xlarge");
        document.body.classList.add(`font-scale-${key}`);
      }
      if (document.documentElement && document.documentElement.style && typeof document.documentElement.style.setProperty === "function") {
        document.documentElement.style.setProperty("--game-font-scale", String(preset.font));
        document.documentElement.style.setProperty("--game-ui-scale", String(preset.ui));
      }
      if (document.documentElement && document.documentElement.dataset) {
        document.documentElement.dataset.fontScale = key;
      }
      const group = document.getElementById("group-font-scale");
      if (group && typeof group.querySelectorAll === "function") {
        group.querySelectorAll(".settings-btn-choice").forEach((btn) => {
          const val = typeof btn.getAttribute === "function" ? btn.getAttribute("data-scale") : btn.dataset && btn.dataset.scale;
          const isActive = val === key;
          if (btn.classList && typeof btn.classList.toggle === "function") {
            btn.classList.toggle("active", isActive);
          }
          if (typeof btn.setAttribute === "function") {
            btn.setAttribute("aria-pressed", isActive ? "true" : "false");
          }
        });
      }
      const badge = document.getElementById("settings-font-preview-badge");
      if (badge) badge.innerText = `ขนาดปัจจุบัน: ${preset.label}`;
    }
    return res;
  };

  const prevDestroyForMg = proto.destroy;
  proto.destroy = function () {
    if (this._onMgExpandKeydown && typeof window !== "undefined" && typeof window.removeEventListener === "function") {
      window.removeEventListener("keydown", this._onMgExpandKeydown);
      this._onMgExpandKeydown = null;
    }
    this._mgExpandBound = false;
    if (typeof prevDestroyForMg === "function") return prevDestroyForMg.apply(this, arguments);
  };

  // Sync live instance if created before graphics-upgrade finished loading
    if (global.gameEngine && global.gameEngine instanceof Engine) {
      global.gameEngine._initGraphicsUpgradeCaches();
      global.gameEngine.initCustomizationEvents();
      global.gameEngine.initMinigameExpandControls();
      if (typeof global.gameEngine.applySettings === "function") {
        global.gameEngine.applySettings();
      }
    }
    global.__HF_GRAPHICS_UPGRADE_APPLIED__ = true;
  }

  (function waitForEngine() {
    if (global.TerraQuestSuperEngine && global.TerraQuestSuperEngine.prototype) {
      applyGraphicsUpgrade(global.TerraQuestSuperEngine);
    } else if (typeof setTimeout === "function") {
      setTimeout(waitForEngine, 25);
    }
  })();
})(typeof window !== "undefined" ? window : globalThis);
