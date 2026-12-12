/* Harvest Frontier Beta v0.99 — four procedural 16-bit boss forms. */
(function (global) {
  "use strict";
  if (global.__HF_BOSS_ART_APPLIED__) return;
  const BW = 112, BH = 140, OUT = "#101018";
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function pr(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  }

  function shape(ctx, points, colors, texture = true) {
    const top = Math.ceil(Math.min(...points.map((p) => p[1])));
    const bottom = Math.floor(Math.max(...points.map((p) => p[1])));
    for (let y = top; y <= bottom; y++) {
      const cuts = [];
      for (let i = 0; i < points.length; i++) {
        const a = points[i], b = points[(i + 1) % points.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) cuts.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      cuts.sort((a, b) => a - b);
      for (let i = 0; i + 1 < cuts.length; i += 2) {
        const left = Math.ceil(cuts[i]), right = Math.floor(cuts[i + 1]);
        for (let x = left; x <= right; x++) {
          const shade = (x - left) / Math.max(1, right - left) * 0.65 + (y - top) / Math.max(1, bottom - top) * 0.35;
          const noise = texture ? BAYER[y & 3][x & 3] / 48 : 0;
          pr(ctx, x, y, 1, 1, colors[Math.min(colors.length - 1, Math.floor((shade + noise) * colors.length))]);
        }
      }
    }
  }

  function oval(ctx, x, y, rx, ry, colors) {
    const points = [];
    for (let i = 0; i < 16; i++) points.push([Math.round(x + Math.cos(i * Math.PI / 8) * rx), Math.round(y + Math.sin(i * Math.PI / 8) * ry)]);
    shape(ctx, points, colors);
  }

  function thread(ctx, points, width, colors) {
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i], b = points[i + 1];
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let n = 0; n <= steps; n++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * n / steps), y = Math.round(a[1] + (b[1] - a[1]) * n / steps);
        const size = Math.max(1, Math.round(width * (1 - (i + n / steps) / points.length * 0.65)));
        pr(ctx, x - size / 2, y - size / 2, size, size, colors[colors.length - 1]);
        pr(ctx, x - size / 2, y - size / 2, Math.max(1, size / 3), Math.max(1, size - 1), colors[0]);
      }
    }
  }

  function rune(ctx, x, y, color, size = 4) {
    thread(ctx, [[x, y - size], [x + size, y], [x, y + size], [x - size, y], [x, y - size]], 1, [color]);
    pr(ctx, x, y - 1, 1, 3, "#fff0c0");
  }

  function pose(state, ph) {
    const angle = ph / 12 * Math.PI * 2;
    const cast = state === "cast" ? (ph < 8 ? ph / 7 : (11 - ph) / 8) : 0;
    return { bob: state === "idle" ? Math.round(Math.sin(angle) * 2) : 0, sway: Math.round(Math.sin(angle) * 2), lift: Math.round(cast * 15), release: state === "cast" && ph >= 8, stride: state === "run" ? Math.round(Math.sin(angle) * 5) : 0 };
  }

  function paintDemon(ctx, state, ph, rage, layers) {
    ctx = part(ctx, layers, "base");
    const p = pose(state, ph), by = p.bob;
    const armor = rage ? ["#b8a0d8", "#684078", "#302038", "#180818"] : ["#a090c8", "#504068", "#282038", "#181020"];
    const glow = rage ? "#ff7848" : "#c088f8";
    shape(ctx, [[37, 46], [22, 54], [17 + p.sway, 90], [8, 125], [25, 120], [29, 132], [43, 121], [54, 128], [69, 119], [86, 130], [83, 112], [101, 119], [91, 89], [88, 56], [72, 45]], ["#583068", "#382048", "#201028", "#180818"]);
    for (let i = 0; i < 6; i++) thread(ctx, [[28 + i * 10, 63], [25 + i * 11 + p.sway, 95], [17 + i * 14, 120]], 2, ["#704078", "#281030"]);
    shape(ctx, [[39 + p.stride, 94], [53, 94], [51, 121], [46, 132], [29 + p.stride, 131], [35, 123]], armor);
    shape(ctx, [[59, 94], [72 - p.stride, 94], [76, 121], [85 - p.stride, 131], [64, 133], [61, 120]], armor);
    ctx = part(ctx, layers, "chest");
    shape(ctx, [[32, 55 + by], [44, 47 + by], [70, 48 + by], [82, 58 + by], [72, 88], [63, 103], [48, 101], [39, 83]], armor);
    for (let i = 0; i < 4; i++) shape(ctx, [[38 + i, 68 + i * 6], [53, 74 + i * 5], [55, 79 + i * 5], [41 + i, 74 + i * 6]], ["#a878a0", "#482838", "#201020"]);
    shape(ctx, [[57, 60 + by], [66, 73], [57, 88], [51, 75]], ["#fff0c0", rage ? "#ffb048" : "#c080f0", "#702878"]);
    thread(ctx, [[57, 64], [55, 73], [61, 77], [57, 84]], 1, ["#fff0d0"]);
    ctx = part(ctx, layers, "arms");
    for (const side of [-1, 1]) {
      const x = 56 + side * 24;
      shape(ctx, [[x - 11, 57], [x - 8, 47], [x, 43], [x + 13, 53], [x + 9, 65]], armor);
      thread(ctx, [[x, 52], [x + side * 6, 38], [x + side * 10, 33]], 5, ["#d8c0a0", "#605058", OUT]);
      const lift = side === -1 ? p.lift : Math.round(p.lift * 0.7);
      thread(ctx, [[x + side * 3, 63], [x + side * 9, 78 - lift], [x + side * 7, 90 - lift]], 11, armor);
      for (let claw = 0; claw < 3; claw++) thread(ctx, [[x + side * 7 + claw * 3 - 3, 87 - lift], [x + side * 9 + claw * 3 - 3, 96 - lift]], 2, ["#f0d8b0", "#786070"]);
    }
    ctx = part(ctx, layers, "book");
    const bookY = 78 - p.lift;
    shape(ctx, [[10, bookY], [24, bookY - 4], [37, bookY], [35, bookY + 20], [24, bookY + 17], [12, bookY + 21]], ["#d89058", "#703038", "#301828"]);
    shape(ctx, [[12, bookY + 1], [24, bookY - 2], [24, bookY + 15], [13, bookY + 18]], ["#f0d8a0", "#b8a080", "#786058"]);
    shape(ctx, [[25, bookY - 2], [35, bookY + 1], [33, bookY + 17], [25, bookY + 15]], ["#f8e8c0", "#b8a080", "#786058"]);
    for (let i = 0; i < 4; i++) { pr(ctx, 15, bookY + 3 + i * 3, 6, 1, "#785068"); pr(ctx, 27, bookY + 2 + i * 3, 5, 1, "#785068"); }
    rune(ctx, 24, bookY + 7, glow, 3);
    ctx = part(ctx, layers, "head");
    shape(ctx, [[42, 27 + by], [56, 23 + by], [70, 29 + by], [72, 44 + by], [64, 57 + by], [54, 62 + by], [44, 53 + by], [39, 40 + by]], armor);
    for (const side of [-1, 1]) {
      thread(ctx, [[56 + side * 11, 31 + by], [56 + side * 21, 25 + by], [56 + side * 26, 12 + by], [56 + side * 21, 8 + by]], rage ? 10 : 8, ["#b8a8c0", "#605068", "#282030"]);
      thread(ctx, [[56 + side * 20, 21 + by], [56 + side * 25, 17 + by]], 2, [glow]);
    }
    shape(ctx, [[43, 36 + by], [55, 40 + by], [68, 35 + by], [64, 49 + by], [56, 55 + by], [48, 49 + by]], ["#382038", "#180818", "#080810"]);
    if (state !== "defeat") {
      thread(ctx, [[44, 39 + by], [51, 42 + by]], 2, [rage ? "#fff0a0" : "#ff6878"]);
      thread(ctx, [[60, 42 + by], [67, 38 + by]], 2, [rage ? "#fff0a0" : "#ff6878"]);
    }
    for (let i = 0; i < 4; i++) pr(ctx, 50 + i * 4, 49 + by + (i % 2), 2, 3, "#c8b8a0");
    if (rage) {
      thread(ctx, [[56, 24 + by], [53, 33 + by], [58, 37 + by], [55, 46 + by]], 2, ["#ffb868", "#d84038"]);
      for (let i = 0; i < 5; i++) rune(ctx, 18 + i * 18, 107 - ((i * 11 + ph * 3) % 26), glow, 2);
    }
    ctx = part(ctx, layers, "book");
    if (state === "cast") for (let i = 0; i < 5; i++) rune(ctx, 12 + i * 6, bookY - 7 - (i % 2) * 6, p.release ? "#fff0a0" : glow, p.release ? 4 : 2);
  }

  function paintFlora(ctx, state, ph, rage, layers) {
    ctx = part(ctx, layers, "base");
    const p = pose(state, ph);
    const bark = ["#b0a070", "#786040", "#483828", "#282020"];
    const vine = rage ? ["#e8c080", "#a05868", "#583050"] : ["#98b880", "#487050", "#284838"];
    const glow = rage ? "#ffb868" : "#e080d8";
    for (let i = 0; i < 7; i++) {
      const end = 10 + i * 15;
      thread(ctx, [[52 + (i % 3) * 5, 94], [38 + i * 5, 114], [end, 126 + (i % 2) * 7], [end - 6, 131]], 8, bark);
      thread(ctx, [[end, 124], [end + (i % 2 ? 8 : -7), 116]], 2, vine);
    }
    for (const side of [-1, 1]) {
      ctx = part(ctx, layers, side < 0 ? "tendrilL" : "tendrilR");
      const lift = side * p.lift;
      const arm = [[56 + side * 16, 57], [56 + side * 31, 66 - lift], [56 + side * 42, 49 - lift / 2], [56 + side * 47, 32 - lift / 3], [56 + side * 37, 29 - lift / 3]];
      thread(ctx, arm, 10, vine);
      for (let i = 0; i < 4; i++) shape(ctx, [[56 + side * (26 + i * 6), 61 - i * 7 - lift / 2], [56 + side * (34 + i * 6), 51 - i * 7 - lift / 2], [56 + side * (27 + i * 6), 56 - i * 7 - lift / 2]], ["#e0c090", "#805060"]);
    }
    ctx = part(ctx, layers, "chest");
    shape(ctx, [[45, 41], [65, 42], [77, 65], [69, 79], [59, 91], [66, 108], [55, 120], [38, 113], [35, 100], [45, 86], [37, 68]], bark);
    thread(ctx, [[45, 47], [55, 66], [48, 82], [53, 96], [46, 112]], 4, ["#d0b078", "#584028"]);
    thread(ctx, [[65, 50], [58, 68], [65, 82], [56, 100], [61, 111]], 3, ["#a88858", "#302018"]);
    for (let i = 0; i < 6; i++) {
      const y = 61 + i * 8;
      shape(ctx, [[42, y], [55, y + 4], [69, y - 1], [64, y + 6], [52, y + 9], [42, y + 4]], vine);
    }
    oval(ctx, 56, 73, 9, 13, [glow, "#783858", "#281828"]);
    shape(ctx, [[56, 62], [60, 72], [55, 84], [51, 73]], ["#fff0c0", glow, "#885078"]);
    ctx = part(ctx, layers, "head");
    for (const side of [-1, 1]) {
      const sway = side * p.sway;
      thread(ctx, [[56 + side * 9, 40], [56 + side * 17, 24 + sway], [56 + side * 30, 18 + sway], [56 + side * 37, 6 + sway]], 7, bark);
      thread(ctx, [[56 + side * 19, 25 + sway], [56 + side * 17, 11 + sway], [56 + side * 10, 5]], 4, vine);
      thread(ctx, [[56 + side * 28, 20 + sway], [56 + side * 42, 17], [56 + side * 46, 9]], 3, vine);
      for (let j = 0; j < 3; j++) shape(ctx, [[56 + side * (16 + j * 8), 22 + j * 4], [56 + side * (24 + j * 8), 18 + j * 4], [56 + side * (21 + j * 8), 30 + j * 3]], vine);
    }
    ctx = part(ctx, layers, "head");
    shape(ctx, [[43, 29 + p.bob], [60, 26 + p.bob], [72, 35 + p.bob], [66, 49 + p.bob], [56, 59 + p.bob], [43, 51 + p.bob], [37, 41 + p.bob]], bark);
    shape(ctx, [[42, 37 + p.bob], [55, 40 + p.bob], [67, 35 + p.bob], [63, 48 + p.bob], [53, 53 + p.bob]], ["#403028", "#181818"]);
    if (state !== "defeat") { pr(ctx, 44, 39 + p.bob, 7, 2, glow); pr(ctx, 59, 38 + p.bob, 7, 2, glow); }
    for (let i = 0; i < 5; i++) thread(ctx, [[45 + i * 4, 49 + p.bob], [47 + i * 3, 54 + p.bob]], 2, ["#e0c898", "#786048"]);
    const roses = rage ? [[31, 23], [76, 20], [57, 12], [27, 65], [84, 77]] : [[31, 23], [76, 20], [57, 12]];
    for (const [x, y] of roses) {
      for (let petal = 0; petal < 5; petal++) oval(ctx, x + Math.round(Math.cos(petal * 1.26) * 4), y + Math.round(Math.sin(petal * 1.26) * 4), 4, 3, [rage ? "#ffb878" : "#f0a0d0", "#a84878", "#582848"]);
      rune(ctx, x, y, "#f8d888", 2);
    }
    if (state === "cast") for (let i = 0; i < 4; i++) thread(ctx, [[12 + i * 28, 126], [16 + i * 26, 110 - p.lift], [11 + i * 28, 101 - p.lift]], p.release ? 5 : 2, vine);
    if (rage) for (let i = 0; i < 7; i++) shape(ctx, [[38 + i * 5, 65 + i * 6], [29 + i * 6, 53 + i * 6], [42 + i * 5, 62 + i * 6]], ["#ffe0a0", "#c06878", "#603048"]);
  }

  function paintStorm(ctx, state, ph, rage, layers) {
    ctx = part(ctx, layers, "base");
    const p = pose(state, ph), b = p.bob;
    const ice = ["#e0f8f8", "#88c8e0", "#4880b8", "#283858"];
    const fire = rage ? ["#fff8c8", "#ffc860", "#e86838", "#783048"] : ["#ffe0a0", "#f0a050", "#b85838", "#583048"];
    const cloud = ["#a8b8d8", "#6078a8", "#384868", "#202838"];
    for (let i = 0; i < 7; i++) {
      const x = 56 + Math.round(Math.sin(ph * 0.52 + i * 0.9) * (4 + i));
      oval(ctx, x, 122 - i * 7, 6 + i * 3, 5, i % 3 === 0 ? ice : cloud);
      thread(ctx, [[x - 5 - i * 3, 121 - i * 7], [x + 4 + i * 3, 123 - i * 7]], 1, [i % 2 ? "#a8c8e0" : "#6878b0"]);
    }
    ctx = part(ctx, layers, "elements");
    shape(ctx, [[43, 62 + b], [34, 42 + b], [27, 26], [21, 41], [12, 31], [17, 50], [6, 51], [24, 66], [36, 79]], ice);
    for (let i = 0; i < 4; i++) thread(ctx, [[14 + i * 6, 48 + i * 4], [29 + i * 3, 58 + i * 4]], 1, ["#f0f8f8"]);
    const rays = [];
    for (let i = 0; i < 20; i++) {
      const a = i * Math.PI / 10;
      const r = i % 2 ? 14 : 24 + (rage ? 2 : 0);
      rays.push([82 + Math.cos(a) * r, 51 + b + Math.sin(a) * r]);
    }
    shape(ctx, rays, fire);
    oval(ctx, 84, 51 + b, 13, 13, fire);
    ctx = part(ctx, layers, "arms");
    for (const side of [-1, 1]) {
      thread(ctx, [[56 + side * 15, 62 + b], [56 + side * 28, 78 - p.lift], [56 + side * 37, 67 - p.lift]], 9, side < 0 ? ice : fire);
      oval(ctx, 56 + side * 38, 64 - p.lift, p.release ? 10 : 6, p.release ? 10 : 6, side < 0 ? ice : fire);
    }
    ctx = part(ctx, layers, "chest");
    shape(ctx, [[42, 51 + b], [58, 47 + b], [74, 56 + b], [70, 79 + b], [60, 93], [48, 87], [37, 72]], cloud);
    shape(ctx, [[55, 54 + b], [65, 57 + b], [58, 67 + b], [66, 66 + b], [51, 87 + b], [55, 72 + b], [48, 72 + b]], ["#fff8d8", "#ffe088", "#b89860"]);
    ctx = part(ctx, layers, "head");
    shape(ctx, [[45, 27 + b], [57, 23 + b], [68, 29 + b], [68, 43 + b], [58, 54 + b], [47, 47 + b], [41, 36 + b]], ["#c8d8e8", "#7888b8", "#384868", "#202038"]);
    shape(ctx, [[45, 34 + b], [56, 39 + b], [65, 33 + b], [61, 47 + b], [53, 48 + b]], ["#484878", "#181828"]);
    if (state !== "defeat") { pr(ctx, 46, 36 + b, 6, 2, "#a8f0f8"); pr(ctx, 59, 35 + b, 6, 2, "#ffe088"); }
    thread(ctx, [[40, 24 + b], [46, 14 + b], [65, 14 + b], [73, 23 + b]], 2, [rage ? "#ffe8b8" : "#8898c8"]);
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI * 2 / 3 + ph * Math.PI / 18;
      const x = 56 + Math.round(Math.cos(a) * 24), y = 17 + Math.round(Math.sin(a) * 10);
      rune(ctx, x, y, ["#a8e8f8", "#ffd878", "#c8a0f0"][i], 4);
    }
    if (rage) {
      for (let i = 0; i < 3; i++) thread(ctx, [[32 + i * 24, 35], [27 + i * 24, 45], [35 + i * 24, 44], [29 + i * 24, 57]], 2, ["#fff0b8", "#c8a0e0"]);
      shape(ctx, [[50, 27 + b], [52, 17 + b], [56, 23 + b], [60, 16 + b], [64, 28 + b]], ["#f8e8c0", "#b098d0"]);
    }
    if (p.release) for (const side of [-1, 1]) thread(ctx, [[56 + side * 38, 57], [56 + side * 47, 65], [56 + side * 45, 83]], 3, [side < 0 ? "#c8f8f8" : "#ffe0a0"]);
  }

  function paintPest(ctx, state, ph, rage, layers) {
    const p = pose(state, ph);
    const shell = rage ? ["#f0c0d0", "#b86898", "#603860", "#281830"] : ["#c8d890", "#80a060", "#486050", "#202838"];
    const membrane = rage ? ["#d8b0d8", "#885888", "#483050", "#281830"] : ["#b8c8a0", "#708878", "#405858", "#283038"];
    const glow = rage ? "#ff88c0" : "#d8f898";
    const spread = rage ? 5 : 0;
    for (const side of [-1, 1]) {
      ctx = part(ctx, layers, side < 0 ? "wingL" : "wingR");
      const wing = [[56 + side * 10, 55], [56 + side * (43 + spread), 29 + p.sway], [56 + side * (47 + spread), 66], [56 + side * 35, 95], [56 + side * 20, 81]];
      shape(ctx, wing, membrane);
      for (let i = 0; i < 4; i++) thread(ctx, [[56 + side * 13, 56], [56 + side * (39 + spread - i * 3), 40 + i * 14 + p.sway]], 1, ["#b0b898", "#384848"]);
      ctx = part(ctx, layers, "legs");
      thread(ctx, [[56 + side * 17, 77], [56 + side * 38, 93 - p.stride], [56 + side * 29, 122], [56 + side * 44, 130]], 7, shell);
      thread(ctx, [[56 + side * 16, 89], [56 + side * 24, 106 + p.stride], [56 + side * 17, 130]], 6, shell);
      thread(ctx, [[56 + side * 18, 59], [56 + side * 36, 63 - p.lift], [56 + side * 42, 84 - p.lift], [56 + side * 32, 90 - p.lift]], 7, shell);
      for (let i = 0; i < 3; i++) shape(ctx, [[56 + side * 33, 69 + i * 6 - p.lift], [56 + side * 44, 65 + i * 6 - p.lift], [56 + side * 37, 75 + i * 6 - p.lift]], ["#e0d0a8", "#908060", "#483848"]);
    }
    ctx = part(ctx, layers, "chest");
    oval(ctx, 56, 89, 17, 28, shell);
    for (let i = 0; i < 5; i++) shape(ctx, [[40 + i, 72 + i * 8], [55, 77 + i * 8], [72 - i, 71 + i * 8], [67 - i, 80 + i * 8], [55, 84 + i * 8], [44 + i, 79 + i * 8]], shell);
    thread(ctx, [[56, 108], [61, 118], [57, 131], [50, 134]], 5, ["#d0c0a0", "#706078", "#302030"]);
    shape(ctx, [[42, 48 + p.bob], [56, 43 + p.bob], [72, 50 + p.bob], [74, 69], [61, 82], [48, 76], [37, 61]], shell);
    oval(ctx, 56, 62 + p.bob, rage ? 9 : 7, rage ? 12 : 9, ["#f0f8c0", glow, "#809850", "#384838"]);
    for (let i = 0; i < 7; i++) rune(ctx, 56 + Math.round(Math.cos(i * 0.9 + ph * 0.15) * 12), 62 + Math.round(Math.sin(i * 0.9 + ph * 0.15) * 13), glow, 1);
    ctx = part(ctx, layers, "head");
    shape(ctx, [[43, 29 + p.bob], [53, 23 + p.bob], [66, 26 + p.bob], [73, 39 + p.bob], [67, 51 + p.bob], [56, 58 + p.bob], [43, 49 + p.bob], [38, 38 + p.bob]], shell);
    for (const side of [-1, 1]) {
      ctx = part(ctx, layers, "head");
      thread(ctx, [[56 + side * 10, 30], [56 + side * 18, 19 + p.sway], [56 + side * 15, 7], [56 + side * 24, 4]], 3, [glow, "#607850", "#283038"]);
      oval(ctx, 56 + side * 10, 38 + p.bob, 6, 8, ["#ffb0b8", "#c85078", "#703850"]);
      for (let iy = 0; iy < 3; iy++) for (let ix = 0; ix < 2; ix++) pr(ctx, 56 + side * 10 - 3 + ix * 4 + (iy % 2), 33 + iy * 4 + p.bob, 1, 2, state === "defeat" ? "#685060" : "#ffe0b8");
      ctx = part(ctx, layers, "jaw");
      const jaw = (rage ? 3 : 0) + (ph % 4 < 2 ? 1 : 0);
      thread(ctx, [[56 + side * 11, 46], [56 + side * (15 + jaw), 56], [56 + side * 5, 61]], 4, ["#e0d8b0", "#a89888", "#483848"]);
      if (rage) { oval(ctx, 56 + side * 20, 68, 5, 6, ["#e8c8a0", "#b86898", "#603850"]); rune(ctx, 56 + side * 20, 67, glow, 2); }
    }
    ctx = part(ctx, layers, "head");
    shape(ctx, [[49, 29], [51, 11], [57, 20], [62, 9], [65, 29]], rage ? ["#f8c0d8", "#c85898", "#582848"] : ["#d8d8a0", "#889858", "#384838"]);
    if (state === "cast") for (let i = 0; i < 5; i++) {
      const a = i * 1.26 + ph * 0.2;
      oval(ctx, 56 + Math.round(Math.cos(a) * (p.release ? 36 : 21)), 64 + Math.round(Math.sin(a) * (p.release ? 29 : 17)), 3, 3, ["#f0f8c0", glow, "#687850"]);
    }
  }

  function makeBuf(w, h) {
    if (typeof document === "undefined" || !document.createElement) return null;
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = false;
    return { canvas, ctx };
  }

  function part(ctx, layers, name) {
    if (!layers) return ctx;
    if (!layers.has(name)) {
      const buf = makeBuf(BW, BH);
      if (!buf) return ctx;
      layers.set(name, buf);
    }
    return layers.get(name).ctx;
  }

  function pixelRing(ctx, x, y, radius, color, alpha) {
    ctx.globalAlpha = alpha;
    for (let i = 0; i < 40; i++) {
      const a = i * Math.PI / 20;
      pr(ctx, x + Math.cos(a) * radius, y + Math.sin(a) * radius * 0.45, 2, 2, color);
    }
    ctx.globalAlpha = 1;
  }

  function cachePut(cache, key, value) {
    if (cache.has(key)) cache.delete(key);
    else if (cache.size >= 96) cache.delete(cache.keys().next().value);
    cache.set(key, value);
  }

  function applyBossArtUpgrade(Engine) {
    if (global.__HF_BOSS_ART_APPLIED__) return;
    const proto = Engine.prototype;
    const destroy = proto.destroy;
    const loadRoom = proto.loadRoom, menu = proto.returnToMainMenu;
    proto._initBossArtCache = function () {
      if (!this._bossSpriteCache) this._bossSpriteCache = new Map();
      if (!this._bossArtMotion) this._bossArtMotion = new Map();
    };

    proto._renderPixelBoss = function (ctx, bossKey, painter, x, y, width, height, state, frameCount, facingRight) {
      this._initBossArtCache();
      let effective = state || "idle";
      if (effective === "attack") effective = "cast";
      if (effective === "idle" && this.gameState !== "MAIN_MENU") {
        if (this.bossDefeatAnim > 0) effective = "defeat";
        else if (this.bossHitTimer > 0) effective = "hit";
        else if (this.bossCastTimer > 0) effective = "cast";
      }
      if (!["idle", "run", "cast", "hit", "defeat"].includes(effective)) effective = "idle";
      const frame = Number.isFinite(frameCount) ? frameCount : 0;
      const now = global.performance ? global.performance.now() : Date.now();
      const reduced = global.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      const decorative = !reduced && this.settings?.particles !== false;
      let clock = this._bossArtClock;
      if (!clock) clock = this._bossArtClock = { last: now, time: 0 };
      const paused = Math.max(0, Math.min(now, this._hitStopUntil || 0) - Math.max(clock.last, this._hitStopAt ?? now));
      if (!document.hidden) clock.time += Math.max(0, Math.min(100, now - clock.last - paused)) / 1000;
      clock.last = now;
      const time = clock.time;
      const t = reduced ? 0 : time;
      const timer = effective === "hit" ? this.bossHitTimer || 0 : effective === "cast" ? this.bossCastTimer || 0 : effective === "defeat" ? this.bossDefeatAnim || 0 : 0;
      let motion = this._bossArtMotion.get(bossKey);
      if (!motion || motion.state !== effective || frame < motion.lastFrame || timer > motion.lastTimer + 1) {
        motion = { state: effective, start: frame, duration: timer > 0 ? timer : effective === "hit" ? 24 : 36, lastTimer: timer, lastFrame: frame, startTime: time };
        this._bossArtMotion.set(bossKey, motion);
      }
      motion.lastFrame = frame; motion.lastTimer = timer;
      const elapsed = Math.max(timer > 0 ? motion.duration - timer : Math.max(0, frame - motion.start), (time - motion.startTime) * 60);
      const phase = effective === "idle" ? 0 : effective === "run" ? Math.floor(frame / 4) % 12 : Math.min(11, Math.max(0, Math.floor(elapsed / motion.duration * 12)));
      const rage = this.gameState !== "MAIN_MENU" && effective !== "defeat" && !!(this._bossEnraged || (this.isBossBattleMode && Number.isFinite(this.bossHp) && this.bossHp <= 40));
      const key = `${bossKey}|${effective}|${phase}|${rage ? 2 : 1}`;
      let sprite = this._bossSpriteCache.get(key);
      if (sprite) { this._bossSpriteCache.delete(key); this._bossSpriteCache.set(key, sprite); }
      else {
        const buf = makeBuf(BW, BH);
        if (buf) {
          const layers = effective === "defeat" || effective === "hit" ? null : new Map();
          painter(buf.ctx, effective, phase, rage, layers);
          if (effective === "hit" && phase < 4 && phase % 2 === 0) {
            buf.ctx.globalCompositeOperation = "source-atop";
            pr(buf.ctx, 0, 0, BW, BH, "#f8f0e8");
            buf.ctx.globalCompositeOperation = "source-over";
          }
          if (effective === "defeat") {
            const collapse = makeBuf(BW, BH);
            if (collapse) {
              const h = Math.max(12, BH - 4 - Math.round(phase / 11 * 112));
              collapse.ctx.drawImage(buf.canvas, 0, 0, BW, BH, Math.round(phase / 4), BH - h - 3, BW - Math.round(phase / 2), h);
              buf.ctx.clearRect(0, 0, BW, BH);
              buf.ctx.drawImage(collapse.canvas, 0, 0);
              for (let i = 0; i < Math.min(12, phase * 2); i++) pr(buf.ctx, 12 + (i * 19 % 88), 131 - (i * 11 + phase * 3) % Math.max(1, 45 - phase * 3), 2, 2, ["#b0a0c0", "#687060", "#c8b080"][i % 3]);
            }
          }
          if (!layers && typeof global.HFquantizeAndOutlineBuffer === "function") global.HFquantizeAndOutlineBuffer(buf);
          if (layers) {
            const order = bossKey === "overlord" ? ["base", "wingL", "wingR", "legs", "chest", "head", "jaw"] : [...layers.keys()];
            sprite = { parts: [] };
            for (const name of order) {
              const layer = layers.get(name);
              if (!layer) continue;
              if (typeof global.HFquantizeAndOutlineBuffer === "function") global.HFquantizeAndOutlineBuffer(layer);
              sprite.parts.push({ name, canvas: layer.canvas });
            }
          } else sprite = { canvas: buf.canvas };
          cachePut(this._bossSpriteCache, key, sprite);
        }
      }
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(x + width / 2, y + height);
      if (!facingRight) ctx.scale(-1, 1);
      const drawW = Math.max(1, Math.round(width * 4 / 3)), drawH = Math.max(1, Math.round(height * 10 / 9));
      const progress = Math.min(1, elapsed / motion.duration);
      const recoil = effective === "hit" && !reduced ? -7 * Math.sin(progress * Math.PI * 3) * Math.exp(-progress * 5) : 0;
      const bob = effective === "defeat" || reduced ? 0 : Math.sin(t * 2.1) * (rage ? 3.5 : 2.5);
      ctx.translate(recoil * drawW / BW, bob);
      if (sprite && ctx.drawImage) {
        const unitX = drawW / BW, unitY = drawH / BH;
        if (decorative && effective !== "defeat") {
          const glow = rage ? "#ffb07a" : bossKey === "flora" ? "#e8a0d8" : bossKey === "overlord" ? "#c7e88d" : "#b9c8f0";
          const aura = 17 + Math.sin(t * 4) * 2;
          pixelRing(ctx, 0, -drawH * 0.53, aura * unitX, glow, 0.25 + Math.sin(t * 7) * 0.08);
          if (effective === "hit" || effective === "cast" && progress > 0.62) {
            const wave = effective === "hit" ? progress : (progress - 0.62) / 0.38;
            pixelRing(ctx, 0, -drawH * 0.08, (12 + wave * 63) * unitX, glow, Math.max(0, (1 - wave) * 0.65));
          }
        }
        if (sprite.parts) for (const layer of sprite.parts) {
          let dx = 0, dy = 0, sx = 1, sy = 1;
          if (!reduced) {
            if (layer.name === "chest") { sx += Math.sin(t * 2.8) * 0.018; sy += Math.sin(t * 2.8) * 0.012; }
            if (layer.name === "head") dy = Math.sin(t * 2.8 + 0.5) * 0.7;
            if (layer.name === "book") { dx = Math.sin(t * 1.7) * 1.3; dy = Math.sin(t * 2.4 + 1) * 2.6; }
            if (layer.name.startsWith("tendril") || layer.name === "arms") {
              const side = layer.name === "tendrilL" ? -1 : 1;
              dx = Math.sin(t * 2 + side) * 1.4; dy = Math.sin(t * 2.3 + side) * 1.2;
            }
            if (layer.name === "elements") { sx += Math.sin(t * 3.1) * 0.025; dy = Math.sin(t * 2 + 1) * 1.5; }
            if (layer.name === "base" && bossKey === "season") { dx = Math.sin(t * 4) * 1.7; sx += Math.sin(t * 3) * 0.035; }
            if (layer.name.startsWith("wing")) { sx = 0.92 + Math.sin(t * 9 + (layer.name === "wingL" ? 0 : 0.4)) * 0.08; dy = Math.sin(t * 9) * 0.7; }
            if (layer.name === "jaw") { sx = 1 + (1 + Math.sin(t * 4.8)) * 0.035; dy = Math.sin(t * 4.8) * 0.6; }
          }
          ctx.save();
          ctx.translate(dx * unitX, -drawH / 2 + dy * unitY);
          ctx.scale(sx, sy);
          ctx.drawImage(layer.canvas, -Math.round(drawW / 2), -Math.round(drawH / 2), drawW, drawH);
          ctx.restore();
        }
        else ctx.drawImage(sprite.canvas, -Math.round(drawW / 2), -drawH, drawW, drawH);
        if (decorative && effective !== "defeat") {
          ctx.globalAlpha = 0.5 + Math.sin(t * 8.4) * 0.25;
          for (const side of [-1, 1]) pr(ctx, side * (bossKey === "season" ? 7 : 10) * unitX, -drawH + (bossKey === "season" ? 36 : 39) * unitY, Math.max(1, unitX), Math.max(1, unitY), rage ? "#fff0b0" : "#f8d8e8");
          ctx.globalAlpha = 1;
        }
      }
      else {
        ctx.scale(drawW / BW, drawH / BH);
        ctx.translate(-BW / 2, -BH);
        painter(ctx, effective, phase, rage);
      }
      ctx.restore();
    };

    proto.drawDemonSprite = function (ctx, x, y, w, h, state, frame, facing) { return this._renderPixelBoss(ctx, "demon", paintDemon, x, y, w, h, state, frame, facing); };
    proto.drawFloraArchfiendSprite = function (ctx, x, y, w, h, state, frame, facing) { return this._renderPixelBoss(ctx, "flora", paintFlora, x, y, w, h, state, frame, facing); };
    proto.drawSeasonArchfiendSprite = function (ctx, x, y, w, h, state, frame, facing) { return this._renderPixelBoss(ctx, "season", paintStorm, x, y, w, h, state, frame, facing); };
    proto.drawOverlordFinalBossSprite = function (ctx, x, y, w, h, state, frame, facing) { return this._renderPixelBoss(ctx, "overlord", paintPest, x, y, w, h, state, frame, facing); };
    proto.loadRoom = function () {
      this._bossArtClock = null;
      if (this._bossArtMotion) this._bossArtMotion.clear();
      return typeof loadRoom === "function" ? loadRoom.apply(this, arguments) : undefined;
    };
    proto.returnToMainMenu = function () {
      this._bossArtClock = null;
      if (this._bossArtMotion) this._bossArtMotion.clear();
      return typeof menu === "function" ? menu.apply(this, arguments) : undefined;
    };
    proto.destroy = function () {
      this._bossArtClock = null;
      if (this._bossSpriteCache) this._bossSpriteCache.clear();
      if (this._bossArtMotion) this._bossArtMotion.clear();
      return typeof destroy === "function" ? destroy.apply(this, arguments) : undefined;
    };
    if (global.gameEngine instanceof Engine) { global.gameEngine._initBossArtCache(); global.gameEngine._bossSpriteCache.clear(); }
    global.__HF_BOSS_ART_APPLIED__ = true;
  }

  (function wait() {
    if (global.TerraQuestSuperEngine && global.__HF_GRAPHICS_UPGRADE_APPLIED__) applyBossArtUpgrade(global.TerraQuestSuperEngine);
    else if (typeof global.setTimeout === "function") global.setTimeout(wait, 20);
  })();
})(typeof window !== "undefined" ? window : globalThis);
