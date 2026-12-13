"use client";

import { useEffect, useRef } from "react";
import { loadArt } from "../../lib/portrait-art";
const ink="#261c39";
const rnd=n=>Math.abs(Math.sin(n*172.46+7.37)*9734.47)%1;

// Static layers are baked once per milestone. Only the moving sprites
// and the windmill are repainted while this section is on screen.
function village(level) {
  const canvas=document.createElement("canvas");
  canvas.width=640;canvas.height=206;
  const ctx=canvas.getContext("2d");
  function box(x,y,w,h,c){
    ctx.fillStyle=c;
    ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  }
  function disk(x,y,r,c){
    for(let j=-r;j<=r;j++){
      const d=Math.round(Math.sqrt(r*r-j*j));
      box(x-d,y+j,d*2+1,1,c);
    }
  }
  const sky=["#3e386e","#604780","#855187","#ae617e","#d76d73","#f68c6b","#ffab69","#ffcb7a","#ffe495"];
  sky.forEach((c,i)=>box(0,i*12,640,12,c));
  for(let i=0;i<128;i++)box(rnd(i)*640,Math.floor(rnd(i+19)*8)*12-1,2+rnd(i+9)*14,2,"#ffb9812b");
  disk(430,74,40,"#ffdb841f");disk(430,74,32,"#ffe78444");disk(430,74,24,"#fff0a7");
  for(let i=0;i<22;i++){
    const x=rnd(i+4)*670-20, y=12+rnd(i+99)*64;
    box(x-12,y,32,2,"#ffb0978a");box(x+6,y-3,26,5,"#ffa68a8f");
    box(x+18,y-5,15,5,"#f7a48c8f");box(x+20,y+2,31,1,"#ffc28f");
  }
  for(let layer=0;layer<3;layer++){
    for(let x=0;x<640;x+=2) {
      const y=Math.round(83+layer*14+Math.sin(x/38+layer*5)*10+Math.cos(x/16)*4+rnd(x+layer)*3);
      box(x,y,2,142-y,["#a75f73","#684362","#393353"][layer]);
    }
  }
  function tree(x,y,k) {
    box(x-k,y-13*k,k*2,13*k,"#513341");
    for(let i=0;i<4;i++){
      const dx=x+Math.cos(i*2)*4*k,dy=y-(14+Math.sin(i*2)*4)*k;
      disk(dx,dy,6*k,"#1a3042"); disk(dx,dy-2*k,5*k,"#2e5449");
      disk(dx+2*k,dy-4*k,3*k,"#778045");
      box(dx+2*k,dy-7*k,2*k,k,"#d8aa50");
    }
  }
  for(let i=0;i<30;i++)tree(i*23,127,1);
  box(0,120,640,86,"#54423a");
  const green=level===2||level===3;
  for(let i=0;i<5;i++){
    const soil=green?(i%2?"#739438":"#aec945"):(i%2?"#d19453":"#e9ae5e");
    box(0,120+i*6,640,5,soil);
    box(0,125+i*6,640,1,"#916046");
  }
  function cabin(x,y,w,h) {
    const e=y-h;
    box(x-2,e-2,w+4,h+4,ink);box(x,e,w,h,"#c55e3d");
    box(x+w-14,e,14,h,"#873c40");
    for(let n=0;n<h;n+=5)box(x,e+n,w-14,1,"#e6874b");
    for(let i=0;i<3;i++){
      const a=x+5+i*12;
      if(i===1){box(a,y-18,9,19,ink);box(a+2,y-16,6,16,"#783645");box(a+2,y-8,1,2,"#fffbb2");}
      else {box(a,e+8,9,12,ink);box(a+1,e+9,7,9,"#ffd369");box(a+3,e+9,1,9,"#cd6139");box(a+1,e+12,7,1,"#cd6139");}
    }
    box(x+w-10,e-20,7,14,"#723649");box(x+w-11,e-22,9,3,ink);
    for(let n=0;n<18;n++){
      box(x+13-n,e-15+n,w-26+2*n,2,ink);
      if(n>1)box(x+15-n,e-15+n,w-30+2*n,1,n%5===2?"#e86943":"#ac3d42");
      if(n>2)box(x+15-n,e-16+n,4,2,"#ff9956");
    }
    box(x-5,e+3,w+10,3,ink);box(x-3,e+3,w+3,1,"#fa8246");
  }
  if(level>=3)cabin(152,129,56,29);
  if(level>=4){
    cabin(80,133,60,32);cabin(235,128,49,24);cabin(512,132,56,28);
    box(320,83,27,47,ink);box(322,84,23,46,"#eeb274");box(339,84,6,46,"#be6644");
    box(326,113,8,17,"#6c3943");
    for(let j=0;j<16;j++)box(333-j,68+j,1+j*2,2,j===15?ink:"#993546");
  }
  tree(63,146,3);tree(580,143,2);tree(603,143,3);
  if(level>=3){
    for(let a=0;a<640;a+=13){
      if(a>357 && a<478)continue;
      box(a,138,4,14,"#542f3d");box(a,138,3,9,"#efaa59");box(a+2,142,11,3,"#9e543d");
    }
  }
  box(0,152,640,25,"#b66748");box(0,154,640,16,"#e99b61");
  for(let i=0;i<140;i++)box(rnd(i)*640,155+rnd(3+i)*14,1+rnd(i+6)*9,1,i%2?"#f9bb6b":"#ca7954");
  box(0,174,640,32,"#342737");
  function stalk(x,y,h,color,ripe) {
    box(x,y-h,1,h,color);
    box(x-3,y-h+3,3,2,color);box(x+1,y-h+1,3,2,color);
    if(ripe){box(x-1,y-h-5,2,6,"#ffbc39");box(x+1,y-h-6,2,4,"#ffe27a");}
  }
  for(let i=0;i<270;i++){
    const x=Math.floor(rnd(i)*640), y=131+rnd(i+22)*20;
    if (level>=2)stalk(x,y,5+rnd(i+7)*5,i%2?"#467236":"#acbc32",level>=4);
    else if (level && i%3===0)stalk(x,y,4,"#658841",false);
  }
  for(let row=0;row<3;row++){
    box(0,178+row*10,640,6,"#643844");
    for(let x=0;x<640;x+=4){
      const h=rnd(x+row)*11;
      if(!level)box(x,180+row*10,3,2,"#b65d46");
      else if(level===1){if(x%12===0)stalk(x,181+row*10,5,"#87bd54",false);}
      else stalk(x,184+row*10,10+h,["#8aa634","#507831","#315135"][row],level>=4);
    }
  }
  if(level===5){
    for(let x=0;x<640;x++){
      const y=12+16*Math.abs(Math.sin(x/56));
      box(x,y,1,1,ink);
      if(x%16===0)for(let i=0;i<5;i++)box(x+i,y+1+i*2,9-i*2,2,["#ffa638","#ff4661","#58ebca","#fff5a2"][x/16%4]);
    }
  }
  for(const x of [0,633])tree(x,177,4);
  return canvas;
}

function landscape(ctx,base,render,level,t) {
  ctx.drawImage(base,0,0);
  if(level>=4){
    ctx.fillStyle="#f9d89e";
    for(let i=0;i<4;i++){
      const a=t*.67+i*Math.PI/2;
      for(let j=1;j<=26;j++){
        const x=Math.round(332+Math.cos(a)*j),y=Math.round(87+Math.sin(a)*j);
        ctx.fillRect(x,y,j>11?4:2,j>11?4:2);
      }
    }
    ctx.fillStyle=ink;ctx.fillRect(331,86,5,5);
  }
  if(level===5){
    for(let i=0;i<32;i++){
      ctx.fillStyle=i%2?"#ffe477":"#ffd7a1";
      ctx.fillRect(Math.floor((rnd(i)*640+t*6)%640),Math.floor(104-((rnd(i+2)*80+t*11)%80)),2,2);
    }
  }
  if(!render || !level)return;
  for(let i=0;i<level;i++){
    const z=t*.29+i*2.9;
    const x=Math.round([211,418,535,313,101][i]+Math.sin(z)*37);
    const npc=render({gender:i%2?"farmer_m":"farmer_f",custom:{
      hat:["straw","rice","beret","sprout","bandana"][i],hairStyle:i%2?"short":"plaits",
      shirt:"overalls",shirtColor:["#168974","#bd4745","#6285bd","#c88632","#95456e"][i],
      backItem:"seed_basket",tool:"none"
    }},"walk",Math.floor(t*7+i)%8);
    ctx.save();ctx.translate(x,164+i%2*5);if(Math.cos(z)<0)ctx.scale(-1,1);
    ctx.fillStyle="#3c152955";ctx.fillRect(-10,-2,20,4);ctx.drawImage(npc,-16,-36,32,40);ctx.restore();
  }
}

// Paint the animated landscape only while the farm is visible.
export function PixelScene({level}) {
  const ref=useRef(null);
  useEffect(()=>{
    const canvas=ref.current,ctx=canvas.getContext("2d");
    ctx.imageSmoothingEnabled=false;
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    const base=village(level);
    let renderer,active=false,timer,disposed=false;
    function draw(){
      const t=reduce.matches?0:performance.now()/1000;
      landscape(ctx,base,renderer,level,t);
    }
    function refresh(){
      clearInterval(timer);
      if(!active||disposed||document.hidden)return;
      draw();
      if(!reduce.matches)timer=setInterval(draw,100);
    }
    const io=new IntersectionObserver(([entry])=>{
      active=entry.isIntersecting;
      if(active&&!renderer)loadArt().then(fn=>{renderer=fn;refresh();}).catch(()=>{});
      refresh();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange",refresh);reduce.addEventListener("change",refresh);
    return ()=>{disposed=true;clearInterval(timer);io.disconnect();document.removeEventListener("visibilitychange",refresh);reduce.removeEventListener("change",refresh);};
  },[level]);
  return <canvas ref={ref} aria-hidden="true" width={640} height={206}/>;
}
