// Detached, fixed-clock trailer stage. No game sessions, scores or saves are used.
(() => {
  const frame = document.createElement("canvas");
  frame.width = 1280;
  frame.height = 720;
  const g = frame.getContext("2d", { alpha:false });
  const engine = Object.create(TerraQuestSuperEngine.prototype);
  Object.assign(engine,{ctx:g, settings:{particles:true},gameState:"PLAYING"});
  const {sin,cos,floor,PI} = Math;
  const clamp = n => Math.max(0,Math.min(1,n));
  const ease = n => 1-(1-clamp(n))**3;
  const hash = n => (sin(n*72.441+3)*94074.34%1+1)%1;
  const cream="#fff6d6", gold="#ffcf61", mint="#77ffbf", ink="#0b1326";
  const cache = new Map();
  let t;
  function rect(x,y,w,h,c) {
    g.fillStyle=c;
    g.fillRect(x,y,w,h);
  }
  function group(x,y,k,draw,alpha=1) {
    g.save(); g.translate(x,y); g.scale(k,k); g.globalAlpha*=clamp(alpha); draw(); g.restore();
  }
  function zoom(k,draw,x=480,y=270) {
    group(x*(1-k),y*(1-k),k,draw);
  }
  function shade(y,end,a,b) {
    const gr=g.createLinearGradient(0,y,0,end);
    gr.addColorStop(0,a); gr.addColorStop(1,b);
    rect(0,Math.min(y,end),960,Math.abs(end-y),gr);
  }
  function halo(x,y,r,color) {
    const a=g.createRadialGradient(x,y,0,x,y,r);
    a.addColorStop(0,color); a.addColorStop(1,color.slice(0,7)+"00");
    rect(x-r,y-r,r*2,r*2,a);
  }
  function flash(age,amount=.5) {
    group(0,0,1,()=>rect(0,0,960,540,"#fff3c7"),amount*clamp(1-age/.38)**3);
  }
  function star(x,y,s,color=gold) {
    rect(x-3*s,y-s,7*s,s*2,color);
    rect(x,y-4*s,s,8*s,color);
    rect(x-s,y-2*s,s*3,s*4,color);
    rect(x,y-s,s,s*2,cream);
  }
  function fireflies(count=64,color=gold,speed=1) {
    for(let i=1;i<=count;i++){
      const x=floor((hash(i)*1050+t*speed*(12+hash(i+7)*24))%1050)-45;
      const y=floor((hash(i+501)*625+625-(t*speed*(14+hash(i+94)*23))%625)%625)+sin(i+t*2)*12-40;
      const k=1+hash(i+127)*3;
      group(x,y,k,()=>{
        halo(0,0,4,color+"65");
        if(i%7===0)star(0,0,.7,color);
        else rect(-.5,-.5,1,1,color);
      },.55+.44*cos(4*t+i));
    }
  }
  function burst(x,y,age,c=gold) {
    if(age<0||age>.65)return;
    for(let i=0;i<23;i++){
      const a=i*2*PI/23, r=(30+hash(i)*100)*ease(age*2.2);
      group(x+r*cos(a),y+r*sin(a)+120*age*age,1-age,()=>star(0,0,1+hash(i),c),1-age/.65);
    }
  }
  function vista(key,pan=0) {
    if(!cache.has(key))cache.set(key,["vista","nearShore"].map(fn=>{
      const layer=document.createElement("canvas");
      layer.width=480; layer.height=270;
      plates[fn](layer.getContext("2d"),key,plates.hashSeed(key),"");
      return layer;
    }));
    const [sky,foreground]=cache.get(key);
    g.drawImage(sky,-16-32*pan,-17,1024,576);
    g.drawImage(foreground,-32-80*pan,-39,1104,621);
  }
  function town(i,p) {
    if(!cache.has(i))cache.set(i,plates.buildVillage(i));
    const v=cache.get(i);
    g.drawImage(v.sky,0,0,960,440);
    g.drawImage(v.town,-138-p*148,0,1600,540);
    g.drawImage(v.street,-48-p*408,0,1600,540);
  }
  function shadow(x,y,w) {
    group(x,y,1,()=>{
      rect(-w/2,-5,w,10,"#091722");
      rect(-w*.36,-9,w*.72,18,"#091722");
    },.45);
  }
  const farmer={hat:"straw",hairStyle:"plaits",shirt:"overalls",shirtColor:"#188563",
    hairColor:"#aa5436",pantsColor:"#2b4055",backItem:"bloom_pack",tool:"none"};
  function actor(x,y,k,costume="",action="idle",flip=false,up=0) {
    const image=HFCharacterFrame({gender:"farmer_f",custom:{...farmer,costume}},action,floor(t*11)%8);
    shadow(x,y,k*33);
    group(x,y-up,k,()=>{
      if(flip)g.scale(-1,1);
      g.drawImage(image,-32,-72,64,80);
    });
  }
  const painters=["drawDemonSprite","drawFloraArchfiendSprite","drawSeasonArchfiendSprite","drawOverlordFinalBossSprite"];
  function boss(i,x,y,h,age=0) {
    const w=h*.78;
    shadow(x,y,w*.75);
    engine._bossArtClock={time:t,last:performance.now()};
    engine[painters[i]](g,x-w/2,y-h,w,h,age>.6&&age<1.4?"cast":"idle",floor(t*60),false);
  }
  function type(text,x,y,size,color=cream,stroke=5) {
    g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";
    g.font="700 "+size+"px Prompt, sans-serif";
    g.lineWidth=stroke;g.strokeStyle=ink;
    if(stroke)g.strokeText(text,x,y+1);
    g.fillStyle=color;g.fillText(text,x,y);
  }
  function title(text,y,age,accent=gold,size=42) {
    const inTime=ease(age/.32);
    group(480,y+14*(1-inTime),.94+.06*inTime,()=>{
      type(text,0,0,size,cream,6);
      const side=g.measureText(text).width/2+35;
      for(const d of [-1,1]) {
        star(side*d,0,2.3,accent);
        rect((side+16)*d,-1,d*38*inTime,2,accent);
      }
    },.3+inTime);
  }
  function dawn(p) {
    zoom(1.13-p*.13,()=>{
      town(0,p*.65);
      actor(226+240*p,446,2.55,"","walk");
      actor(740-132*p,431,1.95,"druid","walk",true);
      halo(330+260*p,90,360,"#ffdf724c");
      fireflies();
    });
    shade(0,175,"#0c132884","#0c132800");
    title("ครั้งหนึ่ง… บนเกาะทั้งสี่",78,t);
    group(0,0,1,()=>rect(0,0,960,540,ink),1-ease(t/.64));
    group(0,0,1,()=>rect(0,0,960,540,"#250f2c"),clamp((p-.86)*7)**2);
  }
  function curse(age) {
    zoom(1+age*.047,()=>{
      vista("cataclysm",age*.14);
      rect(0,0,960,540,"#19082665");
      halo(480,215,340,"#fc483daa");
      boss(0,480,456,391,age);
      fireflies(135,"#ff733d",2.3);
    });
    shade(312,540,"#04082100","#040821ee");
    title("คำสาปได้กลืนกินผืนดิน",463,age,"#ff8b62",47);
    flash(age);
  }
  function studio(age) {
    const step=floor(age/.6), u=age% .6;
    const cast=["","dino","naruto","druid","cyber","alchemist","goku",""];
    vista("studio",age/5);
    shade(0,210,"#050e21d9","#050e2100");
    for(const [i,set] of ["dino","druid","alchemist","cyber"].entries()){
      const p=ease((age-.2-i*.3)/1.3), d=i%2===0?-1:1;
      actor(480+d*(560-(i<2?202:338)*p),i<2?414:442,i<2?2.5:3,
        set,p<1?"run":"idle",d>0);
    }
    halo(480,330,211,"#93ffce90");
    actor(480,457,4.7+.35*(1-ease(u/.36)),cast[step],
      "idle",false,Math.max(0,sin(u*PI/.4))*18);
    burst(480,302,u,step%2?mint:gold);
    fireflies();
    title("สร้างฮีโร่ในแบบของคุณ",75,age,mint);
    flash(age,.65);
  }
  function explore(age) {
    const i=floor(age/1.2),p=(age-i*1.2)/1.2;
    const c=[gold,"#ff94a6","#c9ffff","#ff9f63"][i];
    vista(["chapel","blossom","frost","drought"][i],p);
    const jump=clamp((p-.18)/.64);
    const x=138+age*130;
    // A continuous side-scrolling path with a pickup at the top of each jump.
    rect(0,404,960,136,"#141d31");
    rect(0,404,960,36,"#47313c");
    rect(0,400,960,12,c);
    for(let j=0;j<27;j++) {
      const px=j*39-floor(age*315)%39;
      rect(px,412,32,9+floor(hash(j)*15),"#84513a");
      rect(px,439,34,12+floor(hash(j+101)*22),"#392636");
      rect(px,400,26,5,cream);
      rect(px+19,397,6,4,c);
      rect(px-3,426,9,3,"#f0bd7877");
    }
    if(p<.5) {
      const px=x+535*(.5-p);
      halo(px,237,66,c+"77");star(px,237,5,c);
    }
    burst(x+8,237,p-.5,c);
    actor(x,423,3.1,"",jump===0||jump===1?"run":jump<.5?"jump":"fall",false,4*jump*(1-jump)*103);
    burst(x-45,408,p-.82,c);
    fireflies(64,c);
    shade(0,195,"#060f24da","#060f2400");
    title("ออกสำรวจทั้ง 4 เกาะ",80,age,c);
    for(let n=0;n<4;n++)rect(403+n*40,128,33,5,n===i?c:"#ffffff78");
    if(i)flash(p,.28);
  }
  function hand(x,y) {
    group(x,y,3,()=>{
      ["B","BB","BWB","BWWB","BWWWB","BWWWWB","BWWWWWB","BWWWWWWB",
       "BWWWBBBBB","BWBWB","BB BWB","B  BWB","    B"].forEach((row,i)=>{
        [...row].forEach((ch,j)=>{ if(ch!==" ")rect(j,i,1,1,ch==="B"?ink:"#fffdf2") });
      });
    });
  }
  function lab(age) {
    const n=floor(age/2.4),u=age-n*2.4;
    vista(["chapel","blossom","monsoon"][n],u*.16);
    rect(0,0,960,540,"#030b1ca6");
    fireflies();
    title(["ปรับดินให้สมดุล","ผสมเกสรให้ดอกติดผล","กู้แปลงผักจากน้ำท่วม"][n],78,u,mint);
    const width=n===2?640:680,h=260;
    const k=(838/width)*(.94+.06*ease(u/.28));
    group(480-width*k/2,300-h*k/2,k,()=>{
      rect(-10,-10,width+20,h+20,ink);
      rect(-5,-5,width+10,h+10,u>1.85?mint:gold);
      rect(0,0,width,h,ink);
      if(n!==2)g.drawImage(board.scenery("day"),0,0,width,h);
      if(n===0) {
        const i=Math.min(4,floor(u/.42));
        board.soilBoard(g,1,{mineral:[60,45,45,45,45][i],water:i>=2?25:15,air:i>=3?25:15,organic:i>=4?5:10});
        hand([200,386,200,386,386][i],(i<2?155:198)+sin(PI*u/.42)*6);
      } else if(n===1) {
        const flowers=[0,1,2,3].map(i=>u>=.65+i*.42);
        board.gardenBoard(g,7,{flowers,hasPollen:u>.22,rainX:615-u*203},floor(t*60),()=>{});
        let x=95;
        for(let i=0;i<4;i++) {
          x+=(i===0?170:110)*ease((u-.25-i*.42)/.4);
          burst(265+i*110,135,u-.65-i*.42);
        }
        hand(x+8,140-44*Math.abs(sin((u-.22)*PI/.42)));
      } else {
        const s=HFFieldLabs.create("drain");
        s.raised=[0,1,2].map(i=>u>.24+i*.27);
        s.open=[0,1,2].map(i=>u>1.11+.34*i);
        HFFieldLabs.render(g,s,floor(t*60));
        const p=u<.86?u/.27:(u-.86)/.34;
        hand(158+208*Math.min(2,floor(p)),(u<.86?70:163)+6*sin(p*PI));
      }
      if(u>1.8)for(let i=0;i<4;i++)burst(90+i*157,44,u-1.84-i*.07,mint);
    });
    flash(u,.26);
  }
  function quiz(age) {
    vista("grove",age*.18);
    actor(240,317,3.1,"","idle");
    boss(1,682,321,266,age);
    fireflies();
    rect(67,310,826,188,"#060e23f7");
    rect(67,310,826,4,gold);
    type("พืชใช้ส่วนใดสังเคราะห์แสงเป็นหลัก?",480,362,30);
    ["ราก","ดอก","ใบ","ผล"].forEach((word,i)=>{
      const hit=i===2&&age>=1.53,x=98+i*194;
      rect(x,401,180,68,hit?mint:"#47627e");
      rect(x+3,404,174,62,hit?"#175542":"#1b304f");
      type(word,x+90,434,29,hit?mint:cream,0);
    });
    hand(197+403*ease((age-.31)/1.25),455+9*cos(age*5));
    burst(575,435,age-1.53,mint);
    if(age>=1.53)flash(age-1.53,.24);
  }
  function duel(age) {
    const i=floor(age/1.8),u=age-1.8*i, c=["#ff774d","#afff70","#98e7ff","#f697ff"][i];
    const k=1.065-.065*ease(u/.38)+u*.022;
    zoom(k,()=>{
      vista(["drought","grove","monsoon","cataclysm"][i],u*.35);
      rect(0,0,960,540,"#160d2348");
      halo(675,246,306,c+"99");
      boss(i,674,450,375,u);
      const x=134+Math.min(u,1.1)*105;
      actor(x,456,3.4,"",u<1.1?"run":"interact");
      // Carry the gold from the successful answer through the four match cuts.
      if(u>.7 && u<1.54) {
        const windup=clamp((u-.7)/.42);
        const travel=clamp((u-1.12)/.42);
        const px=x+59+travel*266,py=354-56*windup-42*travel;
        halo(px,py,87*windup,"#ffca43bd");
        for(let n=0;n<12;n++) {
          const a=n*PI/6+u*3;
          const r=windup*(38+sin(4*a)*7);
          star(px+cos(a)*r,py+sin(a)*r,1.2*windup,cream);
        }
        star(px,py,5*windup,gold);
      }
      burst(574,256,u-1.54);
      if(u>1.54)halo(574,256,188*(1-(u-1.54)/.28),"#fff8a8c4");
      fireflies(114,c,2);
      for(let j=0;j<20;j++){
        const x=(u*670+hash(j)*960)%960;
        rect(x,hash(j+125)*540,15+hash(j+1)*65,2,c+"49");
      }
    },690,310);
    shade(0,220,"#030c22cf","#030c2200");
    type(i<2?"ใช้ความรู้":"พิชิตบอส",237,98,52,cream,7);
    star(77,96,2.5,c);star(400,96,2.5,c);
    flash(u,i===0?.69:.42);
  }
  const letters={
    H:"10001 10001 10001 11111 10001 10001 10001",A:"01110 11011 10001 11111 10001 10001 10001",
    R:"11110 10001 10001 11110 10100 10010 10001",V:"10001 10001 10001 10001 10001 01010 00100",
    E:"11111 10000 10000 11110 10000 10000 11111",S:"01111 10000 10000 01110 00001 00001 11110",
    T:"11111 00100 00100 00100 00100 00100 00100",F:"11111 10000 10000 11110 10000 10000 10000",
    O:"01110 10001 10001 10001 10001 10001 01110",N:"10001 11001 11001 10101 10011 10011 10001",
    I:"11111 00100 00100 00100 00100 00100 11111"
  };
  function logo(word,y,k,colors) {
    const w=word.length*6-1;
    group(480-w*k/2,y,k,()=>{
      for(let layer=0;layer<3;layer++)[...word].forEach((ch,n)=>{
        letters[ch].split(" ").forEach((line,i)=>{
          [...line].forEach((b,j)=>{
            if(b==="0")return;
            const x=n*6+j;
            if(!layer)rect(x-.42,i-.42,1.84,2.35,ink);
            if(layer===1)rect(x,i+.5,1,1.03,"#814236");
            if(layer===2)rect(x,i,1.02,1.02,colors[floor(i/2)]);
          });
        });
      });
    });
  }
  function home(age) {
    if(age<3.6) {
      town(0,.16+age*.18);
      actor(140+91*age,439,3.4,"","run",false,64*Math.max(0,sin((age-1.7)*PI)));
      actor(791-age*66,431,2.45,"druid","walk",true);
      actor(925-age*77,454,2.8,"alchemist","walk",true);
      shade(0,192,"#111c34b5","#111c3400");
      title("คืนชีวิตให้ผืนดินอีกครั้ง",80,age);
      fireflies(99);
      flash(age,1);
      if(age>3.14)flash((3.6-age)*.8,1);
    } else {
      const u=age-3.6;
      vista("menu",.26+u*.08);
      rect(0,0,960,540,"#0a143655");
      halo(480,220,363,"#7253a88a");
      fireflies(80);
      zoom(.76+.24*ease(u/.58)+u*.012,()=>{
        logo("HARVEST",109,15,["#fff7ab","#ffdf68","#ffbc43","#ff9032"]);
        logo("FRONTIER",235,13,["#ffffff","#fff7d5","#ffeeb3","#ffda92"]);
      });
      if(u>.36)title("การผจญภัยรอคุณอยู่",408,u-.36,mint,33);
      flash(u,1);
      group(0,0,1,()=>rect(0,0,960,540,ink),clamp((u-3.11)/.48)**2);
    }
  }
  function poster() {
    vista("grove",.35);
    halo(670,220,370,"#8ffe797c");
    halo(201,241,292,"#ffc15194");
    boss(1,690,491,433);
    actor(219,463,4.65,"","run");
    shade(390,540,"#07172500","#061122cf");
    fireflies(94);
  }
  window.take = at => {
    t=typeof at==="number"?at+.000001:1.25;
    g.setTransform(4/3,0,0,4/3,0,0);
    g.imageSmoothingEnabled=false;
    rect(0,0,960,540,ink);
    if(at==="land")vista("menu",.25);
    else if(at==="poster")poster();
    else if(t<2.4)dawn(t/2.4);
    else if(t<4.8)curse(t-2.4);
    else if(t<9.6)studio(t-4.8);
    else if(t<14.4)explore(t-9.6);
    else if(t<21.6)lab(t-14.4);
    else if(t<24)quiz(t-21.6);
    else if(t<31.2)duel(t-24);
    else home(t-31.2);
    return frame.toDataURL();
  };
})();
