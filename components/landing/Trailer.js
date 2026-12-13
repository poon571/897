"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import styles from "../../styles/landing.module.css";

const film = "/media/harvest-frontier.mp4?v=0.99.20";

export default function Trailer() {
  const modal = useRef(null);
  const player = useRef(null);
  const [failed, setFailed] = useState(false);

  function open(event) {
    if (!modal.current?.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setFailed(false);
    modal.current.showModal();
    const video = player.current;
    // Keep playback inside the original tap even on mobile browsers.
    video.src = film;
    video.play().catch((error) => {
      // With autoplay restrictions the native play button remains available.
      if (error.name !== "NotAllowedError" && error.name !== "AbortError") setFailed(true);
    });
  }

  function reset() {
    const video = player.current;
    video.pause();
    video.removeAttribute("src");
    video.load();
  }

  return (
    <>
      <a className={styles.trailer} href={film} onClick={open}
        aria-haspopup="dialog" aria-label="ชมตัวอย่างเกม Harvest Frontier พากย์ไทย ความยาว 38 วินาที">
        <Image src="/media/trailer-cover.png" alt="" width={1280} height={720}
          sizes="(max-width: 850px) 94vw, (max-width: 1320px) 53vw, 700px" priority />
        <span className={styles.play} aria-hidden="true">
          <svg viewBox="0 0 24 24" width="43%" fill="currentColor">
            <path d="M5 2.8a1.5 1.5 0 0 1 2.26-1.3l15 9.2a1.5 1.5 0 0 1 0 2.6l-15 9.2A1.5 1.5 0 0 1 5 21.2Z"/>
          </svg>
        </span>
        <span className={styles.trailerLabel}>ชมตัวอย่างเกม · พากย์ไทย</span>
        <span className={styles.duration}>0:38</span>
      </a>
      <dialog ref={modal} aria-label="ตัวอย่างเกม Harvest Frontier พากย์ไทย" className={styles.screen}
        onClose={reset} onClick={(event) => {
          if (event.target === modal.current) modal.current.close();
        }}>
        <div className={styles.player}>
          <button type="button" aria-label="ปิดตัวอย่างเกม" onClick={() => modal.current.close()}>
            <X size={24} aria-hidden="true" />
          </button>
          <video ref={player} controls playsInline preload="none" aria-label="ตัวอย่างเกม Harvest Frontier พากย์ไทย"
            onError={() => { if (modal.current?.open) setFailed(true); }}>
            <track kind="captions" srcLang="th" label="ไทย (ตามเสียงพากย์)" src="/media/trailer-th.vtt?v=0.99.20" />
          </video>
          {failed && <p role="alert">เล่นวิดีโอไม่ได้ <a href={film}>เปิดไฟล์ MP4</a></p>}
        </div>
      </dialog>
    </>
  );
}
