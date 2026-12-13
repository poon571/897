"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { loadArt } from "../../lib/portrait-art";
import styles from "./companions.module.css";

const storageKey = "hf:companions:v1";
const Party = createContext(null);
const festival = [
  ["rice", "plaits", "overalls", "seed_basket", "#904533", "#2f8664"],
  ["sprout", "curls", "hoodie", "backpack", "#5c393b", "#287b87"],
  ["bandana", "spiky", "plaid", "none", "#312633", "#b74d38"],
  ["beret", "sidebraid", "tunic", "hero_cape", "#f7c66d", "#665592"],
  ["goggles", "wolfcut", "labcoat", "backpack", "#6c403b", "#349999"],
  ["mushroom", "bob", "poncho", "seed_basket", "#642151", "#cf8142"],
  ["firefly", "braidcrown", "haori", "wings_fairy", "#f08e6d", "#4367ae"],
  ["lotus_pin", "long", "tunic", "bloom_pack", "#393961", "#c46091"],
  ["straw", "short", "overalls", "none", "#985537", "#2e729e"],
  ["circlet", "wavy", "royal", "hero_cape", "#c67348", "#8c4d88"],
  ["foxmask", "ponytail", "haori", "none", "#412d42", "#c85037"],
  ["crown", "twintail", "plaid", "bloom_pack", "#9f503a", "#387046"]
];

function lookOf(score) {
  if (score.appearance?.custom) return score.appearance;
  // Unlinked historical runs get a stable illustration independent of rank or page.
  const seed = Math.abs(Number(score.id)) || 0;
  const [hat, hairStyle, shirt, backItem, hairColor, shirtColor] = festival[seed % festival.length];
  return { gender: seed % 2 ? "farmer_f" : "farmer_m",
    custom: { hat, hairStyle, shirt, hairColor, shirtColor, backItem, tool: "none" } };
}

function readParty() {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(value) ? value.filter(p => Number.isSafeInteger(p?.id) &&
      typeof p.player_name === "string" && p.appearance?.custom && typeof p.appearance.custom === "object") : [];
  } catch { return []; }
}

export function CompanionProvider({ children }) {
  const [party, setParty] = useState([]);
  useEffect(() => {
    const sync = event => {
      if (!event || event.key === storageKey || event.key === null) setParty(readParty());
    };
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  function toggle(score) {
    const next = party.some(p => p.id === score.id)
      ? party.filter(p => p.id !== score.id)
      : [...party, { id: score.id, player_name: score.player_name, appearance: lookOf(score) }];
    setParty(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* session only */ }
  }

  return (
    <Party.Provider value={{ party, toggle }}>
      {children}
      {party.map((p, i) => <Walker key={p.id} player={p} startIndex={i} remove={() => toggle(p)} />)}
    </Party.Provider>
  );
}

export function Portrait({ score, full = false, flip = false }) {
  const canvas = useRef(null);
  const { party, toggle } = useContext(Party);
  const active = party.some(p => p.id === score.id);
  const label = (active ? "เก็บ " : "เรียก ") + score.player_name;
  const source = score.source === "save" ? "ชุดจากเซฟ" : score.source === "reference" ? "ชุดจากรอบอื่น" :
    score.appearance ? "ชุดตอนทำคะแนน" : "ชุดสมมติสำหรับคะแนนเก่าที่ไม่มีข้อมูลชุด";
  useEffect(() => {
    let disposed = false;
    loadArt().then(render => {
      if (disposed || !canvas.current || !render) return;
      const ctx = canvas.current.getContext("2d");
      const frame = render(lookOf(score));
      if (!ctx || !frame) return;
      ctx.clearRect(0, 0, 64, 80);
      ctx.imageSmoothingEnabled = false;
      if (full) ctx.drawImage(frame, 0, 0);
      else ctx.drawImage(frame, 12, 7, 41, 41, 0, 0, 36, 36);
    }).catch(() => {});
    return () => { disposed = true; };
  }, [score, full]);

  return (
    <button type="button" className={full ? styles.full : styles.head}
      aria-pressed={active} aria-label={label + " · " + source} title={label + " · " + source}
      onClick={() => toggle(score)}>
      <canvas ref={canvas} width={full ? 64 : 36} height={full ? 80 : 36}
        style={{ transform: flip ? "scaleX(-1)" : undefined }} aria-hidden="true" />
      {active && <span><Check size={12} strokeWidth={3} /></span>}
    </button>
  );
}

// Wrap movement around each viewport edge, in CSS pixels per second. Only
// redraw on a pose/frame change. The shared renderer holds at most 180 frames.
function Walker({ player, startIndex, remove }) {
  const root = useRef(null);
  const canvas = useRef(null);
  const initial = useRef(startIndex);
  useEffect(() => {
    const el = root.current;
    const ctx = canvas.current.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!ctx) return;
    let raf, last, lastPose, lastPhase, disposed = false, render;
    let w, h, scale, floor, wall, top;
    const index = initial.current;
    const speed = 80 + (player.id % 5) * 7;
    let dir = index % 2 ? -1 : 1;
    let x, y, mode = "walk", clock = 0;
    const change = next => { mode = next; clock = 0; };

    function size() {
      w = document.documentElement.clientWidth;
      h = window.innerHeight;
      scale = w < 620 || h < 480 ? 1 : 1.5;
      floor = h - 72 * scale - 2;
      wall = 20 * scale;
      top = Math.max(0, floor - Math.min(h * 0.54, 310 + index % 3 * 60));
      const margin = Math.min(w / 2, 142 + index % 5 * 64);
      if (x == null) x = dir > 0 ? w - margin : margin;
      x = Math.max(wall, Math.min(w - wall, x));
      y = Math.max(top, Math.min(floor, y ?? floor));
      if (mode === "walk" || mode === "sit") y = floor;
      else x = dir > 0 ? w - wall : wall;
      el.style.setProperty("--s", scale);
      el.style.setProperty("--dir", dir);
    }
    function draw(t) {
      if (disposed || document.hidden || !render) return;
      const dt = last == null ? 0 : Math.min(0.065, (t - last) / 1000);
      last = t;
      clock += dt;
      if (reduced.matches) {
        x = Math.max(wall, w - 44 - (index * 58) % Math.max(1, w - 70));
        y = floor;
        change("sit");
      } else if (mode === "walk") {
        x += speed * dir * dt;
        if (x >= w - wall || x <= wall) {
          x = dir > 0 ? w - wall : wall;
          change("climb");
        } else if (clock > 3.5 + index % 3) change("sit");
      } else if (mode === "sit") {
        if (clock > 2.7) change("walk");
      } else if (mode === "climb") {
        y = Math.max(top, y - speed * 0.78 * dt);
        if (y === top) change("hold");
      } else if (mode === "hold") {
        if (clock >= 1.15) change("down");
      } else if (mode === "down") {
        y = Math.min(floor, y + speed * 1.2 * dt);
        if (y === floor) {
          dir *= -1;
          el.style.setProperty("--dir", dir);
          x += dir * 12 * scale;
          change("sit");
        }
      }
      const climbing = mode === "hold" || mode === "climb" || mode === "down";
      const pose = climbing ? "climb" : mode;
      let phase = Math.floor(clock * (mode === "sit" ? 4 : 10)) % (mode === "sit" ? 16 : 8);
      if (mode === "hold") phase = 2;
      if (mode === "down") phase = 7 - phase;
      if (pose !== lastPose || phase !== lastPhase) {
        const frame = render(player.appearance, pose, phase);
        ctx.clearRect(0, 0, 64, 80);
        if (frame) ctx.drawImage(frame, 0, 0);
        lastPose = pose;
        lastPhase = phase;
      }
      if (el.dataset.hfPose !== mode) el.dataset.hfPose = mode;
      const side = x > w / 2 ? "right" : "left";
      if (el.dataset.side !== side) el.dataset.side = side;
      el.style.transform = `translate3d(${Math.round(x - 32 * scale)}px,${Math.round(y)}px,0)`;
      if (!reduced.matches) raf = requestAnimationFrame(draw);
    }
    function resume() {
      cancelAnimationFrame(raf);
      last = null;
      size();
      if (render && !document.hidden) raf = requestAnimationFrame(draw);
    }
    loadArt().then(fn => {
      if (disposed) return;
      render = fn;
      resume();
    }).catch(() => {});
    window.addEventListener("resize", resume);
    document.addEventListener("visibilitychange", resume);
    reduced.addEventListener("change", resume);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resume);
      document.removeEventListener("visibilitychange", resume);
      reduced.removeEventListener("change", resume);
    };
  }, [player]);

  return (
    <div className={styles.walker} ref={root}>
      <canvas width="64" height="80" ref={canvas} aria-hidden="true" />
      <button aria-label={"เก็บเพื่อน " + player.player_name} title="กดเพื่อเก็บตัวละคร" onClick={remove}>
        <span>{player.player_name} ×</span>
      </button>
    </div>
  );
}
