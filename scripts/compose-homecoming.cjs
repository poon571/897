// "บ้านที่เราปลูก" / Homecoming. Rebuild with node scripts/compose-homecoming.cjs.
// Original score in D major. Two bars at 100 bpm per island, 32 beats in all.
// Render offline so the game only has to decode and schedule one source.
const fs = require("node:fs");
const path = require("node:path");
const rate = 32000, beat = 60/100, frames = Math.round(32 * beat * rate);
const left = new Float32Array(frames), right = new Float32Array(frames);
const tau = Math.PI * 2, sin = Math.sin;
const freq = midi => 440 * 2 ** ((midi-69)/12);
let seed = 583;
function rand() { seed = Math.imul(1664525,seed)+1013904223|0; return (seed>>>0)/4294967296; }

function voice(type,at,key,length,level,pan=0) {
  const start = Math.round(at*beat*rate), f = freq(key);
  const gainL = level * Math.sqrt((1-pan)/2), gainR = level * Math.sqrt((1+pan)/2);
  const sustain = length*beat, bowed = type === "bow" || type === "horn" || type === "bass";
  const tail = bowed ? .39 : type === "bell" ? 1.7 : .86;
  const end = Math.min(frames,start + Math.round((sustain+tail)*rate));
  const theta = tau*rand(), offset = .55 + .45*rand();
  for (let i = start; i < end; i++) {
    const t=(i-start)/rate, a=tau*f*t;
    const release = t < sustain ? 1 : (1-(t-sustain)/tail)**2;
    let s;
    if (bowed) {
      const attack=Math.min(1,t/(type==="bass" ? .06 : .17));
      const b=a + .045*sin(31*t+theta)*Math.min(1,t*3) + theta;
      const wave=sin(b)+.36*sin(b*2)+.18*sin(b*3)+.09*sin(b*4)+.052*sin(b*5);
      const swell=.69+.31*sin(Math.PI*Math.min(1,t/sustain));
      s=attack*swell*(wave+.63*sin(b*1.003)+.4*sin(b*.996));
      if(type==="horn")s+=attack*swell*(.67*sin(2*b+.4)+.42*sin(3*b)+.2*sin(4*b)+.1*sin(5*b));
      if(type==="bow"){
        // A second desk of strings, with independent vibrato and a brighter upper register.
        const u=b*1.0042+.09*sin(33*t-theta);
        s+=attack*swell*(.24*sin(3*u)+.16*sin(5*u)+.09*sin(7*u)+.055*sin(9*u));
      }
    } else if(type==="drum"){
      s=(sin(tau*(51*t+1.58*(1-Math.exp(-t*39))))+.4*sin(tau*77*t))*Math.exp(-t*6);
    } else if(type==="air"){
      s=(rand()*2-1)*Math.sin(Math.PI*Math.min(1,t/sustain))**2;
    } else if(type==="bell"){
      s=(sin(a)+.42*sin(a*2.005)+.21*sin(a*3.997)*Math.exp(-4*t))*Math.exp(-2.3*t);
    } else {
      const hammer=.31*sin(a*2.002)+.23*sin(a*3.006)+.12*sin(a*5.014);
      s=(sin(a)+.37*sin(a*.998)+hammer*Math.exp(-3*t))*Math.exp(-t*(type==="harp"?4.8:1.72));
    }
    s*=release*Math.min(1,t*180)*(.97+.03*offset);
    left[i]+=s*gainL;right[i]+=s*gainR;
  }
}

// Piano call. Its answer rises a third and returns under the final brass line.
const theme = [
  [66,1],[69,.5],[74,1.5],[73,.5],[69,.5],
  [76,1.5],[73,.5],[69,1],[64,.5],[66,.5],
  [71,1],[74,.5],[78,1.5],[76,.5],[74,.5],
  [71,1.5],[69,.5],[67,1],[69,1],
  [74,1],[76,.5],[78,1.5],[81,.5],[78,.5],
  [79,1],[78,.5],[76,.5],[74,1],[71,.5],[74,.5],
  [76,.75],[78,.25],[81,1],[85,.5],[83,.5],[81,1],
  [86,2],[81,.5],[78,.5],[74,1]
];
let t=0;
for (const [note,duration] of theme) {
  voice("piano",t,note,duration,t<8 ? .178 : .162,-.11);
  if(t>=8)voice("bow",t,note-12,duration,.052,.29);
  if(t>=16 && t<30)voice("bow",t,note,duration,.064,-.22);
  if(t%4===0 || t>=28)voice("bell",t+.011,note+(t<24?12:0),duration,.067,.42);
  t+=duration;
}
if(t!==32) throw Error("The cadence must end on the eighth bar");

// Sustained countermelody under the ascent, opening into a D-major cadence.
for (const [at, note, len] of [[15,57,1],[16,62,3],[19,57,1],[20,59,2],[22,62,2],
  [24,64,1],[25,66,1],[26,69,2],[28,66,1.5],[29.5,64,.5],[30,62,1.6]]) {
  voice("horn",at,note,len,.092,-.26);
  voice("horn",at+.018,note-12,len,.049,.25);
}
const changes=[
  [0,4,38,[54,57,62,64]], [4,4,37,[52,57,61,64]],
  [8,4,35,[50,54,57,62]], [12,4,31,[50,55,59,62]],
  [16,4,30,[50,54,57,62]], [20,2,28,[52,55,59,62]],
  [22,2,31,[50,55,59,62]], [24,2,33,[52,57,62,64]],
  [26,2,33,[52,57,61,64]], [28,4,38,[50,54,57,62]]
];
for(const [at,len,bass,chord] of changes){
  const rise=at<8 ? .47 : at<16 ? .75 : 1.14;
  voice("bass",at,bass,len-.13,.118*rise);
  voice("piano",at,bass+12,1.5,.12);
  chord.forEach((key,i)=>{
    const pan=[-.54,.48,-.35,.58][i];
    voice("bow",at+i*.013,key,len-.14,.053*rise,pan);
    if(at>=16)voice("bow",at+.04,key+12,len-.1,.024*rise,-pan);
  });
  const pattern=[0,2,1,3,2,1,3,2];
  for(let i=0;i<len*2;i++){
    const index=pattern[i], note=chord[index]+(i%4===3?12:0);
    voice("harp",at+i/2+.032,note,.51,.085*rise,i%2?-.62:.56);
    if(at>=16 && at<28)voice("harp",at+i/2+.27,note+12,.32,.041,.52);
  }
}
for (const n of [8,12,16,18,20,22,23.5,24,25.5,26,27,27.5,28])voice("drum",n,38,.75,n%4 ? .12 : .23);
for (const n of [7,15,23,27])voice("air",n,0,1.6,.019,.23);
for(let i=0;i<6;i++)voice("bell",28.04+i*.13,[62,69,74,78,81,86][i],1,.039,i/6-.5);

// Short cross-channel reflections and a soft hall tail.
for(const [seconds,gain] of [[.069,.16],[.117,.13],[.171,.12],[.297,.17],[.433,.12]]){
  const delay=Math.round(seconds*rate);
  for(let i=delay+53;i<frames;i++){
    left[i]+=right[i-delay]*gain;
    right[i]+=left[i-delay-53]*gain;
  }
}
const wav=Buffer.alloc(44+frames*4);
wav.write("RIFF");wav.writeUInt32LE(wav.length-8,4);wav.write("WAVEfmt ",8);
wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22);
wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*4,28);wav.writeUInt16LE(4,32);
wav.writeUInt16LE(16,34);wav.write("data",36);wav.writeUInt32LE(frames*4,40);
for(let i=0;i<frames;i++){
  const fade=Math.sin(Math.min(1,(frames-i)/rate/.87)*Math.PI/2)**2;
  for(const [c,v] of [left[i],right[i]].entries())
    wav.writeInt16LE(Math.round(Math.tanh(v*1.66)*28900*fade),44+4*i+c*2);
}
const dir=path.join(__dirname,"..","public","audio");
fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(path.join(dir,"homecoming.wav"),wav);
