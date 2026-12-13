import packageInfo from "../package.json";

let pendingArt;

export function loadArt() {
  if (window.HFCharacterFrame) return Promise.resolve(window.HFCharacterFrame);
  if (!pendingArt) {
    pendingArt = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.dataset.hfPortraits = "true";
      script.src = "/js/graphics-upgrade.js?v=" + packageInfo.version;
      script.onload = () => resolve(window.HFCharacterFrame);
      script.onerror = () => { pendingArt = null; reject(new Error("โหลดภาพตัวละครไม่ได้")); };
      document.head.appendChild(script);
    });
  }
  return pendingArt;
}
