"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChartNoAxesColumn, ChevronLeft, ChevronRight, CircleHelp, Download, Medal, MousePointerClick, RefreshCw, Search, Trash2, Trophy, Wheat } from "lucide-react";
import { Portrait } from "./Companions";
import Landscape from "./Landscape";
import styles from "./board.module.css";

const perPage = 12;
const number = new Intl.NumberFormat("th-TH");
const date = new Intl.DateTimeFormat("th-TH", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Bangkok" });
const time = new Intl.DateTimeFormat("th-TH", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Bangkok" });
const hasAward = row => Boolean(row.trophy?.trim()) && row.trophy.trim().toLowerCase() !== "novice";

function chapterOf(row) {
  return /^(?:island_)?([1-4])$/.exec(row.island_completed)?.[1] || /บทที่\s*([1-4])/.exec(row.trophy)?.[1];
}

function exportScores(rows) {
  const csv = [["อันดับ", "ชื่อตัวละคร", "ชื่อผู้ใช้", "คะแนน", "รางวัล", "วันที่เล่น"], ...rows.map(row => [
    row.rank, row.player_name, row.username || "", row.score, row.trophy, new Date(row.created_at).toLocaleString("th-TH", { timeZone: "Asia/Bangkok" }),
  ])].map(line => line.map(cell => {
    const value = String(cell ?? "");
    const safe = /^[\s]*[=+@-]/.test(value) ? "'" + value : value;
    return '"' + safe.replaceAll('"', '""') + '"';
  }).join(",")).join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  link.download = "harvest_frontier_scores_" + new Date().toISOString().slice(0, 10) + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function Winners({ rows }) {
  return (
    <section className={styles.stage} aria-label="สามอันดับแรก">
      <Landscape />
      <h1><Wheat size={22} /> ตารางคะแนน <Wheat size={22} /></h1>
      <div className={styles.podium}>
        {rows.slice(0, 3).map(row => (
          <div key={row.id} data-rank={row.rank} className={styles.winner}>
            <Portrait score={row} full flip={row.rank === 3} />
            <div className={styles.plinth}>
              <strong title={row.player_name}>{row.player_name}</strong>
              <small>{row.username ? "@" + row.username : "ไม่ผูกบัญชี"}</small>
              <b>{number.format(row.score)}</b>
              <span>{row.rank}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Stats({ rows }) {
  const awards = rows.filter(hasAward).length;
  const average = rows.length ? Math.round(rows.reduce((sum, row) => sum + row.score, 0) / rows.length) : 0;
  return (
    <div className={styles.stats}>
      <div><ChartNoAxesColumn /><span>รายการคะแนน</span><b>{number.format(rows.length)}</b></div>
      <div><Trophy /><span>คะแนนสูงสุด</span><b>{number.format(rows[0]?.score || 0)}</b></div>
      <div><Wheat /><span>คะแนนเฉลี่ย</span><b>{number.format(average)}</b></div>
      <div>
        <Medal /><span>มีชื่อรางวัล</span><b>{awards} <small>/ {rows.length}</small></b>
        <details>
          <summary aria-label="มีชื่อรางวัลคืออะไร"><CircleHelp size={15} /></summary>
          <p>นับรายการที่มีชื่อรางวัลและไม่ใช่ Novice จากคะแนนที่แสดงในบทที่เลือก ผู้เล่นคนเดิมมีได้หลายรายการ ส่วนนี้ไม่ได้บอกเปอร์เซ็นต์คนที่จบเกม</p>
        </details>
      </div>
    </div>
  );
}

function ScoreRow({ row, admin, onDelete, index }) {
  const when = new Date(row.created_at);
  return (
    <tr data-rank={row.rank} style={{ "--delay": index * 32 + "ms" }}>
      <td className={styles.rank}><span>{row.rank}</span></td>
      <td className={styles.name}>
        <strong>{row.player_name}</strong>
        <span className={styles.mobileAccount}>{row.username ? "@" + row.username : "ไม่ผูกบัญชี"}</span>
      </td>
      <td className={styles.account}>{row.username ? "@" + row.username : <small>ไม่ผูกบัญชี</small>}</td>
      <td className={styles.points}>{number.format(row.score)}</td>
      <td className={styles.award}>{hasAward(row) ? row.trophy : "ยังไม่มีรางวัล"}</td>
      <td className={styles.date}>{date.format(when)} <small>{time.format(when)} น.</small></td>
      {admin && <td className={styles.manage}>
        <button onClick={() => onDelete(row)} title="ลบคะแนน" aria-label={"ลบคะแนน " + row.player_name}><Trash2 size={16} /></button>
      </td>}
      <td className={styles.character}>
        <Portrait score={row} />
        {!row.appearance && <small title="ไม่มีข้อมูลชุดจริงในรอบนี้">ชุดสมมติ</small>}
        {row.source === "reference" && <small>ชุดจากรอบอื่น</small>}
        {row.source === "save" && <small>ชุดจากเซฟ</small>}
      </td>
    </tr>
  );
}

export default function Board({ admin = false }) {
  const [scores, setScores] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [term, setTerm] = useState("");
  const [chapter, setChapter] = useState("");
  const [page, setPage] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setStatus("loading");
      setError("");
      try {
        const res = await fetch(admin ? "/api/admin/scores" : "/api/leaderboard", {
          signal: controller.signal, cache: "no-store",
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (controller.signal.aborted) return;
        setScores(data.scores);
        setStatus("ready");
      } catch {
        if (controller.signal.aborted) return;
        setScores([]);
        setStatus("error");
        setError("โหลดคะแนนไม่ได้ กรุณาลองรีเฟรชอีกครั้ง");
      }
    }
    load();
    return () => controller.abort();
  }, [admin, refresh]);

  const ranked = useMemo(() => scores.filter(row => !chapter || chapterOf(row) === chapter)
    .map((row, i) => ({ ...row, rank: i + 1 })), [chapter, scores]);
  const q = term.trim().toLowerCase().replace(/^@/, "");
  const results = !q ? ranked : ranked.filter(row =>
    row.player_name.toLowerCase().includes(q) || row.username?.toLowerCase().includes(q));
  const pages = Math.max(1, Math.ceil(results.length / perPage));
  const current = Math.min(page, pages - 1);
  const start = current * perPage;
  const table = useRef(null);
  function turnPage(next) {
    setPage(next);
    table.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }

  async function remove(row) {
    if (!confirm("ลบคะแนน " + number.format(row.score) + " ของ " + row.player_name + " ใช่ไหม")) return;
    try {
      const res = await fetch("/api/admin/scores?id=" + row.id, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setRefresh(n => n + 1);
    } catch {
      setError("ลบคะแนนไม่ได้ กรุณาตรวจสอบสิทธิ์แล้วลองอีกครั้ง");
    }
  }

  return (
    <div className={styles.board}>
      {!admin && <Winners rows={ranked} />}
      <div className={styles.content}>
        <Stats rows={ranked} />
        <div className={styles.hint}>
          <MousePointerClick size={18} />
          <span>แตะตัวละครเพื่อเรียกมาเดินเล่น แตะอีกครั้งเพื่อเก็บ ชุดสมมติใช้กับรอบที่ไม่มีข้อมูลชุดจริง</span>
        </div>
        <details style={{ marginBottom: 14, color: "#b8cce0", fontSize: 14 }}>
          <summary style={{ cursor: "pointer" }}>วิธีคิดคะแนนในเวอร์ชัน 0.99.18</summary>
          ผ่านมินิเกมครั้งแรกได้ 120 แต้ม ชนะบอสได้ 100 แต้มต่อข้อถูก
          แบบทดสอบก่อนเรียนและการข้ามบทไม่เพิ่มแต้ม เมื่อเริ่มบทใหม่หลังแพ้จะคืนแต้มที่ได้ในบทนั้น
          คะแนนเดิมก่อนอัปเดตคงไว้ตามที่บันทึก
        </details>
        <section className={styles.tableWrap} aria-label="อันดับคะแนน" ref={table}>
          <div className={styles.tools}>
            <h2>{admin ? "ตารางคะแนน" : "อันดับผู้เล่น"}</h2>
            <label className={styles.search}><Search size={16} />
              <input type="search" placeholder="ชื่อตัวละคร หรือ @ชื่อผู้ใช้" aria-label="ค้นหาคะแนน"
                value={term} onChange={e => { setTerm(e.target.value); setPage(0); }} />
            </label>
            <select aria-label="เลือกบท" value={chapter} onChange={e => { setChapter(e.target.value); setPage(0); }}>
              <option value="">ทุกบท</option>
              {[1, 2, 3, 4].map(n => <option key={n} value={n}>บทที่ {n}</option>)}
            </select>
            <button disabled={status === "loading"} onClick={() => setRefresh(n => n + 1)}
              title="รีเฟรชข้อมูล" aria-label="รีเฟรชข้อมูล"><RefreshCw size={16} /></button>
            {admin && <button className={styles.csv} onClick={() => exportScores(results)}
              disabled={!results.length}><Download size={17} />ดาวน์โหลด CSV</button>}
          </div>
          {error && <p className={styles.message} role="alert">{error}</p>}
          {status === "loading" ? <p role="status" className={styles.message}>กำลังโหลดอันดับ…</p>
            : status === "ready" && (!results.length ?
              <p role="status" className={styles.message}>{term || chapter ? "ไม่พบคะแนนที่ตรงกัน" : "ยังไม่มีคะแนนในตาราง"}</p> :
              <>
                <table className={styles.table} data-admin={admin ? "yes" : "no"}>
                  <thead><tr>
                    <th>อันดับ</th><th>ชื่อตัวละคร</th><th className={styles.account}>ชื่อผู้ใช้</th>
                    <th>คะแนน</th><th>รางวัล / ผลการเล่น</th><th>วันที่เล่น</th>
                    {admin && <th>จัดการ</th>}<th>ตัวละคร</th>
                  </tr></thead>
                  <tbody>{results.slice(start, start + perPage).map((row, i) =>
                    <ScoreRow key={row.id} row={row} index={i} admin={admin} onDelete={remove} />)}
                  </tbody>
                </table>
                <footer className={styles.pages}>
                  <span>{start + 1}–{Math.min(results.length, start + perPage)} จาก {results.length} รายการ</span>
                  <button disabled={!current} aria-label="หน้าก่อนหน้า" onClick={() => turnPage(current - 1)}><ChevronLeft size={17} /></button>
                  หน้า {current + 1} / {pages}
                  <button disabled={current + 1 === pages} aria-label="หน้าถัดไป" onClick={() => turnPage(current + 1)}><ChevronRight size={17} /></button>
                </footer>
              </>
            )}
        </section>
        <p className={styles.note}>เรียงจากคะแนนสูงสุด 200 รายการแรกทุกบท หากคะแนนเท่ากันจะแสดงรายการล่าสุดก่อน · คนเดิมมีได้หลายอันดับ</p>
      </div>
    </div>
  );
}
