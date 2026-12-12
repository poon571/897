"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, CheckCircle2, Eye, EyeOff, KeyRound, LockKeyhole, RefreshCw, Search, ShieldCheck, X } from "lucide-react";
import styles from "./users.module.css";

const dateFormat = new Intl.DateTimeFormat("th-TH", {
  day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Bangkok",
});

function ResetDialog({ account, googleAdmin, onClose, onSuccess }) {
  const dialog = useRef(null);
  const busy = useRef(false);
  const [saving, setSaving] = useState(false);
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    element.querySelector('input[name="newPassword"]').focus();
    return () => element.close();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (busy.current) return;
    const form = new FormData(event.currentTarget);
    const newPassword = form.get("newPassword");
    if (newPassword.trim().length < 8 || new TextEncoder().encode(newPassword).length > 72) {
      setError("ใช้รหัสผ่านอย่างน้อย 8 ตัวอักษร และไม่เกิน 72 ไบต์");
      return;
    }
    if (newPassword !== form.get("repeat")) {
      setError("รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน");
      return;
    }
    busy.current = true;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: account.id, newPassword, adminPassword: form.get("adminPassword") }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        setError(data.error || "เปลี่ยนรหัสผ่านไม่สำเร็จ");
        return;
      }
      onSuccess(account.username);
    } catch {
      setError("ติดต่อเซิร์ฟเวอร์ไม่ได้ กรุณาตรวจสอบผลก่อนลองอีกครั้ง");
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="reset-heading"
      onCancel={event => { event.preventDefault(); if (!busy.current) onClose(); }}>
      <form onSubmit={submit} autoComplete="off">
        <div className={styles.dialogTitle}>
          <KeyRound size={21} />
          <h2 id="reset-heading">ตั้งรหัสผ่านใหม่</h2>
          <button type="button" disabled={saving} onClick={onClose} aria-label="ปิด"><X size={20} /></button>
        </div>
        <div className={styles.identity}>
          <strong>@{account.username}</strong>
          <span>{account.email}</span>
        </div>
        <p className={styles.description}>รหัสใหม่จะใช้ได้ทันที ผู้เล่นต้องเข้าสู่ระบบใหม่ทุกเครื่อง เซฟและคะแนนจะคงเดิม</p>
        <label htmlFor="reset-new">รหัสผ่านใหม่ของผู้เล่น</label>
        <div className={styles.secret}>
          <input id="reset-new" type={visible ? "text" : "password"} name="newPassword"
            autoComplete="new-password" required minLength={8} maxLength={72} placeholder="อย่างน้อย 8 ตัวอักษร" />
          <button type="button" onClick={() => setVisible(v => !v)} aria-label={visible ? "ซ่อนรหัสใหม่" : "แสดงรหัสใหม่"}>
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        <label htmlFor="reset-repeat">ยืนยันรหัสผ่านใหม่</label>
        <input id="reset-repeat" type={visible ? "text" : "password"} name="repeat"
          autoComplete="new-password" required minLength={8} maxLength={72} />
        {googleAdmin ? (
          <p className={styles.adminNote}>บัญชีผู้ดูแล Google ต้องยืนยันตัวตนด้วยการเข้าสู่ระบบภายใน 15 นาทีที่ผ่านมา</p>
        ) : (
          <>
            <label htmlFor="reset-admin" className={styles.verification}><ShieldCheck size={16} />ยืนยันด้วยรหัสผ่านของคุณ (แอดมิน)</label>
            <input id="reset-admin" type="password" name="adminPassword" autoComplete="current-password" required />
          </>
        )}
        {error && <p role="alert" className={styles.error}>{error}</p>}
        <div className={styles.dialogActions}>
          <button type="button" onClick={onClose} disabled={saving}>ยกเลิก</button>
          <button type="submit" className={styles.submit} disabled={saving}>
            {saving ? "กำลังบันทึก…" : "ยืนยันการเปลี่ยนรหัสผ่าน"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

function AccountRow({ account, onReset }) {
  const { username, displayName, role, method, self, email, bestScore, attempts, createdAt } = account;
  const admin = role === "admin";
  const google = method === "google";
  return (
    <tr>
      <td className={styles.person}>
        <div className={styles.profile}>
          <span className={styles.avatar} data-color={account.id % 4} aria-hidden="true">{Array.from(username).slice(0, 2).join("").toUpperCase()}</span>
          <div>
            <strong>{displayName || username}{self && <em>คุณ</em>}</strong>
            <span>@{username}</span>
            <span>{email}</span>
          </div>
        </div>
      </td>
      <td className={styles.role}>
        <span className={admin ? styles.admin : styles.player}>
          {admin && <ShieldCheck size={14} />}{admin ? "แอดมิน" : "ผู้เล่น"}
        </span>
      </td>
      <td data-title="เข้าสู่ระบบ">{google ? "Google" : method === "password" ? "รหัสผ่าน" : "บริการอื่น"}</td>
      <td data-title="สมัครเมื่อ">{createdAt ? dateFormat.format(new Date(createdAt)) : "—"}</td>
      <td data-title="คะแนนสูงสุด" className={styles.scores}>
        {bestScore == null ? "ยังไม่มีคะแนน" : <><b>{Number(bestScore).toLocaleString("th-TH")}</b><small>{attempts} รายการ</small></>}
      </td>
      <td className={styles.action}>
        {account.canReset ? (
          <button onClick={() => onReset(account)} aria-label={"ตั้งรหัสใหม่ให้ " + username}><KeyRound size={16} />ตั้งรหัสใหม่</button>
        ) : self ? (
          <Link href="/profile">ตั้งค่าบัญชีของฉัน</Link>
        ) : (
          <span><LockKeyhole size={14} />{admin ? "บัญชีผู้ดูแล" : google ? "จัดการผ่าน Google" : "บริการภายนอก"}</span>
        )}
      </td>
    </tr>
  );
}

export default function UserDirectory() {
  const [term, setTerm] = useState("");
  const [filter, setFilter] = useState({ q: "", page: 1, role: "all" });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [target, setTarget] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const wait = setTimeout(() => {
      const q = term.trim();
      setFilter(prev => prev.q === q ? prev : { ...prev, q, page: 1 });
    }, 300);
    return () => clearTimeout(wait);
  }, [term]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch("/api/admin/users?" + new URLSearchParams(filter), {
          signal: controller.signal, cache: "no-store",
        });
        const result = await response.json();
        if (controller.signal.aborted) return;
        if (!response.ok) {
          setData(null);
          setError(result.error || "โหลดรายชื่อผู้ใช้ไม่ได้");
        } else {
          setData(result);
        }
      } catch {
        if (controller.signal.aborted) return;
        setData(null);
        setError("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองอีกครั้ง");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [filter]);

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const pending = loading || term.trim() !== filter.q;
  const page = data?.page || 1;
  function changePage(next) {
    setFilter(prev => ({ ...prev, page: next }));
    window.scrollTo({ top: 0 });
  }

  return (
    <section className={styles.directory} aria-label="รายชื่อผู้ใช้">
      <div className={styles.toolbar}>
        <h2>รายชื่อผู้ใช้ {data && !pending && <span>{data.total.toLocaleString("th-TH")}</span>}</h2>
        <div className={styles.search}>
          <Search size={17} />
          <input aria-label="ค้นหาผู้ใช้" placeholder="ค้นหาชื่อผู้ใช้ ชื่อที่แสดง หรืออีเมล" value={term}
            maxLength={100} onChange={event => setTerm(event.target.value)} />
          {term && <button aria-label="ล้างคำค้นหา" onClick={() => setTerm("")}><X size={16} /></button>}
        </div>
        <select aria-label="กรองตามสิทธิ์" value={filter.role}
          onChange={event => setFilter({ ...filter, role: event.target.value, page: 1 })}>
          <option value="all">ทุกสิทธิ์</option>
          <option value="player">ผู้เล่น</option>
          <option value="admin">แอดมิน</option>
        </select>
        <button className={styles.refresh} onClick={() => setFilter({ ...filter })} disabled={pending}
          aria-label="รีเฟรชรายชื่อ" title="รีเฟรชรายชื่อ"><RefreshCw size={17} /></button>
      </div>
      {notice && <p role="status" className={styles.success}>
        <CheckCircle2 size={18} />{notice}<button onClick={() => setNotice("")} aria-label="ปิดข้อความ"><X size={16} /></button>
      </p>}
      {error && <p className={styles.error} role="alert">{error}</p>}
      {pending ? <p className={styles.empty} role="status">กำลังโหลดรายชื่อ…</p> : data && (
        !data.users.length ? <p className={styles.empty} role="status">ไม่พบผู้ใช้ ลองเปลี่ยนคำค้นหาหรือตัวกรอง</p> : (
          <>
            <table className={styles.table}>
              <thead><tr>
                <th>ผู้ใช้และอีเมล</th><th>สิทธิ์</th><th>เข้าสู่ระบบ</th>
                <th>สมัครเมื่อ</th><th>คะแนนสูงสุด</th><th>จัดการบัญชี</th>
              </tr></thead>
              <tbody>
                {data.users.map(user => <AccountRow key={user.id} account={user}
                  onReset={user => { setNotice(""); setTarget(user); }} />)}
              </tbody>
            </table>
            <footer className={styles.footer}>
              <span>{(page - 1) * data.pageSize + 1}–{(page - 1) * data.pageSize + data.users.length} จาก {data.total} บัญชี</span>
              <button aria-label="หน้าก่อนหน้า" disabled={page === 1} onClick={() => changePage(page - 1)}><ChevronLeft size={17} /></button>
              หน้า {page} / {pages}
              <button aria-label="หน้าถัดไป" disabled={page === pages} onClick={() => changePage(page + 1)}><ChevronRight size={17} /></button>
            </footer>
          </>
        )
      )}
      {target && <ResetDialog account={target} googleAdmin={data.googleAdmin} onClose={() => setTarget(null)}
        onSuccess={name => {
          setTarget(null);
          setNotice("เปลี่ยนรหัสผ่านของ @" + name + " แล้ว ให้ผู้เล่นเข้าสู่ระบบใหม่และเปลี่ยนรหัสอีกครั้งที่โปรไฟล์");
        }} />}
    </section>
  );
}
