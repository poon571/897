/* Harvest Frontier — illustrated guardians of the four islands. */
(function (global) {
  "use strict";
  if (global.__HF_BOSS_ART_APPLIED__) return;
  const BW = 112, BH = 140, OUT = "#101018";
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function pr(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  }

  function shape(ctx, points, colors, texture = true) {
    const top = Math.ceil(Math.min(...points.map((p) => p[1])));
    const bottom = Math.floor(Math.max(...points.map((p) => p[1])));
    for (let y = top; y <= bottom; y++) {
      const cuts = [];
      for (let i = 0; i < points.length; i++) {
        const a = points[i], b = points[(i + 1) % points.length];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) cuts.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      cuts.sort((a, b) => a - b);
      for (let i = 0; i + 1 < cuts.length; i += 2) {
        const left = Math.ceil(cuts[i]), right = Math.floor(cuts[i + 1]);
        // Batch adjacent pixels of each solid facet into a single canvas call.
        let start = left, color;
        for (let x = left; x <= right; x++) {
          const shade = (x - left) / Math.max(1, right - left) * 0.65 + (y - top) / Math.max(1, bottom - top) * 0.35;
          const noise = texture ? BAYER[y & 3][x & 3] / 150 : 0;
          const next = colors[Math.min(colors.length - 1, Math.floor((shade + noise) * colors.length))];
          if (color && color !== next) { pr(ctx, start, y, x - start, 1, color); start = x; }
          color = next;
        }
        if (color) pr(ctx, start, y, right - start + 1, 1, color);
      }
    }
  }

  function oval(ctx, x, y, rx, ry, colors) {
    const points = [];
    for (let i = 0; i < 16; i++) points.push([Math.round(x + Math.cos(i * Math.PI / 8) * rx), Math.round(y + Math.sin(i * Math.PI / 8) * ry)]);
    shape(ctx, points, colors);
  }

  function thread(ctx, points, width, colors) {
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i], b = points[i + 1];
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let n = 0; n <= steps; n++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * n / steps), y = Math.round(a[1] + (b[1] - a[1]) * n / steps);
        const size = Math.max(1, Math.round(width * (1 - (i + n / steps) / points.length * 0.65)));
        pr(ctx, x - size / 2, y - size / 2, size, size, colors[colors.length - 1]);
        pr(ctx, x - size / 2, y - size / 2, Math.max(1, size / 3), Math.max(1, size - 1), colors[0]);
      }
    }
  }

  function rune(ctx, x, y, color, size = 4) {
    thread(ctx, [[x, y - size], [x + size, y], [x, y + size], [x - size, y], [x, y - size]], 1, [color]);
    pr(ctx, x, y - 1, 1, 3, "#fff0c0");
  }

  function pose(state, ph) {
    const angle = ph / 12 * Math.PI * 2;
    const cast = state === "cast" ? (ph < 8 ? ph / 7 : (11 - ph) / 8) : 0;
    return { bob: state === "idle" ? Math.round(Math.sin(angle) * 2) : 0, sway: Math.round(Math.sin(angle) * 2), lift: Math.round(cast * 15), release: state === "cast" && ph >= 8, stride: state === "run" ? Math.round(Math.sin(angle) * 5) : 0 };
  }

  // Coordinates for one half of a creature are measured from its centreline.
  // Dark seams between the plates keep the forms readable at menu scale.
  const bone=["#fff7c8","#efbe79","#bc674c","#5e374b"];
  const veil=["#a88acf","#584378","#342553","#211731"];
  const coal=["#524969","#302441","#201531","#121125"];
  const brass=["#ffeda0","#ffc34f","#c36739","#6a3440"];
  const frost=["#e3ffff","#6ce7f2","#3884cb","#31376e"];
  const flame=["#fff6a1","#ffad47","#ea4e4f","#8f2947"];
  const jade=["#caff81","#4ad799","#148478","#153c54"];
  const pink=["#ffe1ab","#ff8593","#db436b","#732457"];

  function carve(ctx,d=1,dy=0) {
    const points=list=>list.map(([x,y])=>[56+x*d,y+dy]);
    const plate=(path,p)=>shape(ctx,points(path),p);
    const gem=(x,y,w,h,p)=>oval(ctx,56+x*d,y+dy,w,h,p);
    const edge=(path,w,c)=>thread(ctx,points(path),w,Array.isArray(c)?c:[c]);
    const sigil=(x,y,c,n)=>rune(ctx,56+x*d,y+dy,c,n);
    const dot=(x,y,w,h,c)=>pr(ctx,56+x*d-(d<0?w:0),y+dy,w,h,c);
    return {plate,gem,edge,sigil,dot};
  }
  function eyes(ctx,d,y,glow) {
    const {plate,dot}=carve(ctx,d,y);
    plate([[2,1],[16,-5],[14,4],[8,7],[3,5]],[OUT]);
    plate([[4,2],[14,-2],[11,4],[7,5]],[glow]);
    dot(8,1,3,3,"#ffffdb");
  }

  // Keeper of the sealed almanac. Each horn, feather and folio has a lit rim.
  function paintDemon(ctx,state,ph,rage,layers) {
    const p=pose(state,ph), glow=rage?"#ff703d":"#87fff4", mantle=rage?pink:veil;
    const base=part(ctx,layers,"base"), chest=part(ctx,layers,"chest");
    const arms=part(ctx,layers,"arms"), head=part(ctx,layers,"head"), book=part(ctx,layers,"book");
    const pageY=87-p.lift;
    for(const d of [-1,1]){
      const b=carve(base,d), foot=p.stride*d;
      b.plate([[0,54],[25,51],[38,80],[48,127-foot],[29,116],[24,133],[0,122]],mantle);
      for(let i=0;i<3;i++)b.edge([[10+i*7,66],[14+i*7,96],[14+i*12,118-foot]],2,mantle[1]);
      b.plate([[3,94],[21,94],[23,125-foot],[30,130-foot],[29,134-foot],[5,134-foot]],coal);
      b.edge([[7,125-foot],[18,124-foot],[28,130-foot]],3,brass);
      const c=carve(chest,d);
      c.plate([[0,47],[24,49],[29,69],[17,99],[6,119],[0,114]],coal);
      for(let i=0;i<4;i++)c.plate([[1,61+i*10],[23-i*2,54+i*11],[20-i*2,65+i*10],[1,74+i*10]],mantle);
      c.edge([[1,111],[14,99],[26,57]],3,brass);
      const a=carve(arms,d,-Math.round(p.lift*.55));
      a.plate([[15,51],[31,48],[43,39],[39,57],[48,70],[35,66],[30,79],[18,69]],mantle);
      a.edge([[16,53],[33,50],[42,40]],3,brass);
      a.plate([[31,69],[40,69],[44,89],[30,95],[24,86]],coal);
      a.sigil(35,79,glow,4);
      const h=carve(head,d,p.bob);
      h.plate([[0,21],[22,25],[18,52],[0,65]],coal);
      // Paired curling antlers and layered brow.
      h.plate([[12,31],[30,23],[39,13],[39,4],[47,12],[44,25],[27,38],[16,42]],bone);
      h.edge([[18,33],[34,25],[42,15],[39,5]],2,bone[0]);
      for(let j=0;j<3;j++)h.edge([[23+6*j,27-4*j],[27+6*j,35-5*j]],2,coal[1]);
      h.plate([[1,34],[6,16],[13,25],[25,18],[20,34],[30,30],[23,41],[9,37]],mantle);
      h.edge([[1,35],[12,31],[24,23]],2,brass);
      h.plate([[4,45],[19,38],[23,46],[17,45],[19,51],[10,58],[4,55]],bone);
      h.plate([[0,43],[8,47],[4,56],[0,61]],brass);
      eyes(head,d,38+p.bob,glow);
      const f=carve(book,d,pageY);
      f.plate([[0,-4],[9,-9],[28,-7],[32,10],[13,9],[0,15]],brass);
      f.plate([[0,-5],[11,-11],[27,-9],[28,7],[13,6],[0,12]],bone);
      for(let i=0;i<4;i++)f.edge([[5,-3+i*3],[14,-6+i*3],[24,-5+i*3]],1,"#814250");
      for(let i=0;i<3;i++)f.gem(30+i*2,-2+i*4,4,3,mantle);
      f.sigil(19,-19-p.lift,glow,3);
    }
    const face=carve(head);face.plate([[-7,26],[0,10],[7,26],[0,39]],brass);face.sigil(0,26,glow,5);
    carve(book).sigil(0,pageY+1,glow,6);
  }

  // The thorn sovereign grows out of a mass of roots and a two-tone corolla.
  function paintFlora(ctx,state,ph,rage,layers){
    const p=pose(state,ph), bark=rage?brass:jade, bud=rage?flame:pink, glow=rage?"#ffe755":"#d2ff73";
    const base=part(ctx,layers,"base");
    for(const d of [-1,1]){
      const b=carve(base,d);
      for(let j=0;j<3;j++){
        const x=12+j*12;
        b.edge([[0,72],[x/2,99],[x,114],[x+2,128],[x+13,133-j*3]],15,[bark[1],bark[3]]);
        b.edge([[2,76],[x/2+2,99],[x+4,113],[x+7,127]],2,bark[0]);
      }
      const v=carve(part(ctx,layers,d<0?"tendrilL":"tendrilR"),d);
      const tip=65-p.lift+d*p.sway;
      v.edge([[15,99],[35,112],[47,98],[43,tip+17],[45,tip]],10,bark);
      for(let i=0;i<3;i++)v.plate([[42,92-i*9],[52,85-i*9],[45,98-i*9]],bark);
      v.gem(45,tip,9,11,bud);v.gem(45,tip,5,7,coal);v.gem(45,tip,2,4,[glow]);
    }
    const body=part(ctx,layers,"chest"),head=part(ctx,layers,"head");
    for(const d of [-1,1]){
      const c=carve(body,d);
      c.plate([[0,52],[31,70],[16,93],[7,111],[0,116]],bark);
      for(let j=0;j<3;j++){
        const y=70+j*12;
        c.plate([[1,y+12],[18,y-2],[35,y-7],[26,y+9],[12,y+17]],bark);
        c.edge([[4,y+13],[18,y+6],[34,y-6]],2,bark[0]);
      }
      const h=carve(head,d,-Math.floor(p.lift/3));
      h.plate([[0,44],[12,14],[28,8],[33,27],[25,46]],bud);
      h.plate([[4,38],[25,23],[50,26],[41,43],[17,55]],bud);
      h.plate([[2,41],[23,37],[39,49],[29,63],[5,59]],bud);
      h.plate([[0,43],[24,46],[27,65],[12,78],[0,62]],bud);
      for(const [x,y] of [[25,13],[45,29],[34,50],[14,70]]){
        h.edge([[x,y],[14,41]],2,bud[0]);h.gem(x,y,2,2,brass);
      }
    }
    const face=carve(head,1,-Math.floor(p.lift/3));
    face.gem(0,43,23,21,coal);face.plate([[-15,31],[0,4],[15,31],[0,42]],bark);
    face.sigil(0,25,glow,6);
    for(const d of [-1,1]){
      const h=carve(head,d,-Math.floor(p.lift/3));
      h.edge([[1,38],[12,32],[20,33]],3,bark[1]);
      eyes(head,d,39-Math.floor(p.lift/3),glow);
      for(let i=0;i<3;i++)h.plate([[i*5,53-i],[i*5+5,52-i],[i*5+3,60-i*2]],bone);
    }
    carve(body).sigil(0,88,glow,9);
  }

  // A storm lion with a spiral tail of cloud and two opposing weather fronts.
  function paintStorm(ctx,state,ph,rage,layers) {
    const p=pose(state,ph), light=rage?flame:frost;
    const base=part(ctx,layers,"base"), halo=part(ctx,layers,"elements"),arms=part(ctx,layers,"arms");
    const chest=part(ctx,layers,"chest"), head=part(ctx,layers,"head");
    const b=carve(base);
    for(let j=6;j>=0;j--){
      const y=81+j*8,x=Math.round(Math.sin(j+p.sway*.35)*6),w=33-j*4;
      b.plate([[x-w,y-4],[x+w,y-10],[x+w-7,y+5],[x-w+7,y+13]],j%2?veil:light);
      b.edge([[x-w+1,y-4],[x,y-3],[x+w-2,y-9]],2,light[0]);
    }
    for(const d of [-1,1]){
      const element=d>0?flame:light, side=carve(halo,d);
      side.edge([[4,15],[18,18],[39,33],[42,55],[37,68]],4,element);
      side.plate([[25,34],[44,15],[39,35],[52,28],[36,57],[37,41]],element);
      for(let i=0;i<4;i++)side.gem(17+i*7,62-i%2*6,11-i,10-i,element);
      const a=carve(arms,d,-p.lift);
      a.plate([[13,77],[33,64],[41,76],[33,95],[22,94]],coal);
      a.edge([[23,89],[29,72],[40,71]],5,brass);
      a.gem(38,88,11,12,element);
      for(let i=0;i<3;i++)a.gem(30+i*7,92-i,4,6,element);
      a.sigil(39,82,"#fffedb",6);
      if(p.release)a.edge([[42,77],[53,70],[44,62],[53,52]],4,element);
      const c=carve(chest,d);
      c.plate([[0,46],[32,57],[22,86],[0,101]],veil);
      c.edge([[0,91],[17,80],[24,67]],4,brass);
      const h=carve(head,d);
      for(let i=0;i<4;i++)h.gem(9+i*5,26+6*i,10,10,element);
      h.plate([[0,20],[13,26],[28,15],[22,43],[16,59],[0,64]],coal);
      h.plate([[0,30],[13,29],[26,20],[16,35],[3,38]],element);
      h.plate([[10,46],[25,39],[22,51],[32,48],[17,61],[7,59]],element);
      h.gem(7,49,9,6,bone);
      h.plate([[8,53],[15,52],[12,63]],bone);
      eyes(head,d,35,element[0]);
    }
    const h=carve(head);
    h.plate([[-11,19],[0,5],[11,19],[0,34]],brass);h.sigil(0,20,"#fffacb",6);
    h.plate([[-6,45],[6,45],[0,51]],coal);
    h.plate([[-12,59],[0,64],[12,59],[0,78]],light);
    carve(chest).sigil(0,83,"#fffedc",7);
  }

  // The orchard-devouring scarab. Wing membranes are articulated independently.
  function paintPest(ctx,state,ph,rage,layers){
    const p=pose(state,ph), chitin=rage?flame:jade, core=rage?"#ffeb82":"#e4ff72";
    const base=part(ctx,layers,"base");
    for(const d of [-1,1]){
      const wing=carve(part(ctx,layers,d===1?"wingR":"wingL"),d);
      const lift=p.lift;
      wing.plate([[16,55],[34,46-lift],[52,22-lift],[50,71],[39,92],[16,89]],veil);
      wing.plate([[19,64],[44,42-lift],[49,32-lift],[43,64],[29,79]],chitin);
      wing.plate([[27,87],[49,65],[48,88],[36,111],[27,96]],chitin);
      for(let i=0;i<3;i++){
        wing.edge([[18,75],[41+i*3,47+i*7-lift]],2,coal[1]);
        wing.gem(40+i*3,55+i*5-lift,2,3,brass);
      }
      wing.edge([[20,56],[35,46-lift],[51,22-lift]],3,brass);
      const legs=carve(part(ctx,layers,"legs"),d);
      for(let i=0;i<3;i++){
        const x=47-i*9, y=91+i*12+p.stride*d;
        legs.edge([[12,89],[x-2,y-16],[x+3,y+3],[x-1,y+17]],9,coal);
        legs.edge([[x-2,y-16],[x+4,y+3],[x-1,y+17]],3,chitin);
        legs.gem(x-2,y-15,5,6,brass);
      }
      carve(base,d).edge([[11,30],[24,9],[39,7],[45,11]],3,chitin);
    }
    const chest=part(ctx,layers,"chest"), head=part(ctx,layers,"head"), jaw=part(ctx,layers,"jaw");
    const body=carve(chest);body.gem(0,86,25,41,coal);
    for(const d of [-1,1]){
      const c=carve(chest,d);
      for(let i=0;i<4;i++){
        const y=69+i*12;
        c.plate([[2,y-6],[23-i,y-15],[27-i,y+1],[5,y+11]],chitin);
        c.edge([[4,y+8],[22-i,y+1]],2,brass);
      }
      c.plate([[7,62],[28,45],[36,46],[31,68],[14,79]],chitin);
      c.sigil(24,59,core,5);
      const h=carve(head,d);
      h.plate([[0,12],[15,25],[23,18],[23,45],[12,62],[0,64]],coal);
      h.plate([[0,24],[15,18],[22,8],[20,31],[3,38]],chitin);
      h.edge([[1,36],[15,29],[22,10]],3,brass);
      eyes(head,d,38,core);
      for(let i=0;i<3;i++)h.gem(18-i*3,42+i*4,2,2,pink);
      const j=carve(jaw,d,-Math.round(p.lift*.4));
      j.plate([[14,48],[24,45],[24,59],[6,72],[12,56],[6,59]],brass);
      j.edge([[22,48],[20,59],[8,70]],2,bone[0]);
    }
    const crest=carve(head);
    crest.plate([[-4,40],[-6,24],[-11,12],[-8,3],[0,13],[8,3],[11,12],[6,24],[4,40]],chitin);
    crest.sigil(0,25,core,5);
    for(let y=76;y<=110;y+=12)body.sigil(0,y,core,5);
  }

  function makeBuf(w, h) {
    if (typeof document === "undefined" || !document.createElement) return null;
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = false;
    return { canvas, ctx };
  }

  function part(ctx, layers, name) {
    if (!layers) return ctx;
    if (!layers.has(name)) {
      const buf = makeBuf(BW, BH);
      if (!buf) return ctx;
      layers.set(name, buf);
    }
    return layers.get(name).ctx;
  }

  function pixelRing(ctx, x, y, radius, color, alpha) {
    ctx.globalAlpha = alpha;
    for (let i = 0; i < 40; i++) {
      const a = i * Math.PI / 20;
      pr(ctx, x + Math.cos(a) * radius, y + Math.sin(a) * radius * 0.45, 2, 2, color);
    }
    ctx.globalAlpha = 1;
  }

  function cachePut(cache, key, value) {
    if (cache.has(key)) cache.delete(key);
    else if (cache.size >= 96) cache.delete(cache.keys().next().value);
    cache.set(key, value);
  }

  function applyBossArtUpgrade(Engine) {
    if (global.__HF_BOSS_ART_APPLIED__) return;
    const proto = Engine.prototype;
    const destroy = proto.destroy;
    const loadRoom = proto.loadRoom, menu = proto.returnToMainMenu;
    proto._initBossArtCache = function () {
      if (!this._bossSpriteCache) this._bossSpriteCache = new Map();
      if (!this._bossArtMotion) this._bossArtMotion = new Map();
    };

    proto._renderPixelBoss = function (ctx, bossKey, painter, x, y, width, height, state, frameCount, facingRight) {
      this._initBossArtCache();
      let effective = state || "idle";
      if (effective === "attack") effective = "cast";
      if (effective === "idle" && this.gameState !== "MAIN_MENU") {
        if (this.bossDefeatAnim > 0) effective = "defeat";
        else if (this.bossHitTimer > 0) effective = "hit";
        else if (this.bossCastTimer > 0) effective = "cast";
      }
      if (!["idle", "run", "cast", "hit", "defeat"].includes(effective)) effective = "idle";
      const frame = Number.isFinite(frameCount) ? frameCount : 0;
      const now = global.performance ? global.performance.now() : Date.now();
      const reduced = global.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      const decorative = !reduced && this.settings?.particles !== false;
      let clock = this._bossArtClock;
      if (!clock) clock = this._bossArtClock = { last: now, time: 0 };
      const paused = Math.max(0, Math.min(now, this._hitStopUntil || 0) - Math.max(clock.last, this._hitStopAt ?? now));
      if (!document.hidden) clock.time += Math.max(0, Math.min(100, now - clock.last - paused)) / 1000;
      clock.last = now;
      const time = clock.time;
      const t = reduced ? 0 : time;
      const timer = effective === "hit" ? this.bossHitTimer || 0 : effective === "cast" ? this.bossCastTimer || 0 : effective === "defeat" ? this.bossDefeatAnim || 0 : 0;
      let motion = this._bossArtMotion.get(bossKey);
      if (!motion || motion.state !== effective || frame < motion.lastFrame || timer > motion.lastTimer + 1) {
        motion = { state: effective, start: frame, duration: timer > 0 ? timer : effective === "hit" ? 24 : 36, lastTimer: timer, lastFrame: frame, startTime: time };
        this._bossArtMotion.set(bossKey, motion);
      }
      motion.lastFrame = frame; motion.lastTimer = timer;
      const elapsed = Math.max(timer > 0 ? motion.duration - timer : Math.max(0, frame - motion.start), (time - motion.startTime) * 60);
      const phase = effective === "idle" ? 0 : effective === "run" ? Math.floor(frame / 4) % 12 : Math.min(11, Math.max(0, Math.floor(elapsed / motion.duration * 12)));
      const rage = this.gameState !== "MAIN_MENU" && effective !== "defeat" && !!(this._bossEnraged || (this.isBossBattleMode && Number.isFinite(this.bossHp) && this.bossHp <= 40));
      const key = `${bossKey}|${effective}|${phase}|${rage ? 2 : 1}`;
      let sprite = this._bossSpriteCache.get(key);
      if (sprite) { this._bossSpriteCache.delete(key); this._bossSpriteCache.set(key, sprite); }
      else {
        const buf = makeBuf(BW, BH);
        if (buf) {
          const layers = effective === "defeat" || effective === "hit" ? null : new Map();
          painter(buf.ctx, effective, phase, rage, layers);
          if (effective === "hit" && phase < 4 && phase % 2 === 0) {
            buf.ctx.globalCompositeOperation = "source-atop";
            pr(buf.ctx, 0, 0, BW, BH, "#f8f0e8");
            buf.ctx.globalCompositeOperation = "source-over";
          }
          if (effective === "defeat") {
            const collapse = makeBuf(BW, BH);
            if (collapse) {
              const h = Math.max(12, BH - 4 - Math.round(phase / 11 * 112));
              collapse.ctx.drawImage(buf.canvas, 0, 0, BW, BH, Math.round(phase / 4), BH - h - 3, BW - Math.round(phase / 2), h);
              buf.ctx.clearRect(0, 0, BW, BH);
              buf.ctx.drawImage(collapse.canvas, 0, 0);
              for (let i = 0; i < Math.min(12, phase * 2); i++) pr(buf.ctx, 12 + (i * 19 % 88), 131 - (i * 11 + phase * 3) % Math.max(1, 45 - phase * 3), 2, 2, ["#b0a0c0", "#687060", "#c8b080"][i % 3]);
            }
          }
          if (!layers && typeof global.HFquantizeAndOutlineBuffer === "function") global.HFquantizeAndOutlineBuffer(buf);
          if (layers) {
            const order = bossKey === "overlord" ? ["base", "wingL", "wingR", "legs", "chest", "head", "jaw"] : [...layers.keys()];
            sprite = { parts: [] };
            for (const name of order) {
              const layer = layers.get(name);
              if (!layer) continue;
              if (typeof global.HFquantizeAndOutlineBuffer === "function") global.HFquantizeAndOutlineBuffer(layer);
              sprite.parts.push({ name, canvas: layer.canvas });
            }
          } else sprite = { canvas: buf.canvas };
          cachePut(this._bossSpriteCache, key, sprite);
        }
      }
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(x + width / 2, y + height);
      if (!facingRight) ctx.scale(-1, 1);
      const drawW = Math.max(1, Math.round(width * 4 / 3)), drawH = Math.max(1, Math.round(height * 10 / 9));
      const progress = Math.min(1, elapsed / motion.duration);
      const recoil = effective === "hit" && !reduced ? -7 * Math.sin(progress * Math.PI * 3) * Math.exp(-progress * 5) : 0;
      const bob = effective === "defeat" || reduced ? 0 : Math.sin(t * 2.1) * (rage ? 3.5 : 2.5);
      ctx.translate(recoil * drawW / BW, bob);
      if (sprite && ctx.drawImage) {
        const unitX = drawW / BW, unitY = drawH / BH;
        if (decorative && effective !== "defeat") {
          const glow = rage ? "#ffb07a" : bossKey === "flora" ? "#e8a0d8" : bossKey === "overlord" ? "#c7e88d" : "#b9c8f0";
          const aura = 17 + Math.sin(t * 4) * 2;
          pixelRing(ctx, 0, -drawH * 0.53, aura * unitX, glow, 0.25 + Math.sin(t * 7) * 0.08);
          if (effective === "hit" || effective === "cast" && progress > 0.62) {
            const wave = effective === "hit" ? progress : (progress - 0.62) / 0.38;
            pixelRing(ctx, 0, -drawH * 0.08, (12 + wave * 63) * unitX, glow, Math.max(0, (1 - wave) * 0.65));
          }
        }
        if (sprite.parts) for (const layer of sprite.parts) {
          let dx = 0, dy = 0, sx = 1, sy = 1;
          if (!reduced) {
            if (layer.name === "chest") { sx += Math.sin(t * 2.8) * 0.018; sy += Math.sin(t * 2.8) * 0.012; }
            if (layer.name === "head") dy = Math.sin(t * 2.8 + 0.5) * 0.7;
            if (layer.name === "book") { dx = Math.sin(t * 1.7) * 1.3; dy = Math.sin(t * 2.4 + 1) * 2.6; }
            if (layer.name.startsWith("tendril") || layer.name === "arms") {
              const side = layer.name === "tendrilL" ? -1 : 1;
              dx = Math.sin(t * 2 + side) * 1.4; dy = Math.sin(t * 2.3 + side) * 1.2;
            }
            if (layer.name === "elements") { sx += Math.sin(t * 3.1) * 0.025; dy = Math.sin(t * 2 + 1) * 1.5; }
            if (layer.name === "base" && bossKey === "season") { dx = Math.sin(t * 4) * 1.7; sx += Math.sin(t * 3) * 0.035; }
            if (layer.name.startsWith("wing")) { sx = 0.92 + Math.sin(t * 9 + (layer.name === "wingL" ? 0 : 0.4)) * 0.08; dy = Math.sin(t * 9) * 0.7; }
            if (layer.name === "jaw") { sx = 1 + (1 + Math.sin(t * 4.8)) * 0.035; dy = Math.sin(t * 4.8) * 0.6; }
          }
          ctx.save();
          ctx.translate(dx * unitX, -drawH / 2 + dy * unitY);
          ctx.scale(sx, sy);
          ctx.drawImage(layer.canvas, -Math.round(drawW / 2), -Math.round(drawH / 2), drawW, drawH);
          ctx.restore();
        }
        else ctx.drawImage(sprite.canvas, -Math.round(drawW / 2), -drawH, drawW, drawH);
        if (decorative && effective !== "defeat") {
          ctx.globalAlpha = 0.5 + Math.sin(t * 8.4) * 0.25;
          for (const side of [-1, 1]) pr(ctx, side * (bossKey === "season" ? 7 : 10) * unitX, -drawH + (bossKey === "season" ? 36 : 39) * unitY, Math.max(1, unitX), Math.max(1, unitY), rage ? "#fff0b0" : "#f8d8e8");
          ctx.globalAlpha = 1;
        }
      }
      else {
        ctx.scale(drawW / BW, drawH / BH);
        ctx.translate(-BW / 2, -BH);
        painter(ctx, effective, phase, rage);
      }
      ctx.restore();
    };

    proto.drawDemonSprite = function (ctx, x, y, w, h, state, frame, facing) { return this._renderPixelBoss(ctx, "demon", paintDemon, x, y, w, h, state, frame, facing); };
    proto.drawFloraArchfiendSprite = function (ctx, x, y, w, h, state, frame, facing) { return this._renderPixelBoss(ctx, "flora", paintFlora, x, y, w, h, state, frame, facing); };
    proto.drawSeasonArchfiendSprite = function (ctx, x, y, w, h, state, frame, facing) { return this._renderPixelBoss(ctx, "season", paintStorm, x, y, w, h, state, frame, facing); };
    proto.drawOverlordFinalBossSprite = function (ctx, x, y, w, h, state, frame, facing) { return this._renderPixelBoss(ctx, "overlord", paintPest, x, y, w, h, state, frame, facing); };
    proto.loadRoom = function () {
      this._bossArtClock = null;
      if (this._bossArtMotion) this._bossArtMotion.clear();
      return typeof loadRoom === "function" ? loadRoom.apply(this, arguments) : undefined;
    };
    proto.returnToMainMenu = function () {
      this._bossArtClock = null;
      if (this._bossArtMotion) this._bossArtMotion.clear();
      return typeof menu === "function" ? menu.apply(this, arguments) : undefined;
    };
    proto.destroy = function () {
      this._bossArtClock = null;
      if (this._bossSpriteCache) this._bossSpriteCache.clear();
      if (this._bossArtMotion) this._bossArtMotion.clear();
      return typeof destroy === "function" ? destroy.apply(this, arguments) : undefined;
    };
    if (global.gameEngine instanceof Engine) { global.gameEngine._initBossArtCache(); global.gameEngine._bossSpriteCache.clear(); }
    global.__HF_BOSS_ART_APPLIED__ = true;
  }

  (function wait() {
    if (global.TerraQuestSuperEngine && global.__HF_GRAPHICS_UPGRADE_APPLIED__) applyBossArtUpgrade(global.TerraQuestSuperEngine);
    else if (typeof global.setTimeout === "function") global.setTimeout(wait, 20);
  })();
})(typeof window !== "undefined" ? window : globalThis);
