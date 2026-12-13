// Shared by the profile and the game. Each slot belongs to one signed-in account.
const ids = [1, 2, 3];
const keyFor = (id, slot) => `harvest_frontier_u_${id}_save_slot_${slot}`;
const time = data => Date.parse(data?.updatedAt || "") || 0;

export function readLocalSlotsMap(id, storage = window.localStorage) {
  const slots = { 1: null, 2: null, 3: null };
  for (const n of ids) {
    try {
      const data = JSON.parse(storage.getItem(keyFor(id, n)));
      if (data && typeof data === "object" && (!data.userId || String(data.userId) === String(id))) slots[n] = data;
    } catch { /* Isolate malformed slots. */ }
  }
  return slots;
}

export function mergeCloudWithLocalSlots(id, remote, storage = window.localStorage) {
  const slots = readLocalSlotsMap(id, storage);
  for (const n of ids) {
    const key = keyFor(id, n), cloud = remote?.[n];
    if (!cloud || typeof cloud !== "object" || !cloud.player?.name ||
        (cloud.userId != null && String(cloud.userId) !== String(id)) ||
        (cloud.slotId != null && Number(cloud.slotId) !== n)) continue;
    const deletedAt = Number(storage.getItem(key + "__deleted_at")) || 0;
    if (deletedAt && time(cloud) <= deletedAt) continue;
    if (slots[n] && time(slots[n]) >= time(cloud)) continue;
    storage.setItem(key, JSON.stringify(cloud));
    if (deletedAt) storage.removeItem(key + "__deleted_at");
    slots[n] = cloud;
  }
  return slots;
}

async function request(url, options = {}) {
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(15000), ...options });
  if (!response.ok) throw Error("Save service unavailable");
  return response.json();
}

// Serialize writes per account and slot. A slow autosave must not overtake a delete.
const pending = new Map();
function queueSlotWrite(slot, data) {
  const userId = this.currentUser?.id;
  if (!userId || this._slotsOffline || this.isPracticeSession?.() || this._judgeDemo) return;
  const key = keyFor(userId, slot);
  const run = async () => {
    // Coalesce autosaves still waiting behind a network request, preserving deletes.
    if (data && pending.get(key) !== task) return;
    if (data) {
      await request("/api/save-slots", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slotId: slot, slotData: data, userId })
      });
    } else {
      await request("/api/save-slots?slot=" + slot + "&userId=" + encodeURIComponent(userId), { method: "DELETE" });
    }
  };
  const task = (pending.get(key) || Promise.resolve()).then(run).catch(() => {
    if (!this.isDestroyed && userId === this.currentUser?.id) {
      this.showNotification?.("ซิงก์ช่อง " + slot + " ไม่สำเร็จ เก็บข้อมูลในเครื่องไว้แล้ว", "#ffcc80");
    }
  }).finally(() => {
    if (pending.get(key) === task) pending.delete(key);
  });
  pending.set(key, task);
  return task;
}

export function installGameSlots(proto) {
  if (proto.queueSlotWrite) return;
  proto.queueSlotWrite = queueSlotWrite;
  // The base game's slot cards and deletion prompt interpolate labels into markup.
  // Escape at that rendering boundary only. Saved characters keep their original names.
  const read = proto.getSlotData;
  const escape = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  proto.getSlotData = function (n) {
    const slot = read.call(this, n);
    if (!slot || !this._renderingSlotLabels) return slot;
    return {
      ...slot,
      totalScore: Number(slot.totalScore) || 0,
      currentRoomName: slot.currentRoomName && escape(slot.currentRoomName),
      currentRoomId: slot.currentRoomId && escape(slot.currentRoomId),
      player: { ...slot.player, name: slot.player?.name && escape(slot.player.name) }
    };
  };
  for (const name of ["renderSaveSlots", "openConfirmDeleteModal"]) {
    const render = proto[name];
    proto[name] = function (...args) {
      this._renderingSlotLabels = true;
      try { return render.apply(this, args); }
      finally { this._renderingSlotLabels = false; }
    };
  }
  proto.updateSaveSlotsAccountBadge = function () {
    const badge = document.getElementById("save-slots-account-badge");
    if (badge) badge.textContent = this.currentUser
      ? "บัญชี " + (this.currentUser.username || this.currentUser.name || "ผู้เล่น") + " · เซฟแยกตามบัญชี"
      : "เล่นแบบผู้เยี่ยมชม · บันทึกเฉพาะในเครื่องนี้";
  };
  const close = proto.closeSaveSlotsModal;
  proto.closeSaveSlotsModal = function () {
    this._slotRequest = null;
    close.call(this);
  };
  proto.initUserSession = async function () {
    // Share the initial session lookup when Start is clicked during boot.
    if (!this._sessionLookup) {
      this._sessionLookup = request("/api/me").then(({ user }) => {
        this.currentUser = user || null;
        this.updateSaveSlotsAccountBadge();
        return true;
      }).catch(() => { this.currentUser = null; return false; }).finally(() => { this._sessionLookup = null; });
    }
    return this._sessionLookup;
  };
  proto.openSaveSlotsModal = async function () {
    const token = this._slotRequest = {};
    const modal = document.getElementById("modal-save-slots");
    const grid = document.getElementById("save-slots-container");
    const badge = document.getElementById("save-slots-account-badge");
    const active = () => this._slotRequest === token && !this.isDestroyed;
    this.sound?.playCoin();
    modal.classList.remove("hidden");
    grid.replaceChildren();
    badge.textContent = "กำลังตรวจช่องเซฟ…";
    const known = await this.initUserSession();
    if (!active()) return;
    const id = this.currentUser?.id;
    let synced = known;
    if (known && id) {
      badge.textContent = "กำลังเทียบเซฟในเครื่องกับคลาวด์…";
      try {
        await Promise.all(ids.map(n => pending.get(keyFor(id, n))));
        const data = await request("/api/save-slots");
        if (!active()) return;
        if (String(data.userId) !== String(id) || !data.slots || this.currentUser?.id !== id) throw Error("Session changed");
        mergeCloudWithLocalSlots(id, data.slots);
      } catch { synced = false; }
    }
    if (!active()) return;
    this.renderSaveSlots();
    modal.querySelector(".save-slots-window").scrollTop = 0;
    grid.scrollTop = 0;
    if (!synced) {
      // An unknown remote slot isn't an empty slot. Allow local play without overwriting cloud data.
      this._slotsOffline = true;
      badge.textContent = "ตรวจคลาวด์ไม่ได้ แสดงเฉพาะเซฟในเครื่อง ";
      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "retro-btn-sm";
      retry.textContent = "ลองเชื่อมต่ออีกครั้ง";
      retry.onclick = () => this.openSaveSlotsModal();
      badge.appendChild(retry);
      if (id) for (const button of grid.querySelectorAll(".btn-slot-start,.btn-slot-delete")) button.disabled = true;
    } else {
      this._slotsOffline = false;
    }
  };
}
