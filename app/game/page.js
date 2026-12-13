"use client";
import { useEffect } from "react";
import Script from "next/script";
import { installGameSlots } from "../../lib/slot-sync.mjs";
import { installGameVoices } from "../../lib/game-voices.mjs";
import { Wheat } from "lucide-react";

function OutfitOption({ active, children, ...option }) {
  return (
    <button type="button" className={"custom-opt-btn" + (active ? " active" : "")} {...option}>
      <canvas width="48" height="48" aria-hidden="true" />
      <span>{children}</span>
    </button>
  );
}

function FieldWorkshop({ chapter }) {
  const ch = "ch" + chapter;
  const id = ch + "-mg";
  return (
    <div className="modal-backdrop fw-modal hidden" id={"modal-" + ch + "-minigame"} data-chapter={chapter}>
      <section className={"fw-window " + id + "-window"} role="dialog" aria-modal="true" aria-labelledby={id + "-ribbon-title"}>
        <header className="fw-head">
          <canvas className="fw-emblem" width="24" height="24" aria-hidden="true" />
          <div className="fw-name">
            <div className="fw-chapter">
              <span>{chapter === 1 ? "เกาะแห่งการเกษตร" : "เกาะพืชพรรณ"}</span>
              <span className="fw-stage" />
            </div>
            <h2 id={id + "-ribbon-title"} />
          </div>
          <div className="fw-track" aria-label="ความคืบหน้าของบท">
            {Array.from({ length: 10 }, (_, i) => <i key={i} />)}
          </div>
          <div className="fw-tools">
            <button type="button" className="fw-help" data-guide-open="" aria-keyshortcuts="H">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M12 6Q8 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q16 3 12 6V20" />
              </svg>วิธีเล่น <kbd>H</kbd>
            </button>
            <button type="button" id={"btn-expand-" + id} className="fw-expand" title="ขยายหรือย่อจอ (F)" aria-keyshortcuts="F">ขยายจอ</button>
            <button type="button" id={"btn-close-" + id + "-x"} aria-label="ปิดมินิเกม" className="fw-close" title="ออกจากมินิเกม (Esc)">×</button>
          </div>
        </header>
        <div className="fw-body">
          <div className="fw-scene">
            <div className="fw-canvas">
              <canvas id={id + "-canvas"} width={680} height={260} role="img" aria-label="แปลงทดลอง" />
            </div>
            <div className="fw-brief">
              <div className="fw-line">
                <h3>เป้าหมาย</h3>
                <button type="button" className="fw-more" aria-expanded="false" aria-controls={id + "-subtitle"}>ดูโจทย์เต็ม</button>
              </div>
              <p className="fw-goal" />
              <p id={id + "-subtitle"} className="fw-detail" hidden />
            </div>
            <div className="fw-feedback">
              <span className="fw-signal" aria-hidden="true" />
              <div id={id + "-live-status"} role="status" aria-atomic="true" />
            </div>
          </div>
          <div className="fw-actions">
            <div className="fw-line">
              <h3 className="fw-action-title" />
              <button type="button" id={"btn-reset-" + id} className="fw-reset" title="เริ่มมินิเกมนี้ใหม่">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1 7M4 3v7h7"/></svg>
                เริ่มใหม่
              </button>
            </div>
            <div id={id + "-workspace"} className="fw-workspace" />
            <button type="button" className="fw-scroll" hidden>เลื่อนดูต่อ ↓</button>
          </div>
        </div>
        <footer className="fw-footer">
          <button id={"btn-exit-" + id} type="button" className="fw-back">← กลับแปลง</button>
          <button id={"btn-submit-" + id} type="button" className="fw-submit">
            ยืนยันคำตอบ <span aria-hidden="true">→</span>
          </button>
        </footer>
      </section>
    </div>
  );
}

function TouchControls() {
  function hold(event) {
    const engine = window.gameEngine;
    if (engine?.gameState !== "PLAYING") return;
    const button = event.currentTarget;
    button.setPointerCapture(event.pointerId);
    engine.keys[button.dataset.move] = true;
  }
  function release(event) {
    const engine = window.gameEngine;
    if (engine?.keys) engine.keys[event.currentTarget.dataset.move] = false;
  }
  return (
    <nav id="hf-touch" aria-label="ปุ่มควบคุมตัวละคร" hidden>
      {[
        ["ArrowLeft", "เดินซ้าย", "◀"], ["ArrowRight", "เดินขวา", "▶"], ["Space", "กระโดด", "↑"]
      ].map(([code, label, symbol]) => (
        <button key={code} type="button" aria-label={label} data-move={code}
          onPointerDown={hold} onPointerUp={release} onPointerCancel={release}
          onLostPointerCapture={release} onContextMenu={event => event.preventDefault()}>
          {symbol}
        </button>
      ))}
      <button type="button" className="touch-use" onClick={() => window.gameEngine?.handleInteraction()}>
        สำรวจ
      </button>
    </nav>
  );
}

export default function GamePage() {
  useEffect(() => {
    // Attempt to initialize game engine once both main.js and graphics-upgrade.js are loaded
    let alive = true;
    const initGame = () => {
      if (!alive) return;
      if (
        window.TerraQuestSuperEngine &&
        window.__HF_GRAPHICS_UPGRADE_APPLIED__ &&
        window.__HF_CHAPTER2_APPLIED__ &&
        window.__HF_ART_BACKGROUNDS_APPLIED__ &&
        window.__HF_BOSS_ART_APPLIED__ &&
        window.__HF_CUTSCENE_ENGINE_APPLIED__ &&
        window.__HF_RELIABILITY_APPLIED__ &&
        window.__HF_PROLOGUE_PACK_APPLIED__ &&
        window.HFFieldLabs &&
        window.__HF_CH34_APPLIED__ &&
        window.__HF_PRESENTATION_APPLIED__ &&
        window.__HF_LEARNING_GUIDE_APPLIED__ &&
        window.__HF_FIELD_WORKSHOP_APPLIED__
      ) {
        if (window.gameEngine) {
          if (typeof window.gameEngine.destroy === "function") {
            window.gameEngine.destroy();
          } else if (window.gameEngine.quizInterval) {
            clearInterval(window.gameEngine.quizInterval);
          }
        }
        installGameSlots(window.TerraQuestSuperEngine.prototype);
        installGameVoices(window.TerraQuestSuperEngine.prototype);
        window.gameEngine = new window.TerraQuestSuperEngine();
        window.gameEngine.touchControls = document.getElementById("hf-touch");
      } else {
        setTimeout(initGame, 50);
      }
    };
    initGame();

    return () => {
      alive = false;
      if (window.gameEngine) {
        if (typeof window.gameEngine.destroy === "function") {
          window.gameEngine.destroy();
        } else if (window.gameEngine.quizInterval) {
          clearInterval(window.gameEngine.quizInterval);
        }
        window.gameEngine = null;
      }
    };
  }, []);
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@400;600;700&family=Kanit:wght@400;500;600;700&family=Press+Start+2P&family=Prompt:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />
      <link rel="stylesheet" href="/css/style.css?v=0.99.23-beta" />
      <link rel="stylesheet" href="/css/undertale.css?v=0.99.23-beta" />
      <link rel="stylesheet" href="/css/learning-guide.css?v=0.99.23-beta" />
      <link rel="stylesheet" href="/css/field-workshop.css?v=0.99.23-beta" />

      <style>{`
        #ui-layer:not([data-practice]) :is(#admin-quick-bar, #modal-boss-test, #btn-open-boss-test, #btn-admin-reset-modal, #sj-quick-boss-test-card),
        #ui-layer:not([data-practice]) #story-journal-content > div:has(#sj-btn-unlock-all) { display:none !important; }
        #ui-layer[data-practice] .timed-only, #ui-layer:not([data-practice]) .practice-only { display:none !important; }
        #ui-layer:has(#modal-assessment-report:not(.hidden)) { z-index:10000; }
        #modal-char-creation { pointer-events:auto; }
        #hud-notification-banner { top:clamp(118px, 24%, 180px); }
        #story-journal-content .sj-stage-jump-btn:disabled { opacity:.5; cursor:not-allowed; }
      `}</style>
      <div id="game-viewport-wrapper">
        <canvas id="gameCanvas" width="960" height="540"></canvas>
        <div id="scanline-overlay"></div>

        <div id="ui-layer" onClickCapture={(event) => {
          if (!event.currentTarget.hasAttribute("data-practice") &&
              event.target.closest("#admin-quick-bar, #btn-admin-reset-modal, #btn-open-boss-test, #modal-boss-test, #sj-quick-boss-test-card, #sj-admin-tools")) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}>
          <TouchControls />
          {/* FLOATING NAMETAGS & NOTIFICATION LAYER (100% Crisp Vector HTML) */}
          <div id="floating-tags-container"></div>
          <div id="hud-notification-banner" className="hud-notification-banner hidden">
            <span id="hud-notification-text"></span>
          </div>

          {/* 3-MODE [P] CINEMATIC LETTERBOX OVERLAY & BRIEF MODE TOAST (v2.8.4) */}
          <div id="cinematic-letterbox-overlay" className="cinematic-letterbox-overlay" aria-hidden="true">
            <div id="cinema-bar-top" className="cinema-letterbox-bar cinema-bar-top"></div>
            <div id="cinema-bar-bottom" className="cinema-letterbox-bar cinema-bar-bottom"></div>
          </div>
          <div id="hud-view-mode-toast" className="hud-view-mode-toast hidden"></div>

          {/* MAIN MENU OVERLAY */}
          <div id="main-menu-overlay">
            <a href="/leaderboard" className="menu-leaderboard">🏆 ตารางคะแนน</a>
            <div className="menu-title-area">
              <h1 className="menu-game-title">HARVEST FRONTIER</h1>
              <p className="menu-game-subtitle">ผจญภัยสู่โลกเกษตรกรรมแห่งอนาคต</p>
              <p className="menu-version-tag">BETA v0.99.23 — BY KORON</p>
            </div>
            <div className="menu-buttons-area">
              <button id="btn-menu-start" className="menu-btn menu-btn-primary"
                onClickCapture={() => document.getElementById("ui-layer").removeAttribute("data-practice")}>
                เริ่มเกม
              </button>
              <button id="btn-menu-admin-test" className="menu-btn" onClickCapture={() => {
                const engine = window.gameEngine;
                if (!engine) return;
                engine.currentSaveSlot = null;
                engine.resetGameProgressState();
                engine.currentRoomId = "holy_chapel";
                document.getElementById("ui-layer").setAttribute("data-practice", "");
              }} style={{ background: "linear-gradient(180deg, #4c1d95, #2e1065)", borderColor: "#a855f7", color: "#f3e8ff" }}>
                🛠️ โหมดทดสอบ <span>(บอสไม่จับเวลา • ไม่บันทึก)</span>
              </button>
              <button id="btn-menu-settings" className="menu-btn">
                 ตั้งค่า
              </button>
              <button id="btn-menu-exit" className="menu-btn menu-btn-danger">
                 ออก
              </button>
            </div>
            <div className="menu-controls-hint">
              PRESS ENTER OR CLICK TO START
            </div>
          </div>

          {/* TOP HUD */}
          <div id="hud-top" className="hidden">
            <div className="hud-player-profile">
              <span
                id="hud-player-name"
                style={{ color: "var(--gold-highlight)", fontWeight: 700 }}
              >
                ผู้กล้า
              </span>
            </div>
            <div className="hud-quest-tracker" id="hud-quest-tracker-box" title="คลิกเพื่อเปิดบันทึกการเดินทาง" style={{ cursor: "pointer" }}>
              <span style={{ color: "#fee440", fontWeight: 800 }}>[เนื้อเรื่อง]</span>
              <span id="hud-quest-text">บทที่ 1 (เกาะการเกษตร) : ด่าน 1/10 (0/10 ผนึก)</span>
            </div>
            <div className="hf-hud-actions" style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button
                id="btn-open-boss-test"
                className="retro-btn-sm"
                style={{ background: "linear-gradient(180deg, #991b1b, #450a0a)", borderColor: "#f87171", color: "#fecaca", fontWeight: 700 }}
                title="เลือกบอสและเข้าต่อสู้เพื่อทดสอบทันที"
              >
                ⚔️ เทสบอส
              </button>
              <button
                id="btn-open-assessment"
                className="retro-btn-sm"
                style={{ background: "linear-gradient(180deg, #0f766e, #134e4a)", borderColor: "#2dd4bf", color: "#ccfbf1", fontWeight: 700 }}
                title="ดูผลคะแนนก่อนเรียน–หลังเรียน (Pre-Test & Post-Test)"
              >
                📊 ผลวัดความรู้
              </button>
              <button id="btn-open-story" className="retro-btn-sm" style={{ background: "linear-gradient(180deg, #581c87, #3b0764)", borderColor: "#c084fc", color: "#f3e8ff", fontWeight: 700 }}>
                📖 บันทึกการเดินทาง [J]
              </button>
              <button id="btn-open-map" className="retro-btn-sm" style={{ background: "linear-gradient(180deg, #1e3c72, #2a5298)", borderColor: "#4facfe" }}>
                แผนที่โลก [M]
              </button>
              <button id="btn-field-guide" data-guide-open="" type="button" className="retro-btn-sm">ศัพท์ [H]</button>
              <button id="btn-open-codex" className="retro-btn-sm">
                 บันทึกปัญญา [B]
              </button>
              <button
                id="btn-toggle-view-mode"
                className="retro-btn-sm"
                style={{ background: "linear-gradient(180deg, #1e293b, #0f172a)", borderColor: "#94a3b8", color: "#e2e8f0" }}
                title="สลับมุมมองหน้าจอ 3 โหมด: ปกติ → ซ่อน GUI → โหมดภาพยนตร์ (คีย์ลัด P)"
              >
                🎬 มุมมอง [P]
              </button>
              <button
                id="btn-toggle-camera-zoom"
                className="retro-btn-sm"
                style={{ background: "linear-gradient(180deg, #1e3a5f, #0f172a)", borderColor: "#38bdf8", color: "#e0f2fe" }}
                title="สลับซูมกล้องจับตัวละคร 3 ระดับ: ปกติ → ซูมเล็กน้อย → ซูมใกล้ (คีย์ลัด L)"
              >
                🔍 กล้อง [L]
              </button>
              <button id="btn-open-settings" className="retro-btn-sm" style={{ background: "linear-gradient(180deg, #2a2c3a, #1a1c28)", borderColor: "#8892b0" }}>
                 ตั้งค่า [O]
              </button>
              <button id="btn-hud-menu" className="retro-btn-sm" style={{ background: "linear-gradient(180deg, #3d1c24, #240d13)", borderColor: "#e71d36", color: "#ff8597" }} title="บันทึกและกลับสู่หน้าเมนูหลัก">
                 เมนูหลัก
              </button>
            </div>
          </div>

          {/* ADMIN QUICK TEST BAR (BOTTOM LEFT) */}
          <div id="admin-quick-bar" className="admin-quick-bar hidden">
            <span className="admin-quick-badge">🛡️ ADMIN TEST</span>
            <button id="btn-admin-ch1" className="admin-quick-btn" title="วาร์ปไปบทที่ 1 : เกาะการเกษตร">บทที่ 1</button>
            <button id="btn-admin-ch2" className="admin-quick-btn admin-quick-btn-ch2" title="เข้าสู่บทที่ 2 : เกาะพืชพรรณ (ธรรมชาติหยั่งแท้)">บทที่ 2</button>
            <button id="btn-admin-ch3" className="admin-quick-btn" style={{ background: "linear-gradient(180deg, #b45309, #78350f)", borderColor: "#fbbf24", color: "#fef3c7" }} title="เข้าสู่บทที่ 3 : เกาะฤดูกาล (วัฏจักรวิปริต)">บทที่ 3</button>
            <button id="btn-admin-ch4" className="admin-quick-btn" style={{ background: "linear-gradient(180deg, #be123c, #4c0519)", borderColor: "#fb7185", color: "#ffe4e6" }} title="เข้าสู่บทที่ 4 : เกาะแห่งศัตรูพืช (เกาะสุดท้าย)">บทที่ 4</button>
            <button id="btn-admin-prev-stage" className="admin-quick-btn" title="ย้อนกลับด่านก่อนหน้า">⏮️ ด่านก่อน</button>
            <button id="btn-admin-next-stage" className="admin-quick-btn admin-quick-btn-next" title="ข้ามไปด่านถัดไปทันที">⏭️ ข้ามด่าน</button>
            <button id="btn-admin-fight-boss1" className="admin-quick-btn" style={{ background: "linear-gradient(180deg, #991b1b, #450a0a)", borderColor: "#f87171", color: "#fecaca" }} title="วาร์ปและเข้าสู้บอสบทที่ 1 ทันที (ควิซ 10 ข้อ)">🔥 สู้บอส 1</button>
            <button id="btn-admin-fight-boss2" className="admin-quick-btn" style={{ background: "linear-gradient(180deg, #6b21a8, #3b0764)", borderColor: "#c084fc", color: "#f3e8ff" }} title="วาร์ปและเข้าสู้บอสบทที่ 2 ทันที (ควิซ 10 ข้อ)">🥀 สู้บอส 2</button>
            <button id="btn-admin-fight-boss3" className="admin-quick-btn" style={{ background: "linear-gradient(180deg, #b45309, #78350f)", borderColor: "#fbbf24", color: "#fef3c7" }} title="วาร์ปไปพบบอสบทที่ 3 ทันที (พรีวิว)">🌪️ บอส 3</button>
            <button id="btn-admin-fight-boss4" className="admin-quick-btn" style={{ background: "linear-gradient(180deg, #be123c, #4c0519)", borderColor: "#fb7185", color: "#ffe4e6" }} title="วาร์ปไปพบบอสบทที่ 4 ทันที (พรีวิว)">👹 บอส 4</button>
            <button id="btn-admin-boss-win" className="admin-quick-btn" style={{ borderColor: "#34d399", color: "#6ee7b7" }} title="จำลองชนะบอส (ตอบถูก 8/10) บอสหนีและเปิดประตูบทที่ 2">⚔️ ชนะบอส</button>
            <button id="btn-admin-boss-lose" className="admin-quick-btn" style={{ borderColor: "#f87171", color: "#fca5a5" }} title="จำลองแพ้บอส (ตอบถูก 3/10) บอสเยาะเย้ยและ Game Over">💀 แพ้บอส</button>
            <button id="btn-admin-reset-all" className="admin-quick-btn" style={{ background: "linear-gradient(180deg, #991b1b, #450a0a)", borderColor: "#f87171", color: "#fecaca" }} title="รีเซ็ตทุกมินิเกมและทุกบอส กลับไปจุดเริ่มต้นใหม่เพื่อเทสใหม่">🔄 รีเซ็ตใหม่</button>
            <button id="btn-admin-all-stages" className="admin-quick-btn" style={{ borderColor: "#fbbf24", color: "#fde68a" }} title="เปิดหน้าต่างเลือกบทและด่านทั้งหมด">📋 ทุกด่าน</button>
            <button id="btn-judge-demo" className="admin-quick-btn" style={{ borderColor: "#fde68a", color: "#fff1cc" }} title="สาธิต Pre-Test มินิเกมสี่เกาะ บอส และฉากจบ โดยไม่บันทึกคะแนน">🎤 Judge Demo Tour</button>
          </div>

          {/* BOTTOM RIGHT HUD */}
          <div id="hud-bottom-right" className="hidden">
            <div className="hud-island-box">
              <span id="hud-island-name">
                เกาะแห่งพืชพรรณและปฐพี
              </span>
            </div>
          </div>

          {/* MODAL: STORY CAMPAIGN & CHAPTER SELECT */}
          <div id="modal-story-journal" className="modal-backdrop hidden" style={{ zIndex: 560 }}>
            <div className="retro-window" style={{ width: "780px", maxWidth: "94vw", maxHeight: "86vh", display: "flex", flexDirection: "column" }}>
              <div className="window-header-ribbon" style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", boxSizing: "border-box" }}>
                <span className="ribbon-text">บันทึกมหากาพย์เนื้อเรื่อง : กอบกู้ 4 เกาะกสิกรรม (STORY CAMPAIGN)</span>
                <button id="btn-close-story-journal" className="retro-btn-close" title="ปิดหน้าต่าง">X</button>
              </div>
              <div id="story-journal-content" style={{ overflowY: "auto", padding: "8px 12px", display: "flex", flexDirection: "column", gap: "12px", textAlign: "left" }}>
                {/* Dynamically populated by TerraQuestSuperEngine */}
              </div>
              <div style={{ marginTop: "12px", display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: "10px", gap: "10px", flexWrap: "wrap" }}>
                <span style={{ fontSize: "12px", color: "#94a3b8" }}>เปิดด่านที่เข้าถึงได้ หรือชมคัตซีนย้อนหลัง</span>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button id="btn-admin-reset-modal" className="retro-btn-sm" style={{ background: "linear-gradient(180deg, #991b1b, #450a0a)", borderColor: "#f87171", color: "#fecaca", padding: "6px 14px", fontSize: "12px", fontWeight: 700 }}>
                    🔄 รีเซ็ตทุกมินิเกม & บอส (กลับจุดเริ่มต้น)
                  </button>
                  <button id="btn-close-story-bottom" className="retro-btn-secondary" style={{ padding: "6px 20px", fontSize: "13px" }}>ปิดหน้าต่าง [J / Esc]</button>
                </div>
              </div>
            </div>
          </div>

          {/* MODAL: QUICK BOSS FIGHT TESTER */}
          <div id="modal-boss-test" className="modal-backdrop hidden" style={{ zIndex: 570 }}>
            <div className="retro-window" style={{ width: "740px", maxWidth: "94vw", maxHeight: "86vh", display: "flex", flexDirection: "column" }}>
              <div className="window-header-ribbon" style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", boxSizing: "border-box" }}>
                <span className="ribbon-text">⚔️ โหมดทดสอบต่อสู้บอสทันที (BOSS FIGHT TESTER)</span>
                <button id="btn-close-boss-test" className="retro-btn-close" title="ปิดหน้าต่าง">✕</button>
              </div>
              <div style={{ padding: "10px 14px", overflowY: "auto", textAlign: "left", display: "flex", flexDirection: "column", gap: "12px" }}>
                <p style={{ margin: 0, fontSize: "13.5px", color: "#cbd5e1", lineHeight: 1.5 }}>
                  เลือกบอสที่ต้องการทดสอบได้เลย ระบบจะวาร์ปไปยังลานประลองของบอสตัวนั้นและเปิดศึกต่อสู้ทันที (ข้ามเงื่อนไขปลดล็อกด่าน และสามารถสู้ซ้ำได้แม้เคยปราบแล้ว)
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "12px" }}>
                  <div style={{ background: "rgba(69, 10, 10, 0.72)", border: "1px solid #f87171", borderRadius: "10px", padding: "12px 14px", display: "flex", flexDirection: "column", gap: "8px", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: "15px", color: "#fecaca" }}>🔥 บอสบทที่ 1 : ปีศาจแห่งความไม่รู้</div>
                      <div style={{ fontSize: "12.5px", color: "#fca5a5", marginTop: "4px" }}>ลานบอส <code>boss_ruins</code> • ควิซต่อสู้ 10 ข้อ (ไม่จับเวลา, ผ่าน ≥ 6/10)</div>
                    </div>
                    <button type="button" data-boss-test-fight="1" className="retro-btn-sm" style={{ background: "linear-gradient(180deg, #b91c1c, #7f1d1d)", borderColor: "#fca5a5", color: "#fff", padding: "8px 12px", fontWeight: 700, width: "100%" }}>
                      ⚔️ เข้าสู้บอสบทที่ 1 ทันที
                    </button>
                  </div>

                  <div style={{ background: "rgba(59, 7, 100, 0.72)", border: "1px solid #c084fc", borderRadius: "10px", padding: "12px 14px", display: "flex", flexDirection: "column", gap: "8px", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: "15px", color: "#f3e8ff" }}>🥀 บอสบทที่ 2 : ราชันย์เถาวัลย์ทมิฬ</div>
                      <div style={{ fontSize: "12.5px", color: "#d8b4fe", marginTop: "4px" }}>ลานบอส <code>ch2_stage_10</code> • ควิซต่อสู้ 10 ข้อ (ไม่จับเวลา, ผ่าน ≥ 6/10)</div>
                    </div>
                    <button type="button" data-boss-test-fight="2" className="retro-btn-sm" style={{ background: "linear-gradient(180deg, #7e22ce, #581c87)", borderColor: "#d8b4fe", color: "#fff", padding: "8px 12px", fontWeight: 700, width: "100%" }}>
                      ⚔️ เข้าสู้บอสบทที่ 2 ทันที
                    </button>
                  </div>

                  <div style={{ background: "rgba(120, 53, 15, 0.68)", border: "1px solid #fbbf24", borderRadius: "10px", padding: "12px 14px", display: "flex", flexDirection: "column", gap: "8px", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: "15px", color: "#fef3c7" }}>🌪️ บอสบทที่ 3 : ราชันย์พายุสามฤดู</div>
                      <div style={{ fontSize: "12.5px", color: "#fde68a", marginTop: "4px" }}>ลานบอส <code>ch3_stage_10</code> • ควิซต่อสู้ 10 ข้อ (ไม่จับเวลา, ผ่าน ≥ 6/10)</div>
                    </div>
                    <button type="button" data-boss-test-fight="3" className="retro-btn-sm" style={{ background: "linear-gradient(180deg, #d97706, #92400e)", borderColor: "#fde68a", color: "#fff", padding: "8px 12px", fontWeight: 700, width: "100%" }}>
                      ⚔️ เข้าสู้บอสบทที่ 3 ทันที
                    </button>
                  </div>

                  <div style={{ background: "rgba(76, 5, 25, 0.72)", border: "1px solid #fb7185", borderRadius: "10px", padding: "12px 14px", display: "flex", flexDirection: "column", gap: "8px", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: "15px", color: "#ffe4e6" }}>👹 บอสบทที่ 4 : ราชันย์ศัตรูพืชล้างผลาญ</div>
                      <div style={{ fontSize: "12.5px", color: "#fda4af", marginTop: "4px" }}>ลานบอส <code>ch4_stage_10</code> • ควิซต่อสู้ 10 ข้อ (ไม่จับเวลา, ผ่าน ≥ 6/10)</div>
                    </div>
                    <button type="button" data-boss-test-fight="4" className="retro-btn-sm" style={{ background: "linear-gradient(180deg, #be123c, #881337)", borderColor: "#fda4af", color: "#fff", padding: "8px 12px", fontWeight: 700, width: "100%" }}>
                      ⚔️ เข้าสู้บอสบทที่ 4 ทันที
                    </button>
                  </div>
                </div>
                <div style={{ background: "rgba(15, 23, 42, 0.78)", border: "1px solid #38bdf8", borderRadius: "10px", padding: "10px 12px" }}>
                  <div style={{ fontWeight: 800, fontSize: "13.5px", color: "#bae6fd", marginBottom: "8px" }}>
                    🎬 ทดสอบฉากเนื้อเรื่องเปิดบท + Pre-Test บอส (เดินเข้าห้องมืด → ดวลคำถาม → สกิลบอส/ข้ามบท)
                  </div>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    <button type="button" data-prologue-test="1" className="retro-btn-sm" style={{ flex: 1, minWidth: "130px", background: "linear-gradient(180deg, #991b1b, #450a0a)", borderColor: "#f87171", padding: "7px 10px" }}>🎬 เปิดบทที่ 1</button>
                    <button type="button" data-prologue-test="2" className="retro-btn-sm" style={{ flex: 1, minWidth: "130px", background: "linear-gradient(180deg, #6b21a8, #3b0764)", borderColor: "#c084fc", padding: "7px 10px" }}>🎬 เปิดบทที่ 2</button>
                    <button type="button" data-prologue-test="3" className="retro-btn-sm" style={{ flex: 1, minWidth: "130px", background: "linear-gradient(180deg, #b45309, #78350f)", borderColor: "#fbbf24", padding: "7px 10px" }}>🎬 เปิดบทที่ 3</button>
                    <button type="button" data-prologue-test="4" className="retro-btn-sm" style={{ flex: 1, minWidth: "130px", background: "linear-gradient(180deg, #be123c, #4c0519)", borderColor: "#fb7185", padding: "7px 10px" }}>🎬 เปิดบทที่ 4</button>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: "8px", display: "flex", justifyContent: "flex-end", borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: "10px" }}>
                <button id="btn-close-boss-test-bottom" className="retro-btn-secondary" style={{ padding: "6px 20px", fontSize: "13px" }}>ปิดหน้าต่าง [Esc]</button>
              </div>
            </div>
          </div>

          {/* MODAL: PRE-TEST / POST-TEST ASSESSMENT REPORT */}
          <div id="modal-assessment-report" className="modal-backdrop hidden" style={{ zIndex: 575 }}>
            <div className="retro-window" style={{ width: "740px", maxWidth: "94%", maxHeight: "94%", boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
              <div className="window-header-ribbon" style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", boxSizing: "border-box", background: "linear-gradient(90deg, #0f766e, #115e59)" }}>
                <span className="ribbon-text">📊 รายงานผลสัมฤทธิ์ทางการเรียน (PRE-TEST vs POST-TEST)</span>
                <button id="btn-close-assessment" className="retro-btn-close" title="ปิดหน้าต่าง">✕</button>
              </div>
              <div id="assessment-report-body" style={{ minHeight: 0, padding: "12px 14px", overflowY: "auto", textAlign: "left" }}>
                {/* Dynamically populated by boss-lifelines-and-prologue.js */}
              </div>
              <div style={{ marginTop: "8px", display: "flex", justifyContent: "flex-end", borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: "10px" }}>
                <button id="btn-close-assessment-bottom" className="retro-btn-secondary" style={{ padding: "6px 20px", fontSize: "13px" }}>ปิดหน้าต่าง [Esc]</button>
              </div>
            </div>
          </div>

          <div id="modal-mastery" className="modal-backdrop hidden" style={{ zIndex: 595 }} role="dialog" aria-modal="true" aria-labelledby="mastery-title">
            <div className="retro-window" style={{ width: "520px", maxWidth: "94%", padding: "24px", borderColor: "#77deb0", textAlign: "center", color: "#f1f5f9", lineHeight: 1.65 }}>
              <h2 id="mastery-title" style={{ color: "#fde68a", margin: 0 }}>ผ่านเกณฑ์ก่อนเรียน</h2>
              <strong id="mastery-points" style={{ fontSize: 22, color: "#86efac" }} />
              <p>เลือกสำรวจเกาะเพื่อทดลองและสอบหลังเรียน หรือข้ามบทนี้ได้เลย บทที่ข้ามจะไม่มีคะแนนหลังเรียนและไม่นำมาคิดพัฒนาการ</p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <button type="button" className="retro-btn-sm" id="mastery-play">🌱 เล่นบทนี้</button>
                <button type="button" className="retro-btn-sm" id="mastery-skip">ข้ามบทนี้ →</button>
              </div>
            </div>
          </div>

          {/* MODAL: BOSS SECOND-CHANCE REMATCH OFFER (5s PER QUESTION) */}
          <div id="modal-boss-rematch" className="modal-backdrop hidden" style={{ zIndex: 590 }}>
            <div className="retro-window" style={{ width: "620px", maxWidth: "94vw", borderColor: "#f87171", boxShadow: "0 0 32px rgba(225, 29, 72, 0.45)" }}>
              <div className="window-header-ribbon" style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", boxSizing: "border-box", background: "linear-gradient(90deg, #7f1d1d, #991b1b)" }}>
                <span id="boss-rematch-title" className="ribbon-text">🔥 โอกาสครั้งสุดท้าย : คำท้าดวลรอบแก้ตัว <span className="timed-only">(5 วินาที/ข้อ)</span><span className="practice-only">(ไม่จำกัดเวลา)</span></span>
              </div>
              <div style={{ padding: "14px 16px", textAlign: "left", display: "flex", flexDirection: "column", gap: "12px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span id="boss-rematch-icon" style={{ fontSize: "36px", lineHeight: 1 }}>👹</span>
                  <div style={{ flex: 1 }}>
                    <div id="boss-rematch-speaker" style={{ fontWeight: 800, fontSize: "16px", color: "#fecaca" }}>บอสประจำบท</div>
                    <div id="boss-rematch-score-badge" style={{ fontSize: "13px", color: "#fde68a", marginTop: "2px", fontWeight: 700 }}>คะแนนรอบแรก: 0 / 10 ข้อ</div>
                  </div>
                </div>
                <div style={{ background: "rgba(30, 10, 18, 0.85)", border: "1px solid rgba(248, 113, 113, 0.45)", borderRadius: "10px", padding: "12px 14px" }}>
                  <p id="boss-rematch-question" style={{ margin: 0, fontSize: "14.5px", color: "#fff1f2", lineHeight: 1.65 }}>
                    กล้ารับคำท้าสู้รอบสองหรือไม่?
                  </p>
                </div>
                <div id="boss-rematch-mistakes" className="boss-mistake-summary hidden"></div>
                <div style={{ background: "rgba(127, 29, 29, 0.55)", border: "1px solid #fb7185", borderRadius: "8px", padding: "10px 12px", fontSize: "13px", color: "#fecdd3", lineHeight: 1.55 }}>
                  ⚠️ <b>กติกาเดิมพันครั้งสุดท้าย:</b> ไม่ว่าจะแพ้บอสอย่างไรก็ต้องรีเซ็ตกลับด่านแรกของบท! หากรอบแรกแพ้และไม่อยากเริ่มใหม่ ต้อง<b>รับคำท้ารอบสอง <span className="timed-only">(เหลือเวลาคิด 5 วิ/ข้อ)</span><span className="practice-only">(ไม่จำกัดเวลา)</span></b> — ชนะก็ผ่าน, แพ้หรือถอยก็กลับไปเริ่มด่านแรกทันที (ไม่มีแก้ตัวอีก)
                </div>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "4px" }}>
                  <button id="btn-boss-rematch-accept" className="retro-btn" style={{ flex: 2, minWidth: "220px", background: "linear-gradient(180deg, #dc2626, #7f1d1d)", borderColor: "#fca5a5", color: "#fff", padding: "10px 14px", fontWeight: 800 }}>
                    🔥 รับคำท้า! สู้รอบสองเดี๋ยวนี้ <span className="timed-only">(5 วิ/ข้อ)</span><span className="practice-only">(ไม่จำกัดเวลา)</span>
                  </button>
                  <button id="btn-boss-rematch-retreat" className="retro-btn-secondary" style={{ flex: 1, minWidth: "170px", padding: "10px 14px", fontWeight: 700 }}>
                    🏳️ ไม่รับคำท้า (ยอมแพ้)
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* FULL-SCREEN BLACK-FADE RETREAT OVERLAY (BOSS TAUNT -> RESTART CHAPTER) */}
          <div id="boss-retreat-fade-overlay" className="boss-retreat-fade-overlay hidden">
            <div id="boss-retreat-quote-stage" className="boss-retreat-stage">
              <div id="boss-retreat-speaker" className="boss-retreat-speaker">👹 ปีศาจแห่งความไม่รู้</div>
              <div id="boss-retreat-headline" className="boss-retreat-headline">“อ่อนหัด...”</div>
              <div id="boss-retreat-subline" className="boss-retreat-subline"></div>
            </div>
            <div id="boss-retreat-action-stage" className="boss-retreat-stage hidden">
              <button id="btn-retreat-restart-chapter" className="boss-retreat-restart-btn">
                🔄 เริ่มเล่นใหม่
              </button>
              <div id="boss-retreat-dest" className="boss-retreat-dest">กลับสู่ด่านแรกของบทนี้</div>
            </div>
          </div>

          {/* MODAL: SAVE SLOTS (3 SLOTS) */}
          <div id="modal-save-slots" className="modal-backdrop hidden" style={{ zIndex: 550 }}>
            <div className="retro-window save-slots-window">
              <div className="window-header-ribbon" style={{ position: "relative", width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", boxSizing: "border-box" }}>
                <span className="ribbon-text">เลือกช่องบันทึกข้อมูล</span>
                <button id="btn-close-save-slots-x" className="retro-btn-close" title="ปิดหน้าต่าง">✕</button>
              </div>

              <div id="save-slots-account-badge" role="status" style={{ textAlign: "center", fontSize: "13px", margin: "-4px 0 12px 0", color: "#94a3b8" }}></div>

              <div id="save-slots-container" className="save-slots-grid">
                {/* Dynamically populated by TerraQuestSuperEngine */}
              </div>

              <div style={{ marginTop: "18px", display: "flex", justifyContent: "center" }}>
                <button id="btn-back-from-save-slots" className="retro-btn-sm" style={{ padding: "8px 24px", fontSize: "12px" }}>
                  กลับสู่หน้าเมนูหลัก
                </button>
              </div>
            </div>
          </div>

          {/* MODAL: CONFIRM DELETE SAVE SLOT */}
          <div id="modal-confirm-delete-slot" className="modal-backdrop hidden" style={{ zIndex: 600 }}>
            <div className="retro-window confirm-delete-window">
              <div className="window-header-ribbon header-ribbon-danger" style={{ position: "relative", width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", boxSizing: "border-box" }}>
                <span className="ribbon-text"> ยืนยันการลบข้อมูล (DELETE SAVE SLOT)</span>
                <button id="btn-close-confirm-delete-x" className="retro-btn-close" title="ยกเลิก">✕</button>
              </div>

              <div className="confirm-delete-body">
                <div className="confirm-delete-icon-wrapper">
                  <div className="confirm-delete-icon" style={{ fontSize: "20px", fontWeight: "bold", color: "#ef4444" }}>[DELETE]</div>
                  <div className="confirm-delete-pulse"></div>
                </div>

                <h3 className="confirm-delete-title">
                  คุณต้องการลบข้อมูลช่องเซฟนี้หรือไม่?
                </h3>

                <div id="confirm-delete-slot-name" className="confirm-delete-slot-card">
                  {/* Populated dynamically */}
                </div>

                <div className="confirm-delete-warning-box">
                  <span className="warning-icon" style={{ fontWeight: "bold", color: "#f59e0b" }}>[!]</span>
                  <div className="warning-text">
                    ข้อมูลการผจญภัย เลเวล ไอเทม และความคืบหน้าทั้งหมด<br />
                    ในช่องเซฟนี้จะ<strong>สูญหายถาวร</strong> และไม่สามารถกู้คืนได้!
                  </div>
                </div>

                <div className="confirm-delete-actions">
                  <button id="btn-confirm-delete-cancel" className="retro-btn-secondary btn-delete-cancel">
                     ยกเลิก
                  </button>
                  <button id="btn-confirm-delete-execute" className="retro-btn btn-delete-danger">
                     ยืนยันการลบข้อมูล
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* MODAL: SETTINGS */}
          <div id="modal-settings" className="modal-backdrop hidden">
            <div className="retro-window settings-window">
              <div className="window-header-ribbon" style={{ position: "relative", width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", boxSizing: "border-box" }}>
                <span className="ribbon-text"> ตั้งค่าระบบ (GAME SETTINGS)</span>
                <button id="btn-close-settings-x" className="retro-btn-close" title="ปิดหน้าต่าง">✕</button>
              </div>

              {/* AUDIO SECTION */}
              <div className="settings-section">
                <div className="settings-section-title">
                  <span>[AUDIO]</span> ระบบเสียง (Audio)
                </div>

                <div className="settings-row">
                  <div className="settings-label-group">
                    <div className="settings-label">เสียงหลัก (Master Volume)</div>
                    <div className="settings-desc">ควบคุมระดับเสียงทั้งหมดของเกม</div>
                  </div>
                  <div className="settings-control-group">
                    <input type="range" id="slider-vol-master" className="settings-slider" min="0" max="100" defaultValue="100" />
                    <span id="val-vol-master" className="settings-val-badge">100%</span>
                  </div>
                </div>

                <div className="settings-row">
                  <div className="settings-label-group">
                    <div className="settings-label">เสียงดนตรี (Music BGM)</div>
                    <div className="settings-desc">ระดับเสียงเพลงประกอบ 8-bit</div>
                  </div>
                  <div className="settings-control-group">
                    <input type="range" id="slider-vol-bgm" className="settings-slider" min="0" max="100" defaultValue="60" />
                    <span id="val-vol-bgm" className="settings-val-badge">60%</span>
                  </div>
                </div>

                <div className="settings-row" id="voice-settings">
                  <div className="settings-label-group">
                    <label className="settings-label" htmlFor="slider-vol-voice">เสียงพากย์ไทย</label>
                    <div className="settings-desc">ผู้กล้า ชาวเกาะ และบอส · เลื่อนเป็น 0 เพื่อปิด</div>
                  </div>
                  <div className="settings-control-group">
                    <button type="button" id="btn-test-voice" className="btn-test-sfx">ลองฟัง</button>
                    <input type="range" id="slider-vol-voice" className="settings-slider" min="0" max="100" defaultValue="90" />
                    <span id="val-vol-voice" className="settings-val-badge">90%</span>
                  </div>
                </div>

                <div className="settings-row">
                  <div className="settings-label-group">
                    <div className="settings-label">เสียงเอฟเฟกต์ (Sound Effects)</div>
                    <div className="settings-desc">เสียงกระโดด โจมตี ตอบคำถาม ไอเทม</div>
                  </div>
                  <div className="settings-control-group">
                    <button id="btn-test-sfx" className="btn-test-sfx"> ทดสอบ</button>
                    <input type="range" id="slider-vol-sfx" className="settings-slider" min="0" max="100" defaultValue="80" />
                    <span id="val-vol-sfx" className="settings-val-badge">80%</span>
                  </div>
                </div>
              </div>

              {/* DISPLAY & EFFECTS SECTION */}
              <div className="settings-section">
                <div className="settings-section-title">
                  <span>[DISPLAY]</span> กราฟิกและเอฟเฟกต์หน้าจอ (Display & FX)
                </div>

                <div className="settings-row">
                  <div className="settings-label-group">
                    <div className="settings-label">เส้นลายจอเรโทร (CRT Scanlines)</div>
                    <div className="settings-desc">เปิด/ปิดเอฟเฟกต์เส้นสแกนตู้เกมเรโทรบนหน้าจอ</div>
                  </div>
                  <div className="settings-control-group">
                    <label className="switch-toggle">
                      <input type="checkbox" id="toggle-scanlines" defaultChecked />
                      <span className="switch-slider"></span>
                    </label>
                  </div>
                </div>

                <div className="settings-row">
                  <div className="settings-label-group">
                    <div className="settings-label">ละอองอนุภาค (Particle FX)</div>
                    <div className="settings-desc">แสดงประกายแสง ฝุ่นวิ่ง และเอฟเฟกต์บรรยากาศ</div>
                  </div>
                  <div className="settings-control-group">
                    <label className="switch-toggle">
                      <input type="checkbox" id="toggle-particles" defaultChecked />
                      <span className="switch-slider"></span>
                    </label>
                  </div>
                </div>

                <div className="settings-row">
                  <div className="settings-label-group">
                    <div className="settings-label">เงาขอบมืด (Vignette Lighting)</div>
                    <div className="settings-desc">เพิ่มมิติแสงเงาและความมืดรอบขอบจอ</div>
                  </div>
                  <div className="settings-control-group">
                    <label className="switch-toggle">
                      <input type="checkbox" id="toggle-vignette" defaultChecked />
                      <span className="switch-slider"></span>
                    </label>
                  </div>
                </div>
              </div>

              {/* ACCESSIBILITY & FONT SCALE SECTION */}
              <div className="settings-section">
                <div className="settings-section-title">
                  <span>[FONT]</span> ขนาดตัวอักษรและการนำเสนอ (Text Size & Accessibility)
                </div>

                <div className="settings-row">
                  <div className="settings-label-group">
                    <div className="settings-label">ขนาดตัวอักษรและหน้าต่าง GUI (Font & UI Scale)</div>
                    <div className="settings-desc">ปรับขนาดตัวอักษรและหน้าต่าง GUI ให้เล็กลงหรือใหญ่ขึ้นตามต้องการ</div>
                  </div>
                  <div className="settings-control-group">
                    <div className="settings-btn-group" id="group-font-scale">
                      <button type="button" className="settings-btn-choice" data-scale="small">เล็ก (85%)</button>
                      <button type="button" className="settings-btn-choice active" data-scale="normal">ปกติ (100%)</button>
                      <button type="button" className="settings-btn-choice" data-scale="large">ใหญ่ (120%)</button>
                      <button type="button" className="settings-btn-choice" data-scale="xlarge">ใหญ่พิเศษ (138%)</button>
                    </div>
                  </div>
                </div>

                <div className="settings-font-preview" id="settings-font-preview">
                  <div className="settings-font-preview-badge" id="settings-font-preview-badge">
                    ขนาดปัจจุบัน: ปกติ (100%)
                  </div>
                  <div className="settings-font-preview-sample">
                    ตัวอย่างตัวอักษรและหน้าต่าง GUI — ผจญภัยเรียนรู้เกษตรกรรมใน Harvest Frontier
                  </div>
                </div>
              </div>

              <div className="settings-footer">
                <button id="btn-save-settings" className="retro-btn-action" style={{ flex: 2 }}>
                   บันทึกและปิด
                </button>
                <button id="btn-reset-settings" className="retro-btn-sm" style={{ flex: 1, padding: "10px" }}>
                   คืนค่าเริ่มต้น
                </button>
              </div>
            </div>
          </div>

          {/* MODAL 1: NAMING (UNDERTALE STYLE) */}
          <div id="modal-char-creation" className="undertale-naming-bg hidden">
            <div className="undertale-naming-content">
              <h1 className="undertale-title">เด็กแห่งโชคชะตา</h1>
              <p className="undertale-subtitle">(จงตั้งชื่อผู้กล้า)</p>

              <div className="undertale-name-display">
                <span id="player-name-display"></span>
              </div>

              <div id="undertale-keyboard-container" className="undertale-keyboard"></div>

              <div style={{ marginTop: "24px", fontSize: "12px", color: "#64748b", letterSpacing: "1px" }}>
                <span>ขยับ: [W][A][S][D] / [ลูกศร] &nbsp;|&nbsp; ยืนยัน: [X] / [ENTER]</span>
              </div>

              <div id="undertale-confirm-box" className="hidden">
                <p style={{ fontSize: "20px", marginBottom: "18px", fontWeight: "bold" }}>ยืนยันชื่อนี้หรือไม่?</p>
                <div className="undertale-choices">
                  <span
                    className="undertale-choice active"
                    id="btn-confirm-yes"
                  >
                    ใช่ (Yes)
                  </span>
                  <span className="undertale-choice" id="btn-confirm-no">
                    ไม่ (No)
                  </span>
                </div>
                <div className="undertale-confirm-hint">[A][D] หรือ [ลูกศร] เพื่อเลือก &nbsp;|&nbsp; [ENTER] หรือ [X] เพื่อยืนยัน</div>
              </div>
            </div>
          </div>

          {/* CHARACTER CUSTOMIZATION OVERLAY */}
          <div id="customization-ui-overlay" className="hidden">
            <div className="customization-card">
              <div className="window-header-ribbon">
                <span className="ribbon-text">แต่งตัวละคร (DRESSING ROOM)</span>
              </div>

              {/* TABS */}
              <div className="custom-nav-tabs">
                <button id="tab-custom-head" className="custom-tab-btn active" data-tab="head">
                  👑 หัว &amp; ผม
                </button>
                <button id="tab-custom-body" className="custom-tab-btn" data-tab="body">
                  👕 เสื้อ &amp; ผิว
                </button>
                <button id="tab-custom-bottom" className="custom-tab-btn" data-tab="bottom">
                  👖 กางเกง
                </button>
                <button id="tab-custom-gear" className="custom-tab-btn" data-tab="gear">
                  🎒 ของแต่ง
                </button>
                <button id="tab-custom-costume" className="custom-tab-btn" data-tab="costume">
                  ✨ คอสตูม
                </button>
              </div>

              {/* TAB 1: HEAD */}
              <div id="pane-custom-head" className="custom-tab-pane">
                {/* Hats & Accessories (20 styles) */}
                <div className="custom-subgroup">
                  <div className="custom-subgroup-title">หมวก &amp; เครื่องประดับหัว (24 แบบ)</div>
                  <div className="custom-options-grid" id="grid-opt-hat">
                    <OutfitOption active data-hat="none">ไม่มี</OutfitOption>
                    <OutfitOption data-hat="straw">หมวกฟาง</OutfitOption>
                    <OutfitOption data-hat="bandana">ผ้าโพกหัว</OutfitOption>
                    <OutfitOption data-hat="crown">มงกุฎดอกไม้</OutfitOption>
                    <OutfitOption data-hat="beret">หมวกเบเร่ต์</OutfitOption>
                    <OutfitOption data-hat="circlet">ที่คาดทอง</OutfitOption>
                    <OutfitOption data-hat="witch">หมวกแม่มด</OutfitOption>
                    <OutfitOption data-hat="knight">หมวกอัศวิน</OutfitOption>
                    <OutfitOption data-hat="king">มงกุฎราชา</OutfitOption>
                    <OutfitOption data-hat="cowboy">หมวกคาวบอย</OutfitOption>
                    <OutfitOption data-hat="catears">หูแมวเหมียว</OutfitOption>
                    <OutfitOption data-hat="pirate">หมวกโจรสลัด</OutfitOption>
                    <OutfitOption data-hat="glasses">แว่นกันแดด</OutfitOption>
                    <OutfitOption data-hat="santa">หมวกซานต้า</OutfitOption>
                    <OutfitOption data-hat="foxmask">หน้ากากจิ้งจอก</OutfitOption>
                    <OutfitOption data-hat="halo">วงแหวนเทวทูต</OutfitOption>
                    <OutfitOption data-hat="horns">เขาจอมมาร</OutfitOption>
                    <OutfitOption data-hat="sprout">ต้นกล้าบนหัว</OutfitOption>
                    <OutfitOption data-hat="headset">หูฟังไซเบอร์</OutfitOption>
                    <OutfitOption data-hat="goggles">แว่นนักประดิษฐ์</OutfitOption>
                    <OutfitOption data-hat="rice">ปิ่นรวงข้าว</OutfitOption>
                    <OutfitOption data-hat="mushroom">หมวกเห็ดแดง</OutfitOption>
                    <OutfitOption data-hat="lotus_pin">บัวชมพู</OutfitOption>
                    <OutfitOption data-hat="firefly">ปิ่นหิ่งห้อย</OutfitOption>
                  </div>
                </div>

                {/* Hairstyles (28 styles) */}
                <div className="custom-subgroup">
                  <div className="custom-subgroup-title">ทรงผม (28 รูปแบบ)</div>
                  <div className="custom-options-grid" id="grid-opt-hair">
                    <OutfitOption active data-hair="short">ผมสั้น</OutfitOption>
                    <OutfitOption data-hair="long">ผมยาว</OutfitOption>
                    <OutfitOption data-hair="spiky">ผมตั้ง</OutfitOption>
                    <OutfitOption data-hair="ponytail">หางม้า</OutfitOption>
                    <OutfitOption data-hair="bob">ผมบ๊อบ</OutfitOption>
                    <OutfitOption data-hair="bun">มัดจุก</OutfitOption>
                    <OutfitOption data-hair="twintail">มัดแกละ</OutfitOption>
                    <OutfitOption data-hair="afro">ผมหยิก</OutfitOption>
                    <OutfitOption data-hair="undercut">เปิดข้าง</OutfitOption>
                    <OutfitOption data-hair="wavy">ผมลอน</OutfitOption>
                    <OutfitOption data-hair="mohawk">โมฮอว์ก</OutfitOption>
                    <OutfitOption data-hair="sidebraid">ถักเปีย</OutfitOption>
                    <OutfitOption data-hair="hime">หน้าม้า</OutfitOption>
                    <OutfitOption data-hair="buzz">สกินเฮด</OutfitOption>
                    <OutfitOption data-hair="bald">ไม่มีผม</OutfitOption>
                    <OutfitOption data-hair="emo">ปรกหน้า</OutfitOption>
                    <OutfitOption data-hair="ultra">ผมยาวมาก</OutfitOption>
                    <OutfitOption data-hair="odango">จุกคู่</OutfitOption>
                    <OutfitOption data-hair="slick">หวีเสย</OutfitOption>
                    <OutfitOption data-hair="messy">ผมยุ่ง</OutfitOption>
                    <OutfitOption data-hair="ahoge">ปอยชี้อนิเมะ</OutfitOption>
                    <OutfitOption data-hair="wolfcut">วูล์ฟคัท</OutfitOption>
                    <OutfitOption data-hair="drill">ทวินเทลสว่าน</OutfitOption>
                    <OutfitOption data-hair="halfup">มัดครึ่งปิ่นทอง</OutfitOption>
                    <OutfitOption data-hair="plaits">เปียคู่</OutfitOption>
                    <OutfitOption data-hair="lotus">มวยบัว</OutfitOption>
                    <OutfitOption data-hair="braidcrown">เปียมงกุฎ</OutfitOption>
                    <OutfitOption data-hair="curls">ลอนเมฆ</OutfitOption>
                  </div>
                </div>

                {/* Hair Colors (Color Wheel + Presets) */}
                <div className="custom-subgroup">
                  <div className="custom-subgroup-title">สีผม (เลือกอิสระ / วงล้อสี)</div>

                  {/* Custom Color Wheel Picker */}
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px", background: "#0b101c", padding: "8px 12px", borderRadius: "6px", border: "1px solid #1e2c48" }}>
                    <input type="color" id="hair-color-picker" defaultValue="#e17055" className="retro-color-picker" title="คลิกเพื่อเลือกสีผมแบบอิสระ" />
                    <div>
                      <div style={{ fontSize: "13px", fontWeight: "bold", color: "var(--gold-highlight)" }}>วงล้อสีอิสระ (Color Wheel)</div>
                      <div style={{ fontSize: "12px", color: "#94a3b8" }}>คลิกกล่องสีเพื่อเลือกเฉดสีใดก็ได้ตามใจชอบ!</div>
                    </div>
                  </div>

                  {/* Preset Swatches */}
                  <div className="custom-colors-grid" id="grid-color-hair">
                    <div className="custom-color-swatch active" style={{ backgroundColor: "#e17055" }} data-color="#e17055" title="น้ำตาลทอง"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#2d3436" }} data-color="#2d3436" title="ดำสนิท"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#ffd166" }} data-color="#ffd166" title="บลอนด์ทอง"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#ff4d6d" }} data-color="#ff4d6d" title="แดงเพลิง"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#00f5d4" }} data-color="#00f5d4" title="ฟ้ามานา"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#9d4edd" }} data-color="#9d4edd" title="ม่วงเวทมนตร์"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#ff758f" }} data-color="#ff758f" title="ชมพูหวาน"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#52b788" }} data-color="#52b788" title="เขียวเอเมอรัลด์"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#f8f9fa" }} data-color="#f8f9fa" title="เงิน/ขาวประกาย"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#2563eb" }} data-color="#2563eb" title="น้ำเงินโคบอลต์"></div>
                  </div>
                </div>
              </div>

              {/* TAB 2: BODY (WITH SKIN COLOR) */}
              <div id="pane-custom-body" className="custom-tab-pane hidden">
                {/* Skin Color / Tone */}
                <div className="custom-subgroup">
                  <div className="custom-subgroup-title">สีผิวตัวละคร (Skin Tone)</div>

                  {/* Skin Color Wheel */}
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px", background: "#0b101c", padding: "8px 12px", borderRadius: "6px", border: "1px solid #1e2c48" }}>
                    <input type="color" id="skin-color-picker" defaultValue="#ffeaa7" className="retro-color-picker" title="คลิกเพื่อเลือกสีผิวอิสระ" />
                    <div>
                      <div style={{ fontSize: "13px", fontWeight: "bold", color: "var(--gold-highlight)" }}>วงล้อสีผิวอิสระ</div>
                      <div style={{ fontSize: "12px", color: "#94a3b8" }}>ปรับสีผิว มนุษย์ เอลฟ์ ออร์ค ปีศาจ</div>
                    </div>
                  </div>

                  {/* Preset Skin Swatches */}
                  <div className="custom-colors-grid" id="grid-color-skin">
                    <div className="custom-color-swatch active" style={{ backgroundColor: "#ffeaa7" }} data-color="#ffeaa7" title="ผิวขาวเหลือง (Peach)"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#ffdfba" }} data-color="#ffdfba" title="ผิวขาวอมชมพู (Fair Rose)"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#e0a96d" }} data-color="#e0a96d" title="ผิวน้ำผึ้ง (Honey Tan)"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#b87333" }} data-color="#b87333" title="ผิวแทนเข้ม (Bronze)"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#6b4226" }} data-color="#6b4226" title="ผิวช็อกโกแลต (Dark)"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#d0e1fd" }} data-color="#d0e1fd" title="เอลฟ์จันทรา (Moon Elf)"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#86efac" }} data-color="#86efac" title="ออร์คเขียว (Orc)"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#fca5a5" }} data-color="#fca5a5" title="ปีศาจแดง (Demon)"></div>
                  </div>
                </div>

                {/* Outfit Type (10 styles) */}
                <div className="custom-subgroup">
                  <div className="custom-subgroup-title">แบบเสื้อผ้า (10 แบบ)</div>
                  <div className="custom-options-grid" id="grid-opt-shirt">
                    <OutfitOption active data-shirt="overalls">ชุดเอี๊ยมสวน</OutfitOption>
                    <OutfitOption data-shirt="plaid">เชิ้ตลายสก็อต</OutfitOption>
                    <OutfitOption data-shirt="tunic">ชุดคลุมยาว</OutfitOption>
                    <OutfitOption data-shirt="armor">เกราะหนังเบา</OutfitOption>
                    <OutfitOption data-shirt="vest">เสื้อกิลด์</OutfitOption>
                    <OutfitOption data-shirt="hoodie">เสื้อฮู้ดสตรีท</OutfitOption>
                    <OutfitOption data-shirt="haori">ฮาโอริญี่ปุ่น</OutfitOption>
                    <OutfitOption data-shirt="labcoat">เสื้อกาวน์วิจัย</OutfitOption>
                    <OutfitOption data-shirt="royal">ฉลองพระองค์ทอง</OutfitOption>
                    <OutfitOption data-shirt="poncho">ปอนโชพฤกษา</OutfitOption>
                  </div>
                </div>

                {/* Outfit Color */}
                <div className="custom-subgroup">
                  <div className="custom-subgroup-title">สีเสื้อผ้า</div>

                  {/* Shirt Color Wheel */}
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px", background: "#0b101c", padding: "8px 12px", borderRadius: "6px", border: "1px solid #1e2c48" }}>
                    <input type="color" id="shirt-color-picker" defaultValue="#2a5298" className="retro-color-picker" title="คลิกเพื่อเลือกสีเสื้ออิสระ" />
                    <div>
                      <div style={{ fontSize: "13px", fontWeight: "bold", color: "var(--gold-highlight)" }}>วงล้อสีเสื้อผ้าอิสระ</div>
                      <div style={{ fontSize: "12px", color: "#94a3b8" }}>ปรับแต่งเฉดสีเสื้อผ้าตามใจชอบ</div>
                    </div>
                  </div>

                  <div className="custom-colors-grid" id="grid-color-shirt">
                    <div className="custom-color-swatch active" style={{ backgroundColor: "#2a5298" }} data-color="#2a5298" title="น้ำเงินกรม"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#2d6a4f" }} data-color="#2d6a4f" title="เขียวป่าไม้"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#d90429" }} data-color="#d90429" title="แดงทับทิม"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#6b21a8" }} data-color="#6b21a8" title="ม่วงคราม"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#e85d04" }} data-color="#e85d04" title="ส้มอิฐ"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#212529" }} data-color="#212529" title="ดำออบซิเดียน"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#f8f9fa" }} data-color="#f8f9fa" title="ขาวบริสุทธิ์"></div>
                  </div>
                </div>
              </div>

              {/* TAB 3: BOTTOM (8 styles) */}
              <div id="pane-custom-bottom" className="custom-tab-pane hidden">
                <div className="custom-subgroup">
                  <div className="custom-subgroup-title">แบบกางเกง / กระโปรง (8 แบบ)</div>
                  <div className="custom-options-grid" id="grid-opt-pants">
                    <OutfitOption active data-pants="jeans">ยีนส์ขายาว</OutfitOption>
                    <OutfitOption data-pants="shorts">ขาสั้นชาวสวน</OutfitOption>
                    <OutfitOption data-pants="cargo">กางเกงคาร์โก้</OutfitOption>
                    <OutfitOption data-pants="skirt">กระโปรงผจญภัย</OutfitOption>
                    <OutfitOption data-pants="hakama">ฮากามะซามูไร</OutfitOption>
                    <OutfitOption data-pants="greaves">เกราะขาอัศวิน</OutfitOption>
                    <OutfitOption data-pants="overall_skirt">กระโปรงชาวสวน</OutfitOption>
                    <OutfitOption data-pants="joggers">จ็อกเกอร์สปอร์ต</OutfitOption>
                  </div>
                </div>

                <div className="custom-subgroup">
                  <div className="custom-subgroup-title">สีกางเกง</div>

                  {/* Pants Color Wheel */}
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "10px", background: "#0b101c", padding: "8px 12px", borderRadius: "6px", border: "1px solid #1e2c48" }}>
                    <input type="color" id="pants-color-picker" defaultValue="#1a252c" className="retro-color-picker" title="คลิกเพื่อเลือกสีกางเกงอิสระ" />
                    <div>
                      <div style={{ fontSize: "13px", fontWeight: "bold", color: "var(--gold-highlight)" }}>วงล้อสีกางเกงอิสระ</div>
                      <div style={{ fontSize: "12px", color: "#94a3b8" }}>ปรับแต่งเฉดสีกางเกงตามใจชอบ</div>
                    </div>
                  </div>
                  <div className="custom-colors-grid" id="grid-color-pants">
                    <div className="custom-color-swatch active" style={{ backgroundColor: "#1a252c" }} data-color="#1a252c" title="ยีนส์คลาสสิก"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#0f172a" }} data-color="#0f172a" title="ดำมิดไนท์"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#8b5a2b" }} data-color="#8b5a2b" title="น้ำตาลกากี"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#386641" }} data-color="#386641" title="เขียวทหาร"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#e2e8f0" }} data-color="#e2e8f0" title="ขาวครีม"></div>
                    <div className="custom-color-swatch" style={{ backgroundColor: "#780000" }} data-color="#780000" title="แดงเข้ม"></div>
                  </div>
                </div>
              </div>

              {/* TAB 4: GEAR & WINGS (NEW) */}
              <div id="pane-custom-gear" className="custom-tab-pane hidden">
                <div className="custom-subgroup">
                  <div className="custom-subgroup-title">ผ้าคลุม ปีก &amp; อุปกรณ์ติดหลัง (9 แบบ)</div>
                  <div className="custom-options-grid" id="grid-opt-back">
                    <OutfitOption active data-back="hero_cape">ผ้าคลุมผู้กล้า</OutfitOption>
                    <OutfitOption data-back="none">ไม่ใส่หลัง</OutfitOption>
                    <OutfitOption data-back="wings_angel">ปีกเทวทูต</OutfitOption>
                    <OutfitOption data-back="wings_fairy">ปีกภูตพฤกษา</OutfitOption>
                    <OutfitOption data-back="wings_demon">ปีกอสูรทมิฬ</OutfitOption>
                    <OutfitOption data-back="backpack">เป้นักสำรวจ</OutfitOption>
                    <OutfitOption data-back="seed_basket">ตะกร้าเมล็ดพันธุ์</OutfitOption>
                    <OutfitOption data-back="katana_back">ดาบคู่ไขว้หลัง</OutfitOption>
                    <OutfitOption data-back="bloom_pack">กระเป๋าดอกไม้</OutfitOption>
                  </div>
                </div>

                <div className="custom-subgroup">
                  <div className="custom-subgroup-title">อุปกรณ์ถือในมือ (9 แบบ)</div>
                  <div className="custom-options-grid" id="grid-opt-tool">
                    <OutfitOption active data-tool="none">มือเปล่า</OutfitOption>
                    <OutfitOption data-tool="watering_can">บัวรดน้ำทอง</OutfitOption>
                    <OutfitOption data-tool="golden_hoe">จอบทองคำ</OutfitOption>
                    <OutfitOption data-tool="magic_staff">คทาพฤกษา</OutfitOption>
                    <OutfitOption data-tool="harvest_scythe">เคียวจันทรา</OutfitOption>
                    <OutfitOption data-tool="magnifying">แว่นขยายวิจัย</OutfitOption>
                    <OutfitOption data-tool="sunflower_wand">คทาทานตะวัน</OutfitOption>
                    <OutfitOption data-tool="spirit_lantern">ตะเกียงหิ่งห้อย</OutfitOption>
                    <OutfitOption data-tool="berry_light">โคมเบอร์รี</OutfitOption>
                  </div>
                </div>
              </div>

              {/* TAB 5: COSTUMES (FULL BODY SETS - 13 OPTIONS) */}
              <div id="pane-custom-costume" className="custom-tab-pane hidden">
                <div className="custom-subgroup">
                  <div className="custom-subgroup-title">
                    <span>ชุดเซ็ตพิเศษ (Full Costumes - 12 ชุด)</span>
                    <span style={{ fontSize: "12px", color: "#94a3b8", fontWeight: "normal", marginLeft: "auto" }}>
                      *สวมทั้งชุด
                    </span>
                  </div>
                  <div className="custom-options-grid" id="grid-opt-costume">
                    <OutfitOption active data-costume="none">ไม่ใส่ (ชุดปกติ)</OutfitOption>
                    <OutfitOption data-costume="banana">กล้วยหอมจอมซน</OutfitOption>
                    <OutfitOption data-costume="kirito">ผู้ส่งสารราตรี</OutfitOption>
                    <OutfitOption data-costume="naruto">จิ้งจอกสวนชา</OutfitOption>
                    <OutfitOption data-costume="luffy">กัปตันท่าเมล็ด</OutfitOption>
                    <OutfitOption data-costume="goku">ผู้พิทักษ์อรุณ</OutfitOption>
                    <OutfitOption data-costume="dino">ไดโนต้นกล้า</OutfitOption>
                    <OutfitOption data-costume="cyber">ผู้ช่วยสวนกล</OutfitOption>
                    <OutfitOption data-costume="druid">เจ้าป่ากิ่งทอง</OutfitOption>
                    <OutfitOption data-costume="alchemist">นักกลั่นละอองดาว</OutfitOption>
                    <OutfitOption data-costume="samurai">ซามูไรทุ่งรวงทอง</OutfitOption>
                    <OutfitOption data-costume="astronaut">นักบินอวกาศ</OutfitOption>
                    <OutfitOption data-costume="reaper">ผู้เก็บเกี่ยวจันทรา</OutfitOption>
                  </div>
                </div>
              </div>

              {/* POSE PREVIEW BAR */}
              <div className="custom-pose-bar" role="group" aria-label="ท่าทางตัวอย่าง">
                <button className="custom-pose-btn active" data-pose="auto">🎬 อัตโนมัติ</button>
                <button className="custom-pose-btn" data-pose="idle">🧍 ยืนนิ่ง</button>
                <button className="custom-pose-btn" data-pose="walk">🚶 เดิน</button>
                <button className="custom-pose-btn" data-pose="run">🏃 วิ่ง</button>
                <button className="custom-pose-btn" data-pose="jump">🦘 กระโดด</button>
              </div>

              {/* BOTTOM ACTIONS */}
              <div className="custom-bottom-actions">
                <button id="btn-custom-random" className="retro-btn-sm" style={{ flex: 1 }} title="สุ่มเครื่องแต่งกาย">
                   สุ่มชุด
                </button>
                <button id="btn-custom-turn" className="retro-btn-sm" style={{ flex: 1 }} title="หมุนตัวละคร">
                   หมุนตัว
                </button>
                <button id="btn-custom-confirm" className="retro-btn-action" style={{ flex: 2 }}>
                  เข้าสู่การผจญภัย
                </button>
              </div>
            </div>
          </div>

          {/* CINEMATIC SUBTITLES */}
          <div id="cinematic-subtitle-container" className="cinematic-subtitle hidden">
            <div className="cinematic-speaker" id="cinematic-speaker"></div>
            <div className="cinematic-text" id="cinematic-text"></div>
          </div>

          <div id="hf-story-bar" className="hidden">
            <div id="hf-story-tag" className="hf-shot-title"></div>
            <button id="hf-story-skip" type="button" className="hf-story-skip">ข้ามฉาก  [Esc]</button>
          </div>

          {/* MODAL 2: DIALOGUE BOX */}
          <div
            id="dialogue-box"
            className="retro-window dialogue-container hidden"
          >
            <div
              className="dialogue-portrait-wrapper"
              id="dialogue-portrait-icon"
            >
              [NPC]
            </div>
            <canvas id="hf-speaker-art" width="112" height="112" hidden aria-hidden="true" />
            <div className="dialogue-body">
              <div className="dialogue-speaker-tag">
                <span id="dialogue-speaker-name">ปราชญ์อาวุโส</span>
              </div>
              <div id="dialogue-text-stream" className="dialogue-text"></div>
              <div className="dialogue-actions">
                <button type="button" id="btn-voice-replay" hidden>ฟังซ้ำ</button>
                <div className="bouncing-cursor">▼ กด [E] หรือคลิกเพื่อไปต่อ</div>
              </div>
            </div>
          </div>

          {/* KNOWLEDGE CARD OVERLAY */}
          <div id="modal-knowledge-card" className="knowledge-card-backdrop hidden">
            <div className="knowledge-card">
              <div className="kc-header" style={{ display: "flex", alignItems: "center" }}>
                <span className="kc-icon" id="kc-icon">[INFO]</span>
                <div className="kc-header-text">
                  <h3 id="kc-title">ความรู้ใหม่!</h3>
                  <div className="kc-category" id="kc-category">เกษตรกรรม</div>
                </div>
                <button id="btn-close-kc-x" className="retro-btn-close" title="ปิดหน้าต่าง" style={{ marginLeft: "auto" }}>✕</button>
              </div>
              <div className="kc-body" id="kc-body">
                <div className="kc-fact">กำลังโหลดข้อมูล...</div>
              </div>
              <div className="kc-footer" style={{ display: "flex", gap: "10px", flexWrap: "wrap", justifyContent: "flex-end" }}>
                <button type="button" className="retro-btn-sm" data-guide-open="" style={{ marginRight: "auto" }}>สมุดศัพท์ [H]</button>
                <button id="btn-kc-cancel" className="retro-btn-secondary" style={{ padding: "8px 16px", fontSize: "13px" }}>
                  ยกเลิก
                </button>
                <button id="btn-kc-ok" className="kc-btn-ok" style={{ margin: 0 }}>
                  เข้าใจแล้ว!  ไปเล่นมินิเกมกัน
                </button>
              </div>
            </div>
          </div>

          {/* MINIGAME RESULT OVERLAY */}
          <div id="modal-minigame-result" className="minigame-result-backdrop hidden">
            <div className="minigame-result-card">
              <div className="mr-header-actions">
                <button
                  id="btn-expand-mg-result"
                  type="button"
                  className="mg-expand-btn mr-expand-btn"
                  title="ขยาย/ย่อหน้าจอสรุปผล (คีย์ลัด F)"
                >
                  ⛶ ขยายจอ
                </button>
              </div>
              <div className="mr-title success" id="mr-title"> สุดยอด!</div>
              <div className="mr-subtitle" id="mr-subtitle">คุณผ่านมินิเกมนี้แล้ว</div>
              <div className="mr-stars" id="mr-stars">
                <span className="mr-star lit glow"></span>
                <span className="mr-star lit glow"></span>
                <span className="mr-star dim"></span>
              </div>
              <div className="mr-knowledge-box">
                <h4> สิ่งที่เรียนรู้</h4>
                <p id="mr-knowledge-text">สรุปความรู้ที่ได้รับ</p>
              </div>
              <button id="btn-mr-continue" className="mr-btn-continue">
                 ไปต่อเลย!
              </button>
            </div>
          </div>

          <FieldWorkshop chapter={1} />
          <FieldWorkshop chapter={2} />

          {/* MODAL 6: BOSS QUIZ ARENA */}
          <div id="modal-boss-quiz" className="modal-backdrop hidden">
            <div className="boss-arena-hud">
              <div className="boss-header-card">
                <div className="boss-nameplate">
                  <span id="boss-name-label">ร่างจำแลง : ปีศาจปฐพีแปรปรวน</span>
                  <span id="boss-combo-badge" className="boss-combo-badge hidden">🔥 COMBO x2</span>
                </div>
                <div className="pixel-bar-container">
                  <div
                    id="boss-hp-ghost"
                    className="pixel-bar-fill hp-ghost"
                    style={{ width: "100%" }}
                  ></div>
                  <div
                    id="boss-hp-fill"
                    className="pixel-bar-fill boss-hp"
                    style={{ width: "100%" }}
                  ></div>
                </div>
              </div>
              <div className="retro-window quiz-question-window">
                <div className="question-meta-bar">
                  <span id="quiz-question-index">ข้อที่ 1 / 10</span>
                  <span id="quiz-timer-counter">⏳ 20 วินาที</span>
                </div>
                <div id="quiz-question-text" className="quiz-question-content">
                  คำถามกำลังโหลด...
                </div>
                {/* หลอดเวลา 20 วินาทีใต้คำถาม */}
                <div className="boss-quiz-timer-bar-wrap">
                  <div className="boss-quiz-timer-track">
                    <div
                      id="boss-quiz-timer-fill"
                      className="boss-quiz-timer-fill"
                      style={{ width: "100%" }}
                    ></div>
                  </div>
                </div>
              </div>
              <div className="quiz-choices-grid">
                <button className="choice-btn" data-index="0">
                  <span className="choice-tag">A</span>{" "}
                  <span className="choice-label">-</span>
                </button>
                <button className="choice-btn" data-index="1">
                  <span className="choice-tag">B</span>{" "}
                  <span className="choice-label">-</span>
                </button>
                <button className="choice-btn" data-index="2">
                  <span className="choice-tag">C</span>{" "}
                  <span className="choice-label">-</span>
                </button>
                <button className="choice-btn" data-index="3">
                  <span className="choice-tag">D</span>{" "}
                  <span className="choice-label">-</span>
                </button>
              </div>

              {/* Horizontal Boss Lifelines Bar Directly Below Answer Choices (v2.8.7) */}
              <div id="boss-lifelines-bar" className="boss-lifelines-bar boss-lifelines-dock hidden">
                <div className="boss-lifelines-dock-title">✨ ตัวช่วยสู้บอส</div>
                <button
                  id="btn-lifeline-5050"
                  type="button"
                  className="boss-lifeline-btn"
                  title="ตัดตัวเลือกหลอกออก 2 ข้อ (รีใหม่เมื่อตอบถูกติดกัน 2 ข้อ)"
                >
                  ✂️ ตัดช้อยส์ 50/50 (พร้อมใช้)
                </button>
                <button
                  id="btn-lifeline-hint"
                  type="button"
                  className="boss-lifeline-btn boss-lifeline-hint-btn"
                  title="แสดงคำใบ้กลางจอพร้อมหยุดเวลาชั่วคราว ก่อนย้ายลงด้านล่าง (รีใหม่เมื่อตอบถูกติดกัน 2 ข้อ)"
                >
                  💡 คำใบ้ปราชญ์ (พร้อมใช้)
                </button>
                <div id="boss-lifeline-recharge-status" className="boss-lifeline-recharge-pill">
                  ✨ พร้อมใช้งานครบทั้ง 2 สกิล
                </div>
              </div>

              <div
                id="quiz-feedback-box"
                className="quiz-feedback-banner hidden"
              >
                <div id="feedback-explanation">คำอธิบายความรู้เกษตร</div>
              </div>
            </div>

            {/* Center Spotlight & Center-to-Bottom Gliding Hint Card (v2.8.1) */}
            <div id="boss-hint-spotlight" className="boss-hint-spotlight hidden"></div>
            <div id="boss-lifeline-hint-box" className="boss-lifeline-hint-box hidden"></div>
          </div>

          {/* MODAL: ALTAR KNOWLEDGE TRIAL */}
          <div id="modal-altar-trial" className="modal-backdrop hidden">
            <div className="retro-window altar-trial-window" style={{ maxWidth: "520px", width: "90%" }}>
              <div className="window-header-ribbon">
                <span className="ribbon-text" id="altar-trial-title">
                   แท่นพฤกษาเวหา (Genesis Sky Altar)
                </span>
                <button id="btn-close-altar-trial" className="retro-btn-close">
                  ✕
                </button>
              </div>

              <div className="altar-trial-content" style={{ padding: "12px 6px" }}>
                <div className="altar-trial-header" style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "12px", background: "rgba(0,0,0,0.3)", padding: "10px 14px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.1)" }}>
                  <span className="altar-trial-icon" id="altar-trial-icon" style={{ fontSize: "18px", fontWeight: "bold", color: "#00f5d4" }}>[SAVE]</span>
                  <div>
                    <h3 id="altar-trial-name" style={{ color: "var(--gold-highlight)", margin: "0 0 4px 0", fontSize: "16px" }}>แท่นบูชาประจำเกาะ</h3>
                    <div id="altar-trial-topic" style={{ fontSize: "12px", color: "var(--mana-cyan)" }}>หัวข้อ: การเพาะเมล็ดพันธุ์และต้นกล้าแอโรโปนิกส์</div>
                  </div>
                </div>

                <div className="altar-trial-desc" id="altar-trial-desc" style={{ fontSize: "13px", color: "#e2e8f0", margin: "14px 0", lineHeight: "1.5", background: "rgba(15, 23, 42, 0.6)", padding: "12px", borderRadius: "6px", borderLeft: "3px solid var(--gold-highlight)" }}>
                  แท่นศักดิ์สิทธิ์ประจำเกาะลอยฟ้าแห่งนี้ บันทึกภูมิปัญญาเกษตรกรรมอันล้ำค่าเอาไว้...
                </div>

                <div className="altar-trial-actions" style={{ display: "flex", gap: "10px", marginTop: "16px" }}>
                  <button id="btn-altar-start-quiz" type="button" hidden className="retro-btn-action" style={{ flex: 1, padding: "12px", fontSize: "14px" }}>
                    ทบทวนความรู้
                  </button>
                  <button id="btn-altar-rest" className="retro-btn-action" style={{ flex: 1, padding: "12px", fontSize: "14px" }}>
                     พักผ่อนและเซฟจุดเกิด
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* MODAL 7: CODEX */}
          <div id="modal-codex" className="modal-backdrop hidden">
            <div className="retro-window codex-window" style={{ maxWidth: "680px", width: "95%" }}>
              <div className="window-header-ribbon">
                <span id="codex-title-text" className="ribbon-text">
                   📖 มหาบันทึกปัญญาเกษตร 10 ด่านพื้นฐาน (บทที่ 1 : Sky Codex)
                </span>
                <button id="btn-close-codex" className="retro-btn-close">
                  ✕
                </button>
              </div>
              <div id="codex-content-pane" className="codex-body-scrollable" style={{ maxHeight: "420px", overflowY: "auto", padding: "10px" }}>
                <h4 style={{ color: "var(--gold-highlight)" }}>
                   1-1 ศูนย์วิเคราะห์เนื้อดินและองค์ประกอบดิน
                </h4>
                <p>• สัดส่วนดินร่วนอุดมคติที่สมบูรณ์: แร่ธาตุ 45%, น้ำ 25%, อากาศ 25%, อินทรียวัตถุ (ฮิวมัส) 5%</p>
                <br />

                <h4 style={{ color: "var(--gold-highlight)" }}>
                   1-2 ลานเตรียมแปลงปลูกและไถตากดิน
                </h4>
                <p>• ขั้นตอนมาตรฐาน 5 ขั้น: กำจัดวัชพืช → ไถดะตากดิน 7–14 วัน (ฆ่าเชื้อราและไข่แมลง) → ไถแปรพรวนดิน → ใส่ปุ๋ยคอก/ปุ๋ยหมัก → ยกร่องระบายน้ำ</p>
                <br />

                <h4 style={{ color: "var(--gold-highlight)" }}>
                   1-3 สถานีวัดและปรับสมดุลกรด-ด่างของดิน (Soil pH)
                </h4>
                <p>• ค่า pH ดินที่เหมาะสมกับพืชส่วนใหญ่คือ 6.0 – 7.0 (แก้ดินกรดด้วยปูนขาวหรือโดโลไมท์ และแก้ดินด่างด้วยกำมะถันผง)</p>
                <br />

                <h4 style={{ color: "var(--gold-highlight)" }}>
                   1-4 เรือนคัดเมล็ดพันธุ์และเพาะต้นกล้า
                </h4>
                <p>• คัดเมล็ดพันธุ์ด้วยวิธีลอยน้ำ เลือกเฉพาะเมล็ดจมน้ำที่เต่งสมบูรณ์</p>
                <p>• ปัจจัยการงอกของเมล็ด: ความชื้น (น้ำ), อุณหภูมิพอเหมาะ (25–30°C), และออกซิเจน พร้อมแสงสว่างที่เพียงพอป้องกันต้นกล้ายืดตัวผอมสูง (Etiolation)</p>
                <br />

                <h4 style={{ color: "var(--gold-highlight)" }}>
                   1-5 เขตชลประทานและหลักการให้น้ำพืช
                </h4>
                <p>• เวลารดน้ำที่ดีที่สุดคือเช้าตรู่ (06:00 – 08:00 น.) พืชดูดซึมสังเคราะห์แสงได้ทันทีและใบแห้งไวลดเชื้อรา</p>
                <p>• ระบบน้ำหยด (Drip) ส่งน้ำตรงโคนรากประหยัดน้ำสูงสุด, มินิสปริงเกลอร์เหมาะกับผักใบ, และร่องน้ำตื้นเหมาะกับนาข้าว</p>
                <br />

                <h4 style={{ color: "var(--gold-highlight)" }}>
                   1-6 อุโมงค์ปุ๋ยหมักอินทรีย์และสิ่งมีชีวิตในดิน
                </h4>
                <p>• ปุ๋ยหมักชีวภาพผสมผสานเศษใบไม้แห้ง (คาร์บอน C), เศษพืชสด (ไนโตรเจน N), มูลสัตว์ และจุลินทรีย์</p>
                <p>• ไส้เดือนดินช่วยพรวนดินสร้างโพรงอากาศ และเชื้อราดีไมคอร์ไรซา (Mycorrhizae) ช่วยรากดูดซึมฟอสฟอรัสและน้ำ</p>
                <br />

                <h4 style={{ color: "var(--gold-highlight)" }}>
                   1-7 ศาลาโภชนาการพืชและธาตุอาหารหลัก N-P-K
                </h4>
                <p>• ไนโตรเจน (N) บำรุงใบและลำต้น • ฟอสฟอรัส (P) บำรุงรากและตาดอก • โพแทสเซียม (K) บำรุงผลและเมล็ดให้เต่งสะสมแป้งน้ำตาล</p>
                <br />

                <h4 style={{ color: "var(--gold-highlight)" }}>
                   1-8 เนินอนุรักษ์ดิน การคลุมดิน และหญ้าแฝก
                </h4>
                <p>• การคลุมดินด้วยฟางข้าว (Mulching) รักษาความชื้นลดการระเหยน้ำได้ 50%</p>
                <p>• หญ้าแฝกรากหยั่งลึก 3–5 เมตรยึดหน้าดินร่วมกับนาขั้นบันไดและฝายชะลอน้ำ (Check Dam)</p>
                <br />

                <h4 style={{ color: "var(--gold-highlight)" }}>
                   1-9 ทุ่งเกษตรหมุนเวียนและปุ๋ยพืชสดตระกูลถั่ว
                </h4>
                <p>• ปลูกพืชหมุนเวียนสลับตระกูลเพื่อตัดวงจรโรคแมลง และใช้พืชตระกูลถั่วที่มีไรโซเบียมในปมรากตรึงไนโตรเจนแล้วไถกลบเป็นปุ๋ยพืชสด</p>
                <br />

                <h4 style={{ color: "var(--gold-highlight)" }}>
                   1-10 วิหารการเก็บเกี่ยวและวิทยาการหลังการเก็บเกี่ยว
                </h4>
                <p>• เก็บเกี่ยวช่วงเช้าอากาศเย็น คัดแยกผลผลิตที่เน่าเสียหรือมีแผลออกทันที และเก็บเมล็ดพันธุ์ที่อุณหภูมิ -18°C ความชื้น 4–6%</p>
              </div>
            </div>
          </div>

          {/* MODAL 8: TROPHY PODIUM */}
          <div id="modal-trophy-podium" className="modal-backdrop hidden">
            <div className="retro-window trophy-window">
              <div className="trophy-grand-icon" id="trophy-display-art">
                [TROPHY]
              </div>
              <h1
                id="trophy-tier-title"
                style={{ color: "var(--gold-highlight)", fontSize: "20px" }}
              >
                ถ้วยรางวัลทองคำบริสุทธิ์
              </h1>
              <h3
                id="trophy-rank-name"
                style={{
                  color: "var(--mana-cyan)",
                  fontSize: "15px",
                  marginBottom: "12px",
                }}
              >
                มหาปราชญ์แห่งปฐพี
              </h3>
              <div className="score-breakdown-card">
                <div className="score-row">
                  <span>คะแนนตอบคำถามสู้บอสทั้งหมด:</span>
                  <span
                    id="score-total-text"
                    style={{ color: "var(--gold-highlight)", fontWeight: 700 }}
                  >
                    35 / 35
                  </span>
                </div>
                <div className="score-row">
                  <span>อัตราความแม่นยำทางวิชาการ:</span>
                  <span
                    id="score-accuracy-text"
                    style={{ color: "var(--gold-highlight)", fontWeight: 700 }}
                  >
                    100%
                  </span>
                </div>
                <div className="score-row">
                  <span>ภารกิจช่วยเหลือชาวบ้าน (เควสต์ย่อย):</span>
                  <span>สำเร็จครบทุกเกาะ</span>
                </div>
              </div>
              <p
                style={{
                  fontSize: "13px",
                  color: "#c0c6d0",
                  lineHeight: 1.4,
                  marginBottom: "16px",
                }}
              >
                ยินดีด้วย! คุณได้พิสูจน์ภูมิปัญญาเกษตรกรรมและลบล้างคำสาปปีศาจ
                ฟื้นฟูดินแดนทั้ง 4 เกาะให้กลับมาเขียวขจีอย่างยั่งยืน!
              </p>
              <button id="btn-restart-game" className="retro-btn-action">
                 เริ่มต้นการผจญภัยใหม่
              </button>
            </div>
          </div>
        </div>

        {/* END CREDITS / GRAND CONGRATULATIONS OVERLAY */}
        <div id="end-credits-overlay" className="hidden">
          <div id="credits-content">
            <div className="congrats-trophy-badge"><Wheat aria-hidden="true" /> HARVEST FRONTIER <Wheat aria-hidden="true" /></div>
            <h1 className="congrats-title">ทั้งสี่เกาะกลับมามีชีวิตอีกครั้ง</h1>
            <p className="congrats-subtitle">ขอบคุณที่พาชาวเกาะกลับมาปลูกข้าวบนผืนดินของตัวเอง</p>

            <div className="congrats-stats-grid">
              <div className="congrats-stat-card">
                <span className="congrats-stat-label"> ผู้กล้า</span>
                <span className="congrats-stat-value" id="credits-player-name">ผู้กล้า</span>
              </div>
              <div className="congrats-stat-card">
                <span className="congrats-stat-label">คะแนนรวม</span>
                <span className="congrats-stat-value gold" id="credits-score-value">0 แต้ม</span>
              </div>
              <div className="congrats-stat-card">
                <span className="congrats-stat-label"> บอสบททดสอบ</span>
                <span id="credits-quiz-score" className="congrats-stat-value" style={{ color: "#34d399" }}>— / 10 ข้อ</span>
              </div>
            </div>

            <div className="congrats-project-tag">
               PROJECT HARVEST FRONTIER &nbsp;|&nbsp; MANAGED BY <b>KORON</b>
            </div>

            <p id="credits-saving-text" className="congrats-status-text" role="status">กำลังบันทึกคะแนนสู่หอเกียรติยศ...</p>
            <p className="congrats-story-p">อยากช่วยชุมชนเกษตรในโลกจริงด้วยไหม?</p>
            <div className="congrats-actions">
              <a href="/#support">ดูวิธีสนับสนุนการเกษตร</a>
              <button
                id="btn-return-home"
                className="btn-congrats-home hidden"
                onClick={() => window.location.href = '/'}
              >
                 กลับสู่หน้าหลัก
              </button>
            </div>
          </div>
        </div>

        {/* CHAPTER 2 CINEMATIC BLACK FADE & TITLE OVERLAY */}
        <div id="chapter-transition-overlay" className="chapter-transition-overlay hidden">
          <canvas id="hf-chapter-vista" width="480" height="220" aria-hidden="true" />
          <button id="hf-title-skip" type="button" className="hf-story-skip">ข้ามฉาก  [Esc]</button>
          <div className="chapter-title-card" id="chapter-title-card">
            <div className="chapter-badge-line" id="chapter-transition-badge">CHAPTER II — CORRUPTED FLORA REALM</div>
            <h1 className="chapter-main-heading" id="chapter-transition-title">บทที่ 2</h1>
            <h2 className="chapter-sub-heading" id="chapter-transition-subtitle">ธรรมชาติหยั่งแท้</h2>
            <div className="chapter-divider-line"></div>
            <p className="chapter-lore-desc" id="chapter-transition-desc">
              เกาะพืชพรรณที่แยกออกจากเกาะการเกษตร ถูกพิษมืดกัดกร่อนทั้งราก ลำต้น ใบ ดอก และผล...<br />
              ฝ่าสภาพอากาศวิปริตทั้ง 10 เขตพื้นที่ มุ่งหน้าสู่บัลลังก์บอสประจำเกาะที่ด่านสุดท้าย!
            </p>
          </div>
        </div>

        {/* GAME OVER OVERLAY (SCORE 0-5 DESPAIR SCREEN) */}
        <div id="game-over-overlay" className="game-over-overlay hidden">
          <div className="game-over-card">
            <div className="game-over-skull">💀</div>
            <h1 className="game-over-title">GAME OVER</h1>
            <div className="game-over-subtitle">พ่ายแพ้หมดรูปต่อปีศาจแห่งความไม่รู้</div>

            <div className="game-over-score-badge" id="gameover-score-badge">
              คะแนนประชันปัญญา: 0 / 10 ข้อ (เกรด F — ไม่ผ่านเกณฑ์ 50%)
            </div>

            <div className="game-over-taunt-box">
              <div className="game-over-taunt-speaker">👹 คำเยาะเย้ยจากปีศาจแห่งความไม่รู้:</div>
              <p className="game-over-taunt-text" id="gameover-taunt-text">
                &ldquo;มีปัญญาแค่นี้ยังกล้าสะเออะมาท้าทายข้าอีกเรอะ?! ตอบถูกไม่ถึงครึ่งด้วยซ้ำ สมองกลวงโบ๋เหมือนตอไม้ผุพัง! กลับไปนอนร้องไห้แล้วเลิกเล่นไปซะเถอะ เจ้ามนุษย์ไร้ค่า!&rdquo;
              </p>
            </div>

            <div className="game-over-actions">
              <button id="btn-gameover-retry" className="retro-btn btn-gameover-retry">
                🔄 เริ่มต้นบทนี้ใหม่ตั้งแต่ด่านแรก
              </button>
              <button id="btn-gameover-menu" className="retro-btn-secondary btn-gameover-menu">
                🏠 ยอมแพ้กลับหน้าหลัก
              </button>
            </div>
          </div>
        </div>
      </div>

      <Script src="/js/main.js?v=0.99.23-beta" strategy="afterInteractive" />
      <Script src="/js/graphics-upgrade.js?v=0.99.23-beta" strategy="afterInteractive" />
      <Script src="/js/chapter2-expansion.js?v=0.99.23-beta" strategy="afterInteractive" />
      <Script src="/js/art-backgrounds-upgrade.js?v=0.99.23-beta" strategy="afterInteractive" />
      <Script src="/js/boss-art-upgrade.js?v=0.99.23-beta" strategy="afterInteractive" />
      <Script src="/js/cutscene-engine.js?v=0.99.23-beta" strategy="afterInteractive" />
      <Script src="/js/reliability-upgrade.js?v=0.99.23-beta" strategy="afterInteractive" />
      <Script src="/js/boss-lifelines-and-prologue.js?v=0.99.23-beta" strategy="afterInteractive" />
      <Script src="/js/field-labs.js?v=0.99.23-beta" strategy="afterInteractive" />
      <Script src="/js/chapter3-4-expansion.js?v=0.99.23-beta" strategy="afterInteractive" />
      <Script src="/js/presentation-upgrade.js?v=0.99.23-beta" strategy="afterInteractive" />
      <Script src="/js/learning-guide.js?v=0.99.23-beta" strategy="afterInteractive" />
      <Script src="/js/field-workshop.js?v=0.99.23-beta" strategy="afterInteractive" />
    </>
  );
}
