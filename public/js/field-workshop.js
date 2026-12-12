(function (global) {
  "use strict";
  if (global.__HF_FIELD_WORKSHOP_APPLIED__) return;

  // The two chapters share a 680 × 260 logical board. Draw scenery on a small
  // pixel grid once, then layer the current puzzle and sharp Thai labels on top.
  const W = 680, H = 260;
  const skyCache = new Map();
  const ink = "#102538", white = "#f7faf1", mint = "#98efbe", gold = "#ffda82";
  const palette = {
    k: "#102a32", d: "#154736", g: "#278354", m: "#63bc53", l: "#b2e464", x: "#e3f8a0",
    r: "#b63848", t: "#f45b48", a: "#ffab62", y: "#ffda65", w: "#ffefd2",
    b: "#693e34", o: "#b7683c", h: "#e99857", p: "#c75486", f: "#ff96b6",
    u: "#8850a9", v: "#cf8fe4", c: "#69d5ed", s: "#2d83bb", j: "#bdf7ff"
  };
  const art = {
    sprout: [
      "..............","........ddddd.","........gllmd.",".ddddd.dgllgd.",".gmlmgdgmmgd..",
      ".dgllmgdggd...","..dggmgdg.....","....dddg......","......dg......","......dg......",
      "...kkbbbbkk...","..khoooohohk..",".kboohboobobk.",".kkkkkkkkkkkk."
    ],
    flower: [
      ".....kk.......","....kwwkk.kk..","..kkkwwykkwyk.",".kwyyyyyywyk..",".kyyyoooyyyyk.",
      "..kyoaaoyyyk..",".kwyyooyyyywk.",".kywykyykyyk..","..kk.dkdk.k...",".....dg..dggd.",
      ".dmlmdgdglmgd.",".dgmmgdgmggd..","...dddgdd.....",".....dg......."
    ],
    leaf: [
      "...dd...dd....","..dlmd.dlmd...",".dglmmgmlmgd..","dgmgmlgmmglgd.","dglgmmggmlmgd.",
      ".dmlglmgmggd..",".dgmmllggmgd..","..dgggmgggd...","....dddddd...."
    ],
    fruit: [
      ".....dg.....","..dg.dm.mgd.","...dgglmgd..","..krtmgmtrk.",".krtttgrttk.",
      "krtawtttttrk","kttattttttrk","krtttttttrrk","krrtttttrrrk",".krrrtrrrrk.","..krrrrrrk..","...kkkkkk..."
    ],
    root: [
      ".....dmd...d","..dmdmgd.dmd","..dglmgdmgd.","...dggmgd...","...koohok...",
      "..kohhyyok..","..koahhhok..",".koahhook...",".koohhok....",".kohhok.....","koohok......","kook........","kk.........."
    ],
    legume: [".........dd.",".......dlmd.","......dmlgd.","....ddmmgd..","...dmlmgd...","..dmllgd....",".dmmmgd.....","dmllgd......","dmmgd.......",".ddd........"],
    water: [".....s.....","....scs....","....scs....","...scccs...","..sccjccs..",".scjjcccss.",".scjccccss.",".scccccsss.",".sscccssss.","..sssssss..","...sssss..."],
    pepper: [".....dg...","....dgmd..","....dgd...","...drtrd..","...rtatr..","...rtttr..","...rtttr..","..rtttr...","..rttr....",".rttr.....","rrr......."],
    mango: ["....ggg...","...dglllgg","..oko.dg..",".oyyyho...","oywyyyho..","oyyyyhho..","oyyyhhho..",".oyyhhho..","..ohhhho..","...oohoo..",".....oo..."],
    grain: ["....kooo...","..koyyyyk..",".koywyyyok.","koyyyhyhok.","khyyhyhyok.","kohyhyhyok.","dgohohohgdd",".dgmhogmgd.",".dgmlmlgd..","..dggggd...","....dd....."],
    seed: ["....bbb..","..bbyyhb.",".bywyyob.","byyhhob..","bhoobb...","bbbb....."],
    pot: ["kkkkkkkkkkkk","khhaaaaaahhk","koooooooooob","bkkkkkkkkkkb",".bhoooohoob.",".bhhhooooob.","..bhooooob..","..booooobb..","..bbbbbbbb.."],
    box: ["kkkkkkkkkkkkkk","khhhahhhahhhhk","kbbbbbbbbbbbbk","khboooooooobhk","khbohhhhhobhak","khboooooooobhk","kbbbbbbbbbbbbk","khhhaahhhaaahk","kkkkkkkkkkkkkk"],
    tree: ["....dddd....","..ddllmmd...","..dmlgmmdd..",".dglmlmmmgd.",".dgmmgmmmgd.","dmmmlggmgggd","dgmmgmggmggd",".dggggdgggd.","..dddddddd..",".....bo.....",".....bo.....","....bboo...."]
  };
  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function stamp(ctx, name, cx, base, scale, colors) {
    const rows = art[name];
    const x = Math.round(cx - rows[0].length * scale / 2), y = Math.round(base - rows.length * scale);
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      for (let j = 0; j < row.length; j++) {
        const key = row[j];
        if (key !== ".") rect(ctx, x + j * scale, y + i * scale, scale, scale, colors?.[key] || palette[key]);
      }
    }
  }
  function cloud(ctx, x, y, color) {
    for (const [dx, dy, w, h] of [[0, 0, 44, 3], [4, -3, 34, 4], [10, -6, 20, 4], [14, -9, 11, 4], [28, -4, 6, 3]]) {
      rect(ctx, x + dx, y + dy, w, h, color);
    }
  }
  function scenery(theme) {
    if (skyCache.has(theme)) return skyCache.get(theme);
    const layer = document.createElement("canvas");
    layer.width = W / 2; layer.height = H / 2;
    const ctx = layer.getContext("2d");
    const night = theme === "night", dusk = theme === "dusk";
    const colors = night ? ["#162543", "#304574", "#6970a3"] : dusk ?
      ["#5f8dba", "#e5a188", "#fff2b1"] : ["#4497c1", "#81d6df", "#ffe7a5"];
    const grad = ctx.createLinearGradient(0, 0, 0, 87);
    colors.forEach((c, i) => grad.addColorStop(i / 2, c));
    rect(ctx, 0, 0, 340, 130, grad);
    for (let y = -11; y <= 11; y++) {
      const dx = Math.round(Math.sqrt(126 - y * y));
      rect(ctx, 284 - dx, 24 + y, 2 * dx, 1, night ? "#dbedfa" : "#fff4ac");
    }
    if (night) {
      for (let i = 0; i < 46; ++i) rect(ctx, i * 47 % 340, 2 + i * 23 % 65, 1, 1, "#f6ebba");
    } else {
      for (const [x, y] of [[-18, 24], [55, 41], [122, 17], [201, 32], [293, 41]]) {
        cloud(ctx, x + 3, y + 2, "#b2e1df");
        cloud(ctx, x, y, "#fff8db");
      }
    }
    for (let x = 0; x < 340; x += 2) {
      const ridge = Math.abs(x % 112 - 56);
      const far = 47 + Math.floor(ridge * .49 + 4 * Math.sin(x / 7));
      rect(ctx, x, far, 2, 50, night ? "#374871" : "#729bb0");
      if (ridge < 11) rect(ctx, x, far, 2, 8 - ridge * .5 + (x % 3), night ? "#7784ad" : "#cfebdd");
      const hill = 69 + 7 * Math.sin(x / 24) + 4 * Math.sin(x / 12);
      rect(ctx, x, hill, 2, 36, night ? "#263f53" : "#448b82");
      rect(ctx, x, hill, 2, 2, night ? "#3b5561" : "#75b998");
    }
    for (let x = 0; x < 340; x += 5) {
      const top = 80 + Math.round(4 * Math.sin(x / 17)) - x * 7 % 9;
      rect(ctx, x, top, 5, 23, "#24645d");
      rect(ctx, x + 1, top - 3, 3, 3, "#387e66");
    }
    for (const [x,y,sz] of [[6,99,3],[23,100,2],[309,100,2],[332,101,3]]) stamp(ctx,"tree",x,y,sz);
    rect(ctx, 0, 92, 340, 38, "#588842");
    rect(ctx, 0, 91, 340, 5, "#a5c852");
    for (let x = 0; x < 340; x += 3) {
      rect(ctx, x, 90 + x % 7, 2, 3, "#90b542");
      rect(ctx, x, 98 + x % 5, 2, 2, "#72a448");
    }
    rect(ctx, 0, 104, 340, 26, "#704337");
    rect(ctx, 0, 104, 340, 3, "#bf794b");
    for (let i = 0; i < 280; i++) rect(ctx, i * 71 % 340, 107 + i * 7 % 23, 1 + i % 3, 2, i % 2 ? "#90553c" : "#5c3934");
    if (night) rect(ctx, 0, 70, 340, 60, "#101d4788");
    skyCache.set(theme, layer);
    return layer;
  }

  function panel(ctx, x, y, w, h, border = "#628696", color = "#102838ee") {
    rect(ctx, x + 3, y + 1, w - 6, h + 2, "#091b29a8");
    rect(ctx, x + 3, y, w - 6, h, border);
    rect(ctx, x, y + 3, w, h - 6, border);
    rect(ctx, x + 4, y + 2, w - 8, h - 4, color);
    rect(ctx, x + 2, y + 4, w - 4, h - 8, color);
  }
  function label(ctx, x, y, value, color = white, size = 16, width = 200) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.font = '500 ' + size + 'px Kanit, Tahoma, sans-serif';
    ctx.fillText(String(value), Math.round(x), Math.round(y), width);
  }
  function tag(ctx, x, y, w, value, color = white, size = 15) {
    panel(ctx, x - w / 2, y - 17, w, 34, color === white ? "#66929a" : color);
    label(ctx, x, y, value, color, size, w - 14);
  }
  function meter(ctx, x, y, w, val, fill) {
    rect(ctx, x, y, w, 10, "#0a1824");
    rect(ctx, x, y, w * Math.max(0, Math.min(1, val)), 10, fill);
  }
  function plant(ctx, x, y, name, color) {
    stamp(ctx, "pot", x, y, 4);
    stamp(ctx, name, x, y - 30, 5, color);
  }
  function line(ctx, x, y, a, b, size, color) {
    const count = Math.max(1, Math.ceil(Math.max(Math.abs(a - x), Math.abs(b - y)) / 3));
    for (let i = 0; i <= count; i++) rect(ctx, x + (a - x) * i / count, y + (b - y) * i / count, size, size, color);
  }

  // Chapter 1 has no canvas input. Keep its diagrams in sync with the controls.
  function soilBoard(ctx, n, s) {
    if (n === 1) {
      const parts = [s.mineral, s.water, s.air, s.organic];
      const colors = ["#f1b05a", "#63c5ff", "#87e7c2", "#e08980"];
      const sum = parts.reduce((a, b) => a + b, 0);
      panel(ctx, 24, 24, 424, 212);
      label(ctx, 114, 55, "สัดส่วนในดิน", white, 21);
      label(ctx, 356, 55, "รวม " + sum + "%", sum === 100 ? mint : gold, 20);
      let pos = 48;
      rect(ctx, pos, 86, 376, 32, "#081824");
      parts.forEach((v, i) => {
        const w = 376 * v / Math.max(100, sum);
        if (w > 0) {
          rect(ctx, pos, 86, w - 2, 32, colors[i]);
          rect(ctx, pos, 86, w - 2, 4, "#ffffff48");
        }
        pos += w;
        const x = 52 + (i % 2) * 186, y = 152 + Math.floor(i / 2) * 42;
        rect(ctx, x, y - 6, 12, 12, colors[i]);
        label(ctx, x + 70, y, ["แร่ธาตุ", "น้ำ", "อากาศ", "อินทรียวัตถุ"][i], white, 16, 96);
        label(ctx, x + 146, y, v + "%", colors[i], 18);
      });
      stamp(ctx, "sprout", 554, 167, 7);
      rect(ctx, 483, 159, 144, 30, "#714334");
      for (let i = 0; i < 19; i++) rect(ctx, 486 + i * 57 % 134, 162 + i * 7 % 23, 5, 3, "#ba7949");
      for (let i = 0; i < 5; i++) line(ctx, 552, 152, 511 + i * 20, 183 - i % 2 * 9, 3, "#e0ba79");
      tag(ctx, 556, 212, 196, "น้ำ + อากาศ  " + (s.water + s.air) + "%", white, 16);
    } else if (n === 2) {
      s.order.forEach((step, i) => {
        const x = 78 + 131 * i, color = step === i ? mint : gold;
        tag(ctx, x, 42, 92, "ขั้น " + (i + 1), color);
        if (step === 1) {
          for (let j = 0; j < 5; j++) rect(ctx, x - 50 + j * 20, 178 - j % 2 * 6, 20, 20, "#985537");
          stamp(ctx, "grain", x, 163, 5);
        } else if (step === 2 || step === 4) {
          const count = step === 2 ? 6 : 3;
          for (let j = 0; j < count; j++) {
            const xx = x - 52 + j * 104 / count, h = step === 4 ? 32 : 14;
            rect(ctx, xx, 188 - h, 96 / count, h + 10, "#9f593a");
            rect(ctx, xx + 3, 184 - h, 78 / count, 6, "#eca55a");
            if (step === 4) stamp(ctx, "sprout", xx + 16, 158, 2);
          }
        } else stamp(ctx, step === 0 ? "leaf" : "box", x, 185, 6);
        tag(ctx, x, 222, 126, ["ถางหญ้า", "ไถดะ", "ไถแปร", "ใส่ปุ๋ย", "ยกร่อง"][step], color, 16);
      });
    } else if (n === 3) {
      s.plots.forEach(({ ph }, i) => {
        const x = 122 + i * 218;
        const selected = s.selectedPlot === i;
        tag(ctx, x, 37, 158, "แปลง " + "ABC"[i] + (selected ? " · เลือกอยู่" : ""), selected ? gold : white);
        stamp(ctx, ph >= 6 && ph <= 7 ? "flower" : "sprout", x, 157, 6);
        panel(ctx, x - 98, 160, 196, 84, selected ? gold : "#7290a5");
        label(ctx, x, 185, "pH " + ph.toFixed(1), ph < 6 || ph > 7 ? gold : mint, 20);
        for (let j = 0; j < 14; j++) rect(ctx, x - 84 + j * 12, 211, 11, 12,
          j < 6 ? "#f39563" : j === 6 ? "#86ee90" : "#83b4f2");
        rect(ctx, x - 86 + Math.max(0, Math.min(14, ph)) * 12, 205, 4, 24, white);
      });
    } else if (n === 4) {
      panel(ctx, 32, 46, 314, 174, "#b2ecff", "#14445d");
      rect(ctx, 39, 83, 300, 128, "#2a7dac");
      rect(ctx, 39, 83, 300, 5, "#8fdfea");
      s.seeds.forEach((seed, i) => {
        const x = 69 + i * 48, y = seed.sinks ? 184 : 99;
        stamp(ctx, "seed", x, y, 4);
        label(ctx, x, y + 15, (seed.picked ? "✓ " : "") + (i + 1), seed.picked ? gold : white);
      });
      tag(ctx, 190, 41, 174, "คัดไว้ " + s.seeds.filter(seed => seed.picked).length + " เมล็ด");
      plant(ctx, 502, 163, "sprout");
      panel(ctx, 373, 170, 274, 70);
      label(ctx, 510, 192, "ชื้น " + s.moisture + "%   ·   " + s.temp + "°C", white, 18);
      label(ctx, 510, 219, { dark: "มืดทึบ", filtered: "แสงรำไร", glare: "แดดจ้า" }[s.light], gold);
    } else if (n === 5) {
      s.plots.forEach((p, i) => {
        const x = 120 + i * 220;
        tag(ctx, x, 39, 152, ["มะเขือเทศ", "ผักใบ", "นาข้าว"][i]);
        for (let j = -1; j <= 1; j++) stamp(ctx, ["fruit","leaf","grain"][i], x + j * 52, 183, 4);
        if (p.value === "basin") rect(ctx, x - 94, 165, 188, 25, "#6dcaf1bb");
        if (p.value === "sprinkler") {
          for (let j = 0; j < 14; j++) rect(ctx, x - 80 + j * 12, 78 + j * 17 % 40, 4, 12, "#2978ab");
        }
        if (p.value === "drip") for (let j = -1; j <= 1; j++) stamp(ctx, "water", x + j * 52, 115, 3);
        tag(ctx, x, 222, 182, { drip: "น้ำหยด", sprinkler: "สปริงเกลอร์", basin: "น้ำขัง" }[p.value] || "เลือกระบบน้ำ", p.value ? mint : gold);
      });
    } else if (n === 6) {
      const selected = s.items.filter(item => item.selected);
      tag(ctx, 167, 44, 228, "เลือกวัสดุแล้ว " + selected.length + " อย่าง");
      for (let i = 0; i < selected.length; i++) stamp(ctx, "leaf", 117 + i % 3 * 50, 134 - Math.floor(i / 3) * 24, 4, i % 2 ? { g:"#b96b32", m:"#db9149", l:"#efbd5c" } : null);
      stamp(ctx, "box", 166, 212, 11);
      panel(ctx, 321, 36, 328, 188);
      label(ctx, 485, 72, "ผู้ช่วยในดิน", gold, 21);
      [s.wormRole, s.mycoRole].forEach((v,i) => {
        label(ctx, 409, 124 + i * 52, ["ไส้เดือน", "ไมคอร์ไรซา"][i]);
        label(ctx, 562, 124 + i * 52, v ? "เลือกแล้ว" : "รอเลือก", v ? mint : gold);
      });
    } else if (n === 7) {
      s.cases.forEach((item, i) => {
        const x = 120 + 220 * i;
        tag(ctx, x, 38, 115, "ต้นที่ " + (i + 1));
        const hues = [["#ece147","#ffed8c","#adae42"], ["#b05ca4","#dc87c5","#6d418e"], ["#c77b3e","#ebb557","#a14c32"]][i];
        plant(ctx, x, 188, "leaf", {m:hues[0],l:hues[1],g:hues[2]});
        tag(ctx, x, 222, 146, item.chosen ? "เลือก " + item.chosen : "รอเลือกธาตุ", item.chosen ? gold : white);
      });
    } else if (n === 8) {
      s.measures.forEach((item,i) => {
        const x = 80 + i * 130;
        tag(ctx, x, 46, 124, ["คลุมดิน", "เผาตอซัง", "หญ้าแฝก", "ไถตามลาด", "ขั้นบันได"][i]);
        if (item.active) {
          if (i === 4 || i === 3) for (let j = 0; j < 4; j++) rect(ctx, x - 54 + j * 27, 110 + 19 * j, 28, 86 - 19 * j, i === 4 ? "#74513a" : "#a8754b");
          else stamp(ctx, ["grain","water","leaf"][i], x, 181, 7, i === 1 ? {s:"#e34c2c",c:"#ff9523",j:"#fdeb74"} : null);
        }
        tag(ctx, x, 221, 92, item.active ? "เปิด" : "ปิด", item.active ? (item.good ? mint : "#ff9786") : white);
      });
    } else if (n === 9) {
      s.seasons.forEach((type, i) => {
        const x = 89 + i * 167;
        tag(ctx, x, 40, 107, "ฤดูที่ " + (i + 1));
        plant(ctx, x, 184, type);
        tag(ctx, x, 220, 150, {leaf:"ผักกินใบ",fruit:"พืชผล",legume:"ตระกูลถั่ว",root:"พืชหัว"}[type], s.seasons.indexOf(type) < i ? gold : white);
      });
    } else if (n === 10) {
      tag(ctx, 340, 44, 433, "คลังเมล็ดพันธุ์     " + s.vaultTemp + "°C    ·    ความชื้น " + s.vaultMoist + "%", white, 18);
      s.crates.forEach((c, i) => {
        const x = 65 + i * 110;
        stamp(ctx, ["grain","fruit","fruit","mango","seed","grain"][i], x, 146, 5, c.good ? null : {t:"#8b583a",r:"#663543",y:"#926845"});
        stamp(ctx, "box", x, 186, 6);
        tag(ctx, x, 220, 100, c.action === "keep" ? "เก็บ" : c.action === "discard" ? "ทิ้ง" : "ลัง " + (i + 1), c.action ? mint : white);
      });
    }
  }

  function gardenBoard(ctx, n, s, tick, hit) {
    function target(x, y, w, title, action, tone = white, size = 16) {
      tag(ctx, x, y, w, title, tone, size);
      hit(x - w / 2, y - 21, w, 42, action);
    }
    const partNames = { root:"ราก", stem:"ลำต้น", leaf:"ใบ", fruit:"ผล", flower:"ดอก" };
    if (n === 1) {
      const slots = [
        ["flower", "รับเรณู", 477, 36, 325, 37], ["leaf", "สร้างอาหาร", 137, 57, 295, 92],
        ["stem", "ลำเลียง", 132, 145, 331, 150], ["fruit", "หุ้มเมล็ด", 540, 127, 398, 120],
        ["root", "ดูดน้ำ", 531, 221, 332, 223]
      ];
      rect(ctx, 326, 42, 11, 163, s.placed.stem ? "#29814b" : "#386455");
      line(ctx, 329, 133, 276, 97, 8, "#388450");
      line(ctx, 329, 92, 397, 86, 8, "#388450");
      for (let i = 0; i < 7; i++) line(ctx, 329, 200, 268 + i * 21, 250 - (i % 2) * 14, 5, s.placed.root ? "#ffdea1" : "#bc9163");
      for (const [key,x,y] of [["flower",330,87], ["leaf",274,117], ["fruit",393,143]]) {
        ctx.globalAlpha = s.placed[key] ? 1 : .45;
        stamp(ctx, key, x, y, 5);
        ctx.globalAlpha = 1;
      }
      for (const [key, text, x, y, xx, yy] of slots) {
        const done = s.placed[key];
        line(ctx, x, y, xx, yy, 3, done ? mint : white);
        rect(ctx, xx - 4, yy - 4, 10, 10, ink);
        rect(ctx, xx - 2, yy - 2, 6, 6, done ? mint : gold);
        target(x,y,172, done ? "✓ " + partNames[key] : text, {slot:key,label:partNames[key]}, done ? mint : white);
      }
    } else if (n === 2) {
      const names = ["ผักกินใบ","ผักกินผล","ผักกินหัว"];
      for (let r = 0; r < 3; r++) {
        const y = 15 + r * 79;
        tag(ctx, 85, y + 34, 132, names[r], s.tool === ["leaf","fruit","root"][r] ? gold : white);
        for (let col = 0; col < 6; col++) {
          const x = 162 + col * 84;
          const v = s.grid[r][col];
          panel(ctx,x,y,78,68,v ? mint : "#f7c98e","#71432f");
          for (let i = 0; i < 9; i++) rect(ctx,x + 7 + i * 17 % 66,y + 8 + i * 19 % 50,4,3,"#905439");
          if (v) stamp(ctx,v,x + 39,y + 57,4);
          else label(ctx,x + 39,y + 34,"+", "#e4b885",26);
          hit(x,y,78,68,{row:r,col});
        }
      }
    } else if (n === 3) {
      for (const [i, zone] of ["full","partial","dark"].entries()) {
        const x = 12 + i * 221;
        panel(ctx,x,12,213,183,[gold,mint,"#87a6bb"][i],["#574831ee","#1b4b46ee","#152b40ee"][i]);
        label(ctx,x + 106,36,["แดดจัด · 6–8 ชม.", "รำไร · 3–4 ชม.","มุมมืด"][i],white,17);
        hit(x,12,213,183,{zone});
        const pots = Object.entries(s.pots).filter(([,p]) => p.zone === zone);
        pots.forEach(([id,p],j) => {
          const large = pots.length <= 2, scale = large ? 4 : 2;
          const px = pots.length === 1 ? x + 106 : x + 56 + j % 2 * 102;
          const py = large ? 141 : 88 + Math.floor(j / 2) * 69;
          stamp(ctx,"pot",px,py,scale);
          stamp(ctx,({tomato:"fruit",chili:"pepper",mint:"leaf",basil:"sprout"})[id],px,py-7*scale,scale);
          label(ctx,px,py+(large ? 23 : 14),clean(p.name),s.selectedPot === id ? gold : white,large ? 17 : 14,94);
        });
      }
      target(340,225,290,s.shadeNet ? "✓ กางสแลนแล้ว" : "กางสแลนบังแดดเที่ยง",{toggleShade:true},s.shadeNet ? mint : gold);
    } else if (n === 4) {
      rect(ctx,295,47,66,173,"#266445");
      rect(ctx,305,61,17,150,"#174463");
      rect(ctx,336,61,15,150,"#783625");
      stamp(ctx,"leaf",297,77,6);
      stamp(ctx,"fruit",358,68,5);
      for (let i = 0; i < 7; i++) line(ctx,330,203,271 + 20 * i,245 - i % 2 * 15,5,"#ffdf94");
      const up = s.xylemDir === "up";
      for (let i = 0; i < 6; i++) {
        const y = (tick * .8 + 22 * i) % 132;
        rect(ctx,309,up ? 200 - y : 68 + y,8,9,"#74e6ff");
        if (s.phloemUp) rect(ctx,340,127 - y / 2,7,7,gold);
        if (s.phloemDown) rect(ctx,340,135 + y / 2,7,7,gold);
      }
      target(139,124,224,"Xylem · น้ำ " + (up ? "ขึ้น ↑" : "ลง ↓"),{target:"xylem"},up ? mint : gold);
      target(525,82,242,"อาหารขึ้นผล · " + (s.phloemUp ? "เปิด" : "ปิด"),{target:"phloemUp"},s.phloemUp ? mint : white);
      target(525,170,242,"อาหารลงราก · " + (s.phloemDown ? "เปิด" : "ปิด"),{target:"phloemDown"},s.phloemDown ? mint : white);
    } else if (n === 5) {
      tag(ctx,169,42,245,["กลางวัน · มีแสง","ลมร้อนแล้ง","กลางคืน"][s.phaseIdx],gold,18);
      const gap = s.stomataOpen ? 25 : 1;
      for (let y = -50; y <= 50; y += 5) {
        const k = 1 - Math.pow(y / 52, 2);
        for (const sign of [-1,1]) {
          const width = 25 + k * 32, x = 168 + sign * (gap * k + 2) - (sign < 0 ? width : 0);
          rect(ctx,x,130 + y,width,5,"#155b3e");
          if (Math.abs(y) < 48) rect(ctx,x+6,130+y,width-12,5,"#82d86c");
        }
      }
      tag(ctx,168,218,236,s.stomataOpen ? "ปากใบเปิด · แตะเพื่อปิด" : "ปากใบปิด · แตะเพื่อเปิด",s.stomataOpen ? mint : white);
      hit(48,68,242,174,{toggleStomata:true});
      panel(ctx,321,47,330,169);
      for (const [i,n] of [s.food,s.moisture].entries()) {
        const y = 85 + 70 * i;
        label(ctx,401,y,i ? "ความชื้น" : "อาหาร",white,18);
        label(ctx,581,y,Math.round(n)+"%",i ? "#78deff" : gold,21);
        meter(ctx,348,y+19,276,n/100,i ? "#64cbff" : gold);
      }
    } else if (n === 6) {
      const wood = "#905832";
      if (s.poleLeft) line(ctx,175,202,234,43,11,wood);
      if (s.poleRight) line(ctx,494,202,436,43,11,wood);
      if (s.crossBeam) rect(ctx,202,54,273,11,"#aa6d3b");
      if (s.netMesh) for (let i = 0; i < 7; i++) {
        rect(ctx,241 + i * 32,63,3,126,white);
        rect(ctx,232 - i * 6,64 + i * 20,210 + i * 12,3,white);
      }
      for (let i = 0; i < 4; i++) stamp(ctx,"leaf",s.guided ? 317 + i % 2 * 37 : 248 + i * 61,s.guided ? 195 - i * 33 : 201,4);
      const steps = [["poleLeft","ปักเสาซ้าย",155,98],["poleRight","ปักเสาขวา",519,98],["crossBeam","มัดคานบน",340,42],["netMesh","ขึงตาข่าย",340,125],["guided","พาเถาไต่",340,221]];
      const next = steps.find(([key])=>!s[key]);
      if (next) target(next[2],next[3],169,"+ " + next[1],{buildStep:next[0]},gold);
      else tag(ctx,340,222,200,"เถาไต่ค้างแล้ว",mint);
    } else if (n === 7) {
      for (let i = -1; i < 4; i++) {
        const x = i < 0 ? 95 : 265 + i * 110;
        const done = i >= 0 && s.flowers[i];
        rect(ctx,x - 4,134,8,68,"#266248");
        stamp(ctx,"leaf",x+14,192,3);
        stamp(ctx,done ? "fruit" : "flower",x,162,5,i < 0 ? null : {y:"#ff9eb9",w:"#ffd9ed",o:"#ffdb59"});
        tag(ctx,x,218,i < 0 ? 169 : 104,i < 0 ? (s.hasPollen ? "มีเรณูแล้ว" : "เกสรตัวผู้") : done ? "ติดผล ✓" : "ดอก " + (i+1),done ? mint : i < 0 ? gold : white);
        hit(x - 50,88,100,151,i < 0 ? {type:"male"} : {type:"female",index:i,fx:x});
      }
      ctx.save();
      ctx.scale(2,2);
      cloud(ctx,s.rainX / 2 - 22,25,"#3b526e");
      cloud(ctx,s.rainX / 2 - 22,21,"#7287a8");
      ctx.restore();
      for (let i=0;i<9;i++) rect(ctx,s.rainX - 36 + i * 9,57 + (tick * 3 + i*19) % 86,3,11,"#287ec0");
    } else if (n === 8) {
      rect(ctx,331,68,18,151,"#754630");
      const spots = [[125,176],[531,118],[195,67],[492,176],[112,232],[561,232],[115,119],[490,67]];
      s.branches.forEach((b,i)=>{
        if (b.cut) return;
        const [x,y] = spots[i];
        const dx = x < 340 ? 94 : -94;
        line(ctx,336,b.y1,x+dx,y,8,b.bad ? "#96503d" : "#305b32");
        stamp(ctx,"leaf",x + dx,y+8,3,b.bad ? {m:"#d48952",l:"#eac169",g:"#ab6040"} : null);
        target(x,y,176,clean(b.label),{branchId:b.id},b.bad ? "#ffc198" : mint,15);
      });
      target(340,23,215,s.tipped ? "เด็ดยอดแล้ว ✓" : "เด็ดยอดอ่อน",{tip:true},s.tipped ? mint : gold);
    } else if (n === 9) {
      line(ctx,120,175,562,74,23,"#995c38");
      stamp(ctx,"leaf",531,102,7);
      stamp(ctx,"leaf",146,185,6);
      for (let i=0;i<4;i++) {
        const color = s.airStep > i ? mint : white;
        tag(ctx,91+166*i,222,152,["ควั่นเปลือก","ขูดเมือก","หุ้มขุย","ห่อและมัด"][i],color);
      }
      if (s.airStep >= 1) rect(ctx,308,113,59,41,"#e9b680");
      if (s.airStep >= 2) rect(ctx,308,120,59,25,"#fae5bc");
      if (s.airStep >= 3) stamp(ctx,"seed",339,162,10,{y:"#7c4e36",w:"#945c40"});
      if (s.airStep >= 4) for (let i=0;i<5;i++) line(ctx,324+i*8,125,312+i*12,174,3,white);
      tag(ctx,340,39,268,s.airStep < 4 ? "แตะกิ่งเพื่อทำขั้นที่ " + (s.airStep+1) : "รากงอกแล้ว ✓",gold);
      hit(250,16,180,171,{nextAirStep:true});
    } else if (n === 10) {
      const names = ["แสงแดด","ท่อลำเลียง","จัดพุ่ม","ผสมเกสร","ขยายพันธุ์"];
      for (let i=0;i<5;i++) {
        const x = 78 + i * 131;
        ctx.globalAlpha = i > s.step ? .5 : 1;
        stamp(ctx,i < s.step ? "tree" : "sprout",x,191,i < s.step ? 9 : 4);
        ctx.globalAlpha = 1;
        tag(ctx,x,219,126,names[i],i < s.step ? mint : i === s.step ? gold : white);
      }
      tag(ctx,340,41,264,"ผ่านวิกฤต " + s.step + " / 5", s.step === 5 ? mint : white,19);
    }
  }

  const clean = text => String(text).replace(/[\p{Extended_Pictographic}\uFE0F\u20E3\u200D]/gu,"")
    .replace(/\(\s*\)/g,"").replace(/\s+([,:])/g,"$1").replace(/\s+/g," ").trim();
  const titles = {
    1:["ปรับส่วนผสม","เรียงลำดับงาน","เลือกแปลงและปรับค่า","ตั้งค่าถาดเพาะ","เลือกระบบน้ำ","เลือกวัสดุและหน้าที่","เลือกธาตุอาหาร","เลือกวิธีดูแลดิน","จัดฤดูปลูก","จัดการคลัง"],
    2:["เลือกชิ้นส่วน","เลือกชนิดผัก","ย้ายกระถาง","สลับทิศทาง","ควบคุมปากใบ","ประกอบโครง","เลือกดอกไม้","ตัดแต่งกิ่ง","ทำและจับคู่","เลือกวิธีแก้ปัญหา"]
  };
  const byId = id => document.getElementById(id);
  function syncMinigameHiDPI(canvas) {
    const bounds = canvas.getBoundingClientRect();
    const scale = Math.max(1, Math.min(3.5, (bounds.width || W) / W * (global.devicePixelRatio || 1)));
    const width = Math.round(W * scale), height = Math.round(H * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  }

  function paint(engine, ch, mg) {
    const n = mg.stageNum;
    const animated = ch === 2 && (n === 5 || n === 7 || (n === 4 && !engine.settings?.reducedMotion));
    const frame = animated ? Math.floor(mg.tick / 2) : 0;
    if (!mg.paintDirty && mg.paintFrame === frame && mg.large === engine._mgExpanded) return;
    const canvas = byId("ch" + ch + "-mg-canvas");
    if (!canvas?.getBoundingClientRect || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (mg.paintDirty || mg.large !== engine._mgExpanded || mg.paintFrame === undefined) syncMinigameHiDPI(canvas);
    mg.paintDirty = false;
    mg.paintFrame = frame;
    mg.large = engine._mgExpanded;
    ctx.save();
    ctx.setTransform(canvas.width / W,0,0,canvas.height / H,0,0);
    ctx.imageSmoothingEnabled = false;
    const s = mg.state;
    const theme = ch === 2 && n === 5 ? ["day","dusk","night"][s.phaseIdx] :
      ch === 1 && s.time === "night" ? "night" : ch === 1 && (n === 2 || n === 10) ? "dusk" : "day";
    ctx.drawImage(scenery(theme),0,0,W,H);
    if (ch === 1) soilBoard(ctx,n,s);
    else {
      const boxes = [];
      gardenBoard(ctx,n,s,mg.tick,(x,y,w,h,action) => {
        boxes.push({x,y,w,h,onClick:()=>engine.applyCh2CanvasAction(action)});
      });
      mg.hitboxes = boxes;
    }
    ctx.restore();
  }

  function describeControls(ws, ch, mg) {
    const s = mg.state, n = mg.stageNum;
    const short = (btn, text) => {
      btn.title = clean(btn.textContent);
      btn.textContent = text;
    };
    for (const el of ws.querySelectorAll("button,.ch1-mg-card-title,.ch1-mg-card-sub,.ch1-mg-step-text,.ch2-mg-card > div:first-child")) {
      // Keep the original controls, event handlers and data attributes intact.
      if (!el.childElementCount) el.textContent = clean(el.textContent);
    }
    const all = (sel, fn) => ws.querySelectorAll(sel).forEach(fn);
    if (ch === 1) {
      if (n === 1) all("[data-comp]", el => {
        const title = el.closest(".ch1-mg-card").querySelector(".ch1-mg-card-title");
        el.setAttribute("aria-label",title.textContent + " " + el.textContent);
      });
      if (n === 2) all("[data-move]",el=>el.setAttribute("aria-label","เลื่อนขั้นที่ " + (Number(el.dataset.move)+1) + (el.dataset.dir === "1" ? " ลง" : " ขึ้น")));
      if (n === 3) all("[data-select-plot]",(el,i) => {
        el.setAttribute("role","button");
        el.tabIndex = 0;
        el.setAttribute("aria-pressed",String(s.selectedPlot === i));
        el.onkeydown = event => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault(); event.stopPropagation(); el.click();
          }
        };
        short(el.querySelector(".ch1-mg-card-sub"),s.selectedPlot === i ? "เลือกอยู่" : "แตะเพื่อเลือก");
      });
      if (n === 4) {
        all(".ch1-mg-card-title",(el,i)=>short(el,i ? "2  ตั้งสภาพโรงเรือน" : "1  เลือกเมล็ดจม 3 เมล็ด"));
        short(ws.querySelector('[data-light="filtered"]'),"แสงรำไร");
        all("[data-seed-id]",(el,i)=>short(el,"#" + (i+1) + (s.seeds[i].sinks ? " จมก้น" : " ลอยผิว")));
      }
      if (n === 5) {
        short(ws.querySelector(".ch1-mg-card-title"),"ช่วงเวลารดน้ำ");
        all("[data-time]",el=>short(el,el.textContent.split(" (")[0]));
        all("[data-plot]",el=>short(el,({drip:"น้ำหยด",sprinkler:"สปริงเกลอร์",basin:"ขังน้ำ"})[el.dataset.sys]));
      }
      if (n === 7) all("[data-nu]",el=>short(el,el.textContent.split(" (")[0]));
      if (n === 8) all("[data-measure]",(el,i)=>{
        const item = s.measures[i];
        el.textContent = clean(item.label);
        el.setAttribute("aria-pressed",String(item.active));
      });
      if (n === 9) {
        all("[data-cycle-season]",el=>short(el,"สลับตระกูล ↻"));
        short(ws.querySelector(":scope > .ch1-mg-card .ch1-mg-card-title"),"ช่วงไถกลบพืชปุ๋ยสด");
        all(".ch1-mg-card-sub",el=>short(el,el.textContent.split(" (")[0]));
        all("[data-plow]",el=>short(el,({seedling:"ต้นกล้า",flowering:"ออกดอกเต็มที่",late:"เมล็ดแก่จัด"})[el.dataset.plow]));
      }
      if (n === 10) {
        all(".ch1-mg-card-title",(el,i)=>short(el,i ? "คัดลัง · กดซ้ำเพื่อเปลี่ยนสถานะ" : "เวลาเก็บและคลังเมล็ด"));
        all("[data-crate]",(el,i)=>{
          const item = s.crates[i];
          el.title = clean(item.label);
          const name = ["ข้าวโพดเต่ง","มะเขือเทศช้ำ","มะเขือเทศสด","มะม่วงสวย","เมล็ดขึ้นรา","ข้าวแห้ง"][i];
          el.textContent = name + " · " + (item.action === "keep" ? "เก็บ" : item.action === "discard" ? "ทิ้ง" : "รอตรวจ");
        });
      }
    } else {
      if (n === 3) all("[data-pot]",el=>short(el,clean(s.pots[el.dataset.pot].name)));
      if (n === 5) all('[data-st="next"]',el=>short(el,"สลับช่วงเวลาถัดไป →"));
      if (n === 7) {
        const male = ws.querySelector("#ch2-p7-male");
        male.classList.toggle("active",s.hasPollen);
        if (s.hasPollen) male.textContent = "✓ พู่กันมีเรณูแล้ว";
      }
      if (n === 9) all("[data-job]",el=>short(el,el.textContent.replace("ทาบกิ่ง/ติดตา","ทาบกิ่ง")));
    }
    all("button.active,button.danger-active,button.danger",el=>el.setAttribute("aria-pressed","true"));
    if (ch === 2) addReadout(ws, mg);
  }

  function addReadout(ws, mg) {
    const { stageNum:n, state:s } = mg;
    const groups = {
      1: () => ["ชิ้นส่วนที่เลือก", [({root:"ราก",stem:"ลำต้น",leaf:"ใบ",flower:"ดอก",fruit:"ผล"})[s.selectedPart]], "แตะหน้าที่ในภาพ หรือเปิดปุ่มวางเพื่อจับคู่"],
      2: () => ["จำนวนต้นในแต่ละแถว",s.grid.map((row,i)=>["บน","กลาง","ล่าง"][i] + "  " + row.filter(Boolean).length + "/2"), "เว้นที่ว่างอย่างน้อยหนึ่งช่องระหว่างต้น"],
      3: () => ["กระถางที่เลือก",[clean(s.pots[s.selectedPot].name)],"แตะโซนในภาพเพื่อย้ายกระถาง หรือใช้ปุ่มย้าย"],
      4: () => ["ทิศทางการลำเลียง",[s.xylemDir==="up"?"น้ำ ↑":"น้ำ ↓",s.phloemUp ? "อาหาร ↑" : "ขึ้น · ปิด",s.phloemDown ? "อาหาร ↓" : "ลง · ปิด"],"กดสวิตช์แต่ละเส้นทางเพื่อเปลี่ยนการไหล"],
      5: () => ["วงจรแสงและลม",["กลางวัน","ลมแล้ง","กลางคืน"],"ช่วงเวลาเปลี่ยนเองได้ กดสลับเพื่อไปช่วงถัดไปทันที"],
      7: () => ["สถานะดอกตัวเมีย",s.flowers.map((set,i)=> (i+1) + (set ? " ✓" : " รอ")), "ถ้าเรณูถูกฝนชะ ให้กลับไปแตะดอกสีทองอีกครั้ง"]
    };
    if (!groups[n]) return;
    const [heading, items, hint] = groups[n]();
    const section = document.createElement("div");
    section.className = "fw-readout";
    const headingEl = document.createElement("strong");
    headingEl.textContent = heading;
    const row = document.createElement("div");
    for (const [i,text] of items.entries()) {
      const span = document.createElement("span");
      span.textContent = text;
      if (items.length === 1 || (n === 5 && s.phaseIdx === i) || (n === 7 && s.flowers[i])) span.className = "on";
      row.appendChild(span);
    }
    const tip = document.createElement("small");
    tip.textContent = hint;
    section.append(headingEl,row,tip);
    ws.appendChild(section);
  }

  function setup(engine, ch, mg, root, ws) {
    const n = mg.stageNum, key = ch + "-" + n;
    const lesson = engine.constructor.LEARNING_GUIDE.lessons[key];
    const canvas = root.querySelector(".fw-canvas canvas");
    root.dataset.stage = key;
    root.querySelector(".fw-stage").textContent = "ด่าน " + key;
    root.querySelector("h2").textContent = lesson.title;
    root.querySelector("h2").title = clean(mg.spec.ribbon);
    root.querySelector(".fw-goal").textContent = lesson.goal;
    root.querySelector(".fw-action-title").textContent = titles[ch][n-1];
    root.querySelector(".fw-track").setAttribute("aria-label", "ด่านที่ " + n + " จาก 10");
    root.querySelectorAll(".fw-track i").forEach((el, i) => {
      el.className = i === n - 1 ? "current" : engine.minigamesCompleted?.["ch"+ch+"_"+(i+1)] ? "cleared" : "";
    });
    const emblem = root.querySelector(".fw-emblem").getContext("2d");
    emblem.clearRect(0,0,24,24);
    stamp(emblem,ch === 1 ? "sprout" : "flower",12,19,1);
    canvas.setAttribute("aria-label",lesson.title + " · " + lesson.goal);
    const detail = root.querySelector(".fw-detail"), more = root.querySelector(".fw-more");
    const brief = full => {
      detail.hidden = !full;
      root.querySelector(".fw-goal").hidden = full;
      more.setAttribute("aria-expanded",String(full));
      more.textContent = full ? "ดูแบบย่อ" : "ดูโจทย์เต็ม";
    };
    brief(false);
    more.onclick = () => brief(detail.hidden);
    if (ch === 1) root.querySelector(".fw-reset").onclick = () => {
      if (!mg.active) return;
      mg.state = mg.spec.initState();
      engine.renderCh1MinigameWorkspace();
      engine.updateCh1MinigameStatus();
      engine.sound?.playCoin();
    };
    const down = root.querySelector(".fw-scroll");
    const scrollHint = () => {
      down.hidden = ws.scrollHeight - ws.scrollTop <= ws.clientHeight + 5;
    };
    ws.onscroll = scrollHint;
    down.onclick = () => ws.scrollBy({top: Math.max(90,ws.clientHeight * .75),behavior:"instant"});
    ws.scrollTop = 0;
    root.querySelector(".fw-scene").scrollTop = 0;
    root.querySelector(".fw-body").scrollTop = 0;
    mg.refreshScroll = scrollHint;
    if (global.ResizeObserver) {
      mg.layoutObserver = new ResizeObserver(() => {
        if (!mg.active) return;
        mg.paintDirty = true;
        scrollHint();
      });
      mg.layoutObserver.observe(canvas);
      mg.layoutObserver.observe(ws);
    }
  }

  function patch(Engine) {
    if (global.__HF_FIELD_WORKSHOP_APPLIED__) return;
    const proto = Engine.prototype;
    const expand = proto.setMinigameExpanded;
    proto.setMinigameExpanded = function (...args) {
      const result = expand.apply(this,args);
      if (typeof document !== "undefined") for (const ch of [1,2]) {
        const button = byId("btn-expand-ch"+ch+"-mg");
        if (button) button.textContent = this._mgExpanded ? "ย่อจอ" : "ขยายจอ";
      }
      return result;
    };
    for (const chapter of [1,2]) {
      const ch = "ch" + chapter;
      const key = ch + "Mg";
      const render = "renderCh"+chapter+"MinigameWorkspace";
      const update = "updateCh"+chapter+"MinigameStatus";
      const draw = "drawCh"+chapter+"MinigameCanvas";
      const originalRender = proto[render], originalUpdate = proto[update];
      proto[render] = function (...args) {
        const ws = byId(ch + "-mg-workspace");
        const root = ws?.closest?.(".fw-modal");
        if (!root || !this[key]) return originalRender.apply(this,args);
        const mg = this[key];
        const scroll = ws.scrollTop;
        const selector = "button,[data-select-plot]";
        const focus = ws.contains(document.activeElement) ? Array.from(ws.querySelectorAll(selector)).indexOf(document.activeElement) : -1;
        const initial = !mg.refreshScroll;
        if (initial) setup(this,chapter,mg,root,ws);
        const result = originalRender.apply(this,args);
        describeControls(ws,chapter,mg);
        if (!initial) ws.scrollTop = scroll;
        if (focus >= 0 && !initial) ws.querySelectorAll(selector)[focus]?.focus({preventScroll:true});
        mg.refreshScroll();
        mg.paintDirty = true;
        return result;
      };
      proto[draw] = function () {
        if (this[key]?.active) paint(this,chapter,this[key]);
      };
      proto[update] = function (...args) {
        const res = originalUpdate.apply(this,args);
        const bar = typeof document !== "undefined" && byId(ch+"-mg-live-status");
        const root = bar?.closest?.(".fw-modal");
        if (root && res?.text) {
          const mg = this[key];
          if (chapter === 2 && mg.stageNum === 5 && mg.displayPhase !== mg.state.phaseIdx) {
            mg.displayPhase = mg.state.phaseIdx;
            root.querySelectorAll(".fw-readout span").forEach((el,i)=>el.classList.toggle("on", i === mg.displayPhase));
          }
          root.dataset.ready = res.ok ? "yes" : "no";
          bar.textContent = clean(res.text);
          root.querySelector(".fw-signal").textContent = res.ok ? "✓" : "i";
        }
        return res;
      };
    }
    for (const method of ["closeCh1Minigame","closeCh2Minigame","openCh1Minigame","openCh2Minigame","showMinigameResult","destroy"]) {
      const original = proto[method];
      proto[method] = function (...args) {
        this.ch1Mg?.layoutObserver?.disconnect();
        this.ch2Mg?.layoutObserver?.disconnect();
        return original.apply(this,args);
      };
    }
    global.__HF_FIELD_WORKSHOP_APPLIED__ = true;
  }
  (function wait() {
    if (global.TerraQuestSuperEngine && global.__HF_LEARNING_GUIDE_APPLIED__) patch(global.TerraQuestSuperEngine);
    else global.setTimeout(wait,20);
  })();
})(typeof window === "undefined" ? globalThis : window);
