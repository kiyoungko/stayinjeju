// admin-config.js
// 관리자 수동 블럭 날짜를 localStorage 에 저장/읽기

const MANUAL_BLOCK_STORAGE_KEYS = {
  geum: "GEUM_MANUAL_BLOCK",
  jeoji: "JEOJI_MANUAL_BLOCK",
};

// 로컬스토리지에서 수동 블럭 날짜 읽기
function getManualBlock(roomKey) {
  const key = MANUAL_BLOCK_STORAGE_KEYS[roomKey];
  if (!key) return [];
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    // ["2025-12-23", "2025-12-24", ...] 형태만 허용
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    console.error("getManualBlock error", e);
    return [];
  }
}

// 로컬스토리지에 수동 블럭 날짜 저장
function setManualBlock(roomKey, dates) {
  const key = MANUAL_BLOCK_STORAGE_KEYS[roomKey];
  if (!key) return;
  try {
    localStorage.setItem(key, JSON.stringify(dates));
  } catch (e) {
    console.error("setManualBlock error", e);
  }
}

window.ADMIN_PIN = "2580"; // 원하는 번호로 바꿔
