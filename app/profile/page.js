"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BackHomeButton from "../../components/ui/BackHomeButton";
import styles from "../../styles/profile.module.css";

const ISLAND_CHAPTERS = [
  {
    chapter: 1,
    icon: "🌾",
    chapterTag: "บทที่ 1 • ปฐมบทแห่งปฐพี",
    title: "เกาะการเกษตร",
    theme: "องค์ประกอบดิน เตรียมแปลง ปรับค่า pH เพาะกล้า ระบบน้ำ ปุ๋ยหมัก N-P-K หญ้าแฝก พืชหมุนเวียน และเก็บเกี่ยว",
    bossName: "🔥 ปีศาจแห่งความไม่รู้",
    stageKeys: ["ch1_1", "ch1_2", "ch1_3", "ch1_4", "ch1_5", "ch1_6", "ch1_7", "ch1_8", "ch1_9", "ch1_10"],
    totalMaps: 11,
  },
  {
    chapter: 2,
    icon: "🌿",
    chapterTag: "บทที่ 2 • ธรรมชาติหยั่งแท้",
    title: "เกาะพืชพรรณ",
    theme: "อวัยวะพืช 5 ส่วน ผักสวนครัว แสงแดด ท่อลำเลียง Xylem/Phloem ปากใบ ค้างไม้เลื้อย ผสมเกสร ตัดแต่งกิ่ง และตอนกิ่ง",
    bossName: "🥀 ราชันย์เถาวัลย์ทมิฬ",
    stageKeys: ["ch2_1", "ch2_2", "ch2_3", "ch2_4", "ch2_5", "ch2_6", "ch2_7", "ch2_8", "ch2_9", "ch2_10"],
    totalMaps: 10,
  },
  {
    chapter: 3,
    icon: "🍂",
    chapterTag: "บทที่ 3 • วัฏจักรวิปริต",
    title: "เกาะฤดูกาล",
    theme: "ปฏิทินปลูก 3 ฤดู ยกร่องมรสุม สแลนสู้คลื่นร้อน ลดใบเปียก เกษตรทฤษฎีใหม่ 30:30:30:10 รองน้ำฝน แม่คะนิ้ง และแนวกันลม",
    bossName: "🌪️ ราชันย์พายุสามฤดู",
    stageKeys: ["ch3_1", "ch3_2", "ch3_3", "ch3_4", "ch3_5", "ch3_6", "ch3_7", "ch3_8", "ch3_9"],
    totalMaps: 10,
  },
  {
    chapter: 4,
    icon: "🐛",
    chapterTag: "บทที่ 4 • รังอสูรล้างผลาญ",
    title: "เกาะแห่งศัตรูพืช",
    theme: "นักสืบธาตุอาหาร N/Fe แมลงปากกัด-ปากดูด อนุรักษ์ตัวห้ำ กับดักกาวเหลือง-ฟ้า สะเดา ไตรโคเดอร์มา ไวรัสพืช พืชร่วมแปลง และ IPM",
    bossName: "👹 ราชันย์ศัตรูพืชล้างผลาญ",
    stageKeys: ["ch4_1", "ch4_2", "ch4_3", "ch4_4", "ch4_5", "ch4_6", "ch4_7", "ch4_8", "ch4_9"],
    totalMaps: 10,
  },
];

function getRoomChapter(roomId) {
  const id = String(roomId || "");
  if (id.startsWith("ch2_")) return 2;
  if (id.startsWith("ch3_")) return 3;
  if (id.startsWith("ch4_")) return 4;
  return id ? 1 : null;
}

function getSlotStorageKey(userId, slotId) {
  return `harvest_frontier_u_${userId}_save_slot_${slotId}`;
}

function readLocalSlotsMap(userId) {
  const empty = { 1: null, 2: null, 3: null };
  if (typeof window === "undefined" || !userId) return empty;
  const slots = { ...empty };
  for (const slotId of [1, 2, 3]) {
    try {
      const raw = window.localStorage.getItem(getSlotStorageKey(userId, slotId));
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        slots[slotId] = parsed;
      }
    } catch {
      // Ignore malformed slot JSON
    }
  }
  return slots;
}

function mergeCloudWithLocalSlots(userId, cloudSlots) {
  const localSlots = readLocalSlotsMap(userId);
  const merged = { 1: localSlots[1], 2: localSlots[2], 3: localSlots[3] };
  if (typeof window === "undefined" || !userId || !cloudSlots) return merged;

  for (const slotId of [1, 2, 3]) {
    const key = getSlotStorageKey(userId, slotId);
    const localSlot = localSlots[slotId];
    const cloudSlot = cloudSlots[slotId];
    const deletedAtRaw = Number(window.localStorage.getItem(`${key}__deleted_at`) || 0);

    if (localSlot && cloudSlot) {
      const localMs = Date.parse(localSlot.updatedAt || "") || 0;
      const cloudMs = Date.parse(cloudSlot.updatedAt || "") || 0;
      if (cloudMs > localMs && cloudMs > deletedAtRaw) {
        merged[slotId] = cloudSlot;
        try {
          window.localStorage.setItem(key, JSON.stringify(cloudSlot));
        } catch {}
      }
    } else if (!localSlot && cloudSlot) {
      const cloudMs = Date.parse(cloudSlot.updatedAt || "") || 0;
      if (!deletedAtRaw || cloudMs > deletedAtRaw) {
        merged[slotId] = cloudSlot;
        try {
          window.localStorage.setItem(key, JSON.stringify(cloudSlot));
        } catch {}
      }
    }
  }
  return merged;
}

function evaluateSlotChapterProgress(slot) {
  if (!slot || typeof slot !== "object") {
    return { cards: [], clearedCount: 0, totalScore: 0 };
  }
  const completed = slot.minigamesCompleted || {};
  const assessChapters = slot.assessmentStats?.chapters || {};
  const records = slot.chapterRecords || {};
  const activeCh = getRoomChapter(slot.currentRoomId);

  let prevCleared = false;
  const cards = ISLAND_CHAPTERS.map((meta) => {
    const c = meta.chapter;
    const chAssess = assessChapters[c] || {};
    const rec = records[c] || records[String(c)] || null;
    const stagesCleared = meta.stageKeys.filter((k) => completed[k] === true).length;

    const bossCleared = Boolean(
      rec?.cleared ||
      (c === 1 && slot.chapter2Unlocked) ||
      (c === 2 && (slot.chapter3Unlocked || completed.ch2_boss)) ||
      (c === 3 && (slot.chapter4Unlocked || completed.ch3_boss)) ||
      (c === 4 && completed.ch4_boss) ||
      chAssess.skippedByMastery ||
      (!chAssess.retrying && Number(chAssess.postTest) >= 6)
    );

    const unlocked = Boolean(
      c === 1 ||
      prevCleared ||
      slot[`chapter${c}Unlocked`] ||
      stagesCleared > 0 ||
      activeCh === c
    );
    const inProgress = !bossCleared && Boolean(stagesCleared > 0 || activeCh === c || Number.isFinite(chAssess.preTest));
    const stageCount = meta.stageKeys.length;
    const displayStagesCleared = bossCleared ? stageCount : stagesCleared;
    const progressPct = bossCleared ? 100 : Math.round((displayStagesCleared / stageCount) * 100);
    prevCleared = bossCleared;

    return {
      ...meta,
      rec,
      chAssess,
      cleared: bossCleared,
      unlocked,
      inProgress,
      stageCount,
      displayStagesCleared,
      progressPct,
    };
  });

  return {
    cards,
    clearedCount: cards.filter((card) => card.cleared).length,
    totalScore: Number(slot.totalScore) || 0,
  };
}

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [slotsData, setSlotsData] = useState({ 1: null, 2: null, 3: null });
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("info"); // "info" | "password"
  const [pwdForm, setPwdForm] = useState({ current: "", newPwd: "", confirm: "" });
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdError, setPwdError] = useState("");
  const [pwdSuccess, setPwdSuccess] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({ username: "", email: "", display_name: "" });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const router = useRouter();

  const refreshSlotsForUser = async (userId, withCloud = true) => {
    if (!userId) return;
    const local = readLocalSlotsMap(userId);
    setSlotsData(local);
    if (!withCloud) return;
    try {
      const res = await fetch("/api/save-slots");
      if (res.ok) {
        const data = await res.json();
        setSlotsData(mergeCloudWithLocalSlots(userId, data?.slots));
      }
    } catch {
      // Keep local slots if network unavailable
    }
  };

  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then((data) => {
        if (!data.user) {
          router.push("/auth/login");
          return;
        }
        setUser(data.user);
        setSlotsData(readLocalSlotsMap(data.user.id));
        refreshSlotsForUser(data.user.id, true);
        setLoading(false);
      })
      .catch(() => router.push("/auth/login"));
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    const syncLocalNow = () => {
      setSlotsData(readLocalSlotsMap(user.id));
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        refreshSlotsForUser(user.id, true);
      }
    };
    window.addEventListener("storage", syncLocalNow);
    window.addEventListener("focus", syncLocalNow);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("storage", syncLocalNow);
      window.removeEventListener("focus", syncLocalNow);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [user?.id]);

  const handleSelectSlot = (slotId) => {
    if (user?.id) {
      setSlotsData(readLocalSlotsMap(user.id));
    }
    setSelectedSlot(slotId);
  };

  const startEditProfile = () => {
    setProfileForm({ username: user.username, email: user.email || "", display_name: user.display_name || "" });
    setProfileError("");
    setProfileSuccess("");
    setIsEditing(true);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileError("");
    setProfileSuccess("");
    setProfileLoading(true);
    try {
      const res = await fetch("/api/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profileForm),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        setProfileSuccess("อัปเดตข้อมูลสำเร็จ! 🎉");
        setIsEditing(false);
        window.dispatchEvent(new Event("harvest:auth-change"));
      } else {
        setProfileError(data.error || "เกิดข้อผิดพลาด");
      }
    } catch {
      setProfileError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdError("");
    setPwdSuccess("");
    if (pwdForm.newPwd !== pwdForm.confirm) {
      setPwdError("รหัสผ่านใหม่และการยืนยันไม่ตรงกัน");
      return;
    }
    if (pwdForm.newPwd.length < 6) {
      setPwdError("รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร");
      return;
    }
    setPwdLoading(true);
    try {
      const res = await fetch("/api/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: pwdForm.current, newPassword: pwdForm.newPwd }),
      });
      const data = await res.json();
      if (res.ok) {
        setPwdSuccess("เปลี่ยนรหัสผ่านสำเร็จ! ✅");
        setPwdForm({ current: "", newPwd: "", confirm: "" });
      } else {
        setPwdError(data.error || "เกิดข้อผิดพลาด");
      }
    } catch {
      setPwdError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setPwdLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/logout", { method: "POST" });
    window.dispatchEvent(new Event("harvest:auth-change"));
    router.push("/");
  };

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.loader}>
          <div className={styles.loaderSpinner} />
          <span>กำลังโหลด...</span>
        </div>
      </div>
    );
  }

  const initials = user.username?.slice(0, 2).toUpperCase() || "??";
  const isAdmin = user.role === "admin";
  const slotSummaries = {
    1: evaluateSlotChapterProgress(slotsData[1]),
    2: evaluateSlotChapterProgress(slotsData[2]),
    3: evaluateSlotChapterProgress(slotsData[3]),
  };
  const activeSlotObj = selectedSlot ? slotsData[selectedSlot] : null;
  const activeSummary = selectedSlot ? slotSummaries[selectedSlot] : null;
  const islandCards = activeSummary ? activeSummary.cards : [];
  const totalClearedCount = activeSlotObj ? activeSummary.clearedCount : null;
  const activeSlotScore = activeSlotObj ? activeSummary.totalScore : null;

  return (
    <div className={styles.page}>
      <BackHomeButton />

      {/* Background orbs */}
      <div className={styles.bgOrbs}>
        <div className={`${styles.orb} ${styles.orb1}`} />
        <div className={`${styles.orb} ${styles.orb2}`} />
        <div className={`${styles.orb} ${styles.orb3}`} />
      </div>

      <div className={styles.container}>
        {/* Sidebar */}
        <aside className={styles.sidebar}>
          {/* Avatar */}
          <div className={styles.sidebarAvatar}>
            <div className={`${styles.avatarCircle} ${isAdmin ? styles.adminCircle : ""}`}>
              {initials}
            </div>
            {isAdmin && <div className={styles.adminGlow} />}
          </div>
          <div className={styles.sidebarName}>{user.display_name || user.username}</div>
          {isAdmin && <div className={styles.adminBadge}>👑 Admin</div>}
          <div className={styles.sidebarEmail}>{user.email}</div>

          {/* Player stats box */}
          <div className={styles.statsBox}>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>
                {selectedSlot ? `เกาะที่ผ่าน (เซฟ ${selectedSlot})` : "เกาะที่ผ่าน"}
              </span>
              <span className={styles.statValue}>
                {selectedSlot === null ? "เลือกเซฟ" : `${totalClearedCount ?? 0} / 4`}
              </span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>คะแนนในเซฟ</span>
              <span className={styles.statValue}>
                {selectedSlot === null ? "—" : (activeSlotScore ?? 0)}
              </span>
            </div>
          </div>

          <nav className={styles.sidebarNav}>
            <button
              className={`${styles.navItem} ${tab === "info" ? styles.navItemActive : ""}`}
              onClick={() => setTab("info")}
            >
              <span>👤</span> ข้อมูลบัญชี
            </button>
            <button
              className={`${styles.navItem} ${tab === "password" ? styles.navItemActive : ""}`}
              onClick={() => setTab("password")}
            >
              <span>🔒</span> เปลี่ยนรหัสผ่าน
            </button>
            {isAdmin && (
              <Link href="/admin" className={styles.navItem}>
                <span>🛡️</span> จัดการผู้ใช้
              </Link>
            )}
            <Link href="/leaderboard" className={styles.navItem}>
              <span>🏆</span> ตารางคะแนน
            </Link>
            <Link href="/game" className={styles.navItem}>
              <span>🎮</span> เล่นเกม
            </Link>
          </nav>

          <button className={styles.logoutBtn} onClick={handleLogout}>
            🚪 ออกจากระบบ
          </button>
        </aside>

        {/* Main content */}
        <main className={styles.main}>
          {tab === "info" && (
            <div className={styles.card}>
              <div className={styles.cardHeader} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <h1 className={styles.cardTitle}>ข้อมูลบัญชีของฉัน</h1>
                  <p className={styles.cardSubtitle}>ข้อมูลส่วนตัวในระบบ Harvest Frontier</p>
                </div>
                {!isEditing && (
                  <button className={styles.editBtn} onClick={startEditProfile}>
                    ✏️ แก้ไขข้อมูล
                  </button>
                )}
              </div>

              {profileError && <div className={styles.alertError}>⚠️ {profileError}</div>}
              {profileSuccess && <div className={styles.alertSuccess}>{profileSuccess}</div>}

              {isEditing ? (
                <form onSubmit={handleUpdateProfile} className={styles.pwdForm} style={{ marginBottom: "28px" }}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>ชื่อที่แสดง (Display Name)</label>
                    <div className={styles.inputWrapper}>
                      <span className={styles.inputIcon}>🎮</span>
                      <input
                        type="text"
                        className={styles.formInput}
                        value={profileForm.display_name}
                        onChange={(e) => setProfileForm({ ...profileForm, display_name: e.target.value })}
                        placeholder="ชื่อตัวละครที่ใช้แสดงผล"
                      />
                    </div>
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>ชื่อผู้ใช้ (Username)</label>
                    <div className={styles.inputWrapper}>
                      <span className={styles.inputIcon}>👤</span>
                      <input
                        type="text"
                        className={styles.formInput}
                        value={profileForm.username}
                        onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>อีเมล (Email)</label>
                    <div className={styles.inputWrapper}>
                      <span className={styles.inputIcon}>📧</span>
                      <input
                        type="email"
                        className={styles.formInput}
                        value={profileForm.email}
                        onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
                    <button type="submit" className={styles.submitBtn} style={{ flex: 1 }} disabled={profileLoading}>
                      {profileLoading ? <span className={styles.spinner} /> : "💾 บันทึกข้อมูล"}
                    </button>
                    <button
                      type="button"
                      className={styles.cancelBtn}
                      onClick={() => setIsEditing(false)}
                      disabled={profileLoading}
                    >
                      ❌ ยกเลิก
                    </button>
                  </div>
                </form>
              ) : (
                <div className={styles.infoGrid}>
                  <div className={styles.infoItem}>
                    <label className={styles.infoLabel}>ชื่อที่แสดง</label>
                    <div className={styles.infoValue}>
                      <span className={styles.infoIcon}>🎮</span>
                      {user.display_name || "—"}
                    </div>
                  </div>

                  <div className={styles.infoItem}>
                    <label className={styles.infoLabel}>ชื่อผู้ใช้</label>
                    <div className={styles.infoValue}>
                      <span className={styles.infoIcon}>👤</span>
                      {user.username}
                    </div>
                  </div>

                  <div className={styles.infoItem}>
                    <label className={styles.infoLabel}>อีเมล</label>
                    <div className={styles.infoValue}>
                      <span className={styles.infoIcon}>📧</span>
                      {user.email || "—"}
                    </div>
                  </div>

                  <div className={styles.infoItem}>
                    <label className={styles.infoLabel}>บทบาท</label>
                    <div className={styles.infoValue}>
                      {isAdmin ? (
                        <span className={styles.roleBadgeAdmin}>👑 Administrator</span>
                      ) : (
                        <span className={styles.roleBadgeUser}>🌱 ผู้เล่น</span>
                      )}
                    </div>
                  </div>

                  <div className={styles.infoItem}>
                    <label className={styles.infoLabel}>รหัสผู้ใช้</label>
                    <div className={styles.infoValue}>
                      <span className={styles.infoIcon}>🆔</span>
                      <span className={styles.infoMuted}>#{user.id}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className={styles.statsRow}>
                <div className={styles.statCard}>
                  <div className={styles.statIcon}>🏝️</div>
                  <div className={styles.statValue}>4</div>
                  <div className={styles.statLabel}>เกาะทั้งหมด (41 ด่าน)</div>
                </div>
                <div className={styles.statCard}>
                  <div className={styles.statIcon}>⚔️</div>
                  <div className={styles.statValue}>
                    {selectedSlot === null ? "—" : `${totalClearedCount ?? 0} / 4`}
                  </div>
                  <div className={styles.statLabel}>
                    {selectedSlot === null ? "บอสที่ผ่าน (เลือกเซฟด้านล่าง)" : `บอสที่ผ่าน (เซฟ ${selectedSlot})`}
                  </div>
                </div>
                <div className={styles.statCard}>
                  <div className={styles.statIcon}>🏆</div>
                  <div className={styles.statValue}>
                    {selectedSlot === null ? "—" : `${activeSlotScore ?? 0} แต้ม`}
                  </div>
                  <div className={styles.statLabel}>
                    {selectedSlot === null ? "คะแนนในเซฟ" : `คะแนนสะสม (เซฟ ${selectedSlot})`}
                  </div>
                </div>
              </div>

              {/* Island Adventure Progress */}
              <div className={styles.islandSection}>
                <div className={styles.sectionHeaderRow}>
                  <h2 className={styles.sectionTitle}>
                    <span>🗺️</span> ความคืบหน้าการผจญภัยรายเซฟ (4 บท • 41 ด่าน)
                  </h2>
                  <button
                    type="button"
                    className={styles.refreshBtn}
                    onClick={() => refreshSlotsForUser(user.id, true)}
                  >
                    🔄 รีเฟรชเซฟ
                  </button>
                </div>

                <div className={styles.slotSelectorGrid}>
                  {[1, 2, 3].map((slotId) => {
                    const slot = slotsData[slotId];
                    const sum = slotSummaries[slotId];
                    const isSelected = selectedSlot === slotId;
                    const charName = slot?.player?.name || slot?.username || "ผู้กล้า";

                    return (
                      <button
                        key={slotId}
                        type="button"
                        onClick={() => handleSelectSlot(slotId)}
                        className={`${styles.slotSelectorCard} ${!slot ? styles.slotSelectorCardEmpty : ""} ${isSelected ? styles.slotSelectorCardSelected : ""}`}
                      >
                        <div className={styles.slotSelectorTop}>
                          <span className={styles.slotSelectorTitle}>📁 ช่องเซฟที่ {slotId}</span>
                          <span className={`${styles.slotSelectorBadge} ${slot ? styles.slotSelectorBadgeOccupied : styles.slotSelectorBadgeEmpty}`}>
                            {slot ? "🟢 มีข้อมูลเซฟ" : "⚪ ช่องว่าง"}
                          </span>
                        </div>
                        {slot ? (
                          <div className={styles.slotSelectorMeta}>
                            <div>👑 {charName}</div>
                            <div>🏝️ ผ่าน {sum.clearedCount}/4 เกาะ • ⭐ {sum.totalScore} แต้ม</div>
                          </div>
                        ) : (
                          <div className={styles.slotSelectorMeta}>
                            ว่างเปล่า — ไม่มีข้อมูลเซฟ
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedSlot === null && (
                  <div className={styles.slotStateCard}>
                    <div className={styles.slotStateIcon}>👆</div>
                    <div className={styles.slotStateTitle}>
                      กรุณากดเลือก &ldquo;ช่องเซฟที่ 1, 2 หรือ 3&rdquo; ด้านบน
                    </div>
                    <div className={styles.slotStateDesc}>
                      ความคืบหน้าทั้ง 4 เกาะ 41 ด่านจะแสดงแยกตามช่องเซฟที่คุณเลือก เพื่อป้องกันข้อมูลแต่ละเซฟปะปนกัน
                    </div>
                  </div>
                )}

                {selectedSlot !== null && !activeSlotObj && (
                  <div className={styles.slotStateCard}>
                    <div className={styles.slotStateIcon}>🗑️</div>
                    <div className={styles.slotStateTitle}>
                      ช่องเซฟที่ {selectedSlot} ไม่มีข้อมูลความคืบหน้า
                    </div>
                    <div className={styles.slotStateDesc}>
                      ช่องเซฟนี้ยังว่างอยู่ หรือถูกลบข้อมูลออกไปแล้ว ความคืบหน้า ด่าน และคะแนนทั้งหมดของช่องนี้จึงหายไปทั้งหมด
                    </div>
                    <Link href="/game" className={styles.saveSyncLink}>
                      ➕ ไปหน้าเกมเพื่อสร้างเซฟใหม่
                    </Link>
                  </div>
                )}

                {selectedSlot !== null && activeSlotObj && (
                  <>
                    <div className={styles.saveSyncBanner}>
                      <span>
                        💾 <b>ช่องเซฟที่ {selectedSlot}</b> • 👑 <b>{activeSlotObj.player?.name || activeSlotObj.username || "ผู้กล้า"}</b> • 📍 {activeSlotObj.currentRoomName || "เกาะการเกษตร"}
                        {activeSlotObj.updatedAt ? ` • อัปเดต ${new Date(activeSlotObj.updatedAt).toLocaleString("th-TH")}` : ""}
                      </span>
                      <Link href="/game" className={styles.saveSyncLink}>
                        🎮 เล่นต่อในเกม
                      </Link>
                    </div>

                    <div className={styles.islandGrid}>
                      {islandCards.map((card) => {
                        const cardClass = card.cleared
                          ? styles.islandCardCleared
                          : card.unlocked
                            ? styles.islandCardActive
                            : styles.islandCardLocked;

                        let badgeClass = styles.badgeLocked;
                        let badgeText = "🔒 รอปลดล็อก";
                        if (card.cleared) {
                          badgeClass = styles.badgePassed;
                          badgeText = "ผ่านแล้ว 🎉";
                        } else if (card.inProgress) {
                          badgeClass = styles.badgeProgress;
                          badgeText = "🧭 กำลังผจญภัย";
                        } else if (card.unlocked) {
                          badgeClass = styles.badgeReady;
                          badgeText = "⚔️ พร้อมลุย";
                        }

                        const scoreText = card.chAssess.skippedByMastery
                          ? `ก่อนเรียน ${card.chAssess.preTest}/10 · ข้ามบท`
                          : card.rec?.bossScore !== null && card.rec?.bossScore !== undefined
                          ? `${card.rec.bossScore} แต้ม`
                          : card.chAssess.postTest !== null && card.chAssess.postTest !== undefined
                            ? `ควิซ ${card.chAssess.postTest}/10`
                            : card.chAssess.preTest !== null && card.chAssess.preTest !== undefined
                              ? `Pre-Test ${card.chAssess.preTest}/10`
                              : "—";

                        const trophyText = card.rec?.trophy
                          ? `🏆 ${card.rec.trophy}`
                          : card.chAssess.skippedByMastery
                            ? "⚡ ผ่านตั้งแต่ Pre-Test"
                            : card.chAssess.bestRank
                              ? `🏆 แรงก์ ${card.chAssess.bestRank}`
                              : card.cleared
                                ? `🏆 พิชิตบทที่ ${card.chapter}`
                                : card.unlocked
                                  ? `พร้อมท้าดวลบทที่ ${card.chapter}`
                                  : `ผ่านบอส ${ISLAND_CHAPTERS[card.chapter - 2]?.title || `บทที่ ${card.chapter - 1}`} เพื่อปลดล็อก`;

                        return (
                          <div key={card.chapter} className={`${styles.islandCard} ${cardClass}`}>
                            <div className={styles.islandHeader}>
                              <span className={styles.islandIcon}>{card.icon}</span>
                              <span className={`${styles.islandBadge} ${badgeClass}`}>{badgeText}</span>
                            </div>

                            <div className={styles.islandChapterTag}>{card.chapterTag}</div>
                            <div className={styles.islandTitle}>{card.title}</div>
                            <div className={styles.islandTheme}>{card.theme}</div>

                            <div className={styles.islandProgressTrack} title={`ความคืบหน้าด่าน ${card.progressPct}%`}>
                              <div className={styles.islandProgressFill} style={{ width: `${card.progressPct}%` }} />
                            </div>

                            <div className={styles.islandDetailRow}>
                              <span className={styles.islandDetailLabel}>บอสประจำเกาะ</span>
                              <span className={styles.islandDetailVal}>{card.bossName}</span>
                            </div>
                            <div className={styles.islandDetailRow}>
                              <span className={styles.islandDetailLabel}>ด่าน / มินิเกม</span>
                              <span className={styles.islandDetailVal}>
                                {card.cleared
                                  ? `ครบ ${card.stageCount}/${card.stageCount} มินิเกม • พิชิตบอสแล้ว`
                                  : `${card.displayStagesCleared}/${card.stageCount} มินิเกม (${card.totalMaps} แผนที่)`}
                              </span>
                            </div>
                            <div className={styles.islandDetailRow}>
                              <span className={styles.islandDetailLabel}>คะแนนบอส</span>
                              <span className={styles.islandDetailVal}>{scoreText}</span>
                            </div>
                            <div className={styles.islandDetailRow}>
                              <span className={styles.islandDetailLabel}>ถ้วยรางวัล / สถานะ</span>
                              <span className={styles.islandDetailVal}>{trophyText}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {tab === "password" && (
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h1 className={styles.cardTitle}>เปลี่ยนรหัสผ่าน</h1>
                <p className={styles.cardSubtitle}>อัปเดตรหัสผ่านเพื่อความปลอดภัยของบัญชี</p>
              </div>

              {pwdError && <div className={styles.alertError}>⚠️ {pwdError}</div>}
              {pwdSuccess && <div className={styles.alertSuccess}>{pwdSuccess}</div>}

              <form onSubmit={handleChangePassword} className={styles.pwdForm}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>รหัสผ่านปัจจุบัน</label>
                  <div className={styles.inputWrapper}>
                    <span className={styles.inputIcon}>🔑</span>
                    <input
                      type={showPwd ? "text" : "password"}
                      className={styles.formInput}
                      placeholder="กรอกรหัสผ่านปัจจุบัน"
                      value={pwdForm.current}
                      onChange={(e) => setPwdForm({ ...pwdForm, current: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>รหัสผ่านใหม่</label>
                  <div className={styles.inputWrapper}>
                    <span className={styles.inputIcon}>🔒</span>
                    <input
                      type={showPwd ? "text" : "password"}
                      className={styles.formInput}
                      placeholder="อย่างน้อย 6 ตัวอักษร"
                      value={pwdForm.newPwd}
                      onChange={(e) => setPwdForm({ ...pwdForm, newPwd: e.target.value })}
                      required
                      minLength={6}
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>ยืนยันรหัสผ่านใหม่</label>
                  <div className={styles.inputWrapper}>
                    <span className={styles.inputIcon}>🔐</span>
                    <input
                      type={showPwd ? "text" : "password"}
                      className={styles.formInput}
                      placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
                      value={pwdForm.confirm}
                      onChange={(e) => setPwdForm({ ...pwdForm, confirm: e.target.value })}
                      required
                      minLength={6}
                    />
                  </div>
                </div>

                <div className={styles.showPwdRow}>
                  <input
                    type="checkbox"
                    id="show-pwd-toggle"
                    checked={showPwd}
                    onChange={() => setShowPwd(!showPwd)}
                  />
                  <label htmlFor="show-pwd-toggle">แสดงรหัสผ่าน</label>
                </div>

                <button type="submit" className={styles.submitBtn} disabled={pwdLoading}>
                  {pwdLoading ? <span className={styles.spinner} /> : "บันทึกรหัสผ่านใหม่"}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
