import { lines, stageList } from "./dialogue-index.mjs";

const DEFAULT_VOLUME = 90;
const button = id => document.getElementById(id);
const key = raw => {
  let h = 2166136261;
  for (const c of raw.trim().normalize("NFC")) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return (h >>> 0).toString(36);
};

// The speaker and save data stay local. Only numeric filenames from the
// recorded catalog may be fetched, even for a player-chosen hero name.
export function voiceCue(engine, text, speaker = "") {
  if (typeof text !== "string") return null;
  const hash = key(text);
  let take = lines[hash];
  if (engine.player?.gender === "farmer_f" && lines["f_" + hash]) take = lines["f_" + hash];
  if (lines["n_" + hash]) {
    const room = engine.WORLD_MAP?.[engine.currentRoomId];
    if (room?.entities.some(n => n.name === speaker && n.gender === "farmer_f")) take = lines["n_" + hash];
  }
  if (!take) {
    // Chapter 2 can list any subset of unfinished stages in the journal.
    const match = /^ด่านที่ยังไม่ได้ผ่าน: (2-(?:10|[1-9])(?:, 2-(?:10|[1-9])){0,9}) \(กด \[J\]/.exec(text);
    if (!match) return null;
    const digits = match[1].split(", ").map(n => stageList[Number(n.slice(2))]);
    take = ["boss2", stageList[0], ...digits, stageList.at(-1)];
  }
  const [role, ...ids] = take;
  let rate = 1;
  const boss = role.startsWith("boss");
  if (boss) {
    const chapter = /เถาวัลย์|พฤกษา/.test(speaker) ? 2 : /พายุ|ฤดู/.test(speaker) ? 3 :
      /จอมมาร|ศัตรูพืช/.test(speaker) ? 4 : Number(role.slice(-1));
    rate = [1, .93, 1.015, .96, .885][chapter];
  } else if (role.startsWith("npc")) {
    rate = /ลุง|ปราชญ์/.test(speaker) ? .94 : .97 + (parseInt(key(speaker), 36) % 8) / 100;
  }
  return { ids, rate, boss };
}

const volume = engine => engine.settings?.voiceVol ?? DEFAULT_VOLUME;
const audible = engine => volume(engine) > 0 && engine.settings?.masterVol !== 0;
const current = (engine, play) => engine._voice === play && !engine.isDestroyed &&
  engine.gameState === play.state && !document.hidden;

function music(engine, duck) {
  const { ctx, bgmGain, bgmVol } = engine.sound;
  if (!bgmGain || !ctx || ctx.state === "closed") return;
  const param = bgmGain.gain;
  param.cancelScheduledValues(ctx.currentTime);
  param.setTargetAtTime(bgmVol * (duck ? .36 : 1), ctx.currentTime, duck ? .035 : .14);
}

async function load(engine, id, play) {
  const cache = engine._voiceCache ??= new Map();
  if (cache.has(id)) return cache.get(id);
  const result = await fetch("/audio/dialogue/" + id + ".mp3?v=1", { signal: play.request.signal });
  if (!result.ok) throw Error("Voice clip " + id + " unavailable");
  const audio = await engine.sound.ctx.decodeAudioData(await result.arrayBuffer());
  if (current(engine, play)) {
    // A long lecture must not keep every decoded sentence in memory.
    if (cache.size >= 9) cache.delete(cache.keys().next().value);
    cache.set(id, audio);
  }
  return audio;
}

function replayState(engine) {
  const control = button("btn-voice-replay");
  if (!control) return;
  const active = engine._voice?.state === "DIALOGUE";
  control.hidden = !audible(engine) || !engine._lineVoice;
  control.textContent = active ? "หยุดเสียง" : "ฟังซ้ำ";
  control.setAttribute("aria-label", active ? "หยุดเสียงพากย์ประโยคนี้" : "ฟังเสียงพากย์ประโยคนี้อีกครั้ง");
}

function stop(engine) {
  const play = engine._voice;
  if (!play) return;
  engine._voice = null;
  play.request.abort();
  for (const src of play.sources) {
    src.onended = null;
    src.stop();
    src.disconnect();
  }
  play.gain?.disconnect();
  if (play.gain) music(engine, false);
  replayState(engine);
}

async function speak(engine, cue, preview = false) {
  stop(engine);
  if (!cue || !audible(engine) || document.hidden || engine.isDestroyed) return;
  const play = { request: new AbortController(), sources: [], state: engine.gameState, preview };
  engine._voice = play;
  replayState(engine);
  try {
    const sound = engine.sound;
    if (!sound.ctx || sound.ctx.state === "suspended") sound.init();
    const ctx = sound.ctx;
    if (!ctx || !sound.masterGain) return stop(engine);
    const buffers = await Promise.all(cue.ids.map(id => load(engine, id, play)));
    // Advancing or cancelling can happen during either fetch or decode.
    if (!current(engine, play) || !audible(engine) || ctx.state !== "running") {
      if (engine._voice === play) stop(engine);
      return;
    }
    const gain = play.gain = ctx.createGain();
    gain.gain.value = volume(engine) / 100;
    gain.connect(sound.masterGain);
    music(engine, true);
    let echo;
    if (cue.boss) {
      echo = ctx.createDelay(.2);
      echo.delayTime.value = .082;
      const wet = ctx.createGain();
      wet.gain.value = .135;
      echo.connect(wet);
      wet.connect(gain);
    }
    // Schedule score fragments on a single clock without blocking the UI.
    let at = ctx.currentTime + .012;
    for (const buffer of buffers) {
      const src = ctx.createBufferSource();
      play.sources.push(src);
      src.buffer = buffer;
      src.playbackRate.value = cue.rate;
      src.connect(gain);
      if (echo) src.connect(echo);
      src.start(at);
      at += buffer.duration / cue.rate;
    }
    play.sources.at(-1).onended = () => {
      if (engine._voice === play) stop(engine);
    };
  } catch {
    // Dialogue remains readable and skippable even without audio support.
    if (engine._voice === play) stop(engine);
  }
}

function sync(engine) {
  const value = Number(engine.settings.voiceVol ?? DEFAULT_VOLUME);
  engine.settings.voiceVol = Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : DEFAULT_VOLUME;
  const slider = button("slider-vol-voice");
  if (slider) slider.value = volume(engine);
  const badge = button("val-vol-voice");
  if (badge) badge.textContent = volume(engine) + "%";
  const test = button("btn-test-voice");
  if (test) test.disabled = !audible(engine);
  if (!audible(engine)) stop(engine);
  else if (engine._voice?.gain) {
    engine._voice.gain.gain.setTargetAtTime(volume(engine) / 100, engine.sound.ctx.currentTime, .02);
    music(engine, true);
  }
  replayState(engine);
}

export function installGameVoices(proto) {
  if (proto.playCharacterLine) return;
  proto.playCharacterLine = function (text, speaker) {
    const cue = voiceCue(this, text, speaker);
    this._lineVoice = this.gameState === "DIALOGUE" ? cue : null;
    replayState(this);
    return speak(this, cue);
  };
  proto.stopCharacterVoice = function () { stop(this); };

  const apply = proto.applySettings;
  proto.applySettings = function (...args) {
    const result = apply.apply(this, args);
    sync(this);
    return result;
  };
  const init = proto.initEvents;
  proto.initEvents = function (...args) {
    const result = init.apply(this, args);
    this._voiceEvents?.abort();
    this._voiceEvents = new AbortController();
    const options = { signal: this._voiceEvents.signal };
    button("slider-vol-voice")?.addEventListener("input", e => {
      this.settings.voiceVol = e.target.valueAsNumber;
      sync(this);
    }, options);
    button("btn-test-voice")?.addEventListener("click", () => {
      speak(this, voiceCue(this, "เช้าวันใหม่ในฟาร์มลอยฟ้า..."), true);
    }, options);
    button("btn-voice-replay")?.addEventListener("click", e => {
      e.stopPropagation();
      if (this.gameState !== "DIALOGUE") return;
      if (this._voice) stop(this);
      else speak(this, this._lineVoice);
    }, options);
    document.addEventListener("visibilitychange", () => { if (document.hidden) stop(this); }, options);
    return result;
  };
  const toggle = proto.toggleSettings;
  proto.toggleSettings = function (...args) {
    if (this._voice?.preview) stop(this);
    return toggle.apply(this, args);
  };
  const update = proto.update;
  proto.update = function (...args) {
    const result = update.apply(this, args);
    if (this._voice && this._voice.state !== this.gameState) stop(this);
    return result;
  };
  for (const method of ["returnToMainMenu", "loadRoom", "destroy"]) {
    const previous = proto[method];
    proto[method] = function (...args) {
      stop(this);
      this._lineVoice = null;
      if (method === "destroy") {
        this._voiceEvents?.abort();
        this._voiceCache?.clear();
      }
      return previous.apply(this, args);
    };
  }
}
