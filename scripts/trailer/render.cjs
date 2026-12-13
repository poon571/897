// Offline only. Run npm install in scripts/trailer and set HF_CHROME to a Chrome executable if needed.
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const root = path.resolve(__dirname, "../..");
const get = name => require.resolve(name, { paths: [__dirname, path.join(root, "shorts")] });
const { chromium } = require(get("playwright-core"));
const ffmpeg = require(get("@ffmpeg-installer/ffmpeg")).path;
const out = path.join(root, "public/media");
const preview = path.join(root, "_backup/versions/v0.99.20-thai-voice/preview");
for (const dir of [out,preview]) fs.mkdirSync(dir,{recursive:true});
const mode = process.argv[2];
const read = file => fs.readFileSync(path.join(root,file),"utf8");
const source = name => read("public/js/" + name + ".js");
const chrome = process.env.HF_CHROME || ["C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe","/usr/bin/google-chrome","/usr/bin/chromium"].find(x=>fs.existsSync(x));
const png = data => Buffer.from(data.split(",")[1],"base64");
async function render() {
  if (mode === "dub") return encode();
  const browser = await chromium.launch({executablePath:chrome, headless:true, args:["--disable-extensions"]});
  try {
    const page = await browser.newPage({viewport:{width:1280,height:720}});
    page.on("pageerror",error=>console.error(error.message));
    await page.route("**/*",r=>r.abort());
    await page.setContent('<html lang="th"><meta charset="utf-8"><body></body></html>');
    const fonts = [];
    for(const weight of [500,700]) for (const lang of ["thai","latin"]) {
      const f=get("@fontsource/ibm-plex-sans-thai/files/ibm-plex-sans-thai-"+lang+"-"+weight+"-normal.woff2");
      fonts.push('@font-face{font-family:Prompt;font-weight:'+weight+';src:url(data:font/woff2;base64,'+
        fs.readFileSync(f).toString("base64")+');unicode-range:'+(lang==="thai"?"U+0E00-0E7F":"U+0000-024F")+'}');
    }
    await page.addStyleTag({content:fonts.join("")});
    await page.evaluate(async()=>{for(const f of document.fonts)await f.load()});
    // Expose the exact game painters only on this detached recording page.
    const modules = [source("main"),source("graphics-upgrade"),source("boss-art-upgrade"),
      source("art-backgrounds-upgrade").replace("function applyBackgroundUpgrade(Engine) {",
        "global.plates = {vista,nearShore,buildVillage,hashSeed}; function applyBackgroundUpgrade(Engine) {"),
      source("field-labs"),source("field-workshop").replace("function patch(Engine) {",
        "global.board = {scenery,soilBoard,gardenBoard}; function patch(Engine) {"),
      read("scripts/trailer/film.js")];
    for(const content of modules)await page.addScriptTag({content});
    const still = async t=>png(await page.evaluate(t=>window.take(t),t));
    if(mode==="preview"){
      for(const t of ["poster","land",0.8,3.7,6,8.8,10,12.6,15.2,18.2,21,22.9,24.7,26.8,28.5,30.3,33.1,36.5]) {
        fs.writeFileSync(path.join(preview,t+".png"),await still(t));
      }
      console.log("Preview frames ready");
      return;
    }
    for(const [t,file] of [["poster","trailer-cover.png"],["land","valley.png"]])
      fs.writeFileSync(path.join(out,file),await still(t));
    if(mode==="covers")return;
    await encode(still);
  } finally {await browser.close()}
}

// Use "node scripts/trailer/render.cjs dub" for a soundtrack-only update.
async function encode(still) {
  const music = path.join(preview,"score.wav");
  require("./mix.cjs")(root,music,ffmpeg);
  const staged=path.join(preview,"harvest-frontier.mp4");
  // Reuse the published picture stream when only the narration changes.
  const audioOnly = !still;
  const input = audioOnly ? ["-i",path.join(out,"harvest-frontier.mp4")] :
    ["-f","image2pipe","-framerate","30","-i","pipe:0"];
  const videoCodec = audioOnly ? ["-c:v","copy"] :
    ["-c:v","libx264","-threads","4","-crf","21","-preset","medium","-pix_fmt","yuv420p","-g","60"];
  const encoder = spawn(ffmpeg,["-hide_banner","-loglevel","error","-y",...input,
    "-i",music,"-map","0:v:0","-map","1:a:0",...videoCodec,
    "-movflags","+faststart","-c:a","aac","-ar","48000","-b:a","160k",
    "-metadata:s:a:0","language=tha","-metadata:s:a:0","title=ภาษาไทย",
    "-metadata","title=Harvest Frontier | Official Game Trailer",staged],
    {stdio:["pipe","ignore","inherit"],windowsHide:true});
  const done=once(encoder,"close");
  for(let i=0;!audioOnly && i<1152;i++){
    const frame=await still(i/30);
    if(!encoder.stdin.write(frame))await once(encoder.stdin,"drain");
    if(i%144===0)console.log("frame",i);
  }
  encoder.stdin.end();
  if((await done)[0]!==0)throw Error("Encoder failed");
  const probe = require(get("@ffprobe-installer/ffprobe")).path;
  const result = require("node:child_process").execFileSync(probe,["-v","error","-show_streams","-of","json",staged],{windowsHide:true});
  const [video,audio] = JSON.parse(result).streams;
  if(video.nb_frames!=="1152" || video.codec_name!=="h264" || audio.codec_name!=="aac" ||
      Math.abs(Number(audio.duration)-38.4)>.05)throw Error("Unexpected trailer timing or codec");
  fs.copyFileSync(staged,path.join(out,"harvest-frontier.mp4"));
  console.log("Master ready",fs.statSync(staged).size);
}
render().catch(err=>{console.error(err);process.exitCode=1});
