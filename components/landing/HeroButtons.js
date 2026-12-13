"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Gamepad2, ArrowDown } from "lucide-react";
import styles from "../../styles/landing.module.css";

export default function HeroButtons() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = () => {
    fetch("/api/me")
      .then((r) => r.json())
      .then((data) => {
        setUser(data.user || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchUser();
    // Sync with logout/login events from UserAvatar
    const onAuthChange = () => {
      setLoading(true);
      fetchUser();
    };
    window.addEventListener("harvest:auth-change", onAuthChange);
    return () => window.removeEventListener("harvest:auth-change", onAuthChange);
  }, []);

  if (loading) {
    return (
      <div className={styles.heroButtons}>
        <div className={styles.btnSkeleton} />
        <div className={styles.btnSkeletonSecondary} />
      </div>
    );
  }

  return (
    <div className={styles.heroButtons}>
      <Link href={user ? "/game" : "/auth/register"} className={styles.btnPrimary}
        id={user ? "start-game-btn" : "hero-register-btn"}>
        <Gamepad2 size={23} aria-hidden="true" />
        {user ? "เริ่มเล่นเกม" : "เริ่มต้นผจญภัย"}
      </Link>
      <a href="#about" className={styles.btnSecondary}>
        รู้จักเกม <ArrowDown size={17} aria-hidden="true" />
      </a>
    </div>
  );
}
