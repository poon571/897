// "First Light" leads into the game's Homecoming, in D at 100 bpm.
// Render offline to keep playback identical on mobile and desktop.
const fs = require("node:fs");
const path = require("node:path");

module.exports = function score(root, target) {
  const reprise = fs.readFileSync(path.join(root,"public/audio/homecoming.wav"));
  const rate = 32000, beat = .6, frames = Math.round(64*beat*rate);
  if(reprise.length !== 44+frames*2 || reprise.readUInt32LE(24)!==rate)throw Error("Rebuild Homecoming first");
  const L=new Float32Array(frames),R=new Float32Array(frames);
  const {sin,PI,exp,sqrt} = Math;
  let seed=423;
  function noise() {
    seed=Math.imul(seed,1664525)+1013904223|0;
    return seed/2147483648;
  }
  function note(voice,at,key,duration,level,pan=0) {
    const start=Math.round(at*beat*rate), len=duration*beat;
    const hz=440*2**((key-69)/12), a=2*PI*hz, offset=noise()*PI;
    const l=level*sqrt((1-pan)/2), r=level*sqrt((1+pan)/2);
    let filter=0;
    for(let j=start;j<Math.min(frames,start+Math.round(len*rate));j++) {
      const u=(j-start)/rate, p=u/len, x=a*u;
      let sample;
      if(voice==="strings") {
        const y=x+offset+.056*sin(30*u);
        sample=(sin(y)+.34*sin(2*y)+.14*sin(3*y)+.57*sin(y*1.004)+.39*sin(y*.996))
          *Math.min(1,u*6)*(.63+.37*sin(p*PI))*Math.min(1,(len-u)*3);
      }else if(voice==="timpani") {
        sample=(sin(x+12*(1-exp(-u*24)))+.3*sin(x*1.497)+noise()*.24*exp(-u*60))*exp(-u*5);
      }else if(voice==="air") {
        filter+=((noise()-filter)*(.026+.4*p));
        sample=filter*sin(p*PI)**2;
      }else if(voice==="harp") {
        sample=(sin(x)+.61*sin(x*1.0018)+(.32*sin(2.006*x)+.21*sin(3.02*x)+.12*sin(4.008*x))*exp(-u*4))*exp(-u*3);
      }else {
        sample=(sin(x)+.32*sin(x*2.01)+.18*sin(x*3.99)*exp(-u*7))*exp(-u*3.9);
      }
      sample*=Math.min(1,u*170,(len-u)*20);
      L[j]+=sample*l;
      R[j]+=sample*r;
    }
  }
  const harmony=[
    [38,57,62,66,69],[35,54,59,62,66],[31,55,59,62,69],[33,52,57,61,64],
    [35,54,59,62,66],[31,55,59,62,67],[38,54,57,62,66],[33,52,57,61,69]
  ];
  harmony.forEach(([bass,...chord],bar)=>{
    const at=4*bar;
    chord.forEach((key,i)=>note("strings",at,key,4.55,.033+bar*.0025,(i-1.5)*.4));
    note("strings",at,bass,4.47,.112);
    const walk=[0,1,2,3,2,1,3,2];
    walk.forEach((degree,i)=>{
      if(bar<2 && i%2)return;
      note("harp",at+i*.5,chord[degree],2,.081,i%2?.45:-.4);
    });
    if(bar>0)note("timpani",at,30,1.8,bar===1?.41:.29);
    if(bar>2)for(const beat of [1.5,2.5,3.5])note("timpani",at+beat,38,1,.15);
  });
  const melody=[74,69,66,69,71,66,62,61,59,62,67,71,73,69,64,76,78,76,74,71,74,71,67,69,66,69,74,78,76,73,69,73];
  melody.forEach((key,i)=>{
    note("harp",i,key,2.5,.118,.12);
    if(i%2===0||i>15)note("bell",i+.02,key+12,1.9,.044,-.35);
  });
  for(const at of [4,8,16,18,20,22,24,28,32,36,40,43,46,49,52,58])
    note("air",at-.94,0,1.39,.092,.23);
  for(const at of [38.5,40,43,46,49,52,58])note("timpani",at,31,1.5,.20);
  for(const at of [8,15,26.8,29.1,29.8,30.5,31.2,35.1,38.55,52,58]){
    [74,81,86].forEach((key,i)=>note("bell",at+.118*i,key,1.4,.048,.2*i-.3));
  }
  for(const [delay,gain] of [[.084,.15],[.183,.21],[.298,.17],[.47,.09]]) {
    const m=Math.round(delay*rate);
    for(let i=m+39;i<frames;i++) {
      L[i]+=gain*R[i-m-39];
      R[i]+=gain*L[i-m];
    }
  }
  const wav=Buffer.alloc(44+frames*4);
  reprise.copy(wav,0,0,44);
  wav.writeUInt32LE(wav.length-8,4);
  wav.writeUInt32LE(frames*4,40);
  for(let i=0;i<frames;i++) {
    const j=i-frames/2;
    for(let c=0;c<2;c++) {
      const s=(c?R:L)[i];
      const mix=j<0?Math.tanh(s*1.55)*27400:reprise.readInt16LE(44+j*4+c*2)*.91+Math.tanh(s*1.55)*22000;
      wav.writeInt16LE(Math.round(Math.max(-29800,Math.min(29800,mix))),44+i*4+c*2);
    }
  }
  fs.writeFileSync(target,wav);
};
