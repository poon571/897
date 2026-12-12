/* ==============================================================================
   HARVEST FRONTIER — PHASE 1: AUTHORED PIXEL-ART BACKGROUNDS & PARALLAX (v2.7.0)
   Replaces gradient slabs / circles with 480x270 integer-upscaled pixel art (2x)
   covering all 14+ room themes & Ch2/Ch3/Ch4 sub-biomes with bounded LRU caching.
   ============================================================================== */
(function (global) {
  "use strict";
  if (global.__HF_ART_BACKGROUNDS_APPLIED__) return;

  const BG_W = 480;
  const BG_H = 220; // Covers sky + horizon down to groundY (440px at 2x scale)

  function hashSeed(str) {
    let h = 2166136261;
    const s = String(str || "hf");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function randAt(seed, step) {
    let x = (seed + Math.imul(step + 1, 374761393)) >>> 0;
    x ^= x >> 13;
    x = Math.imul(x, 1274126177) >>> 0;
    x ^= x >> 16;
    return (x >>> 0) / 4294967296;
  }

  function makeBuf(w, h) {
    if (typeof document === "undefined" || typeof document.createElement !== "function") return null;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = typeof c.getContext === "function" ? c.getContext("2d") : null;
    if (!ctx || typeof ctx.fillRect !== "function") return null;
    ctx.imageSmoothingEnabled = false;
    return { canvas: c, ctx };
  }

  function setLRU(map, key, val, max) {
    if (map.has(key)) map.delete(key);
    else if (map.size >= max) {
      map.delete(map.keys().next().value);
    }
    map.set(key, val);
  }

  function pr(ctx, x, y, w, h, color) {
    if (color) ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Stepped pixel sky bands (no blur gradients)
  function drawSteppedSky(ctx, colors) {
    const n = colors.length;
    const bandH = Math.ceil(BG_H / n);
    for (let i = 0; i < n; i++) {
      pr(ctx, 0, i * bandH, BG_W, bandH + 1, colors[i]);
      if (i < n - 1) {
        const dy = (i + 1) * bandH - 1;
        for (let x = (i % 2) * 2; x < BG_W; x += 4) {
          pr(ctx, x, dy, 2, 1, colors[i + 1]);
        }
      }
    }
  }

  // Stepped pixel cluster foliage (top-left light, dark bottom-right shadow)
  function drawPixelCanopy(ctx, cx, cy, rx, ry, darkCol, midCol, hiCol, outline) {
    for (let dy = -ry; dy <= ry; dy++) {
      const span = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.01))));
      if (span <= 0) continue;
      if (outline) pr(ctx, cx - span - 1, cy + dy, span * 2 + 2, 1, outline);
      pr(ctx, cx - span, cy + dy, span * 2, 1, dy > ry * 0.35 ? darkCol : midCol);
      if (dy < -ry * 0.15) {
        const hiSpan = Math.max(1, Math.round(span * 0.65));
        pr(ctx, cx - span + 1, cy + dy, hiSpan, 1, hiCol);
      }
    }
  }

  // Pixel ridge/mountain silhouette (deterministic stepped peaks)
  function drawPixelHills(ctx, baseY, seed, amp, color, rimColor) {
    let curY = baseY - Math.round(amp * 0.5);
    for (let x = 0; x < BG_W; x += 4) {
      const r = randAt(seed, x);
      const delta = r > 0.68 ? -3 : r < 0.3 ? 3 : r > 0.5 ? -1 : 1;
      curY = Math.max(baseY - amp, Math.min(baseY - 12, curY + delta));
      if (rimColor) pr(ctx, x, curY - 1, 4, 2, rimColor);
      pr(ctx, x, curY, 4, BG_H - curY, color);
    }
  }

  // Pixel celestial sun or moon
  function drawPixelDisc(ctx, cx, cy, r, coreCol, haloCol) {
    for (let dy = -r - 3; dy <= r + 3; dy++) {
      for (let dx = -r - 3; dx <= r + 3; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 <= r * r) {
          pr(ctx, cx + dx, cy + dy, 1, 1, dx < -r * 0.25 && dy < -r * 0.25 ? "#ffffff" : coreCol);
        } else if (haloCol && d2 <= (r + 3) * (r + 3) && ((dx + dy) & 1) === 0) {
          pr(ctx, cx + dx, cy + dy, 1, 1, haloCol);
        }
      }
    }
  }

  function drawStarfield(ctx, seed, count, maxY, palette) {
    for (let i = 0; i < count; i++) {
      const x = Math.floor(randAt(seed, i * 3) * BG_W);
      const y = Math.floor(randAt(seed, i * 3 + 1) * maxY);
      const col = palette[Math.floor(randAt(seed, i * 3 + 2) * palette.length)];
      pr(ctx, x, y, 1, 1, col);
      if (i % 7 === 0) {
        pr(ctx, x - 1, y, 3, 1, col);
        pr(ctx, x, y - 1, 1, 3, col);
      }
    }
  }

  function getCh3Zone(subTheme) {
    if (!subTheme) return "drought";
    if (["solstice_shore", "evaporated_basin", "drought_ravine"].includes(subTheme)) return "drought";
    if (["monsoon_wall", "flood_gorge", "landslide_ridge"].includes(subTheme)) return "monsoon";
    if (["hoarfrost_tundra", "hail_woods"].includes(subTheme)) return "frost";
    return "core";
  }

  function renderGreenhouseMidground(ctx, seed, isSanctum, isLab) {
    const frameDark = "#1d3b32";
    const frameMid = "#356857";
    const frameHi = "#6ba88f";
    const glassCol = isLab ? "rgba(125, 211, 252, 0.16)" : "rgba(216, 243, 220, 0.18)";
    const archW = 120;

    // Back conservatory wall & vaulted glass panes
    for (let ax = 0; ax < BG_W; ax += archW) {
      // Glass pane fill
      ctx.fillStyle = glassCol;
      ctx.fillRect(ax + 8, 42, archW - 16, BG_H - 42);
      // Specular top-left pixel streaks on glass
      for (let gx = ax + 16; gx < ax + archW - 20; gx += 26) {
        for (let k = 0; k < 14; k++) {
          pr(ctx, gx + k, 60 + k * 2, 1, 2, "rgba(255,255,255,0.28)");
        }
      }
      // Iron structural pillars with highlight left & shadow right
      pr(ctx, ax, 40, 8, BG_H - 40, frameDark);
      pr(ctx, ax + 1, 40, 3, BG_H - 40, frameMid);
      pr(ctx, ax + 1, 40, 1, BG_H - 40, frameHi);
      // Arched top transom
      for (let t = 0; t <= archW; t += 4) {
        const nx = (t - archW / 2) / (archW / 2);
        const ay = Math.round(14 + nx * nx * 28);
        pr(ctx, ax + t, ay, 4, 4, frameDark);
        pr(ctx, ax + t, ay + 1, 4, 1, frameHi);
      }
      // Horizontal purlin beams + rivets
      pr(ctx, ax, 64, archW, 3, frameDark);
      pr(ctx, ax, 64, archW, 1, frameMid);
      pr(ctx, ax + 4, 65, 2, 2, "#ffd166");
    }

    // Overhead copper irrigation pipe
    pr(ctx, 0, 56, BG_W, 3, "#6b4423");
    pr(ctx, 0, 56, BG_W, 1, "#d97706");
    for (let mx = 36; mx < BG_W; mx += 72) {
      pr(ctx, mx, 59, 2, 6, "#92400e");
      pr(ctx, mx, 65, 2, 2, "#38bdf8");
    }

    if (isLab) {
      // Hydroponic seedling racks & brass gauges
      for (let bx = 24; bx < BG_W; bx += 120) {
        pr(ctx, bx, BG_H - 44, 72, 4, "#334155");
        pr(ctx, bx + 4, BG_H - 40, 4, 40, "#1e293b");
        pr(ctx, bx + 64, BG_H - 40, 4, 40, "#1e293b");
        pr(ctx, bx + 6, BG_H - 54, 60, 10, "#0ea5e9");
        pr(ctx, bx + 6, BG_H - 54, 60, 2, "#bae6fd");
        for (let sx = bx + 12; sx < bx + 60; sx += 12) {
          drawPixelCanopy(ctx, sx, BG_H - 59, 4, 4, "#15803d", "#22c55e", "#86efac", "#052e16");
        }
      }
    } else {
      // Wooden potting shelves & lush clustered seedlings along lower back wall
      for (let bx = 18; bx < BG_W; bx += 120) {
        pr(ctx, bx, BG_H - 22, 82, 5, "#78350f");
        pr(ctx, bx, BG_H - 22, 82, 2, "#b45309");
        pr(ctx, bx + 6, BG_H - 17, 5, 17, "#451a03");
        pr(ctx, bx + 71, BG_H - 17, 5, 17, "#451a03");
        for (let p = 0; p < 4; p++) {
          const px = bx + 10 + p * 18;
          pr(ctx, px, BG_H - 29, 10, 7, "#9a3412");
          pr(ctx, px - 1, BG_H - 30, 12, 2, "#c2410c");
          drawPixelCanopy(ctx, px + 5, BG_H - 34, 5, 4, "#1b4332", "#40916c", "#74c69d", "#0b1914");
        }
      }
      // Hanging trailing vines from upper trusses
      if (isSanctum) {
        for (let vx = 42; vx < BG_W; vx += 64) {
          const vLen = 22 + Math.floor(randAt(seed, vx) * 24);
          for (let y = 58; y < 58 + vLen; y += 5) {
            const ox = vx + Math.round(Math.sin(y * 0.25) * 2);
            pr(ctx, ox, y, 2, 4, "#2d6a4f");
            if (y % 10 < 5) pr(ctx, ox - 2, y + 1, 3, 2, "#52b788");
            else pr(ctx, ox + 1, y + 1, 3, 2, "#74c69d");
          }
        }
      }
    }
  }

  function renderRuinsOrCathedralMidground(ctx, seed, isCathedral) {
    const stoneDark = isCathedral ? "#334155" : "#44403c";
    const stoneMid = isCathedral ? "#64748b" : "#78716c";
    const stoneHi = isCathedral ? "#94a3b8" : "#a8a29e";
    for (let px = 30; px < BG_W; px += 120) {
      const colH = isCathedral ? 136 : 95 + Math.floor(randAt(seed, px) * 35);
      const topY = BG_H - colH;
      // Column shaft with masonry courses & cracks
      pr(ctx, px, topY, 22, colH, stoneDark);
      pr(ctx, px + 2, topY, 15, colH, stoneMid);
      pr(ctx, px + 2, topY, 4, colH, stoneHi);
      for (let my = topY + 12; my < BG_H; my += 14) {
        pr(ctx, px, my, 22, 1, stoneDark);
      }
      // Base plinth & ruined lintel
      pr(ctx, px - 4, BG_H - 12, 30, 12, stoneDark);
      pr(ctx, px - 2, BG_H - 12, 26, 4, stoneHi);
      pr(ctx, px - 3, topY - 4, 28, 8, stoneDark);
      pr(ctx, px - 3, topY - 4, 28, 3, stoneHi);
      // Stained glass lancet if cathedral, else mossy vine drape
      if (isCathedral) {
        pr(ctx, px + 60, topY + 18, 28, 76, "#1e293b");
        pr(ctx, px + 63, topY + 21, 22, 70, "#38bdf8");
        pr(ctx, px + 63, topY + 21, 10, 70, "#fde047");
        pr(ctx, px + 73, topY + 21, 2, 70, "#1e293b");
        pr(ctx, px + 63, topY + 50, 22, 2, "#1e293b");
      } else {
        drawPixelCanopy(ctx, px + 11, topY - 2, 14, 7, "#1b4332", "#2d6a4f", "#52b788", "#0d1f18");
      }
    }
    if (!isCathedral) {
      // Agrarian wooden fence & stacked hay bales between pillars
      for (let fx = 0; fx < BG_W; fx += 24) {
        pr(ctx, fx, BG_H - 22, 3, 22, "#5c3a21");
        pr(ctx, fx, BG_H - 18, 24, 2, "#78350f");
        pr(ctx, fx, BG_H - 10, 24, 2, "#78350f");
      }
      for (let hx = 78; hx < BG_W; hx += 160) {
        pr(ctx, hx, BG_H - 18, 24, 18, "#ca8a04");
        pr(ctx, hx, BG_H - 18, 24, 4, "#facc15");
        pr(ctx, hx + 6, BG_H - 18, 2, 18, "#713f12");
        pr(ctx, hx + 16, BG_H - 18, 2, 18, "#713f12");
      }
    }
  }

  function renderSewerOrCatacombMidground(ctx, seed, isSewer) {
    const brickDark = isSewer ? "#0f2936" : "#1f1224";
    const brickMid = isSewer ? "#1e4959" : "#3b2342";
    const brickHi = isSewer ? "#357387" : "#5e3d69";
    pr(ctx, 0, 0, BG_W, 44, brickDark);
    for (let ax = 0; ax < BG_W; ax += 96) {
      pr(ctx, ax, 28, 18, BG_H - 28, brickDark);
      pr(ctx, ax + 2, 28, 12, BG_H - 28, brickMid);
      pr(ctx, ax + 2, 28, 3, BG_H - 28, brickHi);
      for (let x = 18; x < 78; x += 4) {
        const nx = (x - 48) / 36;
        const archBottom = Math.round(30 + (1 - nx * nx) * 18);
        pr(ctx, ax + x, 28, 4, Math.max(2, archBottom - 26), brickMid);
      }
      if (isSewer) {
        // Irrigation sluice grate & mossy trickle
        pr(ctx, ax + 42, BG_H - 60, 24, 34, "#06131a");
        for (let gx = ax + 45; gx < ax + 64; gx += 4) {
          pr(ctx, gx, BG_H - 60, 2, 34, "#64748b");
        }
        pr(ctx, ax + 48, BG_H - 26, 12, 26, "#0284c7");
        pr(ctx, ax + 50, BG_H - 26, 4, 26, "#7dd3fc");
      } else {
        // Wall torch sconce
        const tx = ax + 48;
        pr(ctx, tx - 1, 108, 3, 10, "#78350f");
        pr(ctx, tx - 3, 100, 7, 8, "#f97316");
        pr(ctx, tx - 1, 98, 3, 6, "#fde047");
      }
    }
  }

  function renderCanyonOrSkywalkMidground(ctx, seed, isSkywalk) {
    if (isSkywalk) {
      // Distant floating agrarian sky-islets with spinning windmill silhouettes
      for (let ix = 44; ix < BG_W; ix += 155) {
        const iy = 128 + (ix % 3) * 14;
        pr(ctx, ix, iy, 68, 8, "#52b788");
        pr(ctx, ix, iy, 68, 2, "#95d5b2");
        pr(ctx, ix + 4, iy + 8, 60, 10, "#6c584c");
        pr(ctx, ix + 14, iy + 18, 36, 12, "#463f3a");
        pr(ctx, ix + 24, iy + 30, 14, 10, "#2b2d42");
        // Windmill tower
        pr(ctx, ix + 28, iy - 28, 12, 28, "#d6ccc2");
        pr(ctx, ix + 26, iy - 32, 16, 5, "#9a3412");
      }
      // Vetiver grass tufts on terrace ridge
      drawPixelHills(ctx, BG_H, seed + 17, 36, "#2d6a4f", "#52b788");
    } else {
      // Layered sedimentary terracotta cliffs & check-dam terraces
      drawPixelHills(ctx, BG_H - 12, seed + 5, 92, "#7c2d12", "#c2410c");
      drawPixelHills(ctx, BG_H, seed + 19, 60, "#9a3412", "#ea580c");
      for (let tx = 20; tx < BG_W; tx += 95) {
        pr(ctx, tx, BG_H - 22, 68, 5, "#4d7c0f");
        pr(ctx, tx, BG_H - 22, 68, 2, "#a3e635");
        for (let vx = tx + 6; vx < tx + 62; vx += 12) {
          pr(ctx, vx, BG_H - 29, 2, 7, "#65a30d");
          pr(ctx, vx + 3, BG_H - 27, 2, 5, "#84cc16");
        }
      }
    }
  }

  function renderLunarMidground(ctx, seed) {
    drawStarfield(ctx, seed + 99, 64, 130, ["#e0f2fe", "#fef08a", "#c4b5fd", "#ffffff"]);
    drawPixelDisc(ctx, 385, 52, 22, "#fef9c3", "#fde047");
    drawPixelHills(ctx, BG_H, seed + 41, 66, "#0f172a", "#1e293b");
    // Ancient stone lunar sundial & glass seed vault domes
    for (let gx = 40; gx < BG_W; gx += 160) {
      pr(ctx, gx, BG_H - 26, 70, 26, "#1e293b");
      pr(ctx, gx, BG_H - 26, 70, 3, "#38bdf8");
      for (let dx = -22; dx <= 22; dx += 2) {
        const dh = Math.round(Math.sqrt(Math.max(0, 22 * 22 - dx * dx)) * 0.75);
        pr(ctx, gx + 35 + dx, BG_H - 26 - dh, 2, dh, "rgba(56, 189, 248, 0.25)");
      }
    }
  }

  function renderCataclysmMidground(ctx, seed) {
    drawPixelHills(ctx, BG_H, seed + 77, 108, "#1b0612", "#4c0519");
    drawPixelHills(ctx, BG_H, seed + 88, 72, "#2b081a", "#7f1d1d");
    // Shattered dark obsidian pillars + magma cracks
    for (let px = 38; px < BG_W; px += 120) {
      const h1 = 68 + Math.floor(randAt(seed, px) * 44);
      pr(ctx, px, BG_H - h1, 18, h1, "#18181b");
      pr(ctx, px + 2, BG_H - h1, 4, h1, "#3f3f46");
      pr(ctx, px + 4, BG_H - 18, 2, 18, "#f97316");
      pr(ctx, px + 6, BG_H - 28, 2, 12, "#fde047");
    }
    // Diagonal magma fissures along low horizon
    for (let mx = 0; mx < BG_W; mx += 48) {
      pr(ctx, mx, BG_H - 6, 18, 2, "#dc2626");
      pr(ctx, mx + 4, BG_H - 5, 10, 1, "#fde047");
    }
  }

  function renderCh2CorruptedMidground(ctx, seed, subTheme) {
    drawPixelHills(ctx, BG_H, seed + 21, 74, "#11241d", "#1e3a2f");
    const isBlossom = subTheme === "corolla_vale" || subTheme === "carnivore_thicket";
    const isHeart = subTheme === "dark_heart" || subTheme === "cambium_sanctum";
    const leafDark = isHeart ? "#3b0764" : "#14532d";
    const leafMid = isHeart ? "#6b21a8" : "#15803d";
    const leafHi = isHeart ? "#c084fc" : "#4ade80";

    // Towering ancient trees & gnarled hanging vines
    for (let tx = 26; tx < BG_W; tx += 112) {
      const tw = 16 + (tx % 5);
      pr(ctx, tx, 44, tw, BG_H - 44, "#271710");
      pr(ctx, tx + 2, 44, 4, BG_H - 44, "#4a2c1c");
      // Buttress roots anchored to bottom
      pr(ctx, tx - 8, BG_H - 22, 8, 22, "#271710");
      pr(ctx, tx + tw, BG_H - 18, 8, 18, "#271710");
      drawPixelCanopy(ctx, tx + tw / 2, 42, 34, 20, leafDark, leafMid, leafHi, "#091510");
      drawPixelCanopy(ctx, tx - 14, 58, 22, 14, leafDark, leafMid, leafHi, "#091510");
      // Giant luminescent fern / mushroom silhouettes
      const fx = tx + tw + 26;
      pr(ctx, fx + 4, BG_H - 26, 4, 26, "#4c1d95");
      drawPixelCanopy(ctx, fx + 6, BG_H - 28, 14, 6, "#7e22ce", "#a855f7", isBlossom ? "#f472b6" : "#34d399", "#1e1b4b");
    }
  }

  function renderCh3SeasonsMidground(ctx, seed, subTheme) {
    const zone = getCh3Zone(subTheme);
    if (zone === "drought") {
      drawPixelDisc(ctx, 370, 56, 26, "#facc15", "#fb923c");
      drawPixelHills(ctx, BG_H, seed + 31, 82, "#7c2d12", "#ea580c");
      // Sun-baked cracked mesas & dry sluice arches
      for (let rx = 28; rx < BG_W; rx += 140) {
        pr(ctx, rx, BG_H - 58, 52, 58, "#9a3412");
        pr(ctx, rx, BG_H - 58, 52, 6, "#fdba74");
        pr(ctx, rx + 12, BG_H - 40, 2, 22, "#451a03");
        pr(ctx, rx + 78, BG_H - 34, 3, 34, "#713f12");
      }
    } else if (zone === "monsoon") {
      drawPixelHills(ctx, BG_H, seed + 32, 70, "#1e293b", "#334155");
      // Sluice dam walls & flooded embankment arches
      for (let sx = 16; sx < BG_W; sx += 120) {
        pr(ctx, sx, BG_H - 64, 72, 64, "#334155");
        pr(ctx, sx, BG_H - 64, 72, 4, "#94a3b8");
        pr(ctx, sx + 14, BG_H - 42, 44, 42, "#0284c7");
        pr(ctx, sx + 18, BG_H - 42, 10, 42, "#38bdf8");
      }
    } else if (zone === "frost") {
      drawStarfield(ctx, seed + 33, 28, 95, ["#e0f2fe", "#bae6fd"]);
      drawPixelHills(ctx, BG_H, seed + 34, 96, "#1e3a5f", "#bae6fd");
      // Crystalline jagged snow pines & ice spires
      for (let cx = 24; cx < BG_W; cx += 72) {
        const sh = 64 + Math.floor(randAt(seed, cx) * 32);
        for (let row = 0; row < sh; row += 4) {
          const halfW = Math.max(1, Math.round((row / sh) * 14));
          pr(ctx, cx - halfW, BG_H - sh + row, halfW * 2, 4, "#0284c7");
          pr(ctx, cx - halfW, BG_H - sh + row, halfW, 4, "#e0f2fe");
        }
      }
    } else {
      // Sundial / Season Core: solar eclipse ring + tri-season horizon monoliths
      drawPixelDisc(ctx, 240, 74, 28, "#fbbf24", "#c084fc");
      drawPixelHills(ctx, BG_H, seed + 35, 84, "#1e1b4b", "#f59e0b");
      for (let mx = 36; mx < BG_W; mx += 136) {
        pr(ctx, mx, BG_H - 96, 16, 96, "#312e81");
        pr(ctx, mx + 2, BG_H - 96, 4, 96, "#a855f7");
        pr(ctx, mx + 5, BG_H - 104, 6, 8, "#fde047");
      }
    }
  }

  function renderCh4PestAbyssMidground(ctx, seed, subTheme) {
    drawPixelHills(ctx, BG_H, seed + 51, 86, "#1a0814", "#4a0e2e");
    const isCitadel = subTheme === "pest_citadel" || subTheme === "overlord_throne";
    // Organic chitin spires, ribbed cocoons & perforated skeletonized leaves
    for (let hx = 24; hx < BG_W; hx += 104) {
      const hh = 76 + Math.floor(randAt(seed, hx) * 48);
      for (let row = 0; row < hh; row += 3) {
        const hw = Math.max(2, Math.round(14 * Math.sin((row / hh) * 1.45)));
        pr(ctx, hx - hw, BG_H - hh + row, hw * 2, 3, row % 9 < 3 ? "#3f1d38" : "#581c45");
        pr(ctx, hx - hw, BG_H - hh + row, Math.max(1, Math.floor(hw * 0.4)), 3, isCitadel ? "#fb7185" : "#84cc16");
      }
      // Glowing fungal spore egg pods along ground ridge
      pr(ctx, hx + 36, BG_H - 18, 14, 18, "#2e1032");
      pr(ctx, hx + 39, BG_H - 15, 8, 8, "#a3e635");
      pr(ctx, hx + 41, BG_H - 14, 3, 3, "#fef9c3");
    }
  }

  function buildBackgroundLayers(chapter, theme, subTheme) {
    const skyBuf = makeBuf(BG_W, BG_H);
    const midBuf = makeBuf(BG_W, BG_H);
    if (!skyBuf || !midBuf) return null;

    const sctx = skyBuf.ctx;
    const mctx = midBuf.ctx;
    const seed = hashSeed(`${chapter}|${theme}|${subTheme || ""}`);

    if (theme === "cataclysm") {
      drawSteppedSky(sctx, ["#160410", "#330719", "#54081d", "#2c040e", "#180208"]);
      drawPixelDisc(sctx, 390, 52, 22, "#fb7185", "#9f1239");
      renderCataclysmMidground(mctx, seed);
    } else if (theme === "ch2_corrupted") {
      drawSteppedSky(sctx, ["#0b1a16", "#132e25", "#1b4332", "#26533e", "#1a3b2e"]);
      drawStarfield(sctx, seed + 2, 30, 88, ["#a7f3d0", "#c084fc"]);
      renderCh2CorruptedMidground(mctx, seed, subTheme);
    } else if (theme === "ch3_seasons") {
      const z = getCh3Zone(subTheme);
      if (z === "drought") drawSteppedSky(sctx, ["#431407", "#7c2d12", "#c2410c", "#ea580c", "#fb923c"]);
      else if (z === "monsoon") drawSteppedSky(sctx, ["#0f172a", "#1e293b", "#334155", "#475569", "#1e293b"]);
      else if (z === "frost") drawSteppedSky(sctx, ["#082f49", "#0c4a6e", "#0369a1", "#38bdf8", "#7dd3fc"]);
      else drawSteppedSky(sctx, ["#1e1b4b", "#3b0764", "#701a75", "#b45309", "#1f122b"]);
      renderCh3SeasonsMidground(mctx, seed, subTheme);
    } else if (theme === "ch4_pest_abyss") {
      drawSteppedSky(sctx, ["#0d040c", "#24071d", "#3b0a2c", "#581137", "#23071a"]);
      renderCh4PestAbyssMidground(mctx, seed, subTheme);
    } else if (theme === "lunar") {
      drawSteppedSky(sctx, ["#040814", "#0a1228", "#111c3d", "#1a2b59", "#0f172a"]);
      renderLunarMidground(mctx, seed);
    } else if (theme === "sewer" || theme === "catacombs") {
      drawSteppedSky(sctx, theme === "sewer" ? ["#071821", "#0c2533", "#123447", "#0a1d29"] : ["#100814", "#1b0d21", "#2b1636", "#140a1a"]);
      renderSewerOrCatacombMidground(mctx, seed, theme === "sewer");
    } else if (theme === "canyon" || theme === "skywalk") {
      if (theme === "skywalk") {
        drawSteppedSky(sctx, ["#1e6091", "#34a0a4", "#76c893", "#b5e48c", "#d9ed92"]);
        drawPixelDisc(sctx, 96, 48, 18, "#fef08a", "#fde047");
      } else {
        drawSteppedSky(sctx, ["#4a1c0a", "#7c2d12", "#c2410c", "#f59e0b", "#fde68a"]);
        drawPixelDisc(sctx, 380, 56, 20, "#fef08a", "#f59e0b");
      }
      renderCanyonOrSkywalkMidground(mctx, seed, theme === "skywalk");
    } else if (theme === "ruins" || theme === "cathedral") {
      if (theme === "cathedral") {
        drawSteppedSky(sctx, ["#172554", "#1e3a8a", "#2563eb", "#60a5fa", "#bfdbfe"]);
      } else {
        drawSteppedSky(sctx, ["#1b4332", "#2d6a4f", "#52b788", "#95d5b2", "#d8f3dc"]);
        drawPixelDisc(sctx, 84, 52, 16, "#fef08a", "#fde68a");
        drawPixelHills(sctx, BG_H, seed + 12, 48, "#2d6a4f", "#52b788");
      }
      renderRuinsOrCathedralMidground(mctx, seed, theme === "cathedral");
    } else {
      // chapel, sanctum, lab (Greenhouse Sanctuary baseline)
      drawSteppedSky(sctx, theme === "lab" ? ["#0b2538", "#164e63", "#0e7490", "#67e8f9", "#cffafe"] : ["#2d6a4f", "#40916c", "#74c69d", "#b7e4c7", "#d8f3dc"]);
      drawPixelDisc(sctx, 76, 42, 16, "#fef9c3", "#fde047");
      drawPixelHills(sctx, BG_H, seed + 7, 56, theme === "lab" ? "#155e75" : "#2d6a4f", theme === "lab" ? "#22d3ee" : "#52b788");
      renderGreenhouseMidground(mctx, seed, theme === "sanctum" || theme === "chapel", theme === "lab");
    }

    return {
      skyCanvas: skyBuf.canvas,
      midCanvas: midBuf.canvas
    };
  }

  const motionPreference = global.matchMedia?.("(prefers-reduced-motion: reduce)");
  function prefersReducedMotion() {
    return !!motionPreference?.matches;
  }

  function wallSeconds() {
    return (global.performance ? global.performance.now() : Date.now()) / 1000;
  }

  function insect(ctx, x, y, t, kind) {
    const wing = 2 + Math.abs(Math.sin(t * 17)) * 4;
    if (kind === "bird") {
      for (let j = 0; j < 4; j++) {
        pr(ctx, x - j, y - Math.sin(t * 8) * j / 2, 2, 1, "#384851");
        pr(ctx, x + j, y - Math.sin(t * 8) * j / 2, 2, 1, "#384851");
      }
    } else if (kind === "ladybug") {
      pr(ctx, x - 3, y, 7, 5, "#e85b58");
      pr(ctx, x, y, 1, 5, "#292838");
      pr(ctx, x - 2, y + 1, 1, 1, "#292838");
      pr(ctx, x + 2, y + 3, 1, 1, "#292838");
      pr(ctx, x - 1, y - 2, 3, 2, "#292838");
    } else {
      const butterfly = kind === "butterfly";
      const color = butterfly ? ["#eaa3c9", "#baadeb", "#f4cf79"][Math.abs(Math.floor(t)) % 3] : kind === "bee" ? "#e9f1dc" : "#776e87";
      pr(ctx, x - wing, y - 2, wing, butterfly ? 5 : 2, color);
      pr(ctx, x + 2, y - 2, wing, butterfly ? 5 : 2, color);
      pr(ctx, x, y - 1, 2, 5, kind === "bee" ? "#efc55e" : "#342937");
      if (kind === "bee") pr(ctx, x, y + 1, 2, 1, "#342937");
    }
  }

  function applyBackgroundUpgrade(Engine) {
    if (global.__HF_ART_BACKGROUNDS_APPLIED__) return;
    const proto = Engine.prototype;
    const origDestroy = proto.destroy;
    const origDrawThematicBackground = proto.drawThematicBackground;
    const origGround = proto.drawThematicGround;
    const origEntities = proto.drawEntities;
    const origLoadRoom = proto.loadRoom;
    const origMenu = proto.returnToMainMenu;

    proto.isIslandRestored = function (chapter) {
      return !!this.cutscenesSeen?.[`purification_${chapter}`] && !this.assessmentStats?.chapters?.[chapter]?.retrying;
    };

    proto._ecosystemFrame = function () {
      const now = wallSeconds();
      const room = this.WORLD_MAP[this.currentRoomId] || {};
      let eco = this._ecosystem;
      if (!eco || eco.room !== this.currentRoomId) {
        eco = this._ecosystem = { room: this.currentRoomId, last: now, plants: new Map(), motes: [], playerX: this.player?.x, nextMote: 0 };
      }
      const motion = !prefersReducedMotion() && this.settings?.particles !== false && !document.hidden;
      const dt = motion ? Math.max(0, Math.min(0.05, now - eco.last)) : 0;
      eco.last = now;
      const chapter = room.chapter || 1;
      const total = chapter <= 2 ? 10 : 9;
      const progress = this.minigamesCompleted || {};
      const restored = this.isIslandRestored(chapter);
      let count = 0;
      for (let i = 1; i <= total; i++) if (progress[`ch${chapter}_${i}`]) count++;
      const cleared = restored || (room.stageNum <= total && !!progress[`ch${chapter}_${room.stageNum}`]);
      if (eco.cleared === false && cleared && !restored) eco.bloom = 0;
      if (!cleared || eco.bloom == null) eco.bloom = 1;
      if (eco.bloom < 1 && this.gameState === "PLAYING" &&
          document.getElementById("modal-minigame-result")?.classList.contains("hidden") !== false) {
        if (!eco.bloom) {
          const message = ["ต้นกล้าแทงยอด", "ดอกไม้บานรับผีเสื้อ", "น้ำกลับมาสู่ลำธาร", "ตัวห้ำกลับมาดูแลสวน"];
          this.showNotification?.(`🌱 ${message[chapter - 1]} · ฟื้นฟูแล้ว ${count}/${total} แปลง`, "#99f6bb");
        }
        eco.bloom = motion ? Math.min(1, eco.bloom + Math.max(dt, 0.001) / 2.4) : 1;
      }
      eco.cleared = cleared;
      eco.health = restored ? 1 : count / total;
      eco.dt = dt; eco.t = motion ? now : 0; eco.motion = motion;
      if (!motion) eco.motes.length = 0;
      return eco;
    };

    proto.drawEcosystem = function (foreground, eco, art) {
      const ctx = this.ctx, gy = this.groundY || 440, camera = this.cameraX || 0;
      const t = eco.t, ch = art.chapter, lush = eco.cleared;
      const room = this.WORLD_MAP[this.currentRoomId] || {};
      const zone = getCh3Zone(room.subTheme || "");
      if (!foreground) {
        eco.live = 0;
        if (!eco.motion) return;
        if (ch === 1) {
          ctx.globalAlpha = 0.09;
          for (let ray = 0; ray < 3; ray++) for (let y = 0; y < gy; y += 8)
            pr(ctx, 90 + ray * 300 + y * 0.48 + Math.sin(t * 0.2) * 8, y, 18, 8, "#ffe49b");
          ctx.globalAlpha = 1;
          for (let i = 0; i < 8; i++) insect(ctx, ((t * 24 + i * 26 + art.seed % 960) % 1100) - 70, 65 + Math.sin(i * 0.7 + t * 0.5) * 14 + i % 3 * 9, t + i, "bird");
          eco.live += 8;
        }
        if (ch === 2) for (let v = 0; v < 7; v++) {
          const x = ((v * 167 - camera * 0.3) % 1080 + 1080) % 1080 - 50;
          for (let y = 0; y < 95 + v % 3 * 17; y += 5) {
            const bend = Math.sin(t * 1.2 - y / 35 + v) * y / 25;
            pr(ctx, x + bend, y, 2, 6, lush ? "#77b988" : "#577a78");
            if (y % 15 === 0) pr(ctx, x + bend - 3, y, 7, 3, lush ? "#a0ce89" : "#7b86a4");
          }
        }
        if (ch === 3 && zone === "drought") {
          ctx.globalAlpha = 0.13;
          for (let i = 0; i < 12; i++) pr(ctx, i * 86 + Math.sin(t * 3 + i) * 12, 280 + i % 4 * 22, 56, 2, "#ffe0a0");
          ctx.globalAlpha = 1;
        }
        if (ch === 3 && zone === "monsoon") {
          const flash = t % 13;
          if (flash < 0.12 || (flash > 0.22 && flash < 0.29)) {
            ctx.globalAlpha = 0.13; pr(ctx, 0, 0, 960, gy, "#cce8ff"); ctx.globalAlpha = 0.8;
            const lx = 180 + art.seed % 600;
            for (let y = 40; y < 170; y += 5) pr(ctx, lx + (Math.floor(y / 25) % 2 ? 10 : -3) - y / 7, y, 3, 6, "#e5f0ff");
            ctx.globalAlpha = 1;
          }
        }
        return;
      }
      const px = (this.player?.x || 0) + (this.player?.width || 0) / 2;
      const speed = eco.dt > 0 && Number.isFinite(eco.playerX) ? Math.min(700, Math.abs((this.player.x - eco.playerX) / eco.dt)) : 0;
      const grounded = this.player && this.player.y + this.player.height >= gy - 22;
      eco.playerX = this.player?.x;
      const first = Math.floor(camera / 24) - 2;
      for (let i = 0; i < 45; i++) {
        const index = first + i, wx = index * 24 + (art.seed % 11), x = wx - camera;
        let plant = eco.plants.get(index);
        if (!plant) { plant = { bend: 0, velocity: 0 }; eco.plants.set(index, plant); }
        const distance = wx - px;
        const contact = eco.motion && grounded && Math.abs(distance) < 30 && speed > 8;
        const target = contact ? Math.sign(distance || this.player.dx || 1) * (0.55 + Math.min(0.55, speed / 600)) : eco.motion ? Math.sin(t * 1.7 + wx * 0.03) * 0.13 : 0;
        if (!eco.motion) plant.bend = plant.velocity = 0;
        let remaining = eco.dt;
        while (remaining > 0) {
          const dt = Math.min(1 / 120, remaining);
          plant.velocity += ((target - plant.bend) * 110 - plant.velocity * 13) * dt;
          plant.bend += plant.velocity * dt; remaining -= dt;
        }
        const height = 10 + Math.abs((art.seed + index * 7) % 17);
        for (let segment = 0; segment < 6; segment++) {
          const f = segment / 5, bend = plant.bend * height * f * f;
          const yy = gy - f * height + Math.abs(plant.bend) * height * f * 0.15;
          pr(ctx, x + bend, yy, 2, Math.ceil(height / 5), lush ? "#73b87c" : "#698763");
          if (segment === 5) pr(ctx, x + bend - 3, yy - 2, 7, 3, index % 4 === 0 ? "#ddbd6e" : "#a4bc80");
        }
        if (contact && t >= eco.nextMote && eco.motes.length < 24) {
          eco.motes.push({ x: wx, y: gy - height, vx: Math.sign(distance || 1) * (24 + speed * 0.08), vy: -32 - speed * 0.04, age: 0 });
          eco.nextMote = t + 0.055;
        }
      }
      for (const index of eco.plants.keys()) if (index < first - 3 || index > first + 48) eco.plants.delete(index);
      for (let i = eco.motes.length - 1; i >= 0; i--) {
        const m = eco.motes[i]; m.age += eco.dt; m.x += m.vx * eco.dt; m.vy += 38 * eco.dt; m.y += m.vy * eco.dt;
        if (m.age > 1.1) { eco.motes.splice(i, 1); continue; }
        ctx.globalAlpha = 1 - m.age / 1.1;
        pr(ctx, m.x - camera, m.y, 3, 2, lush ? "#efb5ca" : "#bdce85");
        eco.live = (eco.live || 0) + 1;
      }
      ctx.globalAlpha = 1;
      if (!eco.motion) return;
      for (let i = 0; i < 16 && (eco.live || 0) < 60; i++) {
        eco.live = (eco.live || 0) + 1;
        const seed = randAt(art.seed, i), x = ((seed * 1100 + t * (8 + i % 4 * 3) - camera * 0.5) % 1040 + 1040) % 1040 - 40;
        const y = gy - 30 - seed * 160 + Math.sin(t * (0.8 + seed) + i) * 20;
        if (ch === 1 && i < 5 || ch === 2 && lush && i < 7) insect(ctx, x, y, t + i, "butterfly");
        else if (ch === 4) insect(ctx, x + Math.sin(t * 13 + i) * (lush ? 2 : 7), y, t + i, lush ? i % 2 ? "ladybug" : "bee" : "pest");
        else if (ch === 3 && zone === "monsoon") {
          const progress = (t * 2 + seed) % 1;
          pr(ctx, x, gy - (1 - progress) * 240, 1, 9, "#a1c9e5");
          if (progress < 0.22) for (const side of [-1, 1]) pr(ctx, x + side * progress * 25, gy - Math.sin(progress / 0.22 * Math.PI) * 6, 3, 1, "#c6e3ee");
        } else if (ch === 3 && zone === "frost") {
          const sy = (seed * gy + t * 22) % gy;
          pr(ctx, x + Math.sin(t * 1.5 + i) * 18, sy, 3, 1, "#e3f3ff");
          pr(ctx, x + Math.sin(t * 1.5 + i) * 18 + 1, sy - 1, 1, 3, "#e3f3ff");
        } else {
          ctx.globalAlpha = 0.4 + (1 + Math.sin(t * 3 + i)) * 0.25;
          pr(ctx, x, y, ch === 2 && lush ? 4 : 2, 2, ch === 3 ? "#dfbc85" : ch === 2 ? lush ? "#f0aed2" : "#bd9fe3" : "#ffe39c");
        }
      }
      ctx.globalAlpha = 1;
    };

    // The island recovers across rooms. A just-cleared plot grows outwards from the player.
    function drawRecovery(ctx, eco, art, camera, gy, origin) {
      if (!eco.health && !eco.cleared) return;
      const ch = art.chapter;
      const first = Math.floor(camera / 48) - 1;
      const hue = ["#ffd35c", "#ff94bf", "#8cdffd", "#ffad52"][ch - 1];
      for (let index = first; index < first + 23; index++) {
        const seed = randAt(art.seed, index + 160);
        const wx = index * 48 + Math.floor(seed * 18);
        const x = wx - camera;
        const grow = Math.max(0, Math.min(1, eco.bloom * 2.8 - Math.min(1.8, Math.abs(wx - origin) / 320)));
        if (ch === 3 && (eco.cleared || eco.health >= 0.3)) {
          const depth = Math.round((eco.cleared ? 9 * grow : 2) + eco.health * 7);
          pr(ctx, x - Math.floor(seed * 18), gy + 17, 48, depth, "#267b8a");
          pr(ctx, x - Math.floor(seed * 18), gy + 17, 48, 2, "#72bdaf");
          pr(ctx, x + (eco.t * 18 + index * 5) % 24, gy + 19 + seed * depth * 0.55, 13, 2, "#c3f7ed");
        }
        if (!eco.cleared && seed > eco.health * 0.55) continue;
        const height = Math.round((eco.cleared ? 30 + seed * 28 : 16 + seed * 15) * grow);
        if (height < 2) continue;
        const y = gy - height, sway = Math.sin(eco.t * 2 + index) * 2;
        pr(ctx, x - 9, gy - 3, 20, 5, "#245343");
        pr(ctx, x, y, 4, height, "#33734c");
        pr(ctx, x + 1, y, 2, height, "#8ebf59");
        for (let n = 0; n < Math.floor(height / 11); n++) {
          const side = n % 2 ? -1 : 1;
          const top = gy - 6 - n * 9;
          pr(ctx, x + (side < 0 ? -9 : 2), top - 3, 11, 5, "#45864e");
          pr(ctx, x + (side < 0 ? -13 : 6), top - 6, 10, 4, n % 2 ? "#8dca58" : "#b2d976");
        }
        if (height < 25) continue;
        const bx = x + 1 + sway;
        if (ch === 1) {
          for (let g = 0; g < 5; g++) {
            pr(ctx, bx + g * 2, y + g * 2 - 8, 4, 8, g % 2 ? "#d98938" : hue);
          }
        } else {
          pr(ctx, bx - 8, y - 3, 17, 7, hue);
          pr(ctx, bx - 3, y - 8, 7, 17, hue);
          pr(ctx, bx - 3, y - 3, 7, 7, "#ffec96");
          pr(ctx, bx - 1, y - 1, 3, 3, "#b56231");
        }
        if (index % 4 === 0 && eco.cleared && (eco.live || 0) < 60) {
          const lift = Math.sin(eco.t * 3 + index) * 5;
          insect(ctx, bx + Math.sin(eco.t + index) * 17, y - 18 + lift, eco.t, ch === 4 ? "ladybug" : "butterfly");
          eco.live = (eco.live || 0) + 1;
        }
      }
    }

    proto._getRoomLifeArt = function () {
      if (!this._roomLifeCache) this._roomLifeCache = new Map();
      const room = this.WORLD_MAP[this.currentRoomId] || {};
      const chapter = room.chapter || 1;
      const lush = this.isIslandRestored(chapter);
      const key = `${this.currentRoomId}|${lush}`;
      let art = this._roomLifeCache.get(key);
      if (art) return art;
      const buf = makeBuf(BG_W, BG_H);
      if (!buf) return null;
      const ctx = buf.ctx, seed = hashSeed(this.currentRoomId);
      const leaf = lush ? "#69b879" : ["#508c65", "#69558c", "#b48b59", "#63694a"][chapter - 1];
      for (let i = 0; i < 9; i++) {
        const x = 10 + Math.floor(randAt(seed, i) * 450), y = 125 + Math.floor(randAt(seed, i + 12) * 48);
        const height = 18 + (i % 4) * 8;
        pr(ctx, x, y, 28, height, "#3d3a42");
        pr(ctx, x - 3, y - 2, 34, 4, leaf);
        pr(ctx, x + 4, y + height, 20, 6, "#282738");
        for (let d = 0; d < height; d += 4) pr(ctx, x + (d % 3) * 4, y + d, 3, 2, "#6b6266");
        if (chapter === 2 || lush) {
          pr(ctx, x + 12, y - 22, 4, 22, "#614f3a");
          drawPixelCanopy(ctx, x + 14, y - 26, 20, 14, "#234b42", leaf, "#a7d49b", "#162c36");
        } else if (chapter === 3 && i % 3 === 0) {
          for (let step = 0; step < 10; step++) pr(ctx, x - step * 4, y - 38 + step * 4, step * 8 + 4, 4, step < 3 ? "#d7e6de" : "#628883");
        } else if (chapter === 4) {
          pr(ctx, x + 7, y - 26, 4, 26, "#716478");
          for (let cap = 0; cap < 4; cap++) pr(ctx, x - 7 + cap * 3, y - 28 - cap * 3, 32 - cap * 6, 3, cap % 2 ? "#9c779e" : "#625275");
        } else {
          pr(ctx, x + 7, y - 18, 14, 18, "#719597");
          pr(ctx, x + 10, y - 14, 2, 12, "#bad3c1");
          pr(ctx, x + 2, y - 20, 24, 3, "#304d55");
        }
      }
      const wx = 70 + seed % 310;
      pr(ctx, wx - 9, 88, 36, 8, leaf);
      pr(ctx, wx - 5, 96, 28, 18, "#4b4b5b");
      art = { canvas: buf.canvas, seed, waterfallX: wx, chapter, lush };
      setLRU(this._roomLifeCache, key, art, 12);
      return art;
    };

    proto.drawWorldLife = function (foreground) {
      const art = this._getRoomLifeArt();
      if (!art) return;
      const ctx = this.ctx;
      const eco = foreground && this._ecosystem?.room === this.currentRoomId ? this._ecosystem : this._ecosystemFrame();
      const t = eco.t * 60;
      const gy = this.groundY || 440;
      ctx.save(); ctx.imageSmoothingEnabled = false;
      if (!foreground) {
        const offset = Math.round((this.cameraX || 0) * 0.36) % 960;
        ctx.drawImage(art.canvas, -offset, 0, 960, gy);
        ctx.drawImage(art.canvas, 960 - offset, 0, 960, gy);
        for (let repeat = 0; repeat < 2; repeat++) {
          const x = art.waterfallX * 2 - offset + repeat * 960;
          pr(ctx, x, 192, 14, 176, art.lush || art.chapter < 4 ? "#74bdd0" : "#85bfa2");
          for (let drop = 0; drop < 12; drop++) {
            const y = 194 + (drop * 16 + t * 2) % 164;
            pr(ctx, x + (drop % 3) * 4, y, 3, 10, "#d3eee2");
          }
          pr(ctx, x - 5, 368, 24, 4, "#b9dbda");
        }
      }
      if (foreground) drawRecovery(ctx, eco, art, this.cameraX || 0, gy, (this.player?.x || 0) + 20);
      this.drawEcosystem(foreground, eco, art);
      ctx.restore();
    };

    proto.drawThematicGround = function () {
      const res = origGround.apply(this, arguments);
      this.drawWorldLife(true);
      return res;
    };

    proto.drawEntities = function () {
      const ctx = this.ctx, eco = this._ecosystem || this._ecosystemFrame(), t = eco.t;
      const shifted = [];
      let res;
      try {
        for (const ent of this.entities || []) {
          if (ent.type !== "altar" && ent.type !== "portal" && !ent.type?.startsWith("minigame")) continue;
          shifted.push([ent, ent.y]);
          ent.y += eco.motion ? Math.sin(t * 1.8 + ent.x * 0.01) * 2.5 : 0;
        }
        res = origEntities.apply(this, arguments);
        ctx.save();
        try {
          for (const [ent] of shifted) {
            const x = ent.x - (this.cameraX || 0) + ent.width / 2, y = ent.y + ent.height / 2;
            if (x < -100 || x > 1060) continue;
            const color = ent.type === "altar" ? "#f7d98e" : ent.type === "portal" ? "#91e6dc" : "#b9a9ee";
            const radius = ent.type === "portal" ? 46 : 26;
            for (let band = 0; band < 3; band++) {
              ctx.globalAlpha = 0.055 + band * 0.025;
              pr(ctx, x - 9 + band * 3, y - 100, 18 - band * 6, 100 + ent.height / 2, color);
            }
            for (let r = 0; r < 6; r++) {
              if (eco.motion && eco.live >= 60) break;
              eco.live = (eco.live || 0) + 1;
              const angle = r * Math.PI / 3 + t * 0.7;
              ctx.globalAlpha = 0.45 + Math.sin(t * 2 + r) * 0.2;
              pr(ctx, x + Math.cos(angle) * radius, y + Math.sin(angle) * radius * 0.6, 3, 5, color);
              if (eco.motion && eco.live < 60) {
                eco.live++;
                const rise = (t * 22 + r * 19) % 100;
                pr(ctx, x - 8 + r * 3, y - rise, 2, 3, color);
              }
            }
          }
        } finally { ctx.restore(); }
      } finally {
        for (const [ent, y] of shifted) ent.y = y;
      }
      return res;
    };

    proto.loadRoom = function () {
      this._ecosystem = null;
      return typeof origLoadRoom === "function" ? origLoadRoom.apply(this, arguments) : undefined;
    };
    proto.returnToMainMenu = function () {
      this._ecosystem = null;
      return typeof origMenu === "function" ? origMenu.apply(this, arguments) : undefined;
    };

    proto._initArtBgCache = function () {
      if (!this._artBgCache) this._artBgCache = new Map();
    };

    // Pixel-art Floating Island upgrade (stepped cluster foliage instead of smooth circles)
    proto.drawFloatingIsland = function (ctx, x, y, width, height, opts = {}) {
      ctx.save();
      const ix = Math.round(x);
      const iy = Math.round(y);
      const w = Math.round(width);
      const h = Math.round(height);
      const prev = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = false;

      // Stepped underside stone crags
      pr(ctx, ix + 4, iy + 8, w - 8, Math.round(h * 0.42), opts.stoneColor || "#4a3525");
      pr(ctx, ix + Math.round(w * 0.16), iy + Math.round(h * 0.42), Math.round(w * 0.68), Math.round(h * 0.32), opts.darkStoneColor || "#312217");
      pr(ctx, ix + Math.round(w * 0.34), iy + Math.round(h * 0.7), Math.round(w * 0.3), Math.round(h * 0.25), opts.darkStoneColor || "#241911");

      // Dangling pixel vines
      for (let v = 0; v < (opts.vineCount || 3); v++) {
        const vx = ix + Math.round(w * (0.22 + v * 0.28));
        pr(ctx, vx, iy + Math.round(h * 0.45), 2, 10 + (v % 2) * 8, opts.vineColor || "#2d6a4f");
      }

      // Soil rim + stepped turf
      pr(ctx, ix, iy + 2, w, 6, opts.soilColor || "#5a3a22");
      pr(ctx, ix - 2, iy - 2, w + 4, 5, opts.grassColor || "#52b788");
      pr(ctx, ix - 2, iy - 2, w + 4, 2, "#95d5b2");

      if (opts.feature === "tree") {
        const tx = ix + Math.round(w * 0.46);
        pr(ctx, tx - 3, iy - 16, 6, 14, "#5c4033");
        drawPixelCanopy(ctx, tx, iy - 22, 12, 8, "#1b4332", opts.foliageColor || "#2d6a4f", "#74c69d", "#0b1914");
        if (opts.hasFruit) {
          pr(ctx, tx - 5, iy - 23, 3, 3, "#e63946");
          pr(ctx, tx + 3, iy - 19, 3, 3, "#e63946");
        }
      } else if (opts.feature === "greenhouse") {
        const gx = ix + Math.round(w * 0.28);
        pr(ctx, gx, iy - 14, 26, 12, "rgba(216, 243, 220, 0.7)");
        pr(ctx, gx, iy - 14, 26, 2, "#40916c");
        pr(ctx, gx + 12, iy - 14, 2, 12, "#40916c");
      }

      ctx.imageSmoothingEnabled = prev;
      ctx.restore();
    };

    proto.drawThematicBackground = function (theme) {
      this._initArtBgCache();
      const ctx = this.ctx;
      if (!ctx) return;

      const room = (this.WORLD_MAP && this.WORLD_MAP[this.currentRoomId]) || {};
      const ch = room.chapter || 1;
      const subTheme = room.subTheme || "";
      const key = `${ch}|${theme || "chapel"}|${subTheme}`;

      let entry = this._artBgCache.get(key);
      if (!entry) {
        entry = buildBackgroundLayers(ch, theme, subTheme);
        if (entry) setLRU(this._artBgCache, key, entry, 8);
      }

      if (entry && typeof ctx.drawImage === "function") {
        const prevSmooth = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        const gy = this.groundY || 440;

        // 1. Integer 2x scaled pixel-art sky layer
        ctx.drawImage(entry.skyCanvas, 0, 0, 960, gy);

        // 2. Integer-snapped horizontal parallax midground
        const pxShift = Math.round((((this.cameraX || 0) * 0.22) % BG_W + BG_W) % BG_W) * 2;
        ctx.drawImage(entry.midCanvas, -pxShift, 0, 960, gy);
        ctx.drawImage(entry.midCanvas, 960 - pxShift, 0, 960, gy);

        // 3. Sub-soil dark base below groundY
        ctx.fillStyle = ch === 1 ? "#1a110a" : "#0b0710";
        ctx.fillRect(0, gy, 960, 540 - gy);

        // 4. Stepped drifting pixel clouds / atmospheric particles (only if enabled and not reduced-motion)
        const allowMotion = (!this.settings || this.settings.particles !== false) && !prefersReducedMotion();
        const frame = wallSeconds() * 60;
        if (allowMotion && theme !== "sewer" && theme !== "catacombs") {
          const isDark = theme === "cataclysm" || theme === "lunar" || theme === "ch2_corrupted" || theme === "ch4_pest_abyss";
          const cloudCol = isDark ? "rgba(192, 132, 252, 0.16)" : "rgba(255, 255, 255, 0.42)";
          for (let c = 0; c < 3; c++) {
            const cx = Math.round(((frame * (0.25 + c * 0.08) + c * 310) % 1080) - 90) & ~1;
            const cy = 44 + c * 34;
            pr(ctx, cx, cy, 48, 8, cloudCol);
            pr(ctx, cx + 10, cy - 6, 24, 6, cloudCol);
          }
        }

        this.drawWorldLife(false);

        // 5. Restrained contrast vignette when enabled
        if (!this.settings || this.settings.vignette !== false) {
          ctx.fillStyle = "rgba(0, 0, 0, 0.12)";
          ctx.fillRect(0, 0, 960, 14);
          ctx.fillRect(0, gy - 16, 960, 16);
        }

        ctx.imageSmoothingEnabled = prevSmooth;
      } else if (typeof origDrawThematicBackground === "function") {
        origDrawThematicBackground.call(this, theme);
      }
    };

    proto.destroy = function () {
      this._ecosystem = null;
      if (this._roomLifeCache) this._roomLifeCache.clear();
      if (this._artBgCache) this._artBgCache.clear();
      return typeof origDestroy === "function" ? origDestroy.apply(this, arguments) : undefined;
    };

    if (global.gameEngine && global.gameEngine instanceof Engine) {
      global.gameEngine._initArtBgCache();
    }
    global.__HF_ART_BACKGROUNDS_APPLIED__ = true;
  }

  (function wait() {
    if (global.TerraQuestSuperEngine && global.TerraQuestSuperEngine.prototype && global.__HF_GRAPHICS_UPGRADE_APPLIED__) {
      applyBackgroundUpgrade(global.TerraQuestSuperEngine);
    } else if (typeof setTimeout === "function") {
      setTimeout(wait, 20);
    }
  })();
})(typeof window !== "undefined" ? window : globalThis);
