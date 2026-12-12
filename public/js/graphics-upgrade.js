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

  // Each garment uses the same five-value ramp, from ink to sunlit edge.
  // The ramps are generated only when a frame misses the sprite cache.
  const ink = "#19172d", gold = "#ffc754", cream = "#fff1bc", leaf = "#56d189";
  function dye(hex) {
    const { r, g, b } = hexToRgb(hex);
    const mix = (R, G, B, a) => "rgb(" + [r + (R-r)*a, g + (G-g)*a, b + (B-b)*a].map(Math.round).join(",") + ")";
    return [mix(28, 15, 55, .63), mix(51, 23, 67, .36), hex, mix(255, 225, 163, .43), mix(255, 250, 216, .71)];
  }

  // Stepped shapes in local pixel coordinates. A single pen works at 1x and 2x.
  function stitch(ctx, ox = 0, oy = 0) {
    const box = (x,y,w,h,c) => { if (w > 0 && h > 0) pxRect(ctx, ox+x, oy+y, w, h, c); };
    function disc(x,y,rx,ry,c) {
      for (let j=-ry; j<=ry; j++) {
        const span = Math.round(rx * Math.sqrt(1 - (j/(ry+.36)) ** 2));
        box(x-span,y+j,span*2+1,1,c);
      }
    }
    function line(x,y,u,v,w,c) {
      const count = Math.max(1, Math.abs(u-x), Math.abs(v-y));
      for (let i=0; i<=count; i++) box(x+(u-x)*i/count-w/2, y+(v-y)*i/count-w/2, w,w,c);
    }
    function bead(x,y,rx,ry,p) {
      disc(x,y,rx+1,ry+1,ink);
      disc(x,y,rx,ry,p[0]);
      disc(x,y-1,rx,Math.max(1,ry-1),p[1]);
      disc(x-1,y-1,Math.max(1,rx-1),Math.max(1,ry-2),p[2]);
      box(x-Math.ceil(rx*.6), y-Math.ceil(ry*.65), Math.max(1,rx-1), 1, p[3]);
    }
    function star(x,y,c=gold) {
      box(x-2,y,5,1,c); box(x,y-2,1,5,c); box(x,y,1,1,cream);
    }
    function flower(x,y,c) {
      disc(x,y,3,3,ink);
      for (const side of [-1,1]) {
        box(x-1,y+side*2-1,3,3,c);
        box(x+side*2-1,y-1,3,3,c);
      }
      box(x-1,y-1,3,3,gold); box(x-1,y-1,2,1,cream);
    }
    return { box, disc, line, bead, star, flower };
  }

  // Old save keys remain valid. Each set is now an original island explorer.
  const regalia = {
    banana:    ["กล้วยหอมจอมซน","banana","buzz","poncho","#ffcf36","#975236","none"],
    kirito:    ["ผู้ส่งสารราตรี","raven","wolfcut","royal","#484e96","#222335","hero_cape"],
    naruto:    ["จิ้งจอกสวนชา","fox","messy","haori","#d34d35","#523b4e","tail"],
    luffy:     ["กัปตันท่าเมล็ด","captain","wavy","vest","#237b91","#2e3e65","backpack"],
    goku:      ["ผู้พิทักษ์อรุณ","sun","braidcrown","armor","#f08933","#953451","wings_angel"],
    dino:      ["ไดโนต้นกล้า","dino","buzz","hoodie","#35b681","#168378","tail"],
    cyber:     ["ผู้ช่วยสวนกล","bot","buzz","armor","#69d6d3","#394471","mechanism"],
    druid:     ["เจ้าป่ากิ่งทอง","stag","long","tunic","#3e9569","#613c4b","seed_basket"],
    alchemist: ["นักกลั่นละอองดาว","potion","sidebraid","labcoat","#e5e2e2","#6a4696","backpack"],
    samurai:   ["ซามูไรทุ่งรวงทอง","crest","bun","armor","#ab3c49","#463152","katana_back"],
    astronaut: ["นักบินอวกาศ","space","short","armor","#ebeaff","#849bbb","mechanism"],
    reaper:    ["ผู้เก็บเกี่ยวจันทรา","shade","bob","royal","#66468b","#392653","wings_demon"]
  };
  function dressSet(c) {
    const set = Object.hasOwn(regalia, c.costume) && regalia[c.costume];
    if (!set) return c;
    const [,hat,hairStyle,shirt,shirtColor,pantsColor,backItem] = set;
    return { ...c, hat, hairStyle, shirt, shirtColor, pantsColor, backItem, tool:"none",
      pants: c.costume === "samurai" ? "hakama" : shirt === "armor" ? "greaves" : "jeans" };
  }

  function hairBehind(pen, style, p, lag) {
    const { box, line, bead, flower } = pen;
    function braid(x,y,dir,count) {
      for (let i=0;i<count;i++) bead(x+dir*(i%2)+Math.round(i*lag/count),y+i*4,3,3,p);
      box(x+lag-2,y+count*4-1,5,2,gold);
      bead(x+lag,y+count*4+3,2,3,p);
    }
    if (["long","hime","wavy","wolfcut","halfup","braidcrown","lotus"].includes(style)) {
      const len = style === "wolfcut" ? 12 : style === "hime" ? 18 : 22;
      for (let i=-2; i<=2; i++) {
        const x = i*4 - 1, end = len + (i%2 ? 0 : 2);
        line(x,0,x+lag,end,7,ink);
        line(x,0,x+lag,end,5,p[1]);
        line(x-1,1,x-1+lag,end-1,2,p[2]);
        if (style === "wavy") bead(x+lag-1,end,4,5,p);
      }
    }
    if (style === "ponytail" || style === "halfup") {
      bead(-12,-6,4,5,dye("#ed5f53"));
      bead(-16,-3,5,7,p); bead(-16+lag,5,4,7,p);
      line(-15+lag,9,-20+lag,13,4,p[1]);
    }
    if (style === "sidebraid" || style === "plaits") braid(-12,5,-1,5);
    if (style === "plaits") braid(10,6,1,4);
    if (style === "drill" || style === "twintail") for(const d of [-1,1]) {
      bead(d*12,-4,3,3,dye("#d94a67"));
      for(let i=0;i<4;i++) bead(d*(15-i)+lag,i*5,style==="drill"?5-i:4,style==="drill"?3:5,p);
    }
    if (["bob","hime","wolfcut","afro","curls"].includes(style)) {
      for(const d of [-1,1]) bead(d*9,3,4,style==="bob"?9:7,p);
    }
    if (style === "lotus") flower(-11,7,"#ff8fa7");
  }

  function drawFringe(pen, style, p, covered) {
    if (style === "bald") return;
    const { box, disc, line, bead, flower } = pen;
    const close = style === "buzz" || style === "undercut";
    const curls = ["afro","curls","wavy"].includes(style);
    if (!covered) {
      if (style === "bun" || style === "odango" || style === "lotus") {
        for (const x of style === "odango" ? [-9,9] : [-5]) {
          bead(x,-14,5,5,p); box(x-4,-11,9,2,gold);
          if (style === "lotus") flower(x-4,-15,"#ff86a2");
        }
      }
      if (style === "mohawk" || style === "ultra" || style === "spiky" || style === "messy") {
        const h = style==="ultra" ? 10 : style==="mohawk"? 8 : 5;
        for(let i=-2;i<=2;i++) {
          const x=i*4, y=-10-h+Math.abs(i)*2+(style==="messy"?i%2*3:0);
          line(x,-8,x-3,y,4,p[0]); line(x,-9,x-3,y,2,p[2]); box(x-4,y-1,2,2,p[3]);
        }
      }
      if (style === "ahoge") {
        line(0,-10,3,-17,2,p[1]); line(3,-17,8,-16,2,p[2]); box(8,-16,1,3,p[3]);
      }
    }
    const depth = close ? 4 : 6;
    bead(0,-6,11,depth,p);
    if (!close) {
      box(-11,-6,4,12,p[1]); box(-10,-6,2,10,p[2]); box(9,-6,3,8,p[1]);
    }
    if (curls) {
      const size = style==="afro"?5:3;
      for(let i=-2;i<=2;i++) bead(i*5,-9+Math.abs(i)*2, size,size,p);
      bead(-9,0,3,4,p); bead(9,-3,3,3,p);
    } else if (style !== "buzz") {
      // Vary fringe length and sweep without covering the eye line.
      const straight = style==="hime" || style==="bob" || style==="plaits";
      const side = ["slick","long","sidebraid","halfup","ponytail","undercut"].includes(style);
      const locks = straight ? [1,1,0,1,0] : side ? [4,2,0,-2,-3] :
        style==="emo" ? [5,7,3,0,-2] : style==="spiky" ? [0,-2,2,-2,0] : [3,0,2,-1,1];
      locks.forEach((end,i)=>{
        const x=-8+i*4, tip=x+(side?-2:i%2?1:0);
        line(x,-6,tip,end-1,4,p[1]);
        line(x,-6,tip,end-2,3,p[2]);
        box(x-1,-6+(i%2),3,1,p[3]);
        if (!straight) box(tip-1,end,2,1,p[0]);
      });
    }
    if (style === "braidcrown") for(let i=0;i<6;i++) bead(-10+i*4,-6+Math.abs(i-3),2,2,p);
    if (style === "braidcrown" || style === "lotus") flower(-9,-1,style==="lotus"?"#ff81a3":"#fff3c0");
    if (style === "halfup") { line(-12,0,-8,-5,2,gold); box(-13,0,3,3,cream); }
    if (style === "messy" || style === "wolfcut") {
      line(-9,0,-14,6,3,p[1]); line(-9,-2,-14,1,2,p[2]);
    }
  }

  function millinery(pen, hat, p, frame) {
    const {box,disc,bead,line,flower,star} = pen;
    const red = "#e25254", jade = "#198467", mint = "#9affda", steel = "#8299be";
    function band(y,color,trim) {
      box(-12,y-1,25,5,ink); box(-12,y,25,3,color); box(-11,y,22,1,trim);
    }
    function ears(base,inside) {
      for (const d of [-1,1]) {
        line(d*8,-9,d*12,-16,7,ink); line(d*8,-9,d*12,-16,5,base);
        line(d*8,-9,d*11,-14,2,inside);
      }
    }
    function glass(x,y,w) {
      disc(x,y,w+1,4,ink); disc(x,y,w,3,"#2e5278");
      box(x-w+1,y-1,w,2,"#62c4d7");box(x-w+2,y-2,2,2,"#e9ffff");
    }
    function sprig(x,y) {
      line(x,y,x,y-6,2,jade);
      for (const d of [-1,1]) {
        const v=y-(d===1?8:6);
        bead(x+d*4,v,4,2,dye(leaf)); box(x+d*3,v,2,1,mint);
      }
    }
    switch (hat) {
      case "straw": case "cowboy": case "witch": case "potion": case "captain": {
        const cloth = dye(({straw:"#edb655",cowboy:"#a45932",witch:"#674388",potion:"#266471",captain:"#245572"})[hat]);
        if (hat==="witch" || hat==="potion") {
          for (let i=0;i<12;i++) box(-11+i-Math.floor(i*i/13),-11-i,22-i*1.6,2,cloth[i%4?2:1]);
          box(-15,-22,10,3,cloth[1]); star(-15,-19);
        }
        bead(0,-11,11,hat==="captain"?7:5,cloth);
        band(-9,hat==="straw"?red:cloth[0],gold);
        bead(0,-6,hat==="captain"?13:16,2,cloth);
        if (hat==="cowboy" || hat==="captain") for(const d of [-1,1]) line(d*11,-6,d*15,-10,4,cloth[1]);
        if (hat==="straw") flower(-9,-8,"#ffec9e");
        else star(hat==="captain"?2:-8,-10);
        break;
      }
      case "beret": case "bandana": case "pirate": {
        const fabric=hat==="beret"?"#875388":hat==="bandana"?red:"#3e315a";
        bead(-2,-10,13,hat==="beret"?6:4,dye(fabric));
        band(-7,dye(fabric)[1],fabric);
        if(hat==="beret"){box(-3,-18,3,3,ink);flower(-9,-8,"#f28c76");}
        else {line(-10,-7,-16,-1,4,fabric);line(-10,-6,-14,-10,3,fabric);star(4,-9,cream);}
        break;
      }
      case "knight": case "crest": case "bot": case "space": case "raven":
      case "dino": case "fox": case "shade": case "banana": {
        const cap = dye(({knight:steel,crest:"#803247",bot:"#3c98ac",space:"#d9e3ee",dino:"#37ba7a",
          fox:"#d96539",raven:"#3d3762",shade:"#653887",banana:"#fcd546"})[hat]);
        if(hat==="fox"||hat==="raven") ears(cap[2],cream);
        for (const d of [-1,1]) bead(d*11,2,3,8,cap);
        bead(0,-9,13,7,cap);
        if(hat==="space" || hat==="bot") {
          for(const d of [-1,1]) {bead(d*13,2,2,4,dye(steel));box(d*13-1,1,3,3,mint);}
          if(hat==="bot"){line(-8,-12,-12,-18,2,steel);bead(-12,-19,2,2,dye(red));}
          else {box(-9,-4,18,1,"#b7ffff");box(-9,-3,4,1,cream);}
        } else if(hat==="banana"){
          line(-2,-12,4,-21,6,cap[2]);box(3,-24,5,4,jade);star(-7,-9);
        } else if(hat==="knight" || hat==="crest"){
          band(-7,cap[0],gold);
          if(hat==="crest") for(const d of [-1,1])line(0,-8,d*13,-18,3,gold);
          else {bead(-6,-16,5,3,dye(red));line(-9,-16,-15,-13,3,red);}
          star(0,-8);
        } else {
          for(const d of [-1,1]) {
            box(4*d-1,-10,3,4,ink); box(4*d-1,-10,1,1,cream);
            if(hat==="dino"||hat==="shade")box(d*7,-4,2,3,cream);
          }
          if(hat==="dino")sprig(1,-14);
          else star(0,-6,hat==="raven"?mint:gold);
        }
        break;
      }
      case "santa":
        bead(-2,-11,11,6,dye(red)); line(-8,-13,-15,-7,5,red);
        bead(-15,-6,3,3,dye(cream));band(-8,cream,"#fff");break;
      case "crown": case "circlet": case "king": case "sun": case "lotus_pin":
        if(hat==="lotus_pin") {flower(-10,-3,"#ff87b3");line(-10,0,-12,6,1,gold);star(-12,7);break;}
        band(-7,hat==="crown"?jade:"#cf7c35",gold);
        if (hat==="crown") {
          for(let i=-2;i<=2;i++) flower(i*5,-8+i%2,i%2?cream:"#ff7c8b");
        } else {
          if(hat!=="circlet")for(let i=-2;i<=2;i++) {
            const h=hat==="sun"?10-Math.abs(i)*2:5+Math.abs(i%2)*3;
            line(5*i,-7,6*i,-7-h,3,gold);star(6*i,-7-h,hat==="sun"?red:gold);
          }
          bead(1,-6,2,2,dye("#27d5bc"));
        }
        break;
      case "catears": ears("#583d68","#ff9da3");break;
      case "horns": case "stag":
        for(const d of [-1,1]){
          const c=hat==="stag"?gold:"#c14b66";
          line(d*8,-8,d*15,-15,5,ink);line(d*8,-8,d*15,-15,3,c);
          line(d*15,-14,d*14,-20,2,c);
          if(hat==="stag"){line(d*12,-11,d*10,-18,2,gold);flower(d*10,-8,cream);}
        } break;
      case "halo":disc(0,-17,11,3,gold);disc(0,-17,9,2,"#fdfbba");disc(0,-17,8,1,ink);star(9,-18,cream);break;
      case "sprout": sprig(0,-11); break;
      case "goggles": case "glasses": {
        const y=hat==="glasses"?4:-7;
        box(-11,y-1,24,2,ink);glass(-4,y,4);glass(7,y,4); break;
      }
      case "headset": for (const d of [-1,1]) {
        line(d*11,1,d*8,-10,2,steel);bead(12*d,2,3,5,dye("#414469"));box(12*d-1,1,3,4,mint);
      } line(-11,4,-4,8,1,ink);box(-5,7,4,2,ink);break;
      case "foxmask":
        ears(cream,red);disc(1,2,11,8,cream);
        for(const d of [-1,1]){line(1+d*3,4,1+d*8,1,2,red);box(d*5,4,4,2,ink);}
        box(0,7,3,2,red);star(1,-3,red);break;
      case "rice": line(-11,0,-5,-13,2,gold);
        for(let i=0;i<4;i++){box(-12+i,-6-2*i,3,2,cream);box(-8+i,-5-2*i,3,2,gold);}flower(-10,1,red);break;
      case "mushroom":
        bead(0,-9,15,8,dye("#d7464d"));band(-5,"#edbf81",cream);
        for(const x of [-11,-5,3,10])disc(x,-13+Math.floor(Math.abs(x)/3),2,2,cream);
        break;
      case "firefly": bead(-11,-7,4,3,dye(jade));star(-12,-7,cream);
        line(-13,-4,-15,4,1,gold);star(-15,5+Math.round(Math.sin(frame)),mint);break;
    }
  }

  function pack(pen, item, k, p) {
    const {box,bead,disc,line,star,flower}=pen;
    const wind=Math.round(k.capeLift), x=-13;
    if(item==="hero_cape"){
      const cloth=dye("#7156ab");
      for(let i=0;i<22;i++){
        const edge=-10-Math.round(i*.6)-wind, y=i-26;
        box(edge,y,5-edge,1,cloth[0]);box(edge+1,y,-edge-3,1,cloth[1]);
        box(edge+3,y,Math.round(i*.25)+1,1,cloth[2]);if(i===20)box(edge+2,y,-edge-4,1,gold);
      }
      star(-16-wind,-11);
    } else if(item?.startsWith("wings_")) {
      const fairy=item==="wings_fairy", demon=item==="wings_demon";
      const feather=dye(fairy?"#54ddce":demon?"#b54277":"#dbe5ff");
      for (let i=3;i>=0;i--){
        const xx=-24+i*3, yy=-31+7*i-wind;
        line(-6,-18,xx,yy,8,ink);line(-6,-18,xx,yy,6,feather[1]);
        line(-7,-19,xx,yy-1,4,feather[2]);
        line(-9,-19,xx-2,yy-3,1,feather[4]);
        if(fairy) star(xx, yy,cream);
        if(demon)line(xx,-30+7*i-wind,xx-3,yy+5,2,feather[0]);
      }
    } else if(item==="backpack" || item==="seed_basket" || item==="mechanism"){
      const basket=item==="seed_basket", metal=item==="mechanism", bag=dye(metal?"#6c8cac":"#b76b39");
      bead(x,-18,6,9,bag);box(x-6,-18,12,2,bag[0]);
      if(basket) {
        for(let y=-21;y<-10;y+=3)box(x-6,y,12,1,bag[3]);
        for(let i=0;i<3;i++)bead(x-4+i*4,-26-i%2*3,3,3,dye(i%2?leaf:"#ff8351"));
      }else{
        bead(x,-25,7,3,dye(metal?"#e4e9ff":"#3ca197"));
        box(x-5,-20,6,8,bag[1]);box(x-4,-19,4,2,gold);
        if(metal)box(x-4,-12,4,5,"#79ecfd");
      }
    } else if(item==="katana_back"){
      for(const side of [-1,1]){
        line(-13*side,-5,15*side,-32,4,ink);line(-13*side,-5,15*side,-32,2,"#927eab");
        line(9*side,-29,14*side,-24,2,gold);
      }
    } else if(item==="tail"){
      line(-4,-11,-15,-9,8,p[0]);line(-15,-9,-21,-17-wind,7,p[1]);
      bead(-19,-13-wind,5,6,p);bead(-22,-18-wind,3,3,dye(cream));
    } else if(item==="bloom_pack"){
      line(-8,-13,-20,-31,3,"#20745e");bead(-15,-15,6,6,dye("#995347"));
      flower(-21,-31-wind,"#f79d53");flower(-16,-26,"#fc7e9a");flower(-21,-23,cream);
    }
  }

  function carry(pen, tool, x,y) {
    const {box,bead,line,flower,star}=pen;
    const brass=dye("#dc9841"), aqua=dye("#46babc"), jade="#238564";
    if (tool==="watering_can") {
      bead(x-1,y+4,6,4,brass);
      line(x-4,y+4,x-10,y-2,3,gold);box(x-12,y-3,4,2,cream);star(x+1,y+4);
    } else if (tool==="spirit_lantern" || tool==="berry_light") {
      line(x,y,x-5,y+3,1,gold);bead(x-5,y+6,4,4,tool==="berry_light"?dye("#ec477b"):brass);
      box(x-9,y+1,9,2,jade);box(x-8,y+10,7,2,jade);star(x-5,y+5,cream);
    } else if(tool && tool!=="none"){
      const u=Math.max(-23,x-8), v=y-16;
      line(x+2,y+6,u,v,4,ink);line(x+2,y+6,u,v,2,"#ce804a");
      if(tool==="magnifying"){bead(u,v,5,5,brass);bead(u,v,4,4,aqua);}
      else if(tool==="golden_hoe"){box(u-6,v,10,3,gold);line(u-6,v,u-4,v+6,3,cream);}
      else if(tool==="harvest_scythe"){
        line(u-4,v+7,u-5,v,3,"#7ac7d7");line(u-5,v,u+3,v-6,3,cream);line(u+3,v-6,u+8,v-6,2,cream);
      }else if(tool==="sunflower_wand"){flower(u,v,gold);bead(u,v,2,2,dye("#974838"));}
      else {bead(u,v,4,5,aqua);star(u,v,cream);line(u,v+5,u+5,v+2,2,leaf);}
    }
  }

  function tailor(pen, suit, shirt, cloth, denim) {
    const {box,line,bead,star}=pen;
    const shirtInk=cloth[0], sash="#e96443";
    box(-8,-27,17,16,ink);box(-7,-26,15,14,cloth[1]);
    box(-4,-26,12,12,cloth[2]);box(5,-24,2,9,cloth[3]);
    box(-7,-15,15,3,shirtInk);box(0,-15,4,3,gold);box(1,-14,2,1,ink);
    if(shirt==="overalls"){
      for(const x of [-4,5]){box(x,-26,2,9,denim[2]);box(x,-23,2,2,gold);}
      box(-5,-21,12,7,denim[1]);box(-3,-21,9,6,denim[2]);box(-1,-20,5,3,denim[3]);box(0,-19,4,2,denim[1]);
    }else if(shirt==="plaid"){
      for(let i=0;i<3;i++){box(-7,-24+i*4,15,1,shirtInk);box(-4+i*4,-26,1,11,cloth[3]);}
    }else if(shirt==="armor"){
      for(const y of [-24,-20,-16]){
        box(-7,y,15,4,shirtInk);box(-6,y,13,3,cloth[1]);box(-5,y,10,1,cloth[3]);
      }star(1,-21,suit==="cyber"?leaf:gold);
    }else if(shirt==="vest"||shirt==="labcoat"){
      box(-3,-26,8,11,cream);box(0,-24,2,8,shirtInk);
      for(const d of [-1,1])line(1+d*5,-25,1+d*2,-20,2,cloth[3]);
      if(shirt==="labcoat"){box(-8,-16,6,8,"#cdd5ea");box(4,-16,5,8,"#ecefff");}
    }else if(shirt==="haori"){
      box(-5,-26,10,10,shirtInk);
      line(-4,-26,3,-18,2,cloth[3]);line(5,-26,-2,-18,2,cream);
      for(const d of [-1,1]){
        box(d*7-1,-23,4,14,cloth[1]);box(d*7-1,-10,4,1,cream);
      }
      box(-6,-18,14,3,sash);box(-2,-18,4,3,gold);
    }else if(shirt==="hoodie"){
      box(-5,-18,11,3,cloth[1]);box(-6,-26,14,4,shirtInk);
      for(const x of [-1,4])box(x,-23,1,5,cream);
    }else{
      if(shirt==="poncho" || shirt==="royal"){
        for(let j=0;j<10;j++){const u=10-Math.floor(j*.92);box(1-u,j-26,u*2,2,j%4===0?gold:cloth[j<5?2:1]);}
      }else{
        line(-5,-26,5,-19,2,cloth[3]);line(6,-26,-5,-17,2,cream);box(-7,-18,15,3,sash);
      }
      if(shirt==="royal")star(2,-22,cream);
    }
    if(suit==="dino")box(-3,-23,8,8,cream);
    if(suit==="banana"){box(1,-24,4,10,gold);box(-4,-24,2,9,cream);}
    if(suit==="astronaut"){box(-4,-23,9,6,ink);box(-3,-22,5,2,leaf);box(3,-22,1,2,sash);}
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

  function renderAnimePixelCharacter(ctx, ox, oy, gender, pose, frameIdx, isHero, options) {
    ctx.save();
    ctx.translate(ox, oy);
    const c=dressSet(options), climb=pose==="climb", sit=pose==="sit";
    const k=getCharacterPose(climb?"walk":sit?"idle":pose,frameIdx);
    k.frameIdx=frameIdx;
    k.hairLag+=Math.sin(frameIdx*Math.PI/4-.9)*(pose==="run"?1.5:.5);
    k.capeLift+=Math.sin(frameIdx*Math.PI/4-1.7);
    if(pose==="jump")ctx.scale(.94,1.08);
    if(pose==="fall")ctx.scale(.96,1.05);
    if(pose==="land"){const squash=[.18,.12,.05,0][frameIdx%4];ctx.scale(1+squash,1-squash);}
    const x=Math.round(k.lean), y=Math.round(k.bodyY);
    const skin=dye(c.skinColor || "#ffeaa7"), hair=dye(c.hairColor || "#e17055");
    const cloth=dye(c.shirtColor || "#2a5298"), denim=dye(c.pantsColor || "#1a252c");
    const style=c.hairStyle || "short", hat=c.hat || "none", shirt=c.shirt || "overalls";
    const head=stitch(ctx,x+1,y-39), body=stitch(ctx,x,y), root=stitch(ctx);
    const {box,line,bead}=root;
    pack(body,c.backItem ?? (isHero?"hero_cape":"none"),k,cloth);
    hairBehind(head,style,hair,Math.round(k.hairLag));

    function leg(far) {
      const side=far?1:-1, swing=far?k.bLegX:k.fLegX;
      let footX=pose==="idle" || pose==="interact" ? side*5 : Math.round(3*side+swing*.77), footY=Math.round(far?k.bLegY:k.fLegY);
      if(climb){footX=far?13:6;footY=-3+side*Math.round(5*Math.sin(frameIdx*Math.PI/4));}
      if(sit){footX=far?14:7;footY=-9;}
      const hip=side*3+x, knee=climb||sit?footX+1:Math.round((footX+hip)/2)+1;
      const bend=climb?Math.round(-11+(footY+3)*.45):sit?-14:Math.round((footY-15)/2);
      const wide=["cargo","hakama","joggers"].includes(c.pants), size=wide?7:6;
      const fabric=denim[far?1:2];
      for(const edge of [1,0]){
        const width=size+edge*2;
        line(hip,-14+y,knee,bend,width,edge?ink:fabric);
        line(knee,bend,footX,footY-4,width-1,edge?ink:c.pants==="shorts"?skin[far?1:2]:fabric);
      }
      if(c.pants==="cargo")box(knee-3,bend-3,6,4,denim[3]);
      if(c.pants==="greaves"){box(knee-3,bend-1,6,3,gold);box(knee-2,bend,4,2,denim[3]);}
      if(c.pants==="joggers")line(hip-2,-12,knee-2,bend,1,cream);
      if(c.pants==="hakama")box(hip-4,-13+y,8,7,denim[1]);
      box(footX-3,footY-5,7,5,ink);box(footX-3,footY-3,10,4,ink);
      box(footX-2,footY-4,5,3,far?"#714245":"#ac5d3c");
      box(footX-1,footY-2,6,2,far?"#75423f":"#c57749");box(footX-2,footY-4,4,1,gold);
    }
    function arm(far) {
      if(climb) return renderClimbingArm(ctx,c,k,far);
      const sx=x+(far?9:-7), sy=y-23;
      const dx=Math.round(far?k.bArmA:k.fArmA), dy=Math.round(far?k.bArmB:k.fArmB);
      const hx=sit?sx+5:sx+dx, hy=sit?-15:sy+9+dy;
      const bare=shirt==="vest", color=bare?skin:cloth;
      const ex=sx+Math.round(dx*.48),ey=sy+5;
      for(const border of [1,0]){
        line(sx,sy,ex,ey,5+border*2,border?ink:color[far?1:2]);
        line(ex,ey,hx,hy,4+border*2,border?ink:color[far?0:1]);
      }
      box(sx-2,sy-2,4,1,shirt==="armor"?gold:color[3]);
      if (!far && !sit)carry(root,c.tool,hx,hy);
      bead(hx,hy,2,2,skin);
    }
    leg(true);leg(false);
    if (!climb) arm(true);
    if(c.pants==="skirt"||c.pants==="overall_skirt"){
      for(let i=0;i<6;i++){
        const w=7+Math.floor(i*.7);
        body.box(-w,-14+i,w*2,1,i===5?(c.pants==="skirt"?denim[3]:gold):denim[1]);
        if (i!==5)for(const v of [-4,0,4])body.box(v,-14+i,2,1,denim[2]);
      }
    }
    tailor(body,c.costume,shirt,cloth,denim);
    // Three-quarter face with stepped jaw, warm cheeks and a separate blink layer.
    head.disc(0,0,11,12,ink);head.disc(0,0,10,11,skin[1]);head.disc(1,1,9,10,skin[2]);
    head.box(-7,0,16,8,skin[2]);head.box(-4,8,11,2,skin[2]);
    head.bead(-10,5,2,2,skin);
    for(const eye of [-3,6]){
      const h=eye===6?3:4;
      head.box(eye-1,0,h,1,hair[0]);
      if(k.blink){head.box(eye-1,5,h,1,ink);continue;}
      head.box(eye-2,3,h+1,4,"#fff8de");head.box(eye-1,2,h,5,ink);
      head.box(eye,5,h-1,2,"#764243");head.box(eye,2,1,2,"#fff");
      if(gender==="farmer_f" || gender==="f")head.box(eye-2,2,1,1,ink);
    }
    head.box(-7,7,3,1,"#f28b76");head.box(8,7,2,1,"#f28b76");head.box(1,8,3,1,"#994e4b");
    const open=["none","firefly","rice","lotus_pin","sprout","crown","halo","glasses","circlet","headset","catears"].includes(hat);
    drawFringe(head,style,hair,!open);
    millinery(head,hat,cloth,frameIdx);
    if (c.backItem==="hero_cape") {
      body.box(-8,-28,17,3,"#a2394b");body.box(-6,-28,14,2,"#fa714f");body.star(-5,-26);
    }
    // Forward grips sit in front of wide hats, hair and padded hoods.
    if (climb) arm(true);
    arm(false);
    ctx.restore();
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
    const sit = action === "sit";
    renderAnimePixelCharacter(ctx, 32, sit ? 80 : 72, appearance.gender, action, frame, true, custom);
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
  // Stable silhouettes for the named villagers, shared across visits and saves.
  const villagers = new Map();
  const chapterOne = ["vendetta","watchman","villager","sister_beatrice","ratkin",
    "captured_witch","priestess","hermit","paladin","moon_witch"];
  const hatsByIsland = [
    ["rice","knight","straw","circlet","catears","witch","halo","cowboy","king","firefly"],
    ["sprout","crown","mushroom","lotus_pin","straw","rice","bandana","beret","goggles","firefly"],
    ["cowboy","straw","bandana","goggles","beret","pirate","santa","knight","circlet","crown"],
    ["goggles","mushroom","headset","beret","foxmask","straw","witch","lotus_pin","pirate","king"]
  ];
  const villageLooks = ["plaid","armor","overalls","haori","vest","poncho","tunic","hoodie","royal","labcoat"];
  const villageHair = ["sidebraid","undercut","plaits","halfup","spiky","wavy","lotus","messy","slick","long"];
  const fabrics = ["#458a87","#6486bc","#ef8654","#9976b2","#ac583f","#514489","#e6b350","#637450","#aa3958","#b2d6ea"];
  for (const [island,hats] of hatsByIsland.entries()) {
    hats.forEach((hat,i)=>{
      const id=island===0?chapterOne[i]:"ch"+(island+1)+"_npc_"+(i+1);
      const seed=hashSeed(id);
      villagers.set(id,{hat, hairStyle:villageHair[(i+island*3)%10],
        hairColor:["#a33e48","#3c2945","#ebb663","#555075","#c9e1d5"][seed%5],
        skinColor:["#ffdea3","#e8ac78","#bc774c","#f8cb9b"][(seed>>>4)%4],
        shirt:villageLooks[(i+island)%10],shirtColor:fabrics[(i+island*3)%10],
        pants:["cargo","greaves","overall_skirt","hakama","jeans"][(i+island)%5],
        pantsColor:["#353653","#293745","#512e36","#30485c"][island],
        backItem:["none","none","seed_basket","bloom_pack","backpack"][i%5],
        tool:npcTools[seed%npcTools.length]});
    });
  }

  proto.drawProceduralSprite = function (ctx, x, y, width, height, gender, state, frameCount, facingRight, isHero = false, customOptions = null, npc = null) {
    this._initGraphicsUpgradeCaches();
    const isF = Boolean(gender && typeof gender === "string" && (gender === "f" || gender.endsWith("_f") || gender === "female"));
    // Identity, not position, determines equipment and the idle animation offset.
    const seed = isHero ? 0 : hashSeed(npc?.id || npc?.name || gender);
    const fallbackTool = isHero ? "none" : npcTools[seed % npcTools.length];
    let custom = customOptions || (!isHero && villagers.get(npc?.id)) || (isHero && this.player && this.player.custom ? this.player.custom : {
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

    if (this.drawStudioLandscape) this.drawStudioLandscape();
    else pxRect(ctx,0,0,w,h,"#142035");
    const spotX = 226, spotY = 388;
    const zoom = 3;
    ctx.save();
    ctx.translate(spotX, spotY);
    ctx.scale(zoom, zoom);
    ctx.translate(-cs.targetX-16, -spotY);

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
      ctx.restore();
      ctx.save();
      const nameStr = this.player.name || "ผู้กล้า";
      const tagY=96;
      ctx.font = "bold 21px 'Prompt', sans-serif";
      const tw=Math.min(316,Math.max(110,ctx.measureText(nameStr).width+38));
      pxRect(ctx,spotX-tw/2-2,tagY-2,tw+4,43,"#f2ba70");
      pxRect(ctx,spotX-tw/2,tagY,tw,39,"#1b1932");
      ctx.fillStyle="#fff0c6";
      ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillText(nameStr,spotX,tagY+21,tw-16);
      const set=Object.hasOwn(regalia,this.player.custom?.costume) && regalia[this.player.custom.costume];
      const poseLabel=({walk:"เดิน",idle:"ยืน",jump:"กระโดด",run:"วิ่ง"})[previewState];
      const caption=set ? set[0] : "ท่าตัวอย่าง · "+poseLabel;
      ctx.font="bold 16px 'Prompt', sans-serif";
      const width=ctx.measureText(caption).width+40;
      pxRect(ctx,spotX-width/2,435,width,32,"#161c32");
      ctx.fillStyle="#99edc8";
      ctx.fillText(caption,spotX,452);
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

  // Thumbnails share the actual sprite renderer. Only the active tab needs
  // previews, and each canvas is stamped once for the lifetime of the menu.
  function previewRack(tab) {
    const pane = document.getElementById("pane-custom-" + tab);
    if (!pane?.querySelectorAll) return;
    for (const button of pane.querySelectorAll(".custom-opt-btn")) {
      const canvas = button.querySelector("canvas");
      if (!canvas || canvas.dataset.ready) continue;
      const ctx = canvas.getContext("2d");
      if (!ctx) continue;
      const key = Object.keys(button.dataset)[0];
      const field = ({hair:"hairStyle",back:"backItem"})[key] || key;
      const custom = { backItem:"none", shirtColor:"#3f9797", hairColor:"#ad5c40", pantsColor:"#43558a",
        [field]:button.dataset[key] };
      const frame = global.HFCharacterFrame({ gender:"farmer_f", custom });
      if (!frame) continue;
      const [x,y,size] = ({hat:[13,6,40],hair:[12,9,42],shirt:[12,30,40],
        pants:[14,42,36],back:[0,19,56],tool:[0,23,52]})[key] || [0,8,64];
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(frame,x,y,size,size,0,0,48,48);
      canvas.dataset.ready = "1";
    }
  }

  proto.initCustomizationEvents = function () {
    if (this._v240CustomBound || typeof document === "undefined") return;
    this._v240CustomBound = true;
    previewRack("head");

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
        previewRack(tab);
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
    const hats = ["none", "straw", "bandana", "crown", "beret", "circlet", "witch", "knight", "king", "cowboy", "catears", "pirate", "glasses", "santa", "foxmask", "halo", "horns", "sprout", "headset", "goggles", "rice", "mushroom", "lotus_pin", "firefly"];
    const hairs = ["short", "long", "spiky", "ponytail", "bob", "bun", "twintail", "afro", "undercut", "wavy", "mohawk", "sidebraid", "hime", "buzz", "bald", "emo", "ultra", "odango", "slick", "messy", "ahoge", "wolfcut", "drill", "halfup", "plaits", "lotus", "braidcrown", "curls"];
    const hairColors = ["#e17055", "#2d3436", "#ffd166", "#ff4d6d", "#00f5d4", "#9d4edd", "#ff758f", "#52b788", "#f8f9fa", "#2563eb"];
    const skinColors = ["#ffeaa7", "#ffdfba", "#e0a96d", "#b87333", "#6b4226", "#d0e1fd", "#86efac", "#fca5a5"];
    const shirts = ["overalls", "plaid", "tunic", "armor", "vest", "hoodie", "haori", "labcoat", "royal", "poncho"];
    const shirtColors = ["#2a5298", "#2d6a4f", "#d90429", "#6b21a8", "#e85d04", "#212529", "#f8f9fa"];
    const pantsList = ["jeans", "shorts", "cargo", "skirt", "hakama", "greaves", "overall_skirt", "joggers"];
    const pantsColors = ["#1a252c", "#0f172a", "#8b5a2b", "#386641", "#e2e8f0", "#780000"];
    const backs = ["hero_cape", "none", "wings_angel", "wings_fairy", "wings_demon", "backpack", "seed_basket", "katana_back", "bloom_pack"];
    const tools = ["none", "watering_can", "golden_hoe", "magic_staff", "harvest_scythe", "magnifying", "sunflower_wand", "spirit_lantern", "berry_light"];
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
        const chosen = btn.dataset[datasetKey] === activeVal;
        btn.classList.toggle("active", chosen);
        btn.setAttribute("aria-pressed", String(chosen));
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
