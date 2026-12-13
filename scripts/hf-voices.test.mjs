import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { lines, stageList } from "../lib/dialogue-index.mjs";
import { installGameVoices, voiceCue } from "../lib/game-voices.mjs";

test("all dialogue clips and variable stage numbers have local MP3s", () => {
  const ids = new Set([...stageList, ...Object.values(lines).flatMap(row => row.slice(1))]);
  assert.ok(ids.size >= 334);
  for (const id of ids) {
    assert.ok(Number.isInteger(id) && id >= 0);
    const bytes = readFileSync(new URL("../public/audio/dialogue/" + id + ".mp3", import.meta.url));
    assert.ok(bytes.length > 1000 && bytes.subarray(0, 3).toString() === "ID3", "clip " + id);
  }
});

test("character selection, chapter 2 missing stages and boss results use the right takes", () => {
  const text = "เช้าวันใหม่ในฟาร์มลอยฟ้า...";
  const boy = voiceCue({player:{gender:"farmer_m"}}, text);
  const girl = voiceCue({player:{gender:"farmer_f"}}, text);
  assert.notDeepEqual(boy.ids, girl.ids);
  const missing = voiceCue({}, "ด่านที่ยังไม่ได้ผ่าน: 2-3, 2-10 (กด [J] ดูรายละเอียดหรือเดินย้อนซ้ายเพื่อไปเก็บให้ครบได้เลย)");
  assert.deepEqual(missing.ids, [stageList[0], stageList[3], stageList[10], stageList.at(-1)]);
  assert.equal(voiceCue({}, "ด่านที่ยังไม่ได้ผ่าน: 2-11 (กด [J] ดูรายละเอียด)"), null);
  const scores = new Set();
  for (let score = 6; score <= 10; score++) {
    const grade = score === 10 ? "S (สมบูรณ์แบบ)" : score >= 8 ? "A (ยอดเยี่ยม)" : "B (ผ่านเกณฑ์)";
    const cue = voiceCue({}, "เจ้าตอบถูก " + score + "/10 ข้อ ได้เกรด " + grade +
      " แม้แต่พายุของข้าก็พรากน้ำที่เจ้ากักไว้ไปไม่ได้");
    assert.ok(cue.boss);
    scores.add(cue.ids.join(","));
  }
  assert.equal(scores.size, 5);
});

test("late decode cannot interrupt the next line, and mute and teardown release audio", async t => {
  const oldDocument = globalThis.document;
  globalThis.document = {hidden:false, getElementById:()=>null};
  t.after(() => { if (oldDocument) globalThis.document = oldDocument; else delete globalThis.document; });
  let finish;
  const slow = new Promise(resolve => {finish = resolve;});
  const requests = [];
  t.mock.method(globalThis, "fetch", async url => {
    requests.push(url);
    return {ok:true,arrayBuffer:async()=>requests.length};
  });
  const param = {value:0,cancelScheduledValues(){},setTargetAtTime(v){this.value=v;}};
  const audioNode = () => ({connect(){},disconnect(){}});
  const ctx = {
    currentTime:1, state:"running", decodeAudioData:n=>n === 1 ? slow : {duration:1},
    createGain:()=>({...audioNode(),gain:{}}),
    createBufferSource:()=>({...audioNode(),playbackRate:{},start(){this.started=true;},stop(){this.stopped=true;}})
  };
  class Engine {
    gameState="DIALOGUE";
    settings={masterVol:100};
    sound={ctx,bgmVol:.6,bgmGain:{gain:param},masterGain:{}};
    applySettings(){}
    update(){}
    destroy(){this.isDestroyed=true;}
  }
  installGameVoices(Engine.prototype);
  const e = new Engine();
  e.applySettings();
  assert.equal(e.settings.voiceVol,90);
  const first = e.playCharacterLine("เช้าวันใหม่ในฟาร์มลอยฟ้า...");
  await new Promise(resolve=>setImmediate(resolve));
  await e.playCharacterLine("เริ่มต้นปลูกผักกันเลยดีกว่า!");
  const active = e._voice;
  assert.ok(active.sources[0].started);
  finish({duration:1});
  await first;
  assert.equal(e._voice,active);
  e.settings.voiceVol=0;
  e.applySettings();
  assert.ok(active.sources[0].stopped);
  assert.equal(param.value,.6);
  await e.playCharacterLine("เช้าวันใหม่ในฟาร์มลอยฟ้า...");
  assert.equal(requests.length,2);
  e.settings.voiceVol=90;
  await e.playCharacterLine("เริ่มต้นปลูกผักกันเลยดีกว่า!");
  assert.equal(requests.length,2);
  e.destroy();
  assert.equal(e._voice,null);
  assert.equal(e._voiceCache.size,0);
});
