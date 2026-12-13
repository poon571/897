"use client";
import { useEffect, useRef, useState } from "react";
import { Sprout, ArrowUpRight, HeartHandshake, RefreshCw, Check, Sparkles } from "lucide-react";
import { goals, farmLevel } from "../../lib/community-farm.mjs";
import { PixelScene } from "./FarmArt";
import s from "./harvest.module.css";

export default function CommunityFarm() {
  const [seeds,setSeeds]=useState(null);
  const [loading,setLoading]=useState(true);
  const [preview,setPreview]=useState(null);
  const [revision,setRevision]=useState(0);
  const farm=useRef(null);
  useEffect(()=>{
    const controller=new AbortController();
    const io=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      io.disconnect();
      setLoading(true);
      fetch("/api/community",{cache:"no-store",signal:controller.signal})
        .then(r=>r.ok?r.json():Promise.reject())
        .then(data=>setSeeds(Number.isSafeInteger(data.seeds)&&data.seeds>=0?data.seeds:null))
        .catch(()=>{if(!controller.signal.aborted)setSeeds(null);})
        .finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    },{rootMargin:"240px"});
    io.observe(farm.current);
    return ()=>{controller.abort();io.disconnect();};
  },[revision]);
  const level=farmLevel(seeds??0);
  const next=goals[level];
  const simulated=preview!==null;
  const current=preview??level;
  const shown=goals[current-1];
  const count=seeds?.toLocaleString("th-TH");
  return <section ref={farm} className={s.section} id="community" aria-labelledby="farm-title">
    <div className={s.header}>
      <div><div className={s.kicker}><Sprout size={18}/> Community Farm</div>
        <h2 id="farm-title">ฟาร์มชุมชน</h2></div>
      <div className={s.modes}>
        <button aria-pressed={!simulated} onClick={()=>setPreview(null)}>จากการเล่น</button>
        <button aria-pressed={simulated} onClick={()=>setPreview(5)}>จำลองยอดสนับสนุน</button>
      </div>
    </div>
    <p className={s.intro}>{simulated?"ตัวอย่างการเติบโตตามยอดสนับสนุน เลือกจำนวนเงินเพื่อเปลี่ยนฉาก ไม่มีการโอนเงินหรือแสดงยอดบริจาคจริง":
      "ทุกครั้งที่เกมบันทึกคะแนนมากกว่า 0 จะเพิ่ม 1 เมล็ดให้ฟาร์มของทุกคน"}</p>
    <div className={s.farm}>
      <div className={s.land}>
        <PixelScene level={current}/>
        <div className={s.farmLabel}><Sparkles size={16}/>
          {simulated?"ภาพจำลอง · ":""}{shown?.name||(loading?"กำลังโหลดฟาร์ม…":seeds===null?"ยังไม่ทราบระยะ":"แปลงรอเพาะปลูก")}
        </div>
      </div>
      <div className={s.stats}>
        <div className={s.progressTitle} aria-live="polite">
          {simulated?<><strong>จำลอง {shown.baht.toLocaleString("th-TH")} บาท</strong><span>เลือกดูได้ทั้ง 5 ระยะ</span></>:
          <><strong>{loading?"กำลังนับเมล็ด…":seeds===null?"ยังโหลดข้อมูลไม่ได้":count+" เมล็ด"}</strong>
            <button aria-label="อัปเดตจำนวนเมล็ด" disabled={loading} onClick={()=>setRevision(r=>r+1)}><RefreshCw size={16}/></button>
            <span>{loading?"":seeds===null?"กดอัปเดตเพื่อลองอีกครั้ง":next?"อีก "+(next.seeds-seeds)+" เมล็ด สู่ระยะ"+next.name:"เติบโตครบทั้ง 5 ระยะแล้ว"}</span></>}
        </div>
        <div className={s.steps}>
          {goals.map((g,i)=>{
            const mark=<><i>{current>=i+1?<Check size={14}/>:i+1}</i>
              <b>{g.name}</b><small>{simulated?g.baht.toLocaleString("th-TH")+" บาท":g.seeds+" เมล็ด"}</small></>;
            return simulated?<button type="button" key={g.seeds} aria-pressed={preview===i+1} data-lit={current>=i+1} onClick={()=>setPreview(i+1)}>{mark}</button>:
              <div key={g.seeds} data-lit={current>=i+1}>{mark}</div>;
          })}
        </div>
      </div>
    </div>
    <div className={s.cause} id="support">
      <div>
        <div className={s.kicker}><HeartHandshake size={18}/> Harvest for Good</div>
        <h2>จากโลกในเกม สู่ผืนดินจริง</h2>
        <p>มูลนิธิชัยพัฒนาทำงานด้านเกษตรและการพัฒนาชุมชน คุณสามารถ<a href="https://www.chaipat.or.th/about-the-chai-pattana-foundation/operational-guidance.html" target="_blank" rel="noopener noreferrer">อ่านแนวทางการทำงาน</a> หรือบริจาคให้มูลนิธิโดยตรงตามความสมัครใจ</p>
        <small>มูลนิธิเป็นผู้รับเงินและจัดสรรตามภารกิจ เกมไม่เก็บข้อมูลการบริจาค การบริจาคไม่มีผลต่อคะแนนหรือจำนวนเมล็ด</small>
      </div>
      <a className={s.mainButton} href="https://givedonate.chaipat.or.th/" target="_blank" rel="noopener noreferrer">ไปหน้าบริจาคของมูลนิธิ <ArrowUpRight size={19}/></a>
    </div>
  </section>;
}
