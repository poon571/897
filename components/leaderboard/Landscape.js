"use client";

import { useEffect, useRef } from "react";
import styles from "./board.module.css";

// A fixed-height pixel painting. The edges extend at desktop widths rather
// than stretching the buildings. Only the little lights move after painting.
function paint(canvas) {
  const w = Math.max(210, Math.round(canvas.clientWidth / canvas.clientHeight * 180));
  if (!Number.isFinite(w)) return;
  canvas.width = w;
  canvas.height = 180;
  const c = canvas.getContext("2d");
  let seed = 271;
  const random = n => { seed = (seed * 16807) % 2147483647; return Math.floor(seed / 2147483647 * n); };
  const rect = (x, y, width, height, color) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), width, height);
  };
  const disc = (x, y, r, color) => {
    for (let i = -r; i <= r; i++) {
      const d = Math.round(Math.sqrt(r * r - i * i));
      rect(x - d, y + i, 2 * d + 1, 1, color);
    }
  };
  const sky = ["#101835","#162044","#1b2954","#233262","#2a3d73","#394881","#4d538c","#695e94","#8e6999","#bc7897","#e7938f","#fdb784"];
  sky.forEach((color, i) => rect(0, i * 10, w, 11, color));
  for (let i = 0; i < w / 2; i++) {
    const x = random(w), y = random(78);
    rect(x, y, 1, 1, i % 4 ? "#b6caf688" : "#ffe5ad");
    if (i % 21 === 0) {
      rect(x - 1, y, 3, 1, "#fff2b6");
      rect(x, y - 2, 1, 5, "#fff2b6");
    }
  }
  const mx = Math.round(w * .16);
  disc(mx, 34, 24, "#ffd28f0d"); disc(mx, 34, 19, "#ffd28f16");
  disc(mx, 34, 13, "#ffe3a1"); disc(mx + 4, 30, 11, "#243367");
  for (let i = 0; i < w / 30; i++) {
    const x = random(w), y = random(41) + 51;
    for (let j = 0; j < 7; j++) {
      const n = random(13);
      rect(x + j * 6, y - n, 5 + random(18), n + 1, "#ffadec15");
    }
    rect(x - 4, y, 49, 1, "#ffcaaf55");
  }
  for (let layer = 0; layer < 3; layer++) {
    const color = ["#625584","#424779","#293b65"][layer];
    let noise = 0;
    for (let x = 0; x < w; x += 2) {
      noise = Math.max(-4, Math.min(4, noise + random(3) - 1));
      const peak = Math.abs(Math.sin(x / (44 + layer * 9) + layer * 2.4));
      const y = 97 + layer * 11 - peak * 22 + Math.cos(x / 13) * 5 + noise;
      rect(x, y, 2, 60, color);
      if (peak > .94 && layer === 0) rect(x, y, 2, 2 + random(4), "#b492aa");
    }
  }
  rect(0, 116, w, 64, "#243d61");
  for (let i = 0; i < w; i++) rect(random(w), 116 + random(42), 2 + random(12), 1, "#8396dc42");

  function pine(x, y, h, dark, light) {
    rect(x - 1, y - h, 2, h, dark);
    for (let i = 1; i <= 5; i++) {
      const d = Math.ceil(h * (i + 1) / 22);
      for (let j = 0; j < d; j++) {
        const top = y - h + h * i / 9 + j;
        rect(x - j, top, j * 2 + 1, 2, dark);
        rect(x - j, top, Math.max(1, Math.ceil(j / 2)), 1, light);
      }
    }
  }
  for (const side of [0,1]) {
    c.save();
    if (side) { c.translate(w, 0); c.scale(-1, 1); }
    const hill = Math.floor(w * .34);
    for (let i = 0; i < hill; i += 4) {
      const y = 108 + Math.floor(i / hill * 32);
      if (random(3)) pine(i, y, random(21) + 18, "#1b3850", "#285464");
      rect(i, y, 4, 60, "#163547");
      rect(i, y, 4, 3, "#317365");
    }
    if (w > 365) {
      const x = Math.floor(w * .135);
      // Warm farmhouse windows, shingled gables and a split-rail fence.
      rect(x - 22, 119, 52, 9, "#2c5946");
      rect(x - 18, 101, 36, 19, "#703e43");
      rect(x - 14, 99, 15, 21, "#be7252");
      rect(x + 8, 84, 4, 12, "#44283a");
      for (let i = 0; i < 13; i++) {
        rect(x - 7 - i, 90 + i, 21 + i * 2, 1, i % 4 === 0 ? "#d26947" : "#97414a");
        rect(x - 8 - i, 90 + i, i * 2, 1, "#dd9562");
        rect(x - 10 - i, 90 + i, 3, 2, "#3b2d44");
        rect(x - 8 + i, 90 + i, 3, 2, "#3b2d44");
      }
      rect(x - 11, 108, 7, 12, "#48263e");
      for (const dx of [-9, 4, 12]) {
        const y = dx < 0 ? 98 : 106;
        disc(x + dx + 1, y + 2, 7, "#ffbb5130");
        rect(x + dx, y, 4, 5, "#ffe08c");
        rect(x + dx + 2, y, 1, 5, "#c67037");
      }
      for (let i = 0; i < 7; i++) rect(x + 22 + i * 6, 112 + i, 2, 10, "#98714b");
      rect(x + 21, 117, 37, 2, "#bd8c52");
      if (side) {
        const bx = x + 45;
        rect(bx - 6, 88, 12, 33, "#ce9f72"); rect(bx - 5, 90, 3, 31, "#fdd692");
        rect(bx - 9, 86, 18, 5, "#61415c"); rect(bx - 5, 82, 10, 5, "#8f4954");
        rect(bx, 101, 3, 5, "#ffec92");
        for (let i = 1; i < 18; i++) for (const sign of [-1, 1]) {
          const wide = i > 7 ? 5 : 2;
          rect(bx + sign * i, 87 + sign * i * .6, 2, wide, "#fce4ae");
          rect(bx - sign * i * .6, 87 + sign * i, wide, 2, "#fce4ae");
        }
        disc(bx, 87, 3, "#52313e");
      }
    }
    for (let i = 0; i < w * .49; i += 2) {
      const ground = 123 + Math.sin(i / 19) * 3 + i / w * 76;
      rect(i, ground, 2, 62, "#112e39");
      rect(i, ground, 2, 4, "#276056"); rect(i, ground - random(3), 2, 2, "#549061");
      if (!random(4)) rect(i, ground - 3, 2, 2, random(2) ? "#ffc064" : "#ed9e86");
    }
    for (let i = 0; i < 4; i++) pine(i * 12, 145, (w < 400 ? 48 : 94) - i * 12, "#0f263a", "#174554");
    c.restore();
  }
  for (let i = 0; i < w / 8; i++) {
    const x = random(w), y = 117 + random(43);
    disc(x, y, 2, "#e9f76122"); rect(x, y, 1, 1, "#ffff9b");
  }
}

export default function Landscape() {
  const ref = useRef(null);
  useEffect(() => {
    const observer = new ResizeObserver(() => paint(ref.current));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div className={styles.landscape} aria-hidden="true">
      <canvas ref={ref} />
      {Array.from({ length: 26 }, (_, i) =>
        <i key={i} style={{ left: (i * 37 % 100) + "%", top: (i * 19 % 88) + "%", animationDelay: -i * .79 + "s" }} />)}
    </div>
  );
}
