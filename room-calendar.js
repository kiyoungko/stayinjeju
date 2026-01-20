// ===========================
//  관리자 수동 블럭 불러오기
// ===========================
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

// ===============================
// i18n helper
// ===============================
function t(key, fallback = "") {
  try {
    if (window.I18N && typeof window.I18N.t === "function") return window.I18N.t(key);
  } catch (e) {}
  return fallback || key;
}

// ===============================
//  ICS 불러와서 예약일 차단 + 총액 계산 + 결제방법(계좌이체 할인)
// ===============================

// ICS URL들
const GEUM_ICS_URLS = [
  "https://www.stayfolio.com/api/v1/icalendar/22326656.ics",
  "https://www.airbnb.co.kr/calendar/ical/1363338668046794089.ics?s=99d45ec64022811fed2acd633786fd19",
];

const JEOJI_ICS_URLS = [
  "https://www.stayfolio.com/api/v1/icalendar/2914887.ics",
];

// 🔹 계좌이체 할인율
const BANK_DISCOUNT_RATES = {
  geum: 0.15,
  jeoji: 0.15,
};

// yyyy-mm-dd 만들기
function ymdFromDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function ymdFromParts(y, mIdx, day) {
  const mm = String(mIdx + 1).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${y}-${mm}-${dd}`;
}

// ICS 텍스트 파싱 (YYYYMMDD → yyyy-mm-dd 배열)
function parseICS(text) {
  const dates = new Set();
  const lines = text.split(/\r?\n/);

  let cur = null;
  const getDatePart = (val) => val.trim().slice(0, 8); // YYYYMMDD

  for (const line of lines) {
    if (line.startsWith("BEGIN:VEVENT")) {
      cur = {};
    } else if (line.startsWith("END:VEVENT")) {
      if (cur && cur.dtstart) {
        const s = cur.dtstart;
        const e = cur.dtend;

        const sDate = new Date(
          parseInt(s.slice(0, 4), 10),
          parseInt(s.slice(4, 6), 10) - 1,
          parseInt(s.slice(6, 8), 10)
        );

        if (e) {
          const eDate = new Date(
            parseInt(e.slice(0, 4), 10),
            parseInt(e.slice(4, 6), 10) - 1,
            parseInt(e.slice(6, 8), 10)
          );
          const tmp = new Date(sDate.getTime());
          while (tmp < eDate) {
            dates.add(ymdFromDate(tmp));
            tmp.setDate(tmp.getDate() + 1);
          }
        } else {
          dates.add(ymdFromDate(sDate));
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

// 여러 ICS URL에서 예약일 모으기
async function loadBookedDatesFromICS(urls) {
  const all = new Set();
  for (const url of urls) {
    try {
      const res = await fetch(url);
      const text = await res.text();
      const list = parseICS(text);
      list.forEach((d) => all.add(d));
    } catch (e) {
      console.error("ICS load error:", url, e);
    }
  }
  return Array.from(all).sort();
}

// ===============================
// 메인 달력 함수
// ===============================
function initRoomCalendar({
  containerId,
  checkinId,
  checkoutId,
  totalElementId,
  bookedDates,
  roomKey,            // "geum" / "jeoji"
  payMethodName,      // "geum-pay-method" / "jeoji-pay-method"
  discountLineId,     // "geum-discount-line" / "jeoji-discount-line"
}) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const checkinInput = checkinId ? document.getElementById(checkinId) : null;
  const checkoutInput = checkoutId ? document.getElementById(checkoutId) : null;
  const totalEl = totalElementId ? document.getElementById(totalElementId) : null;
  const discountLineEl = discountLineId ? document.getElementById(discountLineId) : null;

  const bankDiscountRate = BANK_DISCOUNT_RATES[roomKey] || 0;

  let current = new Date();
  let selectedStart = null;
  let selectedEnd = null;

  const bookedSet = new Set(bookedDates);

  // currency formatter (KRW)
  const money = (n) => `₩${Number(n || 0).toLocaleString()}`;

  // ✅ 과거 날짜 판별 (오늘 00:00 기준) - 추가된 기능
  function isPastDateStr(ds) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const d = new Date(ds);
    d.setHours(0, 0, 0, 0);

    return d < today;
  }

  // ===============================
  //  총 금액 + 결제방식(계좌이체 할인) 적용
  // ===============================
  function applyPaymentAndRender(nights, baseSum) {
    if (!totalEl) return;

    // 날짜가 안 골라졌으면
    if (!selectedStart || !selectedEnd || nights <= 0) {
      totalEl.textContent = t("calendar.total.hint", "날짜를 선택하면 총 금액이 표시됩니다.");
      delete totalEl.dataset.baseAmount;
      delete totalEl.dataset.discountAmount;
      delete totalEl.dataset.finalAmount;
      delete totalEl.dataset.paymentMethod;
      delete totalEl.dataset.nights;

      if (discountLineEl) {
        discountLineEl.textContent = t(
          "calendar.discount.default",
          "현재: 결제 기준 금액이 표시됩니다."
        );
      }
      return;
    }

    // 선택된 결제 방법 (기본: 카드)
    let method = "card";
    if (payMethodName) {
      const radio = document.querySelector(`input[name="${payMethodName}"]:checked`);
      if (radio && radio.value) method = radio.value;
    }

    let discount = 0;
    let finalAmount = baseSum;

    if (method === "bank" && bankDiscountRate > 0) {
      discount = Math.round(baseSum * bankDiscountRate);
      finalAmount = baseSum - discount;

      if (discountLineEl) {
        const pct = Math.round(bankDiscountRate * 100);
        discountLineEl.textContent = t("calendar.discount.bank", "계좌 이체 {pct}% 할인 적용 (-{amt})")
          .replace("{pct}", String(pct))
          .replace("{amt}", money(discount));
      }
    } else {
      if (discountLineEl) {
        discountLineEl.textContent = t(
          "calendar.discount.card",
          "카드 결제 (할인 없음, 정가 기준 금액입니다.)"
        );
      }
    }

    totalEl.textContent = t("calendar.total.format", "{n}박 · 총 {amt}")
      .replace("{n}", String(nights))
      .replace("{amt}", money(finalAmount));

    // 저장용 데이터
    totalEl.dataset.baseAmount = String(baseSum);
    totalEl.dataset.discountAmount = String(discount);
    totalEl.dataset.finalAmount = String(finalAmount);
    totalEl.dataset.paymentMethod = method;
    totalEl.dataset.nights = String(nights);
  }

  // ===============================
  //  총 금액 계산 (시즌 가격 + 결제방식 반영)
  // ===============================
  function updateTotal() {
    if (!totalEl) return;

    if (!selectedStart || !selectedEnd) {
      totalEl.textContent = t("calendar.total.hint", "날짜를 선택하면 총 금액이 표시됩니다.");
      return;
    }

    if (typeof window.stayGetSeason !== "function") {
      totalEl.textContent = t(
        "calendar.total.noSeason",
        "시즌 정보가 없어 금액 계산이 불가능합니다."
      );
      return;
    }

    let cur = new Date(selectedStart.getTime());
    const end = new Date(selectedEnd.getTime());
    let nights = 0;
    let sum = 0;

    while (cur < end) {
      const ds = ymdFromDate(cur);
      const season = window.stayGetSeason(roomKey, ds);
      if (season && season.price) sum += season.price;
      nights++;
      cur.setDate(cur.getDate() + 1);
    }

    if (nights <= 0) {
      totalEl.textContent = t("calendar.total.min1", "최소 1박 이상 선택해주세요.");
      return;
    }

    applyPaymentAndRender(nights, sum);
  }

  // 달력 렌더링
  function render() {
    const year = current.getFullYear();
    const month = current.getMonth();

    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const firstWeekday = first.getDay();

    const title = `${year}.${String(month + 1).padStart(2, "0")}`;

    // 요일 헤더 (KO/EN)
    const weekdays = (t("calendar.weekdays", "일,월,화,수,목,금,토") || "")
      .split(",")
      .map((s) => s.trim());

    let html = `
      <div class="room-cal-header">
        <button class="room-cal-nav-btn" data-dir="-1" aria-label="${t("calendar.nav.prev", "이전 달")}">‹</button>
        <div>${title}</div>
        <button class="room-cal-nav-btn" data-dir="1" aria-label="${t("calendar.nav.next", "다음 달")}">›</button>
      </div>
      <div class="room-cal-weekdays">
        ${weekdays.map((w) => `<div>${w}</div>`).join("")}
      </div>
      <div class="room-cal-grid">
    `;

    // 앞쪽 빈 칸
    for (let i = 0; i < firstWeekday; i++) {
      html += `<div class="room-cal-day room-cal-day-disabled"></div>`;
    }

    // 실제 날짜
    for (let d = 1; d <= last.getDate(); d++) {
      const dateObj = new Date(year, month, d);
      const dateStr = ymdFromParts(year, month, d);

      const isBooked = bookedSet.has(dateStr);
      const isPast = isPastDateStr(dateStr); // ✅ 추가된 기능

      const season =
        typeof window.stayGetSeason === "function"
          ? window.stayGetSeason(roomKey, dateStr)
          : null;

      let classes = ["room-cal-day"];
      let priceText = "";

      if (isBooked) classes.push("room-cal-day-booked");
      else classes.push("room-cal-day-available");

      // ✅ 과거 날짜 표시용 클래스 (클릭은 아래에서 막음)
      if (isPast) classes.push("room-cal-day-past");

      // 선택 구간
      if (selectedStart && selectedEnd && dateObj >= selectedStart && dateObj < selectedEnd) {
        classes.push("room-cal-day-selected");
      }

      if (season && season.price) priceText = money(season.price);

      html += `
        <div class="${classes.join(" ")}" data-date="${dateStr}">
          <div class="room-cal-date">${d}</div>
          <div class="room-cal-price">${priceText}</div>
        </div>
      `;
    }

    html += `</div>`;
    container.innerHTML = html;

    // 월 이동 버튼
    container.querySelectorAll(".room-cal-nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dir = parseInt(btn.dataset.dir, 10);
        current = new Date(current.getFullYear(), current.getMonth() + dir, 1);
        render();
      });
    });

    // 날짜 클릭
    container.querySelectorAll(".room-cal-day[data-date]").forEach((cell) => {
      cell.addEventListener("click", () => {
        const ds = cell.dataset.date;

        // 예약된 날짜는 선택 불가
        if (bookedSet.has(ds)) return;

        // ✅ 과거 날짜는 선택 불가
        if (isPastDateStr(ds)) return;

        const clicked = new Date(ds);

        // 시작 새로 잡기
        if (!selectedStart || (selectedStart && selectedEnd)) {
          selectedStart = clicked;
          selectedEnd = null;
        }
        // 뒤로 선택하면 스왑
        else if (clicked < selectedStart) {
          selectedEnd = selectedStart;
          selectedStart = clicked;
        }
        // 정상 범위 선택
        else {
          selectedEnd = clicked;
        }

        // input 반영
        if (checkinInput) checkinInput.value = ymdFromDate(selectedStart);
        if (checkoutInput) checkoutInput.value = selectedEnd ? ymdFromDate(selectedEnd) : "";

        // dataset 저장 (booking.js 등에서 활용)
        if (totalEl) {
          totalEl.dataset.checkin = ymdFromDate(selectedStart);
          totalEl.dataset.checkout = selectedEnd ? ymdFromDate(selectedEnd) : "";
        }

        updateTotal();
        render();
      });
    });

    updateTotal();
  }

  // 결제 방법 라디오 변경 시 재계산
  if (payMethodName) {
    const radios = document.querySelectorAll(`input[name="${payMethodName}"]`);
    radios.forEach((r) => {
      r.addEventListener("change", () => {
        if (selectedStart && selectedEnd) updateTotal();
      });
    });
  }

  render();
}

// ===============================
// 초기화 (중복 DOMContentLoaded 제거)
// ===============================
window.addEventListener("DOMContentLoaded", async () => {
  try {
    // 금등
    const geumIcsBooked = await loadBookedDatesFromICS(GEUM_ICS_URLS);
    const geumManual = getManualBlock("geum");
    const geumBooked = [...(geumIcsBooked || []), ...(geumManual || [])];

    window.geumBookedDates = geumBooked;
    console.log("GEUM BOOKED (ICS + ADMIN)", geumBooked);

    initRoomCalendar({
      containerId: "geum-calendar",
      checkinId: "geumdeung-checkin",
      checkoutId: "geumdeung-checkout",
      totalElementId: "geum-total",
      bookedDates: geumBooked,
      roomKey: "geum",
      payMethodName: "geum-pay-method",
      discountLineId: "geum-discount-line",
    });

    // 저지
    const jeojiIcsBooked = await loadBookedDatesFromICS(JEOJI_ICS_URLS);
    const jeojiManual = getManualBlock("jeoji");
    const jeojiBooked = [...(jeojiIcsBooked || []), ...(jeojiManual || [])];

    window.jeojiBookedDates = jeojiBooked;
    console.log("JEOJI BOOKED (ICS + ADMIN)", jeojiBooked);

    initRoomCalendar({
      containerId: "jeoji-calendar",
      checkinId: "jeoji-checkin",
      checkoutId: "jeoji-checkout",
      totalElementId: "jeoji-total",
      bookedDates: jeojiBooked,
      roomKey: "jeoji",
      payMethodName: "jeoji-pay-method",
      discountLineId: "jeoji-discount-line",
    });
  } catch (e) {
    console.error("calendar init error:", e);
  }
});

// (네가 쓰던 유틸 그대로 유지)
function setSelectedDatesToDataset(prefix, checkin, checkout) {
  const totalEl = document.getElementById(`${prefix}-total`);
  if (!totalEl) return;

  totalEl.dataset.checkin = checkin || "";
  totalEl.dataset.checkout = checkout || "";

  console.log(`[${prefix}] selected:`, checkin, checkout);
}
