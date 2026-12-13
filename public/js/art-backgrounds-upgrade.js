/* ==============================================================================
   HARVEST FRONTIER — PHASE 1: AUTHORED PIXEL-ART BACKGROUNDS & PARALLAX (v2.7.0)
   Replaces gradient slabs / circles with 480x270 integer-upscaled pixel art (2x)
   covering all 14+ room themes & Ch2/Ch3/Ch4 sub-biomes with bounded LRU caching.
   ============================================================================== */
(function (global) {
  "use strict";
  if (global.__HF_ART_BACKGROUNDS_APPLIED__) return;

  const BG_W = 480;
  const BG_H = 220; // Covers sky + horizon down to groundY (440px at 2x scale)

  function hashSeed(str) {
    let h = 2166136261;
    const s = String(str || "hf");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function randAt(seed, step) {
    let x = (seed + Math.imul(step + 1, 374761393)) >>> 0;
    x ^= x >>> 13;
    x = Math.imul(x, 1274126177) >>> 0;
    x ^= x >>> 16;
    return (x >>> 0) / 4294967296;
  }

  function makeBuf(w, h) {
    if (typeof document === "undefined" || typeof document.createElement !== "function") return null;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = typeof c.getContext === "function" ? c.getContext("2d") : null;
    if (!ctx || typeof ctx.fillRect !== "function") return null;
    ctx.imageSmoothingEnabled = false;
    return { canvas: c, ctx };
  }

  function setLRU(map, key, val, max) {
    if (map.has(key)) map.delete(key);
    else if (map.size >= max) {
      map.delete(map.keys().next().value);
    }
    map.set(key, val);
  }

  function pr(ctx, x, y, w, h, color) {
    if (color) ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Stepped pixel sky bands (no blur gradients)
  // Stepped pixel cluster foliage (top-left light, dark bottom-right shadow)
  function drawPixelCanopy(ctx, cx, cy, rx, ry, darkCol, midCol, hiCol, outline) {
    for (let dy = -ry; dy <= ry; dy++) {
      const span = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.01))));
      if (span <= 0) continue;
      if (outline) pr(ctx, cx - span - 1, cy + dy, span * 2 + 2, 1, outline);
      pr(ctx, cx - span, cy + dy, span * 2, 1, dy > ry * 0.35 ? darkCol : midCol);
      if (dy < -ry * 0.15) {
        const hiSpan = Math.max(1, Math.round(span * 0.65));
        pr(ctx, cx - span + 1, cy + dy, hiSpan, 1, hiCol);
      }
    }
  }

  // Pixel ridge/mountain silhouette (deterministic stepped peaks)
  function getCh3Zone(subTheme) {
    if (!subTheme) return "drought";
    if (["solstice_shore", "evaporated_basin", "drought_ravine"].includes(subTheme)) return "drought";
    if (["monsoon_wall", "flood_gorge", "landslide_ridge"].includes(subTheme)) return "monsoon";
    if (["hoarfrost_tundra", "hail_woods"].includes(subTheme)) return "frost";
    return "core";
  }

  // Sky, horizon, mountain ridges, trees, shaded ground, light, and reflection.
  // A shared set of values keeps the moving foreground legible on every island.
  const skies = {
    menu:     "0e1132 302965 80588c f19688 7a567f 4b4674 2c345c 191f41 11152e ffe5ac 5d5895",
    studio:   "111537 353074 765f9b f1a086 815884 594978 284058 172c41 10192d ffdb8a 4d7990",
    sanctum:  "235885 3aa2bc 9ddfd0 ffe5a0 78b8ad 468f95 226674 164552 112943 ffea99 72c7b8",
    chapel:   "334587 6f8fb7 f5a994 ffdfa3 c78586 886d8a 524c77 2d385a 192344 fff2be 7f83a4",
    lab:      "17375c 216580 4ecab7 caf7ce 4aa299 228381 155870 15364f 102538 95ffde 4fafc1",
    ruins:    "333b6f 558798 b1c99d ffd586 879c88 537c75 305e63 213f50 122335 ffe696 80b292",
    sewer:    "0a1530 163451 225b6a 4cb291 316365 225161 164054 102c40 0a192c 86ffcb 308477",
    catacombs:"120e2b 292351 54456d 8a588a 5e4671 493863 34274e 241e42 100e25 ecb9fc 644683",
    skywalk:  "2175a3 44aeca a2e3ed fff7bd 7ec2cc 579bc1 337696 23486f 193251 fff0a0 5ebbc6",
    canyon:   "6a446c d27062 f8af5e ffe8a2 d48360 ac5257 6a4252 462939 261b38 ffe198 b36356",
    cathedral:"242957 575396 a5a4d7 fcd4c4 8c81ad 655f94 3e436d 2c2a57 181739 ffe8ad 807bb3",
    lunar:    "080e32 202662 533c95 b277b6 625398 393776 292955 1a1c45 100d29 ffe6bf 52549d",
    cataclysm:"140b2c 541946 b43b62 ff9167 902549 672144 421937 291332 140d23 ffbb6a 852951",
    grove:    "120f38 363365 6b7299 b6edc5 53898b 286573 224358 182e48 101a30 78ffbf 388888",
    blossom:  "27173e 603c79 c0618f ffac87 a65183 754075 452e62 281f4a 191431 ffd581 ab628b",
    drought:  "65396a cb6364 ff9a57 ffea9c c7745b 974959 6b3745 44293e 261931 ffe390 d68254",
    monsoon:  "0e193d 32396c 3a7893 9dd4bb 48788d 305874 21415c 132c45 0b192f afffeb 358093",
    frost:    "1b3463 376f9c 7fd1de e3f9ef 86bbd2 5987b2 2f5f87 234268 182445 f0faff 6cafcb",
    core:     "231949 604298 c05d95 ffac69 b55781 824477 50396b 2f2151 1c1533 ffec8d 9d5493",
    hive:     "1e1139 592657 9d4369 e28d84 9b4361 742d56 462047 2d193f 180f2b ffbe59 843a68",
    spore:    "141032 322b58 77408d cf7ac4 66377c 472e6d 322354 20173e 120c27 b1f895 624483"
  };
  function landscapeKey(theme,sub) {
    if(theme==="ch3_seasons")return getCh3Zone(sub);
    if(theme==="ch2_corrupted")return /corolla|carnivore|dark_heart|pericarp/.test(sub)?"blossom":"grove";
    if(theme==="ch4_pest_abyss")return /virus|mycelium|nematode|chrysalis/.test(sub)?"spore":"hive";
    return Object.hasOwn(skies,theme)?theme:"sanctum";
  }

  function landscape(ctx,key,seed) {
    const p=skies[key].split(" ").map(hex=>"#"+hex);
    let cursor=0;
    const rnd=n=>Math.floor(randAt(seed,++cursor)*n);
    const box=(x,y,w,h,c)=>{if(w>0 && h>0)pr(ctx,x,y,w,h,c);};
    function stroke(x,y,u,v,c,w=1){
      const steps=Math.max(1,Math.abs(x-u),Math.abs(y-v));
      for(let i=0;i<=steps;i++)box(x+(u-x)*i/steps,y+(v-y)*i/steps,w,w,c);
    }
    function oval(x,y,w,h,c) {
      for(let j=-h;j<=h;j++){
        const span=Math.round(w*Math.sqrt(1-(j/(h+.25))**2));
        box(x-span,y+j,span*2+1,1,c);
      }
    }
    function star(x,y,c) {box(x-2,y,5,1,c);box(x,y-2,1,5,c);box(x,y,1,1,"#fffce0");}
    function pine(x,y,h,c,hi){
      box(x-1,y-h,3,h,c);
      for(let j=0;j<4;j++){
        const a=y-h+j*h*.14;
        for(let i=0;i<h*.32;i+=2){
          const r=Math.floor(i*(.32+j*.07))+rnd(2);
          box(x-r,a+i,2*r+1,2,c);
          if(i<h*.16||i>h*.26)box(x-r,a+i,r*.7+1,2,hi);
        }
      }
    }
    function tree(x,y,h,bloom=false){
      const size=Math.max(5,Math.round(h/5));
      const mid=bloom?"#b34f75":p[6], light=bloom?"#ff9188":p[5];
      stroke(x-2,y,x+4,y-h*.63,p[8],Math.floor(size*.65));
      for(const d of [1,-1,0]){
        const u=x+d*size*1.5, v=y-h+Math.abs(d)*size;
        stroke(x,y-h*.47,u,v,p[8],4);
        oval(u,v,size+4,size,bloom?"#662f56":p[6]);
        for(let i=0;i<32;i++){
          const xx=u+rnd(2*size)-size, yy=v+rnd(Math.round(1.7*size))-size;
          const r=3+rnd(Math.round(size*.62));
          oval(xx,yy,r,Math.ceil(r*.75),mid);oval(xx-1,yy-2,r-1,Math.floor(r*.52),light);
          box(xx-2,yy-3,3,1,bloom?"#ffcf99":p[4]);
        }
      }
    }
    function house(x,y,mill) {
      const height=mill?35:17;
      box(x-11,y-height,23,height,p[7]);box(x-9,y-height,12,height,p[5]);
      for(let i=0;i<12;i++){const w=i+3;box(x-w,y-height-11+i,w*2,1,p[7]);box(x-w,y-height-11+i,w,1,"#b4584f");box(x-w,y-height-11+i,3,1,"#f69461");}
      box(x-16,y-height,32,2,p[8]);
      for(const u of [-6,3]){
        box(x+u,y-12,5,8,p[8]);box(x+u+1,y-11,3,5,p[9]);box(x+u,y-9,5,1,p[6]);
      }
      if(!mill){box(x+7,y-31,4,12,p[7]);return;}
      const a=y-height+4;
      for(let j=0;j<4;j++){
        const angle=j*Math.PI/2+.53, dx=Math.cos(angle),dy=Math.sin(angle);
        stroke(x,a,x+dx*26,a+dy*26,p[8],2);
        for(let i=7;i<26;i++){
          stroke(x+dx*i,a+dy*i,x+dx*i-dy*5,a+dy*i+dx*5,i%6===0?p[5]:"#f7c980",2);
        }
      }
      oval(x,a,4,4,p[7]);oval(x,a,2,2,p[9]);
    }
    function spire(x,y,h,glass=false) {
      const top=y-h;
      box(x-10,top,21,h,p[7]);box(x-7,top,8,h,p[6]);
      for(let i=0;i<24;i++){
        const w=Math.floor((glass?Math.sqrt(i/24):i/24)*14);
        box(x-w,top-24+i,2*w+1,1,p[7]);box(x-w,top-24+i,w,1,glass?p[5]:p[6]);
        box(x-w,top-24+i,2,1,p[4]);
      }
      box(x,top-34,1,14,p[8]);star(x,top-33,p[9]);
      for(let i=0;i<h-7;i+=16){
        box(x-13,top+i,27,2,p[8]);
        for(let j=-1;j<=1;j++){box(x+j*6-1,top+i+5,3,8,p[5]);box(x+j*6,top+i+5,1,7,p[9]);}
      }
    }
    function flower(x,y,s,shade) {
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3;
        oval(x+Math.cos(a)*s,y+Math.sin(a)*s,s,Math.ceil(s*.8),shade);
        oval(x+Math.cos(a)*s,y+Math.sin(a)*s-2,s-1,Math.ceil(s*.55),p[4]);
      }
      oval(x,y,s,s,p[7]);oval(x,y,s-2,s-2,p[9]);star(x,y,"#fff3b0");
    }
    function shelf(x,y,w,h) {
      for(let i=0;i<w;i++){
        const depth=Math.round(h*(1-Math.abs(i*2/w-1)*.77)) +rnd(5);
        box(x+i,y,1,depth,p[8]);box(x+i,y,1,depth*.7,p[7]);box(x+i,y,1,4+rnd(4),p[6]);
        if(i%6===1)box(x+i,y+4,1,depth*.73,p[5]);
        box(x+i,y-rnd(3),1,3,p[5]);
        if(i%7===0)box(x+i,y-3,2,2,p[9]);
      }
    }
    return {p,rnd,box,oval,star,stroke,pine,tree,house,spire,flower,shelf};
  }

  function vista(ctx,key,seed,sub) {
    const {p,rnd,box,oval,star,stroke,pine,tree,house,spire,flower}=landscape(ctx,key,seed);
    const menu=key==="menu", studio=key==="studio", cave=["catacombs","sewer"].includes(key);
    const night=["menu","studio","lunar","hive","spore","core","cataclysm","grove","blossom"].includes(key);
    const snow=key==="frost", horizon=menu?156:163;
    // Dither only the boundaries between the bands, leaving the sky quiet.
    const rgb=p.slice(0,4).map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
    let prev=p[0];
    for(let y=0;y<horizon+6;y+=6){
      const z=Math.min(2.99,y*3/horizon), a=Math.floor(z);
      const tone="rgb("+rgb[a].map((v,i)=>Math.round(v+(rgb[a+1][i]-v)*(z-a))).join(",")+")";
      box(0,y,480,6,tone);for(let i=0;i<480;i+=2)box(i+(y/6)%2,y,1,1,prev);prev=tone;
    }
    for(let i=0;i<(night?160:35);i++){
      const x=rnd(480), y=rnd(112);
      if(menu && x>94 && x<386 && y<70)continue;
      if(i%17===0) star(x,y,p[9]);else box(x,y,1,1,i%4?p[2]:p[9]);
    }
    const sunX=menu?390:studio?71:seed%2?84+rnd(62):330+rnd(64);
    const sunY=menu?72:64+rnd(26), radius=night?24:18;
    if(!cave){
      ctx.globalAlpha=.14;for(let i=1;i<=3;i++)oval(sunX,sunY,radius+i*5,radius+i*5,p[9]);ctx.globalAlpha=1;
      oval(sunX,sunY,radius,radius,p[9]);
      if(key==="cataclysm"||key==="hive")oval(sunX,sunY-2,radius-3,radius-3,p[0]);
      else if(night){
        for(const [u,v,r] of [[-9,-7,4],[-3,-12,2],[12,8,6],[6,14,2]])oval(sunX+u,sunY+v,r,r,"#f6c78c");
      }
      // Horizontally stretched, sunlit cloud banks.
      for(let j=0;j<14;j++){
        const x=rnd(500),y=(menu?78:48)+rnd(menu?49:77);
        ctx.globalAlpha=.28;
        for(let i=0;i<6;i++){const w=6+rnd(24);box(x+i*6,y-rnd(6),w,3,p[3]);}
        box(x-10,y,80,1,p[9]);ctx.globalAlpha=1;
      }
    }
    for(let row=0;row<3;row++){
      const count=9+row*4, step=480/count;
      const heights=Array.from({length:count},()=>Math.round(96+row*25+rnd(42)-(/drought|canyon|frost/.test(key)?19:0)));
      for(let x=0;x<480;x++){
        const i=Math.floor(x/step),u=x/step-i;
        const k=heights[i], next=heights[(i+1)%count];
        let y=Math.floor(k+(next-k)*u)+rnd(3);
        if(key==="drought" || key==="canyon")y=Math.floor(y/12)*12;
        box(x,y,1,206-y,p[row+4]);box(x,y,1,next<k?4+rnd(5):1,snow?"#e8fbff":row===0?p[3]:p[row+3]);
        if(row===1 && x%6===0)pine(x,y+6,8+rnd(11),p[5],p[4]);
      }
    }
    if(cave){
      for(let x=0;x<480;x+=6)box(x,0,8,16+Math.round(12*Math.cos(x/38))+rnd(14),p[7]);
      for(let x=3;x<500;x+=78){
        box(x,30,15,143,p[6]);box(x+2,30,3,143,p[5]);
        for(let i=0;i<64;i++)box(x+14+i,0,2,72-Math.round(35*Math.sin(i*Math.PI/63)),p[7]);
        star(x+20,74,p[9]);
      }
    }else if(key==="menu"||studio||key==="ruins"||key==="sanctum"||key==="chapel"){
      house(88,157,true);house(123,158,false);house(419,151,false);house(383,152,false);
      tree(151,159,33,true);tree(350,159,30,true);
    }else if(key==="lab"||key==="cathedral"||key==="lunar"||key==="core"||key==="cataclysm"){
      const center=sunX<200?340:128;
      for(let j=-2;j<=2;j++)spire(center+j*28,161,73-Math.abs(j)*18,key==="lab"||key==="lunar");
      if(key==="lab")for(let i=0;i<5;i++)box(0,130+i*6,480,1,p[4]);
    }else if(key==="blossom" || key==="grove"){
      for(const x of [53,170,350,442]){
        tree(x,166,58+rnd(36),key==="blossom");
        if(/corolla|canopy|dark_heart|seed/.test(sub))flower(x,98+rnd(18),7+rnd(6),p[6]);
      }
    }else if(key==="hive" || key==="spore"){
      for(let i=0;i<13;i++){
        const x=rnd(480),y=64+rnd(91),r=7+rnd(14);
        stroke(x,165,x+9,y,p[7],7);oval(x+11,y,r+4,r,p[7]);
        if(key==="spore"){oval(x+10,y-5,r+3,Math.round(r*.6),p[4]);for(let j=0;j<6;j++)box(x+rnd(24),y-rnd(9),2,2,p[9]);}
        else for(let j=-1;j<=1;j++)for(let t=-1;t<=1;t++){const u=x+8*j+11,v=y+7*t+3*(j%2);oval(u,v,3,3,p[4]);oval(u,v,2,2,j===t?p[9]:p[0]);}
      }
    }else {
      for(let i=0;i<24;i++)pine(rnd(480),166,24+rnd(48),p[6],snow?"#badcec":p[5]);
      if(["skywalk","monsoon","drought"].includes(key)){
        for(let i=0;i<7;i++){box(14+i*74,138,7,34,p[7]);box(14+i*74,132,7,5,p[9]);}
        box(0,139,480,4,p[7]);box(0,138,480,1,p[4]);
      }
    }
    box(0,horizon,480,220-horizon,p[10]);
    for(let y=horizon;y<220;y++){
      const x=sunX+rnd(16)-8;
      if(y%3===1)box(x-rnd(14),y,9+rnd(22),1,p[9]);
      for(let i=0;i<6;i++)box(rnd(480),y,rnd(17)+1,1,i%3?p[5]:p[4]);
    }
  }

  function nearShore(ctx,key,seed,sub) {
    const {p,rnd,box,star,stroke,pine,tree,spire,flower,shelf,oval}=landscape(ctx,key,seed+17);
    const frost=key==="frost", menu=key==="menu", studio=key==="studio";
    for (const side of [-1,1]){
      const start=side===-1?0:480;
      for(let i=0;i<150;i+=2){
        const y=158+Math.floor(i*.25)+rnd(3);
        box(start-side*i,y,3,220-y,p[7]);box(start-side*i,y,3,3,p[5]);
        if(i%6===0)box(start-side*i,y+4+rnd(18),5,2,p[6]);
      }
      for(let i=0;i<8;i++){
        const x=start-side*rnd(52);
        pine(x,174+rnd(14),32+rnd(51),p[7],frost?"#e0f2ff":p[6]);
      }
      if(menu||studio||["sanctum","ruins","chapel"].includes(key)){
        tree(start-side*10,171,81,key!=="sanctum");
        const anchor=start-side*28;
        for(let i=0;i<5;i++){
          const x=anchor-side*i*7, y=42+rnd(33);
          stroke(x,0,x,y,p[8]);for(let h=2;h<y;h+=6)box(x+(h%4?0:-2),h,3,3,p[6]);
          if(i%2===0){oval(x,y,3,5,"#e46d49");box(x-1,y-3,3,6,p[9]);star(x,y,"#fff5bb");}
        }
      }
    }
    if(studio){
      for(let j=0;j<5;j++){
        const x=-10+j*96;
        box(x,0,6,195,p[8]);box(x+1,0,1,194,p[5]);
        for(let u=0;u<96;u++)box(x+u,0,1,56-Math.round(44*Math.sin(Math.PI*u/96)),p[8]);
        const a=x+48;box(a,10,1,28,p[6]);oval(a,42,5,8,"#da6844");box(a-3,38,7,8,p[9]);star(a,42,"#fffac9");
      }
      box(0,149,480,4,p[8]);box(0,158,480,2,p[8]);
      for(let x=0;x<480;x+=13)box(x,150,2,34,p[7]);
      box(0,181,480,89,"#4b2c43");
      for(let i=0;i<11;i++){
        box(0,181+i*8,480,1,"#996056");box(0,183+i*8,480,2,"#31213b");
        for(let x=i%2*42;x<480;x+=85)box(x,181+i*8,2,8,"#302035");
      }
      for(const x of [15,35,57,180,203]){
        const y=170-rnd(19);box(x-6,174,13,14,"#a15146");box(x-8,173,17,4,"#f59163");
        stroke(x,174,x,y,"#55ad79",2);
        for(const d of [-1,1])oval(x+d*5,168,5,3,"#3c9068");
        flower(x,y,4,"#ff9667");
      }
      oval(113,197,78,11,"#251932");oval(113,195,75,11,"#fdba60");oval(113,195,73,10,"#206060");
      oval(113,195,63,8,"#5ab3a1");oval(113,195,62,7,"#204559");
      for(let x=56;x<=170;x+=13)star(x,202,p[9]);
      return;
    }
    if(!menu && (/root|cambium|xylem|thicket|fern|bluff|cliff/.test(sub)||key==="grove"||key==="blossom")){
      for(const d of [1,-1]){
        const x=d===1?0:480;
        for(let i=0;i<65;i++){
          const a=x+d*i,b=Math.floor(47+Math.sin(i/19)*20);
          box(a,b,3,6,p[7]);if(i%8===0)box(a,b+3,2,rnd(31),p[6]);if(i%19===0)flower(a,b+6,5,p[3]);
        }
      }
    }
    if(["skywalk","core","monsoon","lunar"].includes(key)){
      for(const x of [28,380]){
        const y=79+rnd(37);
        shelf(x,y,61,22);spire(x+29,y,23);
        for(let i=0;i<5;i++)box(x+6+i*10,y+6,1,13+rnd(18),p[6]);
      }
    }
    if(["sanctum","chapel","lab","cathedral"].includes(key)){
      for(const x of [9,450]){
        box(x,5,18,178,p[8]);box(x+2,8,5,170,p[6]);box(x+3,8,1,174,p[4]);
        for(const y of [25,70,135,172]){box(x-4,y,26,6,p[7]);box(x-4,y,26,1,p[9]);}
      }
      for(let x=0;x<480;x++)box(x,0,1,Math.round(5+43*(Math.abs(x-240)/240)**5),p[8]);
    }
    if(menu){
      for(let i=0;i<480;i++){
        const y=177+Math.round((1+Math.cos((i-240)/75))*17)+rnd(2);
        box(i,y,1,222-y,p[7]);box(i,y,1,2,p[6]);
        if(i%3===0){
          const h=5+rnd(13);box(i,y-h,1,h,p[6]);box(i-1,y-h,2,4,p[5]);
          if(rnd(5)===0)box(i-1,y-h,2,2,"#e5a75f");
        }
      }
    }
    const base=menu?218:201;
    for(let x=0;x<480;x++){
      const y=menu?base:base+Math.round(Math.sin(x/33)*4+Math.cos(x/14)*2);
      box(x,y,1,270-y,p[8]);box(x,y,1,7,p[7]);box(x,y-rnd(4),1,3,frost?"#dff8f8":p[5]);
      if(x%4===0)box(x,y+8,2,rnd(5),p[6]);
      if(rnd(7)===0){
        const h=4+rnd(7);
        box(x,y-h,1,h,p[6]);box(x-2,y-h+3,3,1,p[5]);
        if(rnd(2))box(x-1,y-h,3,2,x%2?p[9]:"#ff8877");
      }
    }
    if(menu){
      box(0,220,480,2,"#ac6556");
      for(let i=0;i<190;i++)box(rnd(480),223+rnd(37),2+rnd(6),2,i%4?p[7]:"#423456");
    }
  }

  // The end credits travel along a single road. Adjacent 800px sections meet
  // at the same elevation, with the skyline travelling at half the street speed.
  const roads = [
    { sky:"sanctum", roof:"#c9563e", trim:"#ffd485", stem:"#64883a", crop:"#ffc64f", bloom:"#fff5b1" },
    { sky:"ruins", roof:"#247a72", trim:"#b5f4cb", stem:"#216c56", crop:"#ed7c99", bloom:"#ffe5e4" },
    { sky:"frost", roof:"#435f92", trim:"#e2faff", stem:"#307578", crop:"#ee9467", bloom:"#ffe7a5" },
    { sky:"chapel", roof:"#984466", trim:"#ffc372", stem:"#435e59", crop:"#ef794a", bloom:"#ffdf77" }
  ];
  function paintVillage(ctx,index,seed) {
    const {sky,roof,trim}=roads[index];
    const {box,stroke,rnd,oval,pine,tree,spire,star}=landscape(ctx,sky,seed);
    const ink="#29213d", beams="#6a4041", plaster="#ffdc9e", shadow="#ac6751";
    function roofLine(x,y,w,h,paint) {
      for(let i=0;i<h;i++){
        const r=Math.round((i+2)*w/(h+1));
        box(x-r,y-h+i,r*2,2,ink);
        box(x-r+2,y-h+i,r*2-4,1,paint);
        if(i%4===1)box(x-r+2,y-h+i,r*2-5,1,"#793c49");
        box(x-r+1,y-h+i,Math.min(4,r),1,trim);
      }
      box(x-w-1,y,2*w+2,3,ink);box(x-w,y,w+5,1,trim);
    }
    function windowAt(x,y,c){
      box(x-1,y-1,10,14,beams);box(x,y,8,11,c);
      box(x+3,y,1,11,beams);box(x,y+4,8,1,beams);
      box(x-2,y+11,12,2,shadow);
    }
    function cottage(x,base,w,h,shop){
      const y=base-h;
      box(x-3,y-14,6,17,shadow);box(x-4,y-14,8,2,ink);
      box(x-w,y,w*2,h,beams);box(x-w+2,y,2*w-4,h-3,plaster);
      box(x+6,y,w-7,h-3,"#e4a16d");
      for(let a=-w;a<w;a+=12)box(x+a,y,2,h,beams);
      roofLine(x,y,w+6,16+Math.round(w/4),roof);
      box(x-w,y+3,w*2,2,shadow);
      if(h>39){
        for(let i=-w+4;i<w-6;i+=13)windowAt(x+i,y+7,trim);
        box(x-w-2,y+21,2*w+4,2,beams);
      }
      box(x-5,base-20,12,19,ink);box(x-4,base-19,10,18,beams);box(x+3,base-11,2,2,trim);
      for(const d of [-1,1])windowAt(x+d*(w-8)-4,base-17,index===3?"#ffef7d":"#8bcdd4");
      if(shop)for(let i=0;i<8;i++){
        const u=x-w+i*w/4;
        box(u,base-22,w/4+1,6,i%2?"#fff2be":roof);box(u,base-16,w/4,2,i%2?shadow:beams);
      }
    }
    function glasshouse(x,y){
      const w=51;
      for(let i=-w;i<=w;i++){
        const h=18+Math.round(34*Math.sqrt(1-(i/w)**2));
        box(x+i,y-h,1,h,i%13===0?"#36465b":i%13===1?trim:"#56b7af");
        box(x+i,y-h,1,3,ink);box(x+i,y-h+3,1,3,trim);
        if(i%13!==0)box(x+i,y-h+8,1,6,"#9de4c6");
      }
      for(let i=0;i<20;i++){
        const u=x-47+rnd(96);oval(u,y-5-rnd(10),4,7,"#328774");box(u,y-18,3,3,i%2?"#ffa09e":trim);
      }
      box(x-w,y-22,2*w,2,ink);box(x-10,y-27,20,27,ink);box(x-8,y-25,16,25,"#477683");
      box(x-1,y-25,2,25,trim);star(x,y-31,trim);
    }
    function tower(x,base,h){
      box(x-15,base-h,30,h,beams);box(x-13,base-h,26,h-2,"#e4ad77");
      box(x+6,base-h,7,h,shadow);
      roofLine(x,base-h,19,31,roof);
      box(x,base-h-41,1,14,ink);box(x+1,base-h-40,12,5,trim);
      for(const d of [-1,1])windowAt(x+d*6-3,base-26,trim);
      if(index===2){
        oval(x,base-h+15,11,11,ink);oval(x,base-h+15,9,9,"#fff2cc");
        stroke(x,base-h+15,x-5,base-h+12,ink,2);stroke(x,base-h+15,x+4,base-h+9,ink,2);
      }
    }
    for(let x=0;x<800;x+=14){
      const h=18+rnd(37);
      box(x,165-h,16,h,"#595778");box(x+1,165-h+2,8,h-2,"#81758a");
      if(x%4===0)roofLine(x+8,165-h,10,9,"#6c6480");
      for(let y=166-h+5;y<153;y+=9)box(x+3,y,3,5,index===3?trim:"#b9adb0");
    }
    for(let x=0;x<800;x+=50){
      const y=168+rnd(7);
      if(x%150===0)pine(x,y,42+rnd(17),"#246066","#598e83");
      else cottage(x,y,21,28+rnd(21),x%100===0);
    }
    for(let x=70;x<800;x+=195){
      if(index===1)glasshouse(x,173);
      else if(index===3){spire(x,165,66,true);cottage(x+38,174,23,44,true);}
      else tower(x,170,index===0?49:66);
      if(index===2)pine(x+54,177,65,"#214766","#81bcc7");
      else tree(x+64,177,39,index===1||index===3);
    }
    if(index===3){
      for(let x=0;x<800;x++){
        const y=82+Math.round(13*Math.sin(Math.PI*(x%100)/100));
        box(x,y,1,1,ink);
        if(x%18===0){box(x,y,1,6,ink);oval(x,y+7,3,5,"#fc7650");box(x-1,y+4,3,6,"#ffdf73");}
      }
    }
  }

  function paintStreet(ctx,index,seed) {
    const {sky,stem,crop,bloom,trim}=roads[index];
    const {box,oval,rnd,stroke,flower,tree}=landscape(ctx,sky,seed);
    box(0,164,800,106,"#315c4e");
    box(0,178,800,92,"#658943");box(0,193,800,28,"#ac684c");box(0,195,800,22,"#e0a56d");
    for(let i=0;i<520;i++){
      const x=rnd(800);
      box(x,195+rnd(21),2+rnd(9),1,i%3?"#c88358":"#f5cc8c");
      const y=160+rnd(19),h=8+rnd(14);
      box(x,y-h,2,h,stem);box(x-2,y-5,4,2,"#9cca58");
      if(index===0){for(let j=0;j<3;j++)box(x-1+j,y-h+j*2,3,3,j%2?trim:crop);}
      else oval(x,y-h,2,2,i%2?crop:bloom);
    }
    for(const y of [181,187]){box(0,y,800,4,"#744745");box(0,y,800,1,"#f5bd79");}
    for(let x=0;x<800;x+=25){box(x,175,5,18,"#633e43");box(x,175,4,16,"#c47e4e");box(x,175,5,2,"#ffdf92");}
    for(const x of [12,318,611,775]){
      if(x===318 && index===1)tree(x,187,61,true);
      else if(x===611 && index===3)tree(x,189,67,true);
      else{
        box(x,132,4,62,"#402d42");box(x,132,1,62,trim);box(x-5,128,14,4,"#30283d");
        box(x-4,116,12,12,"#89484d");box(x-3,117,10,10,trim);
        box(x-6,114,16,3,"#30283d");box(x-3,111,10,4,"#30283d");
        box(x+1,117,2,10,"#95554d");
      }
    }
    // Short selling stalls and hand carts in the spaces between villagers.
    for(const x of [130,521]){
      const y=189;
      box(x-24,y-13,47,12,"#673b3b");box(x-23,y-12,45,7,"#c8774a");
      for(let i=0;i<6;i++){const u=x-19+i*7;oval(u,y-15-rnd(4),4,4,i%2?crop:trim);box(u,y-21,4,2,stem);}
      for(const d of [-1,1]){box(x+d*21,y-42,3,29,"#653b3c");oval(x+d*14,y,5,5,"#392a3f");oval(x+d*14,y,2,2,trim);}
      for(let i=0;i<9;i++){const u=x-27+i*6;box(u,y-44,6,9,i%2?"#fff2bf":roads[index].roof);box(u+1,y-35,4,2,"#7c4144");}
    }
    for(let i=0;i<210;i++){
      const x=rnd(800),y=218+rnd(29);
      oval(x,y,6+rnd(10),6+rnd(10),i%2?"#174950":"#14374b");
      stroke(x,y,x-3,y-7,stem,2);
      if(i%4===1)flower(x,y-6,2,crop);
      else box(x-2,y-7,3,2,i%5?stem:bloom);
    }
  }

  function buildVillage(index) {
    const sky=makeBuf(480,220), town=makeBuf(800,270), street=makeBuf(800,270);
    if(!sky||!town||!street)return null;
    const seed=hashSeed("return-"+index);
    vista(sky.ctx,roads[index].sky,seed,"");
    paintVillage(town.ctx,index,seed+3);
    paintStreet(street.ctx,index,seed+9);
    return {sky:sky.canvas,town:town.canvas,street:street.canvas};
  }

  function buildBackgroundLayers(chapter,theme,subTheme) {
    const sky=makeBuf(BG_W,BG_H),mid=makeBuf(BG_W,BG_H);
    if(!sky||!mid)return null;
    const seed=hashSeed([chapter,theme,subTheme].join("|")), key=landscapeKey(theme,subTheme);
    vista(sky.ctx,key,seed,subTheme);
    nearShore(mid.ctx,key,seed,subTheme);
    return {skyCanvas:sky.canvas,midCanvas:mid.canvas};
  }

  const motionPreference = global.matchMedia?.("(prefers-reduced-motion: reduce)");
  function prefersReducedMotion() {
    return !!motionPreference?.matches;
  }

  function wallSeconds() {
    return (global.performance ? global.performance.now() : Date.now()) / 1000;
  }

  function insect(ctx, x, y, t, kind) {
    const wing = 2 + Math.abs(Math.sin(t * 17)) * 4;
    if (kind === "bird") {
      for (let j = 0; j < 4; j++) {
        pr(ctx, x - j, y - Math.sin(t * 8) * j / 2, 2, 1, "#384851");
        pr(ctx, x + j, y - Math.sin(t * 8) * j / 2, 2, 1, "#384851");
      }
    } else if (kind === "ladybug") {
      pr(ctx, x - 3, y, 7, 5, "#e85b58");
      pr(ctx, x, y, 1, 5, "#292838");
      pr(ctx, x - 2, y + 1, 1, 1, "#292838");
      pr(ctx, x + 2, y + 3, 1, 1, "#292838");
      pr(ctx, x - 1, y - 2, 3, 2, "#292838");
    } else {
      const butterfly = kind === "butterfly";
      const color = butterfly ? ["#eaa3c9", "#baadeb", "#f4cf79"][Math.abs(Math.floor(t)) % 3] : kind === "bee" ? "#e9f1dc" : "#776e87";
      pr(ctx, x - wing, y - 2, wing, butterfly ? 5 : 2, color);
      pr(ctx, x + 2, y - 2, wing, butterfly ? 5 : 2, color);
      pr(ctx, x, y - 1, 2, 5, kind === "bee" ? "#efc55e" : "#342937");
      if (kind === "bee") pr(ctx, x, y + 1, 2, 1, "#342937");
    }
  }

  function applyBackgroundUpgrade(Engine) {
    if (global.__HF_ART_BACKGROUNDS_APPLIED__) return;
    const proto = Engine.prototype;
    const origDestroy = proto.destroy;
    const origDrawThematicBackground = proto.drawThematicBackground;
    const origGround = proto.drawThematicGround;
    const origEntities = proto.drawEntities;
    const origLoadRoom = proto.loadRoom;
    const origMenu = proto.returnToMainMenu;

    proto.isIslandRestored = function (chapter) {
      return !!this.cutscenesSeen?.[`purification_${chapter}`] && !this.assessmentStats?.chapters?.[chapter]?.retrying;
    };

    proto._ecosystemFrame = function () {
      const now = wallSeconds();
      const room = this.WORLD_MAP[this.currentRoomId] || {};
      let eco = this._ecosystem;
      if (!eco || eco.room !== this.currentRoomId) {
        eco = this._ecosystem = { room: this.currentRoomId, last: now, plants: new Map(), motes: [], playerX: this.player?.x, nextMote: 0 };
      }
      const motion = !prefersReducedMotion() && this.settings?.particles !== false && !document.hidden;
      const dt = motion ? Math.max(0, Math.min(0.05, now - eco.last)) : 0;
      eco.last = now;
      const chapter = room.chapter || 1;
      const total = chapter <= 2 ? 10 : 9;
      const progress = this.minigamesCompleted || {};
      const restored = this.isIslandRestored(chapter);
      let count = 0;
      for (let i = 1; i <= total; i++) if (progress[`ch${chapter}_${i}`]) count++;
      const cleared = restored || (room.stageNum <= total && !!progress[`ch${chapter}_${room.stageNum}`]);
      if (eco.cleared === false && cleared && !restored) eco.bloom = 0;
      if (!cleared || eco.bloom == null) eco.bloom = 1;
      if (eco.bloom < 1 && this.gameState === "PLAYING" &&
          document.getElementById("modal-minigame-result")?.classList.contains("hidden") !== false) {
        if (!eco.bloom) {
          const message = ["ต้นกล้าแทงยอด", "ดอกไม้บานรับผีเสื้อ", "น้ำกลับมาสู่ลำธาร", "ตัวห้ำกลับมาดูแลสวน"];
          this.showNotification?.(`🌱 ${message[chapter - 1]} · ฟื้นฟูแล้ว ${count}/${total} แปลง`, "#99f6bb");
        }
        eco.bloom = motion ? Math.min(1, eco.bloom + Math.max(dt, 0.001) / 2.4) : 1;
      }
      eco.cleared = cleared;
      eco.health = restored ? 1 : count / total;
      eco.dt = dt; eco.t = motion ? now : 0; eco.motion = motion;
      if (!motion) eco.motes.length = 0;
      return eco;
    };

    proto.drawEcosystem = function (foreground, eco, art) {
      const ctx = this.ctx, gy = this.groundY || 440, camera = this.cameraX || 0;
      const t = eco.t, ch = art.chapter, lush = eco.cleared;
      const room = this.WORLD_MAP[this.currentRoomId] || {};
      const zone = getCh3Zone(room.subTheme || "");
      if (!foreground) {
        eco.live = 0;
        if (!eco.motion) return;
        if (ch === 1) {
          ctx.globalAlpha = 0.09;
          for (let ray = 0; ray < 3; ray++) for (let y = 0; y < gy; y += 8)
            pr(ctx, 90 + ray * 300 + y * 0.48 + Math.sin(t * 0.2) * 8, y, 18, 8, "#ffe49b");
          ctx.globalAlpha = 1;
          for (let i = 0; i < 8; i++) insect(ctx, ((t * 24 + i * 26 + art.seed % 960) % 1100) - 70, 65 + Math.sin(i * 0.7 + t * 0.5) * 14 + i % 3 * 9, t + i, "bird");
          eco.live += 8;
        }
        if (ch === 2) for (let v = 0; v < 7; v++) {
          const x = ((v * 167 - camera * 0.3) % 1080 + 1080) % 1080 - 50;
          for (let y = 0; y < 95 + v % 3 * 17; y += 5) {
            const bend = Math.sin(t * 1.2 - y / 35 + v) * y / 25;
            pr(ctx, x + bend, y, 2, 6, lush ? "#77b988" : "#577a78");
            if (y % 15 === 0) pr(ctx, x + bend - 3, y, 7, 3, lush ? "#a0ce89" : "#7b86a4");
          }
        }
        if (ch === 3 && zone === "drought") {
          ctx.globalAlpha = 0.13;
          for (let i = 0; i < 12; i++) pr(ctx, i * 86 + Math.sin(t * 3 + i) * 12, 280 + i % 4 * 22, 56, 2, "#ffe0a0");
          ctx.globalAlpha = 1;
        }
        if (ch === 3 && zone === "monsoon") {
          const flash = t % 13;
          if (flash < 0.12 || (flash > 0.22 && flash < 0.29)) {
            ctx.globalAlpha = 0.13; pr(ctx, 0, 0, 960, gy, "#cce8ff"); ctx.globalAlpha = 0.8;
            const lx = 180 + art.seed % 600;
            for (let y = 40; y < 170; y += 5) pr(ctx, lx + (Math.floor(y / 25) % 2 ? 10 : -3) - y / 7, y, 3, 6, "#e5f0ff");
            ctx.globalAlpha = 1;
          }
        }
        return;
      }
      const px = (this.player?.x || 0) + (this.player?.width || 0) / 2;
      const speed = eco.dt > 0 && Number.isFinite(eco.playerX) ? Math.min(700, Math.abs((this.player.x - eco.playerX) / eco.dt)) : 0;
      const grounded = this.player && this.player.y + this.player.height >= gy - 22;
      eco.playerX = this.player?.x;
      const first = Math.floor(camera / 24) - 2;
      for (let i = 0; i < 45; i++) {
        const index = first + i, wx = index * 24 + (art.seed % 11), x = wx - camera;
        let plant = eco.plants.get(index);
        if (!plant) { plant = { bend: 0, velocity: 0 }; eco.plants.set(index, plant); }
        const distance = wx - px;
        const contact = eco.motion && grounded && Math.abs(distance) < 30 && speed > 8;
        const target = contact ? Math.sign(distance || this.player.dx || 1) * (0.55 + Math.min(0.55, speed / 600)) : eco.motion ? Math.sin(t * 1.7 + wx * 0.03) * 0.13 : 0;
        if (!eco.motion) plant.bend = plant.velocity = 0;
        let remaining = eco.dt;
        while (remaining > 0) {
          const dt = Math.min(1 / 120, remaining);
          plant.velocity += ((target - plant.bend) * 110 - plant.velocity * 13) * dt;
          plant.bend += plant.velocity * dt; remaining -= dt;
        }
        const height = 10 + Math.abs((art.seed + index * 7) % 17);
        for (let segment = 0; segment < 6; segment++) {
          const f = segment / 5, bend = plant.bend * height * f * f;
          const yy = gy - f * height + Math.abs(plant.bend) * height * f * 0.15;
          pr(ctx, x + bend, yy, 2, Math.ceil(height / 5), lush ? "#73b87c" : "#698763");
          if (segment === 5) pr(ctx, x + bend - 3, yy - 2, 7, 3, index % 4 === 0 ? "#ddbd6e" : "#a4bc80");
        }
        if (contact && t >= eco.nextMote && eco.motes.length < 24) {
          eco.motes.push({ x: wx, y: gy - height, vx: Math.sign(distance || 1) * (24 + speed * 0.08), vy: -32 - speed * 0.04, age: 0 });
          eco.nextMote = t + 0.055;
        }
      }
      for (const index of eco.plants.keys()) if (index < first - 3 || index > first + 48) eco.plants.delete(index);
      for (let i = eco.motes.length - 1; i >= 0; i--) {
        const m = eco.motes[i]; m.age += eco.dt; m.x += m.vx * eco.dt; m.vy += 38 * eco.dt; m.y += m.vy * eco.dt;
        if (m.age > 1.1) { eco.motes.splice(i, 1); continue; }
        ctx.globalAlpha = 1 - m.age / 1.1;
        pr(ctx, m.x - camera, m.y, 3, 2, lush ? "#efb5ca" : "#bdce85");
        eco.live = (eco.live || 0) + 1;
      }
      ctx.globalAlpha = 1;
      if (!eco.motion) return;
      for (let i = 0; i < 16 && (eco.live || 0) < 60; i++) {
        eco.live = (eco.live || 0) + 1;
        const seed = randAt(art.seed, i), x = ((seed * 1100 + t * (8 + i % 4 * 3) - camera * 0.5) % 1040 + 1040) % 1040 - 40;
        const y = gy - 30 - seed * 160 + Math.sin(t * (0.8 + seed) + i) * 20;
        if (ch === 1 && i < 5 || ch === 2 && lush && i < 7) insect(ctx, x, y, t + i, "butterfly");
        else if (ch === 4) insect(ctx, x + Math.sin(t * 13 + i) * (lush ? 2 : 7), y, t + i, lush ? i % 2 ? "ladybug" : "bee" : "pest");
        else if (ch === 3 && zone === "monsoon") {
          const progress = (t * 2 + seed) % 1;
          pr(ctx, x, gy - (1 - progress) * 240, 1, 9, "#a1c9e5");
          if (progress < 0.22) for (const side of [-1, 1]) pr(ctx, x + side * progress * 25, gy - Math.sin(progress / 0.22 * Math.PI) * 6, 3, 1, "#c6e3ee");
        } else if (ch === 3 && zone === "frost") {
          const sy = (seed * gy + t * 22) % gy;
          pr(ctx, x + Math.sin(t * 1.5 + i) * 18, sy, 3, 1, "#e3f3ff");
          pr(ctx, x + Math.sin(t * 1.5 + i) * 18 + 1, sy - 1, 1, 3, "#e3f3ff");
        } else {
          ctx.globalAlpha = 0.4 + (1 + Math.sin(t * 3 + i)) * 0.25;
          pr(ctx, x, y, ch === 2 && lush ? 4 : 2, 2, ch === 3 ? "#dfbc85" : ch === 2 ? lush ? "#f0aed2" : "#bd9fe3" : "#ffe39c");
        }
      }
      ctx.globalAlpha = 1;
    };

    // The island recovers across rooms. A just-cleared plot grows outwards from the player.
    function drawRecovery(ctx, eco, art, camera, gy, origin) {
      if (!eco.health && !eco.cleared) return;
      const ch = art.chapter;
      const first = Math.floor(camera / 48) - 1;
      const hue = ["#ffd35c", "#ff94bf", "#8cdffd", "#ffad52"][ch - 1];
      for (let index = first; index < first + 23; index++) {
        const seed = randAt(art.seed, index + 160);
        const wx = index * 48 + Math.floor(seed * 18);
        const x = wx - camera;
        const grow = Math.max(0, Math.min(1, eco.bloom * 2.8 - Math.min(1.8, Math.abs(wx - origin) / 320)));
        if (ch === 3 && (eco.cleared || eco.health >= 0.3)) {
          const depth = Math.round((eco.cleared ? 9 * grow : 2) + eco.health * 7);
          pr(ctx, x - Math.floor(seed * 18), gy + 17, 48, depth, "#267b8a");
          pr(ctx, x - Math.floor(seed * 18), gy + 17, 48, 2, "#72bdaf");
          pr(ctx, x + (eco.t * 18 + index * 5) % 24, gy + 19 + seed * depth * 0.55, 13, 2, "#c3f7ed");
        }
        if (!eco.cleared && seed > eco.health * 0.55) continue;
        const height = Math.round((eco.cleared ? 30 + seed * 28 : 16 + seed * 15) * grow);
        if (height < 2) continue;
        const y = gy - height, sway = Math.sin(eco.t * 2 + index) * 2;
        pr(ctx, x - 9, gy - 3, 20, 5, "#245343");
        pr(ctx, x, y, 4, height, "#33734c");
        pr(ctx, x + 1, y, 2, height, "#8ebf59");
        for (let n = 0; n < Math.floor(height / 11); n++) {
          const side = n % 2 ? -1 : 1;
          const top = gy - 6 - n * 9;
          pr(ctx, x + (side < 0 ? -9 : 2), top - 3, 11, 5, "#45864e");
          pr(ctx, x + (side < 0 ? -13 : 6), top - 6, 10, 4, n % 2 ? "#8dca58" : "#b2d976");
        }
        if (height < 25) continue;
        const bx = x + 1 + sway;
        if (ch === 1) {
          for (let g = 0; g < 5; g++) {
            pr(ctx, bx + g * 2, y + g * 2 - 8, 4, 8, g % 2 ? "#d98938" : hue);
          }
        } else {
          pr(ctx, bx - 8, y - 3, 17, 7, hue);
          pr(ctx, bx - 3, y - 8, 7, 17, hue);
          pr(ctx, bx - 3, y - 3, 7, 7, "#ffec96");
          pr(ctx, bx - 1, y - 1, 3, 3, "#b56231");
        }
        if (index % 4 === 0 && eco.cleared && (eco.live || 0) < 60) {
          const lift = Math.sin(eco.t * 3 + index) * 5;
          insect(ctx, bx + Math.sin(eco.t + index) * 17, y - 18 + lift, eco.t, ch === 4 ? "ladybug" : "butterfly");
          eco.live = (eco.live || 0) + 1;
        }
      }
    }

    proto._getRoomLifeArt = function () {
      if (!this._roomLifeCache) this._roomLifeCache = new Map();
      const room = this.WORLD_MAP[this.currentRoomId] || {};
      const chapter = room.chapter || 1;
      const lush = this.isIslandRestored(chapter);
      const key = `${this.currentRoomId}|${lush}`;
      let art = this._roomLifeCache.get(key);
      if (art) return art;
      const buf = makeBuf(BG_W, BG_H);
      if (!buf) return null;
      const ctx = buf.ctx, seed = hashSeed(this.currentRoomId);
      const keyArt=landscapeKey(room.theme,room.subTheme);
      const { shelf,tree,flower,pine,rnd } = landscape(ctx,lush?"sanctum":keyArt,seed);
      const wx=70+seed%310;
      // Small islands and foreground edges leave the centre open for navigation.
      const falls=keyArt==="skywalk" || keyArt==="grove" || keyArt==="monsoon" || lush;
      if(falls){
        shelf(wx-16,96,48,18);
        if(chapter===2)flower(wx+10,87,5,"#ff9879");
        else pine(wx+14,96,27,"#275362","#318069");
      }
      for(const x of [29,450]){
        const y=198+rnd(13);
        if(lush || chapter===1)tree(x,y,22+rnd(15),lush);
        else if(chapter===2 || chapter===4)flower(x,y-6,6,"#de7396");
        else pine(x,y,35,"#284759","#498194");
      }
      art = { canvas: buf.canvas, seed, waterfallX: wx, chapter, lush, falls };
      setLRU(this._roomLifeCache, key, art, 12);
      return art;
    };

    proto.drawWorldLife = function (foreground) {
      const art = this._getRoomLifeArt();
      if (!art) return;
      const ctx = this.ctx;
      const eco = foreground && this._ecosystem?.room === this.currentRoomId ? this._ecosystem : this._ecosystemFrame();
      const t = eco.t * 60;
      const gy = this.groundY || 440;
      ctx.save(); ctx.imageSmoothingEnabled = false;
      if (!foreground) {
        const offset = Math.round((this.cameraX || 0) * 0.36) % 960;
        ctx.drawImage(art.canvas, -offset, 0, 960, gy);
        ctx.drawImage(art.canvas, 960 - offset, 0, 960, gy);
        for (let repeat = 0; art.falls && repeat < 2; repeat++) {
          const x = art.waterfallX * 2 - offset + repeat * 960;
          pr(ctx, x, 192, 14, 176, art.lush || art.chapter < 4 ? "#74bdd0" : "#85bfa2");
          for (let drop = 0; drop < 12; drop++) {
            const y = 194 + (drop * 16 + t * 2) % 164;
            pr(ctx, x + (drop % 3) * 4, y, 3, 10, "#d3eee2");
          }
          pr(ctx, x - 5, 368, 24, 4, "#b9dbda");
        }
      }
      if (foreground) drawRecovery(ctx, eco, art, this.cameraX || 0, gy, (this.player?.x || 0) + 20);
      this.drawEcosystem(foreground, eco, art);
      ctx.restore();
    };

    proto.drawThematicGround = function () {
      const res = origGround.apply(this, arguments);
      this.drawWorldLife(true);
      return res;
    };

    proto.drawEntities = function () {
      const ctx = this.ctx, eco = this._ecosystem || this._ecosystemFrame(), t = eco.t;
      const shifted = [];
      let res;
      try {
        for (const ent of this.entities || []) {
          if (ent.type !== "altar" && ent.type !== "portal" && !ent.type?.startsWith("minigame")) continue;
          shifted.push([ent, ent.y]);
          ent.y += eco.motion ? Math.sin(t * 1.8 + ent.x * 0.01) * 2.5 : 0;
        }
        res = origEntities.apply(this, arguments);
        ctx.save();
        try {
          for (const [ent] of shifted) {
            const x = ent.x - (this.cameraX || 0) + ent.width / 2, y = ent.y + ent.height / 2;
            if (x < -100 || x > 1060) continue;
            const color = ent.type === "altar" ? "#f7d98e" : ent.type === "portal" ? "#91e6dc" : "#b9a9ee";
            const radius = ent.type === "portal" ? 46 : 26;
            for (let band = 0; band < 3; band++) {
              ctx.globalAlpha = 0.055 + band * 0.025;
              pr(ctx, x - 9 + band * 3, y - 100, 18 - band * 6, 100 + ent.height / 2, color);
            }
            for (let r = 0; r < 6; r++) {
              if (eco.motion && eco.live >= 60) break;
              eco.live = (eco.live || 0) + 1;
              const angle = r * Math.PI / 3 + t * 0.7;
              ctx.globalAlpha = 0.45 + Math.sin(t * 2 + r) * 0.2;
              pr(ctx, x + Math.cos(angle) * radius, y + Math.sin(angle) * radius * 0.6, 3, 5, color);
              if (eco.motion && eco.live < 60) {
                eco.live++;
                const rise = (t * 22 + r * 19) % 100;
                pr(ctx, x - 8 + r * 3, y - rise, 2, 3, color);
              }
            }
          }
        } finally { ctx.restore(); }
      } finally {
        for (const [ent, y] of shifted) ent.y = y;
      }
      return res;
    };

    proto.loadRoom = function () {
      this._ecosystem = null;
      return typeof origLoadRoom === "function" ? origLoadRoom.apply(this, arguments) : undefined;
    };
    proto.returnToMainMenu = function () {
      this._ecosystem = null;
      return typeof origMenu === "function" ? origMenu.apply(this, arguments) : undefined;
    };

    proto._initArtBgCache = function () {
      if (!this._artBgCache) this._artBgCache = new Map();
    };

    // Pixel-art Floating Island upgrade (stepped cluster foliage instead of smooth circles)
    proto.drawFloatingIsland = function (ctx, x, y, width, height, opts = {}) {
      ctx.save();
      const ix = Math.round(x);
      const iy = Math.round(y);
      const w = Math.round(width);
      const h = Math.round(height);
      const prev = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = false;

      // Stepped underside stone crags
      pr(ctx, ix + 4, iy + 8, w - 8, Math.round(h * 0.42), opts.stoneColor || "#4a3525");
      pr(ctx, ix + Math.round(w * 0.16), iy + Math.round(h * 0.42), Math.round(w * 0.68), Math.round(h * 0.32), opts.darkStoneColor || "#312217");
      pr(ctx, ix + Math.round(w * 0.34), iy + Math.round(h * 0.7), Math.round(w * 0.3), Math.round(h * 0.25), opts.darkStoneColor || "#241911");

      // Dangling pixel vines
      for (let v = 0; v < (opts.vineCount || 3); v++) {
        const vx = ix + Math.round(w * (0.22 + v * 0.28));
        pr(ctx, vx, iy + Math.round(h * 0.45), 2, 10 + (v % 2) * 8, opts.vineColor || "#2d6a4f");
      }

      // Soil rim + stepped turf
      pr(ctx, ix, iy + 2, w, 6, opts.soilColor || "#5a3a22");
      pr(ctx, ix - 2, iy - 2, w + 4, 5, opts.grassColor || "#52b788");
      pr(ctx, ix - 2, iy - 2, w + 4, 2, "#95d5b2");

      if (opts.feature === "tree") {
        const tx = ix + Math.round(w * 0.46);
        pr(ctx, tx - 3, iy - 16, 6, 14, "#5c4033");
        drawPixelCanopy(ctx, tx, iy - 22, 12, 8, "#1b4332", opts.foliageColor || "#2d6a4f", "#74c69d", "#0b1914");
        if (opts.hasFruit) {
          pr(ctx, tx - 5, iy - 23, 3, 3, "#e63946");
          pr(ctx, tx + 3, iy - 19, 3, 3, "#e63946");
        }
      } else if (opts.feature === "greenhouse") {
        const gx = ix + Math.round(w * 0.28);
        pr(ctx, gx, iy - 14, 26, 12, "rgba(216, 243, 220, 0.7)");
        pr(ctx, gx, iy - 14, 26, 2, "#40916c");
        pr(ctx, gx + 12, iy - 14, 2, 12, "#40916c");
      }

      ctx.imageSmoothingEnabled = prev;
      ctx.restore();
    };

    // Menu and wardrobe use the same islands at a different time of day.
    // Bake their static art once; keep motes and the chase independent.
    function stage(engine,key) {
      engine._initArtBgCache();
      let canvas=engine._artBgCache.get(key);
      if(!canvas){
        const buf=makeBuf(480,270);
        if(!buf)return;
        const seed=hashSeed(key);
        vista(buf.ctx,key,seed,"");
        nearShore(buf.ctx,key,seed,"");
        canvas=buf.canvas;
        setLRU(engine._artBgCache,key,canvas,8);
      }
      const ctx=engine.ctx;
      ctx.save();
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(canvas,0,0,960,540);
      if(engine.settings?.particles!==false&&!prefersReducedMotion()){
        const t=wallSeconds();
        for(let j=0;j<25;j++){
          const x=50+(j*137)%845+Math.sin(j+t*.6)*15;
          const y=248+(j*47)%172+Math.sin(t+j)*11;
          ctx.globalAlpha=.5+.45*Math.cos(t*1.8+j);
          pr(ctx,x,y,3,3,"#fff997");
        }
      }
      ctx.restore();
    }
    proto.drawHomecoming = function(scene) {
      const { elapsed, reduced, chapter } = scene;
      const ctx=this.ctx, finale=chapter===4;
      const at=elapsed/scene.shotMs;
      const index=Math.min(finale?3:0, Math.floor(at));
      const view=finale?index:chapter-1;
      const phase = reduced ? (view === 3 ? .8 : .42) : at - index;
      const camera=(view+phase)*800-240;
      const t=reduced?0:elapsed*.001;
      const get=i=>{
        if(!scene.art.has(i))scene.art.set(i,buildVillage(i));
        return scene.art.get(i);
      };
      const current=get(view);
      if(!current)return;
      ctx.save();ctx.imageSmoothingEnabled=false;
      // The sky dissolves behind a single unbroken tracking shot. The camera
      // never resets at a chapter boundary, including in the moving foreground.
      const next=finale && view<3 && !reduced && phase>.84 ? get(view+1):null;
      const blend=Math.min(1,Math.max(0,(phase-.84)/.16));
      function skyline(art,alpha) {
        ctx.globalAlpha=alpha;
        ctx.drawImage(art.sky,0,0,960,440);
        const x=-Math.round((camera/2+600)%800)*2;
        ctx.drawImage(art.town,x,0,1600,540);
        if(x < -640)ctx.drawImage(art.town,x+1600,0,1600,540);
      }
      skyline(current,1);
      if(next)skyline(next,blend);
      ctx.globalAlpha=1;
      const sections=[Math.floor(camera/800),Math.floor((camera+480)/800)];
      const local=i=>finale?Math.max(0,Math.min(i,3)):view;
      for(let i=sections[0];i<=sections[1];i++){
        const art=get(local(i));
        if(art)ctx.drawImage(art.street,Math.round((800*i-camera)*2),0,1600,540);
      }
      if(!scene.cast){
        scene.cast=[[],[],[],[]];
        for (const room of Object.values(this.WORLD_MAP||{})) {
          for(const ent of room.entities||[])if(ent.type==="npc")scene.cast[(room.chapter||1)-1]?.push({...ent});
        }
      }
      function actor(engine,npc,x,y,pose,right,hero=false){
        if(x < -80 || x > 1040)return;
        ctx.save();
        ctx.translate(Math.round(x),y);
        ctx.scale(1.55,1.55);
        engine.drawProceduralSprite(ctx,-16,-48,32,48,npc?.gender||"farmer_m",reduced?"idle":pose,
          Math.floor(t*60),right,hero,npc?.custom,hero?null:npc);
        ctx.restore();
      }
      let talkX=-200,talk=-1;
      for(let i=sections[0];i<=sections[1];i++){
        const n=local(i), people=scene.cast[n], offset=(i*800-camera)*2;
        const localTime=reduced?1.9:(at-(finale?i:0))*scene.shotMs/1000;
        const a=offset+406, b=offset+1208;
        // A neighbour carrying produce, two pairs talking, and a returning traveller.
        actor(this,people[0],offset+100+localTime*60,420,"walk",true);
        actor(this,people[1],a-45,403,"idle",true);
        actor(this,people[2],a+45,405,Math.sin(t*4)>0?"interact":"idle",false);
        actor(this,people[3],offset+946-localTime*63,428,"walk",false);
        actor(this,people[4],b-38,400,"idle",true);
        actor(this,people[5],b+54,404,Math.cos(t*4)>0?"interact":"idle",false);
        const home=finale && i===3;
        if(home)actor(this,this.player,offset+1448+Math.min(4.3,localTime)*29,417,localTime>=4.3?"idle":"walk",true,true);
        else if(i<4)actor(this,people[6],offset+1430+localTime*30,418,"walk",true);
        if(i===view) {
          talk=phase<.5?0:1;
          talkX=talk===0?a:b;
        }
      }
      if(this.settings?.particles!==false){
        for(let j=0;j<32;j++){
          const x=Math.floor(((j*119-t*39)%1050+1050)%1050)-36;
          const y=68+((j*43+t*(11+j%5))%280);
          const color=j%2?"#fffaae":roads[view].bloom;
          pr(ctx,x,y,5,3,color);pr(ctx,x+1,y-2,2,6,color);
        }
      }
      if(!finale && !reduced && phase<.56){
        const edge=Math.min(960,phase*1940);
        ctx.fillStyle="rgba(30,17,53,"+(.74*(1-phase/.56))+")";
        ctx.fillRect(edge,0,960-edge,540);
        for(let k=0;k<25;k++)pr(ctx,edge+10*Math.sin(k+t*6),k*22,3,11,"#ffeda0");
      }
      if(scene.bubble){
        const visible = talkX >= 70 && talkX <= 895 && !(finale && at > 3.74);
        scene.bubble.hidden=!visible;
        if(visible){
          const line=scene.lines[view][talk];
          if(scene.bubble.textContent!==line) {
            scene.bubble.textContent=line;
            this.playCharacterLine?.(line, "ชาวเกาะ");
          }
          scene.bubble.style.left=Math.max(16,Math.min(84,talkX/9.6))+"%";
        }
      }
      if(!reduced){
        const fade=Math.max(0,1-elapsed/420,1-(scene.durationMs-elapsed)/640);
        if(fade>0){ctx.globalAlpha=Math.min(1,fade);pr(ctx,0,0,960,540,"#0c1124");}
      }
      ctx.restore();
    };

    proto.paintChapterTitle = function(ch) {
      const canvas=document.getElementById("hf-chapter-vista");
      const ctx=canvas?.getContext?.("2d");
      if(!ctx)return;
      const key=["sanctum","blossom","frost","hive"][ch-1];
      const seed=hashSeed("overture"+ch);
      vista(ctx,key,seed,"");
      nearShore(ctx,key,seed,"");
    };
    proto.drawStudioLandscape = function () { stage(this,"studio"); };
    proto.drawMenuScene = function () {
      stage(this,"menu");
      const mc=this.menuChase,ctx=this.ctx;
      if(!mc)return;
      ctx.save();
      const right=mc.direction>0;
      for(const puff of mc.dustParticles){
        ctx.globalAlpha=Math.max(0,Math.min(.6,puff.life/40));
        pr(ctx,puff.x,puff.y,puff.size,puff.size,"#f7cf8f");
      }
      ctx.globalAlpha=1;
      this.drawDemonSprite(ctx,mc.demonX-15,349,78,92,"run",mc.frameCount,right);
      this.drawProceduralSprite(ctx,mc.heroX,mc.heroY,32,48,this.player?.gender || "farmer_m","run",mc.frameCount,right,true);
      if(mc.panicTimer>0||mc.frameCount%80<40){
        const x=mc.heroX+15,y=mc.heroY-24;
        pr(ctx,x-1,y-1,6,12,"#521939");pr(ctx,x,y,4,9,"#ffe683");pr(ctx,x,y+12,4,4,"#ffad56");
      }
      ctx.restore();
    };

    proto.drawThematicBackground = function (theme) {
      this._initArtBgCache();
      const ctx = this.ctx;
      if (!ctx) return;

      const room = (this.WORLD_MAP && this.WORLD_MAP[this.currentRoomId]) || {};
      const ch = room.chapter || 1;
      const subTheme = room.subTheme || "";
      const key = `${ch}|${theme || "chapel"}|${subTheme}`;

      let entry = this._artBgCache.get(key);
      if (!entry) {
        entry = buildBackgroundLayers(ch, theme, subTheme);
        if (entry) setLRU(this._artBgCache, key, entry, 8);
      }

      if (entry && typeof ctx.drawImage === "function") {
        const prevSmooth = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        const gy = this.groundY || 440;

        // 1. Integer 2x scaled pixel-art sky layer
        ctx.drawImage(entry.skyCanvas, 0, 0, 960, gy);

        // 2. Integer-snapped horizontal parallax midground
        const pxShift = Math.round((((this.cameraX || 0) * 0.22) % BG_W + BG_W) % BG_W) * 2;
        ctx.drawImage(entry.midCanvas, -pxShift, 0, 960, gy);
        ctx.drawImage(entry.midCanvas, 960 - pxShift, 0, 960, gy);

        // 3. Sub-soil dark base below groundY
        ctx.fillStyle = ch === 1 ? "#1a110a" : "#0b0710";
        ctx.fillRect(0, gy, 960, 540 - gy);

        // 4. Stepped drifting pixel clouds / atmospheric particles (only if enabled and not reduced-motion)
        const allowMotion = (!this.settings || this.settings.particles !== false) && !prefersReducedMotion();
        const frame = wallSeconds() * 60;
        if (allowMotion && theme !== "sewer" && theme !== "catacombs") {
          const isDark = theme === "cataclysm" || theme === "lunar" || theme === "ch2_corrupted" || theme === "ch4_pest_abyss";
          const cloudCol = isDark ? "rgba(192, 132, 252, 0.16)" : "rgba(255, 255, 255, 0.42)";
          for (let c = 0; c < 3; c++) {
            const cx = Math.round(((frame * (0.25 + c * 0.08) + c * 310) % 1080) - 90) & ~1;
            const cy = 44 + c * 34;
            pr(ctx, cx, cy, 48, 8, cloudCol);
            pr(ctx, cx + 10, cy - 6, 24, 6, cloudCol);
          }
        }

        this.drawWorldLife(false);

        // 5. Restrained contrast vignette when enabled
        if (!this.settings || this.settings.vignette !== false) {
          ctx.fillStyle = "rgba(0, 0, 0, 0.12)";
          ctx.fillRect(0, 0, 960, 14);
          ctx.fillRect(0, gy - 16, 960, 16);
        }

        ctx.imageSmoothingEnabled = prevSmooth;
      } else if (typeof origDrawThematicBackground === "function") {
        origDrawThematicBackground.call(this, theme);
      }
    };

    proto.destroy = function () {
      this._ecosystem = null;
      if (this._roomLifeCache) this._roomLifeCache.clear();
      if (this._artBgCache) this._artBgCache.clear();
      return typeof origDestroy === "function" ? origDestroy.apply(this, arguments) : undefined;
    };

    if (global.gameEngine && global.gameEngine instanceof Engine) {
      global.gameEngine._initArtBgCache();
    }
    global.__HF_ART_BACKGROUNDS_APPLIED__ = true;
  }

  (function wait() {
    if (global.TerraQuestSuperEngine && global.TerraQuestSuperEngine.prototype && global.__HF_GRAPHICS_UPGRADE_APPLIED__) {
      applyBackgroundUpgrade(global.TerraQuestSuperEngine);
    } else if (typeof setTimeout === "function") {
      setTimeout(wait, 20);
    }
  })();
})(typeof window !== "undefined" ? window : globalThis);
