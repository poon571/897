(function (global) {
  "use strict";
  if (global.HFFieldLabs) return;

  // Actions are shared by canvas hitboxes and ordinary keyboard-accessible buttons.
  const help = {
    calendar: "เลือกพืช แล้วแตะฤดูที่เหมาะกับพืชนั้น จับคู่ให้ครบทั้ง 3 ฤดู",
    drain: "แตะแปลงราบเพื่อยกดินให้พ้นน้ำ เปิดร่องให้ไหลต่อกันไปทางขวา แล้วสำรวจดินหลังฝน",
    land: "เลือกประเภทที่ดินแล้วระบายลงผัง 10 ช่อง ช่องละ 10% ตามสัดส่วน 30 • 30 • 30 • 10",
    tank: "แยกฝนแรก ติดตะแกรงและฝาถัง แล้วหมุนข้อต่อทั้ง 5 ให้สายน้ำไหลถึงถัง",
    damage: "ตรวจรอยบนใบทีละตัวอย่าง เลือกสาเหตุที่สอดคล้องกับร่องรอยมากที่สุด",
    predators: "สำรวจแปลงก่อนพ่น ทำเครื่องหมายอนุรักษ์เฉพาะตัวห้ำที่ช่วยกินเพลี้ย",
    traps: "เลือกสีแผ่นกาว แล้วแตะจุดแขวนเหนือยอดเล็กน้อยในแต่ละแปลง"
  };
  const plants = ["แตงโม", "ข้าว", "กะหล่ำ"];
  const seasons = ["ร้อน · แดดจัด", "ฝน · น้ำมาก", "หนาว · อากาศเย็น"];
  const zones = ["สระน้ำ", "นาข้าว", "ไม้ผล", "ที่อยู่อาศัย"];
  const palette = ["#409cc5", "#c1ac53", "#438760", "#ba6854"];
  const pests = ["เพลี้ยอ่อน", "ด้วงเต่าลาย", "ตัวอ่อนช้างปีกใส"];
  const symptoms = ["ขอบใบแหว่ง มีรูทะลุ", "ยอดหงิก มีหยดเหนียว", "คราบดำบนมูลน้ำหวาน"];
  const causes = ["หนอนปากกัด", "แมลงปากดูด", "ราดำ"];
  const equipment = ["แยกฝนแรก", "ติดตะแกรง", "ปิดฝาถัง"];
  const trapColors = ["เหลือง", "ฟ้า"];
  const levels = ["สูงเกินยอดมาก", "เหนือยอดเล็กน้อย", "ใต้พุ่ม"];
  const plots = ["หวี่ขาว", "เพลี้ยไฟ", "เพลี้ยอ่อนมีปีก"];
  const pipes = [0, 1, 3, 0, 0]; // 0 horizontal, elbows 1 left-down and 3 up-right
  function shuffle(items) {
    for (let i = items.length - 1; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }
  function create(scene) {
    if (!help[scene]) return null;
    const lab = { scene, help: help[scene], message: "", selected: -1, slots: [], step: 0 };
    switch (scene) {
      case "calendar": lab.order = shuffle([0, 1, 2]); break;
      case "drain":
        lab.raised = shuffle([false, true, false]);
        lab.open = shuffle([false, false, true]);
        lab.inspected = false;
        break;
      case "land": lab.slots = Array(10).fill(-1); break;
      case "tank": lab.slots = [1, 2, 2, 1, 1]; lab.installed = [false, false, false]; break;
      case "damage": lab.order = shuffle([0, 1, 2]); break;
      case "predators": lab.order = shuffle([1, 2, 0, 0, 1, 0, 2, 0]); break;
      case "traps": lab.slots = Array(3).fill(null); break;
    }
    return lab;
  }

  function act(s, id) {
    s.message = "";
    switch (s.scene) {
      case "calendar":
        if (id < 3) s.selected = s.order[id];
        else if (s.selected < 0) s.message = "เลือกพืชจากด้านบนก่อน";
        else {
          const previous = s.slots.indexOf(s.selected);
          if (previous >= 0) s.slots[previous] = null;
          s.slots[id - 3] = s.selected;
          s.selected = -1;
        }
        break;
      case "drain":
        if (id === 6) {
          const flooded = s.open.lastIndexOf(false);
          s.inspected = flooded < 0 && s.raised.every(Boolean);
          s.message = flooded >= 0 ? `น้ำยังขังถึงแปลง ${flooded + 1} ลองไล่ดูทางออกทางขวา`
            : !s.inspected ? "ยังมีแปลงต่ำ รากอาจจมน้ำเมื่อฝนตกอีกครั้ง"
            : "น้ำระบายออกแล้ว ดินยังชื้น งดรดน้ำเพิ่มได้เลย กดตรวจผลเพื่อจบภารกิจ";
        } else {
          s.inspected = false;
          const row = id < 3 ? s.raised : s.open;
          row[id % 3] = !row[id % 3];
        }
        break;
      case "land":
        if (id < 4) s.selected = id;
        else if (s.selected < 0) s.message = "เลือกประเภทที่ดินก่อน";
        else s.slots[id - 4] = s.selected;
        break;
      case "tank":
        if (id < 3) s.installed[id] = !s.installed[id];
        else {
          const i = id - 3;
          s.slots[i] = (s.slots[i] + 1) % (pipes[i] ? 4 : 2);
        }
        break;
      case "damage":
        if (s.step < 3) {
          if (id === s.order[s.step]) {
            s.step++;
            s.message = s.step === 3 ? "ตรวจครบแล้ว กดตรวจผลเพื่อสรุป" : "ถูกต้อง ลองดูใบถัดไป";
          } else {
            s.message = ["มองหารอยที่เนื้อใบหายไป", "สังเกตยอดหงิกและหยดน้ำหวาน", "แยกคราบที่ขึ้นบนหยดเหนียวออกจากตัวแมลง"][s.order[s.step]];
            return false;
          }
        }
        break;
      case "predators": s.slots[id] = !s.slots[id]; break;
      case "traps":
        if (id < 2) s.selected = id;
        else if (s.selected < 0) s.message = "เลือกแผ่นกาวก่อนแขวน";
        else s.slots[Math.floor((id - 2) / 3)] = { level: (id - 2) % 3, color: s.selected };
        break;
    }
    return true;
  }

  // Return actionable feedback on a failed experiment. Empty text means success.
  function check(s) {
    switch (s.scene) {
      case "calendar": {
        const i = plants.findIndex((_, i) => s.slots[i] !== i);
        return i < 0 ? "" : ["แตงโมชอบแดดและต้องมีน้ำพอ", "ข้าวเหมาะกับฤดูที่มีน้ำมาก", "กะหล่ำเหมาะกับอากาศเย็น"][i];
      }
      case "drain":
        if (!s.raised.every(Boolean)) return "สังเกตระดับราก แปลงราบยังเสี่ยงจมน้ำ";
        if (!s.open.every(Boolean)) return "ร่องด้านล่างต้องต่อกันถึงทางออก น้ำจึงไหลได้ตลอดแนว";
        return s.inspected ? "" : "ตรวจดินหลังฝนก่อนตัดสินใจให้น้ำ";
      case "land": {
        const i = zones.findIndex((_, i) => s.slots.filter(n => n === i).length !== (i === 3 ? 1 : 3));
        return i < 0 ? "" : `ปรับพื้นที่${zones[i]}ให้ได้ ${i === 3 ? 10 : 30}% ของผังตัวอย่าง`;
      }
      case "tank": {
        const missing = s.installed.indexOf(false);
        if (missing >= 0) return equipment[missing] + "ก่อนเก็บน้ำฝน";
        const joint = pipes.findIndex((n, i) => n !== s.slots[i]);
        return joint < 0 ? "" : `น้ำไปไม่ถึงถัง ลองหมุนข้อต่อที่ ${joint + 1}`;
      }
      case "damage": return s.step === 3 ? "" : "ตรวจตัวอย่างให้ครบทั้งสามใบก่อน";
      case "predators":
        if (s.order.some((bug, i) => !bug && s.slots[i])) return "เพลี้ยอ่อนเป็นแมลงปากดูด ยกเลิกเครื่องหมายบนเพลี้ย";
        return s.order.some((bug, i) => bug && !s.slots[i]) ? "ยังมีตัวห้ำอยู่ในแปลง ลองหาด้วงเต่าลายและตัวอ่อนช้างปีกใส" : "";
      case "traps":
        for (let i = 0; i < 3; i++) {
          if (s.slots[i]?.level !== 1) return `แปลง${plots[i]} ควรแขวนเหนือยอดเล็กน้อย`;
          if (s.slots[i].color !== i % 2) return `แปลง${plots[i]} ลองทบทวนสีที่ใช้ติดตามแมลงชนิดนี้`;
        }
        return "";
    }
  }

  const sprites = {
    melon: ["...ggg..","..GGgGG.",".GgGgGgG",".GgGgGgG",".GgGgGgG","..GgGgG.","...ggg.."],
    rice: ["..y..y..",".yy..yy.","..y..y..",".y.GGy..","G..GG..G",".GGGGGG.","...GG...","...gg..."],
    cabbage: ["..GGGG..",".GllGlG.","GGlGlllG","GlGGGllG",".GllGGG.","..gggg.."],
    tree: ["..gggg..",".gGGrgg.","gGrGGGGg","gGGGrGGg",".gggggg.","...bb...","...bb..."],
    house: ["...rr...","..rrrr..",".rrrrrr.","rrrrrrrr",".yyyyyy.",".ybbywy.",".ybbyyy."],
    aphid: [".b...b..","..bbb...","..ggg...",".gGlGg..","bgGGGgb.",".ggggg..","b.....b."],
    beetle: ["...bb...","..bbbb..",".rrbrrr.","rbrbrbrr","rrrbrbrr","rbrbrrrr",".rrbrrr.","..bbbb.."],
    larva: ["..b..b..","...bb...","..yyyy..",".bybyyb.","..yyyy..",".byybyb.","..yyyy..","...bb..."]
  };
  const ink = { b: "#382b32", G: "#90cf52", g: "#24805c", y: "#ffd169", l: "#dcf69a", r: "#ff6751", w: "#aff0ff" };
  const white = "#f5f6de", gold = "#ffda80", mint = "#85efc5";
  function render(ctx, s, tick) {
    const boxes = [];
    const rect = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const label = (x, y, text, color = white, width = 180) => {
      ctx.fillStyle = color;
      ctx.fillText(text, x, y, width);
    };
    function stamp(name, x, y, k = 4) {
      sprites[name].forEach((row, i) => {
        for (let j = 0; j < row.length; j++) if (ink[row[j]]) rect(x + (j - 4) * k, y + i * k, k, k, ink[row[j]]);
      });
    }
    function box(x, y, w, h, name, active = false, fill = "#193647") {
      boxes.push({ x, y, w, h, index: boxes.length, name, active });
      rect(x, y, w, h, active ? gold : "#417783");
      rect(x + 2, y + 2, w - 4, h - 4, active ? "#39504a" : fill);
      if (active) rect(x + 2, y + h - 5, w - 4, 3, gold);
    }
    ctx.font = 'bold 16px "Kanit", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    rect(0, 0, 640, 260, "#0c2331");
    if (s.scene === "calendar") {
      s.order.forEach((crop, i) => {
        const x = 14 + 208 * i;
        box(x, 12, 196, 77, plants[crop], s.selected === crop);
        stamp(["melon", "rice", "cabbage"][crop], x + 98, 21, 5);
        label(x + 98, 72, plants[crop]);
      });
      seasons.forEach((season, i) => {
        const x = 14 + 208 * i, crop = s.slots[i];
        box(x, 107, 196, 140, season + " " + (plants[crop] || "ว่าง"), false, ["#714334", "#245076", "#38526b"][i]);
        label(x + 98, 132, season, gold);
        rect(x + 10, 199, 176, 38, "#503c39");
        rect(x + 10, 197, 176, 5, "#92bc68");
        if (crop != null) {
          for (const dx of [47, 98, 149]) stamp(["melon", "rice", "cabbage"][crop], x + dx, 158, 5);
        }
        label(x + 98, 221, plants[crop] || "＋ ปลูกที่นี่");
      });
    } else if (s.scene === "drain") {
      // A blocked outlet backs water up across every upstream plot.
      const blocked = s.open.lastIndexOf(false);
      for (let i = 0; i < 3; i++) {
        const x = 12 + i * 208, raised = s.raised[i], water = i <= blocked;
        const y = raised ? 85 : 111;
        const name = `แปลง ${i + 1} · ${raised ? "ยกสูง" : "ราบ"}`;
        box(x, 8, 196, 127, name, raised, "#24415a");
        label(x + 98, 26, name);
        for (let j = 0; j < 11; j++) rect(x + 13 + j * 17, 39 + (tick + j * 23) % 38, 2, 7, "#7ac8e5");
        rect(x + 6, y, 184, 130 - y, "#925333");
        rect(x + 6, y, 184, 5, "#cd9353");
        for (const dx of [48, 98, 148]) {
          stamp("cabbage", x + dx, y - 24, 4);
          rect(x + dx, y, 3, 15, "#f4da93");
        }
        if (water) {
          rect(x + 5, 102, 186, 27, "rgba(55,161,218,.82)");
          rect(x + 5, 102, 186, 3, "#9ce4fa");
        }
      }
      s.open.forEach((open, i) => {
        const x = 12 + i * 208;
        const name = `ร่อง ${i + 1} · ${open ? "เปิด" : "ปิด"}`;
        box(x, 142, 196, 60, name, open);
        label(x + 98, 159, name, open ? mint : gold);
        rect(x + 3, 174, 190, 19, i <= blocked ? "#238ac8" : "#14698a");
        if (!open) rect(x + 156, 171, 18, 25, "#d68354");
        else if (i > blocked) for (let j = 0; j < 3; j++) label(x + 15 + (tick * 2 + j * 56) % 168, 183, "→");
      });
      box(12, 211, 616, 40, "ตรวจดินหลังฝน", s.inspected);
      label(320, 232, s.inspected ? "ดินยังชื้น • งดให้น้ำเพิ่ม" : "ตรวจดินหลังฝน", gold, 560);
    } else if (s.scene === "land") {
      zones.forEach((name, i) => {
        const x = 12 + 155 * i;
        box(x, 12, 150, 50, name, s.selected === i);
        rect(x + 9, 28, 14, 14, palette[i]);
        label(x + 84, 38, name + " " + s.slots.filter(n => n === i).length * 10 + "%", white, 120);
      });
      s.slots.forEach((n, i) => {
        const x = 12 + (i % 5) * 124, y = 77 + Math.floor(i / 5) * 88;
        box(x, y, 118, 82, `ช่อง ${i + 1} ${zones[n] || "ว่าง"}`, false, palette[n] || "#43383b");
        if (n < 0) label(x + 59, y + 42, "＋ " + (i + 1));
        else if (n === 0) {
          for (let j = 0; j < 6; j++) rect(x + 13 + (j * 43 + Math.floor(tick / 6)) % 75, y + 14 + 10 * j, 16, 3, "#9ae1ea");
        } else stamp(["", "rice", "tree", "house"][n], x + 59, y + 15, 7);
      });
    }
    else if (s.scene === "tank") {
      equipment.forEach((name, i) => {
        box(14 + i * 208, 8, 196, 42, name, s.installed[i]);
        label(112 + i * 208, 30, (s.installed[i] ? "✓ " : "＋ ") + name);
      });
      const points = [[99, 100], [199, 100], [199, 199], [299, 199], [399, 199]];
      const north = [0, -1], east = [1, 0], south = [0, 1], west = [-1, 0];
      const shapes = [[west, east], [west, south], [west, north], [east, north], [east, south]];
      let flowing = s.installed[0] && s.installed[1];
      rect(8, 94, 54, 12, flowing ? "#64dbfc" : "#ad9074");
      const connected = (end) => flowing && pipes.slice(0, end).every((p, i) => p === s.slots[i]) ? "#65d7ff" : "#526c82";
      rect(141, 94, 18, 12, connected(1));
      rect(193, 140, 12, 22, connected(2));
      rect(241, 193, 16, 12, connected(3));
      rect(341, 193, 16, 12, connected(4));
      rect(441, 193, 39, 12, connected(5));
      points.forEach(([x, y], i) => {
        const shape = pipes[i] ? [4, 1, 2, 3][s.slots[i]] : s.slots[i] ? -1 : 0;
        const arms = shape < 0 ? [north, south] : shapes[shape];
        flowing = flowing && s.slots[i] === pipes[i];
        const glyph = shape < 0 ? "│" : ["─", "┐", "┘", "└", "┌"][shape];
        box(x - 42, y - 42, 84, 84, `ท่อ ${i + 1} ${glyph}`, flowing);
        for (const [dx, dy] of arms) {
          for (let p = 0; p <= 42; p += 3) {
            rect(x + dx * p - 6, y + dy * p - 6, 12, 12, flowing ? "#65d7ff" : "#91a6b6");
          }
        }
        rect(x - 12, y - 12, 24, 24, "#142437");
        label(x, y + 1, i + 1);
      });
      label(358, 87, "แตะท่อเพื่อหมุน", mint);
      label(358, 116, "เรียงจาก 1 ถึง 5", white);
      rect(477, 101, 139, 137, "#506572");
      rect(488, 114, 117, 112, "#142e46");
      if (flowing) rect(488, 139, 117, 87, "#3186b4");
      if (s.installed[2]) rect(468, 92, 157, 14, mint);
      label(546, 176, flowing ? "น้ำเข้าถัง" : "ถังเปล่า");
      for (let i = 0; i < 7; i++) rect(8 + i * 6, 55 + (i * 17 + tick) % 30, 2, 6, "#81e0ff");
    } else if (s.scene === "damage") {
      const sample = s.order[Math.min(s.step, 2)];
      label(158, 28, `ตัวอย่าง ${Math.min(3, s.step + 1)} / 3`, gold);
      for (let row = -7; row <= 7; row++) {
        const width = Math.round(10 * Math.sqrt(1 - row * row / 57));
        for (let col = -width; col <= width; col++) {
          if (sample === 0 && ((col - 7) ** 2 + (row + 4) ** 2 < 17 || (col + 4) ** 2 + (row - 2) ** 2 < 6)) continue;
          const shade = !row || (col + Math.abs(row)) % 5 === 0 ? "#bcda68" : row < 0 ? "#439659" : "#337e54";
          const stain = sample === 2 && Math.abs((col * 7 + row * 9) % 13) < 4 && col > -4 && row < 4;
          rect(152 + col * 10, 121 + row * 10 + (sample === 1 ? Math.round(13 * Math.sin(col)) : 0), 10, 10, stain ? "#292c31" : shade);
        }
      }
      if (sample === 1) for (const x of [100, 145, 211]) rect(x, 152, 8, 10, gold);
      label(158, 227, symptoms[sample], mint, 285);
      causes.forEach((name, i) => {
        box(318, 20 + i * 78, 302, 66, name);
        label(469, 54 + i * 78, name);
      });
    } else if (s.scene === "predators") {
      s.order.forEach((bug, i) => {
        const x = 12 + (i % 4) * 155, y = 12 + Math.floor(i / 4) * 122;
        box(x, y, 149, 114, `${i + 1} ${pests[bug]}`, s.slots[i], "#1b483e");
        rect(x + 21, y + 35, 106, 27, "#448054");
        rect(x + 34, y + 25, 79, 47, "#448054");
        stamp(["aphid", "beetle", "larva"][bug], x + 74 + Math.round(4 * Math.sin(tick / 32 + i)), y + 20, 7);
        label(x + 74, y + 94, pests[bug], white, 133);
        if (s.slots[i]) label(x + 16, y + 18, "✓", gold);
      });
    } else if (s.scene === "traps") {
      const colors = ["#ffdc59", "#55bfff"];
      trapColors.forEach((color, i) => {
        const x = 12 + i * 311;
        box(x, 9, 304, 44, "กาวสี" + color, s.selected === i);
        rect(x + 57, 20, 18, 21, colors[i]);
        label(x + 152, 31, "แผ่นกาวสี" + color);
      });
      plots.forEach((name, i) => {
        const x = 14 + i * 208;
        label(x + 96, 78, name, mint);
        const trap = s.slots[i];
        rect(x + 35, 105, 4, 140, "#849e87");
        stamp("tree", x + 61, 181, 8);
        for (let j = 0; j < 3; j++) {
          const y = 96 + j * 52, chosen = trap?.level === j;
          box(x + 93, y, 100, 44, name + " " + levels[j], chosen);
          label(x + 143, y + 23, ["สูง", "เหนือยอด", "ใต้พุ่ม"][j], white, 90);
          if (chosen) {
            rect(x + 24, y + 7, 27, 30, colors[trap.color]);
            label(x + 37, y + 23, trapColors[trap.color], "#132239", 25);
          } else rect(x + 33, y + 16, 9, 9, "#bbcaba");
        }
      });
    }
    return boxes;
  }
  global.HFFieldLabs = Object.freeze({ create, act, check, render });
})(window);
