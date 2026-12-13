// Rebuild the stereo trailer soundtrack from local assets, without a speech service.
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

module.exports = function mix(root, target, ffmpeg) {
  require("./music.cjs")(root, target);
  const score = fs.readFileSync(target);
  const rate = score.readUInt32LE(24);
  const count = (score.length - 44) / 4;
  const narration = execFileSync(ffmpeg, [
    "-v", "error", "-i", path.join(__dirname, "narration-th.flac"),
    "-ac", "1", "-ar", String(rate), "-f", "s16le", "pipe:1"
  ], { windowsHide: true, maxBuffer: 4 * 1024 * 1024 });
  if (narration.length !== count * 2) throw Error("Voice and score durations must match");

  // Measure 10 ms windows. Lower the music before each line and let it
  // recover slowly so the beat stays steady through breaths and pauses.
  const block = rate / 100;
  const envelope = new Float32Array(Math.ceil(count / block));
  for (let i = 0; i < count; i++) {
    const voice = narration.readInt16LE(i * 2) / 32768;
    envelope[Math.floor(i / block)] += voice * voice / block;
  }
  for (let i = 0; i < envelope.length; i++) {
    envelope[i] = Math.min(1, Math.sqrt(envelope[i]) * 70);
  }
  for (let i = envelope.length - 2; i >= 0; i--) {
    envelope[i] = Math.max(envelope[i], envelope[i + 1] - 1 / 32);
  }
  for (let i = 1; i < envelope.length; i++) {
    envelope[i] = Math.max(envelope[i], envelope[i - 1] - 1 / 108);
  }
  let duck = 0;
  const smoothing = 1 - Math.exp(-1 / (rate * .045));
  for (let i = 0; i < count; i++) {
    duck += (envelope[Math.floor(i / block)] - duck) * smoothing;
    // Leave extra headroom for the brass in the final four bars.
    const brass = Math.max(0, Math.min(1, (i / rate - 26.4) / 2.4));
    const gain = 10 ** ((-10 * duck - 1.5 * brass) / 20);
    const voice = narration.readInt16LE(i * 2) / 32768;
    for (let channel = 0; channel < 2; channel++) {
      const idx = 44 + 4 * i + 2 * channel;
      const value = voice + gain * score.readInt16LE(idx) / 32768;
      const peak = Math.abs(value);
      const limited = peak <= .74 ? value :
        Math.sign(value) * (.74 + .11 * Math.tanh((peak - .74) / .11));
      score.writeInt16LE(Math.round(limited * 32767), idx);
    }
  }
  fs.writeFileSync(target, score);
};
