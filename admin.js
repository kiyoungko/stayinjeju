// admin.js (range drag + ICS display + PIN gate + memo)
// admin.html 구조 그대로 사용
// storage:
// - ${roomKey}_manual_block : ["YYYY-MM-DD", ...]
// - ${roomKey}_manual_block_reason : { "YYYY-MM-DD": "reason text", ... }

(function injectAdminStyles() {
  const css = `
    /* ICS booked 표시 */
    .admin-cal-day.ics-booked {
      background: rgba(30, 64, 175, 0.10);
      border: 1px solid rgba(30, 64, 175, 0.35);
      color: rgba(30, 64, 175, 0.95);
      font-weight: 700;
      cursor: not-allowed;
    }

    /* 드래그 미리보기 */
    .admin-cal-day.preview {
      outline: 2px solid rgba(92, 59, 30, 0.45);
      background: rgba(92, 59, 30, 0.08);
    }

    /* 블럭 + ICS 동시 상태 방지용(표시만) */
    .admin-cal-day.blocked {
      background: #e2e2e2 !important;
      color: #666 !important;
      font-weight: 800;
    }
  `;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);
})();

// ---------- PIN Gate ----------
function ensureAdminPinGate() {
  const pin = window.ADMIN_PIN;
  if (!pin || String(pin).trim() === "") {
    alert("ADMIN_PIN 이 설정되지 않았습니다. admin-config.js에 window.ADMIN_PIN = \"0000\" 형태로 설정해주세요.");
    // 접근 막기
    document.body.innerHTML = "<div style='padding:30px;font-family:system-ui;'>ADMIN_PIN 미설정. admin-config.js를 확인하세요.</div>";
    throw new Error("ADMIN_PIN not set");
  }

  const okKey = "admin_authed_ok";
  if (sessionStorage.getItem(okKey) === "1") return;

  const input = prompt("관리자 비밀번호(PIN)를 입력하세요:");
  if (input === null) {
    document.body.innerHTML = "<div style='padding:30px;font-family:system-ui;'>Access cancelled.</div>";
    throw new Error("Admin cancelled");
  }
  if (String(input).trim() !== String(pin).trim()) {
    alert("비밀번호가 틀렸습니다.");
    document.body.innerHTML = "<div style='padding:30px;font-family:system-ui;'>Access denied.</div>";
    throw new Error("Admin denied");
  }

  sessionStorage.setItem(okKey, "1");
}

// ---------- util ----------
function ymdFromParts(y, mIdx, day) {
  const mm = String(mIdx + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${y}-${mm}-${dd}`;
}

function ymdToDate(ds) {
  // ds: YYYY-MM-DD
  const d = new Date(ds);
  d.setHours(0, 0, 0, 0);
  return d;
}

function dateToYmd(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function clampRangeDates(a, b) {
  const da = ymdToDate(a);
  const db = ymdToDate(b);
  if (da <= db) return [a, b];
  return [b, a];
}

function enumerateDatesInclusive(startYmd, endYmd) {
  const [s, e] = clampRangeDates(startYmd, endYmd);
  const out = [];
  const cur = ymdToDate(s);
  const end = ymdToDate(e);
  while (cur <= end) {
    out.push(dateToYmd(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return out;
}

function getManualBlock(roomKey) {
  try {
    const raw = localStorage.getItem(`${roomKey}_manual_block`);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch (e) {
    console.warn("getManualBlock error", e);
    return [];
  }
}

function setManualBlock(roomKey, arr) {
  localStorage.setItem(`${roomKey}_manual_block`, JSON.stringify(arr));
}

function getReasonMap(roomKey) {
  try {
    const raw = localStorage.getItem(`${roomKey}_manual_block_reason`);
    if (!raw) return {};
    const obj = JSON.parse(raw);
    return obj && typeof obj === "object" ? obj : {};
  } catch {
    return {};
  }
}

function setReasonMap(roomKey, obj) {
  localStorage.setItem(`${roomKey}_manual_block_reason`, JSON.stringify(obj || {}));
}

// ---------- ICS (admin에서도 booked 표시) ----------
const GEUM_ICS_URLS = [
  "https://www.stayfolio.com/api/v1/icalendar/22326656.ics",
  "https://www.airbnb.co.kr/calendar/ical/1363338668046794089.ics?s=99d45ec64022811fed2acd633786fd19",
];

const JEOJI_ICS_URLS = [
  "https://www.stayfolio.com/api/v1/icalendar/2914887.ics",
];

function parseICS(text) {
  const dates = new Set();
  const lines = text.split(/\r?\n/);

  let cur = null;
  const getDatePart = (val) => val.trim().slice(0, 8);

  for (const line of lines) {
    if (line.startsWith("BEGIN:VEVENT")) cur = {};
    else if (line.startsWith("END:VEVENT")) {
      if (cur && cur.dtstart) {
        const s = cur.dtstart;
        const e = cur.dtend;

        const sDate = new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8));
        sDate.setHours(0, 0, 0, 0);

        if (e) {
          const eDate = new Date(+e.slice(0, 4), +e.slice(4, 6) - 1, +e.slice(6, 8));
          eDate.setHours(0, 0, 0, 0);

          const tmp = new Date(sDate.getTime());
          while (tmp < eDate) {
            dates.add(dateToYmd(tmp));
            tmp.setDate(tmp.getDate() + 1);
          }
        } else {
          dates.add(dateToYmd(sDate));
        }
      }
      cur = null;
    } else if (cur && line.startsWith("DTSTART")) {
      const [, value] = line.split(":");
      cur.dtstart = getDatePart(value);
    } else if (cur && line.startsWith("DTEND")) {
      const [, value] = line.split(":");
      cur.dtend = getDatePart(value);
    }
  }

  return Array.from(dates);
}

async function loadBookedDatesFromICS(urls) {
  const all = new Set();
  for (const url of urls) {
    try {
      const res = await fetch(url);
      const text = await res.text();
      parseICS(text).forEach((d) => all.add(d));
    } catch (e) {
      console.warn("ICS load error:", url, e);
    }
  }
  return Array.from(all).sort();
}

// ---------- renderer ----------
function renderAdminCalendar(containerEl, roomKey, state) {
  const current = state.current;
  const year = current.getFullYear();
  const month = current.getMonth();

  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const firstWeekday = first.getDay();

  const title = `${year}.${String(month + 1).padStart(2, "0")}`;
  const weekdays = ["일","월","화","수","목","금","토"];

  let html = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
      <button type="button" class="admin-nav" data-room="${roomKey}" data-dir="-1"
        style="border:1px solid #ddd; background:#fff; border-radius:10px; padding:6px 10px; cursor:pointer;">‹</button>
      <div style="font-weight:700;">${title}</div>
      <button type="button" class="admin-nav" data-room="${roomKey}" data-dir="1"
        style="border:1px solid #ddd; background:#fff; border-radius:10px; padding:6px 10px; cursor:pointer;">›</button>
    </div>

    <div class="admin-cal-grid" style="margin-bottom:6px;">
      ${weekdays.map(w => `<div style="font-size:12px; color:#777; text-align:center;">${w}</div>`).join("")}
    </div>

    <div class="admin-cal-grid">
  `;

  // 앞쪽 빈칸
  for (let i = 0; i < firstWeekday; i++) {
    html += `<div class="admin-cal-day" data-empty="1" style="visibility:hidden;"></div>`;
  }

  const reasonMap = state.reasonMap || {};
  const bookedSet = state.bookedSet || new Set();

  for (let d = 1; d <= last.getDate(); d++) {
    const ds = ymdFromParts(year, month, d);
    const isBlocked = state.blockedSet.has(ds);
    const isBooked = bookedSet.has(ds);

    // tooltip: reason / booked
    let titleText = ds;
    if (isBooked) titleText += " · ICS BOOKED";
    if (isBlocked && reasonMap[ds]) titleText += ` · ${reasonMap[ds]}`;

    const classes = ["admin-cal-day"];
    if (isBooked) classes.push("ics-booked");
    if (isBlocked) classes.push("blocked");

    html += `
      <div class="${classes.join(" ")}"
           data-room="${roomKey}"
           data-date="${ds}"
           title="${escapeHtml(titleText)}">
        ${d}
      </div>
    `;
  }

  html += `</div>`;
  containerEl.innerHTML = html;
}

function escapeHtml(s) {
  return String(s || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// ---------- tabs ----------
function initTabs() {
  const tabs = document.querySelectorAll(".admin-tab");
  const sections = document.querySelectorAll(".admin-section");

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");

      const target = tab.dataset.target;
      sections.forEach(sec => sec.classList.remove("active"));
      const el = document.querySelector(target);
      if (el) el.classList.add("active");
    });
  });
}

// ---------- main ----------
window.addEventListener("DOMContentLoaded", async () => {
  ensureAdminPinGate();
  initTabs();

  const geumEl = document.getElementById("admin-cal-geum");
  const jeojiEl = document.getElementById("admin-cal-jeoji");

  // 상태
  const geumState = {
    current: new Date(),
    blockedSet: new Set(getManualBlock("geum")),
    reasonMap: getReasonMap("geum"),
    bookedSet: new Set(), // ICS
  };
  const jeojiState = {
    current: new Date(),
    blockedSet: new Set(getManualBlock("jeoji")),
    reasonMap: getReasonMap("jeoji"),
    bookedSet: new Set(), // ICS
  };

  // ICS 로딩(백그라운드)
  (async () => {
    const geumBooked = await loadBookedDatesFromICS(GEUM_ICS_URLS);
    geumState.bookedSet = new Set(geumBooked);
    if (geumEl) {
      renderAdminCalendar(geumEl, "geum", geumState);
      // preview 제거(렌더 초기화)
      clearPreview(geumEl);
    }
  })();

  (async () => {
    const jeojiBooked = await loadBookedDatesFromICS(JEOJI_ICS_URLS);
    jeojiState.bookedSet = new Set(jeojiBooked);
    if (jeojiEl) {
      renderAdminCalendar(jeojiEl, "jeoji", jeojiState);
      clearPreview(jeojiEl);
    }
  })();

  // 최초 렌더(ICS 없어도 일단 보이게)
  if (geumEl) renderAdminCalendar(geumEl, "geum", geumState);
  if (jeojiEl) renderAdminCalendar(jeojiEl, "jeoji", jeojiState);

  // ✅ 이벤트(클릭 + 드래그) 공통 부착
  attachAdminInteractions(geumEl, "geum", geumState);
  attachAdminInteractions(jeojiEl, "jeoji", jeojiState);

  // 저장 버튼
  document.querySelectorAll(".admin-save-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const roomKey = btn.dataset.room;
      if (roomKey === "geum") {
        persistRoom("geum", geumState);
      } else if (roomKey === "jeoji") {
        persistRoom("jeoji", jeojiState);
      }
    });
  });

  function persistRoom(roomKey, state) {
    const arr = Array.from(state.blockedSet).sort();
    setManualBlock(roomKey, arr);
    setReasonMap(roomKey, state.reasonMap || {});
    alert(`저장 완료: ${roomKey}_manual_block (${arr.length}개)\n사유 메모도 같이 저장됨`);
  }
});

// ---------- interactions (click + drag range) ----------
function attachAdminInteractions(containerEl, roomKey, state) {
  if (!containerEl) return;

  // 드래그 상태
  const drag = {
    active: false,
    start: null,
    end: null,
    mode: null, // "block" | "unblock"
  };

  // 클릭/네비게이션 (위임)
  containerEl.addEventListener("click", (e) => {
    const nav = e.target.closest(".admin-nav");
    if (nav) {
      const dir = parseInt(nav.dataset.dir, 10);
      state.current = new Date(state.current.getFullYear(), state.current.getMonth() + dir, 1);
      renderAdminCalendar(containerEl, roomKey, state);
      clearPreview(containerEl);
      return;
    }

    const cell = e.target.closest(".admin-cal-day[data-date]");
    if (!cell) return;

    const ds = cell.dataset.date;
    if (!ds) return;

    // ICS booked 는 관리자에서 표시만 하고 토글 금지
    if (state.bookedSet && state.bookedSet.has(ds)) return;

    // 단일 토글
    if (state.blockedSet.has(ds)) {
      state.blockedSet.delete(ds);
      if (state.reasonMap) delete state.reasonMap[ds];
      cell.classList.remove("blocked");
      cell.title = ds; // tooltip reset (렌더 없이도 최소)
    } else {
      // 블럭할 때 사유 묻기(선택)
      const reason = prompt(`블럭 사유(선택):\n${ds}`, state.reasonMap?.[ds] || "") || "";
      state.blockedSet.add(ds);
      state.reasonMap = state.reasonMap || {};
      if (reason.trim()) state.reasonMap[ds] = reason.trim();

      cell.classList.add("blocked");
      cell.title = reason.trim() ? `${ds} · ${reason.trim()}` : ds;
    }
  });

  // 드래그 시작
  containerEl.addEventListener("mousedown", (e) => {
    const cell = e.target.closest(".admin-cal-day[data-date]");
    if (!cell) return;

    const ds = cell.dataset.date;
    if (!ds) return;

    // ICS booked는 드래그 시작도 금지
    if (state.bookedSet && state.bookedSet.has(ds)) return;

    drag.active = true;
    drag.start = ds;
    drag.end = ds;

    // start가 이미 blocked면 "해제 모드", 아니면 "블럭 모드"
    drag.mode = state.blockedSet.has(ds) ? "unblock" : "block";

    updatePreview(containerEl, state, drag, roomKey);
    e.preventDefault();
  });

  // 드래그 중
  containerEl.addEventListener("mouseover", (e) => {
    if (!drag.active) return;
    const cell = e.target.closest(".admin-cal-day[data-date]");
    if (!cell) return;

    const ds = cell.dataset.date;
    if (!ds) return;

    // ICS booked로 끝 점을 잡아도, 적용 때 제외하긴 하는데
    // 미리보기는 일단 계속 보여줌(적용 시 자동 제외)
    drag.end = ds;
    updatePreview(containerEl, state, drag, roomKey);
  });

  // 드래그 종료 (마우스 업을 window에 걸어야 안정적)
  window.addEventListener("mouseup", () => {
    if (!drag.active) return;
    drag.active = false;

    const dates = enumerateDatesInclusive(drag.start, drag.end);

    // 적용 대상에서 ICS booked 제외
    const effectiveDates = dates.filter((ds) => !(state.bookedSet && state.bookedSet.has(ds)));

    if (effectiveDates.length === 0) {
      clearPreview(containerEl);
      return;
    }

    if (drag.mode === "block") {
      const rangeLabel = `${effectiveDates[0]} ~ ${effectiveDates[effectiveDates.length - 1]} (${effectiveDates.length}일)`;
      const reason = prompt(`범위 블럭 사유(선택):\n${rangeLabel}`, "") || "";

      state.reasonMap = state.reasonMap || {};
      for (const ds of effectiveDates) {
        state.blockedSet.add(ds);
        if (reason.trim()) state.reasonMap[ds] = reason.trim();
      }
    } else {
      for (const ds of effectiveDates) {
        state.blockedSet.delete(ds);
        if (state.reasonMap) delete state.reasonMap[ds];
      }
    }

    // 렌더로 확정 반영
    renderAdminCalendar(containerEl, roomKey, state);
    clearPreview(containerEl);
  });
}

function updatePreview(containerEl, state, drag) {
  clearPreview(containerEl);

  const dates = enumerateDatesInclusive(drag.start, drag.end);

  // ICS booked 제외하고 preview 표시
  const effectiveDates = dates.filter((ds) => !(state.bookedSet && state.bookedSet.has(ds)));

  const map = new Set(effectiveDates);
  containerEl.querySelectorAll(".admin-cal-day[data-date]").forEach((el) => {
    const ds = el.dataset.date;
    if (!ds) return;
    if (map.has(ds)) el.classList.add("preview");
  });
}

function clearPreview(containerEl) {
  if (!containerEl) return;
  containerEl.querySelectorAll(".admin-cal-day.preview").forEach((el) => el.classList.remove("preview"));
}
