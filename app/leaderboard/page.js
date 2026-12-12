import Link from "next/link";
import { ArrowLeft, Gamepad2, Sprout } from "lucide-react";
import Board from "../../components/leaderboard/Board";
import styles from "../../components/leaderboard/board.module.css";

export const metadata = {
  title: "ตารางคะแนน | Harvest Frontier",
  description: "ดูอันดับผู้เล่นทั้ง 4 เกาะ และเรียกตัวละครมาเดินเล่นบนหน้าจอ",
};

export default function LeaderboardPage() {
  return (
    <main className={styles.page}>
      <header className={styles.siteHeader}>
        <nav aria-label="เมนูหลัก">
          <Link className={styles.brand} href="/"><Sprout size={23} /> Harvest Frontier</Link>
          <Link href="/"><ArrowLeft size={16} /> หน้าหลัก</Link>
          <a href="/game"><Gamepad2 size={18} /> เล่นเกม</a>
        </nav>
      </header>
      <Board />
    </main>
  );
}
