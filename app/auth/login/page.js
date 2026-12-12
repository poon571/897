"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "../../../styles/auth.module.css";
import BackHomeButton from "../../../components/ui/BackHomeButton";

const googleErrors = new Map([
  ["google_cancelled", "ยกเลิกการเข้าสู่ระบบแล้ว กดปุ่ม Google เพื่อเริ่มใหม่ได้เลย"],
  ["google_unavailable", "ติดต่อ Google ไม่ได้ชั่วคราว กรุณาลองอีกครั้งในอีกสักครู่"],
  ["google_auth_failed", "Google ยืนยันการเข้าสู่ระบบไม่สำเร็จ กรุณากดปุ่ม Google เพื่อเริ่มใหม่"],
  ["google_profile_failed", "อ่านอีเมลที่ยืนยันแล้วจาก Google ไม่ได้ กรุณาลองเลือกบัญชีอีกครั้ง"],
  ["database_unavailable", "ติดต่อฐานข้อมูลไม่ได้ชั่วคราว กรุณาลองเข้าสู่ระบบอีกครั้งในอีกสักครู่"],
  ["server_error", "เข้าสู่ระบบด้วย Google ไม่สำเร็จ กรุณาลองอีกครั้ง"],
]);

function GoogleNotice() {
  const message = googleErrors.get(useSearchParams().get("error"));
  return message ? <div role="alert" className={`${styles.alert} ${styles.error}`}>{message}</div> : null;
}

export default function LoginPage() {
  const [formData, setFormData] = useState({ username_email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      
      if (res.ok) {
        router.push("/game");
      } else {
        setError(data.error || "เกิดข้อผิดพลาดในการเข้าสู่ระบบ");
      }
    } catch (err) {
      setError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.authContainer}>
      <BackHomeButton />
      <div className={styles.bgOrbs}>
        <div className={`${styles.orb} ${styles.orb1}`}></div>
        <div className={`${styles.orb} ${styles.orb2}`}></div>
        <div className={`${styles.orb} ${styles.orb3}`}></div>
      </div>

      <div className={styles.authCard}>
        <div className={styles.authHeader}>
          <h1 className={styles.authTitle}>เข้าสู่ระบบ <span>Harvest Frontier</span></h1>
          <p className={styles.authSubtitle}>ยินดีต้อนรับกลับสู่โลกแห่งการเกษตร</p>
        </div>

        {error ? (
          <div role="alert" className={`${styles.alert} ${styles.error}`}>⚠️ {error}</div>
        ) : !loading && (
          <Suspense fallback={null}><GoogleNotice /></Suspense>
        )}

        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>ชื่อผู้ใช้ หรือ อีเมล</label>
            <div className={styles.formInputWrapper}>
              <span className={styles.inputIcon}>👤</span>
              <input
                type="text"
                className={styles.formControl}
                placeholder="กรอกชื่อผู้ใช้หรืออีเมล"
                value={formData.username_email}
                onChange={(e) => setFormData({ ...formData, username_email: e.target.value })}
                required
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>รหัสผ่าน</label>
            <div className={styles.formInputWrapper}>
              <span className={styles.inputIcon}>🔒</span>
              <input
                type={showPwd ? "text" : "password"}
                className={styles.formControl}
                placeholder="กรอกรหัสผ่านของคุณ"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
              <button
                type="button"
                className={styles.btnTogglePwd}
                onClick={() => setShowPwd(!showPwd)}
              >
                {showPwd ? "👁️" : "🙈"}
              </button>
            </div>
          </div>

          <button type="submit" className={styles.btnSubmit} disabled={loading}>
            {loading ? <div className={styles.spinner}></div> : "เข้าสู่ระบบ"}
          </button>
        </form>

        <div className={styles.divider}>
          <span>หรือ</span>
        </div>

        <a href="/api/auth/google" className={styles.btnGoogle} id="btn-google-login">
          <svg className={styles.googleIcon} viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
          </svg>
          <span>เข้าสู่ระบบด้วย Google</span>
        </a>

        <div className={styles.authFooter}>
          ยังไม่มีบัญชีใช่ไหม? <Link href="/auth/register" className={styles.authLink}>สมัครสมาชิกเลย</Link>
        </div>
      </div>
    </div>
  );
}
