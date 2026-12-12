"use client";
import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Gamepad2, Sprout, Trophy, Users } from 'lucide-react';
import UserDirectory from './UserDirectory';
import Board from '../../components/leaderboard/Board';
import styles from './admin.module.css';

export default function AdminDashboard() {
  const [view, setView] = useState("users");
  return (
    <main className={styles.dashboard}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <Link href="/" className={styles.brand}><Sprout size={23} /> Harvest Frontier</Link>
          <div className={styles.links}>
            <Link href="/profile"><ArrowLeft size={16} /> โปรไฟล์</Link>
            <Link href="/game"><Gamepad2 size={18} /> เล่นเกม</Link>
          </div>
        </header>
        <section className={styles.banner}>
          <div className={styles.eyebrow}>ADMIN</div>
          <h1>ศูนย์ดูแลผู้เล่น</h1>
        </section>
        <nav className={styles.tabs} aria-label="เครื่องมือผู้ดูแล">
          <button aria-pressed={view === "users"} onClick={() => setView("users")}><Users size={18} />บัญชีผู้ใช้</button>
          <button aria-pressed={view === "scores"} onClick={() => setView("scores")}><Trophy size={18} />ตารางคะแนน</button>
        </nav>
        {view === "users" ? <UserDirectory /> : <Board admin />}
      </div>
    </main>
  );
}
