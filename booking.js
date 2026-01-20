// booking.js (stable v5)
// - 예약버튼 클릭을 강제로 캡처해서 항상 동작
// - room-calendar.js가 totalEl.dataset에 넣어둔 날짜/금액을 읽어 BookingState 저장
// - checkout.html 팝업 열기 (막히면 탭 이동)
// 요구: booking-state.js 먼저 로드되어 있어야 함

(() => {
  // 페이지별 예약 버튼 id (둘 중 존재하는 것만 동작)
  const RESERVE_IDS = ["geum-main-reserve-btn", "jeoji-main-reserve-btn"];
  const RESERVE_CLASS = "booking-button";

  // total 영역 id
  const TOTAL_IDS = {
    geum: "geum-total",
    jeoji: "jeoji-total",
  };

  // 결제 라디오 name
  const PAY_RADIO_NAME = {
    geum: "geum-pay-method",
    jeoji: "jeoji-pay-method",
  };

  function getLang() {
    return (localStorage.getItem("siteLang") || "ko").toLowerCase();
  }

  function prettyRoom(roomKey) {
    const lang = getLang();
    if (roomKey === "geum") return lang === "en" ? "Geumdeungcheomhwa" : "금등첨화";
    if (roomKey === "jeoji") return lang === "en" ? "Jeoji Mansion" : "저지맨션";
    return roomKey;
  }

  // 현재 페이지가 geum인지 jeoji인지 판단 + totalEl 가져오기
  function getRoomContextFromPage() {
    const geumTotal = document.getElementById(TOTAL_IDS.geum);
    if (geumTotal) return { roomKey: "geum", totalEl: geumTotal };

    const jeojiTotal = document.getElementById(TOTAL_IDS.jeoji);
    if (jeojiTotal) return { roomKey: "jeoji", totalEl: jeojiTotal };

    return null;
  }

  function hasDates(ctx) {
    const ds = ctx?.totalEl?.dataset || {};
    return Boolean(ds.checkin && ds.checkout);
  }

  function getSelectedPaymentMethod(roomKey) {
    const name = PAY_RADIO_NAME[roomKey];
    if (!name) return "card";
    const radio = document.querySelector(`input[name="${name}"]:checked`);
    return (radio && radio.value) ? radio.value : "card"; // "card" | "bank"
  }

  // room-calendar.js가 dataset에 저장한 금액 우선 사용
  function readAmountsFromDataset(ctx) {
    const ds = ctx.totalEl?.dataset || {};
    // 여러 버전 호환: baseAmount / finalAmount / final
    const baseAmount =
      Number(ds.baseAmount || 0) ||
      Number(ds.finalAmount || 0) ||
      Number(ds.final || 0) ||
      0;

    // 할인/최종이 이미 계산되어 있으면 가져오고, 아니면 booking-state가 계산하도록 base만 저장
    const finalAmount = Number(ds.finalAmount || ds.final || 0) || 0;
    const discountAmount = Number(ds.discountAmount || 0) || 0;

    return { baseAmount, finalAmount, discountAmount };
  }

  // 인원 표시: BookingState에 helper가 없을 수도 있으니 안전하게 처리
  function getGuestsSummaryText() {
    const lang = getLang();
    try {
      // booking-state.js가 guestsText()를 제공한다면 사용
      if (window.BookingState && typeof BookingState.guestsText === "function") {
        return BookingState.guestsText(lang);
      }
      // 아니면 현재 state에서 계산
      const st = window.BookingState ? BookingState.get() : null;
      const g = st?.guests || { adult: 1, child: 0, infant: 0 };
      const total = (g.adult || 0) + (g.child || 0) + (g.infant || 0);
      return lang === "en" ? `${total} Guest${total === 1 ? "" : "s"}` : `${total}명`;
    } catch {
      return lang === "en" ? "1 Guest" : "1명";
    }
  }

  function openCheckoutPopupOrRedirect(url) {
    const w = 560;
    const h = 740;
    const screenW = window.screen.availWidth || window.screen.width;
    const screenH = window.screen.availHeight || window.screen.height;
    const left = Math.max(0, Math.floor((screenW - w) / 2));
    const top = Math.max(0, Math.floor((screenH - h) / 2));

    const features =
      `popup=yes,width=${w},height=${h},left=${left},top=${top},` +
      `resizable=no,scrollbars=yes`;

    const name = "checkout_" + Date.now();
    const win = window.open("about:blank", name, features);

    if (!win) {
      // 팝업 차단이면 탭 이동
      window.location.href = url;
      return;
    }

    win.location.href = url;
    try { win.focus(); } catch {}
  }

  // 클릭 이벤트에서 실제 예약버튼을 찾아내는 안정 로직
  function findReserveElementFromEvent(e) {
    const path = (typeof e.composedPath === "function") ? e.composedPath() : [];
    for (const node of path) {
      if (!node || !node.getAttribute) continue;

      const id = node.getAttribute("id");
      if (id && RESERVE_IDS.includes(id)) return node;

      const cls = (node.getAttribute("class") || "");
      if (cls.split(/\s+/).includes(RESERVE_CLASS)) return node;
    }

    const t = e.target;
    if (t && t.closest) {
      for (const rid of RESERVE_IDS) {
        const el = t.closest(`#${rid}`);
        if (el) return el;
      }
      const el2 = t.closest(`.${RESERVE_CLASS}`);
      if (el2) return el2;
    }
    return null;
  }

  function handleReserve(e, source) {
    const reserveEl = findReserveElementFromEvent(e);
    if (!reserveEl) return;

    // 강하게 가로채기 (다른 script.js가 방해해도 동작)
    e.preventDefault();
    e.stopPropagation();
    if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();

    const lang = getLang();
    const ctx = getRoomContextFromPage();

    if (!ctx) {
      alert(lang === "en" ? "Room context not found." : "객실 정보를 찾지 못했어요.");
      return;
    }

    if (!hasDates(ctx)) {
      alert(lang === "en"
        ? "Please select check-in and check-out dates first."
        : "체크인/체크아웃 날짜를 먼저 선택해주세요.");
      return;
    }

    if (!window.BookingState || typeof BookingState.set !== "function") {
      alert(lang === "en"
        ? "BookingState not loaded. Check script order."
        : "BookingState가 로드되지 않았어요. script 순서를 확인해주세요.");
      return;
    }

    const ds = ctx.totalEl.dataset || {};
    const checkin = ds.checkin;
    const checkout = ds.checkout;

    const paymentMethod = getSelectedPaymentMethod(ctx.roomKey); // card/bank
    const { baseAmount, finalAmount, discountAmount } = readAmountsFromDataset(ctx);

    // ✅ checkout.html은 BookingState를 읽으므로 여기서 반드시 저장
    BookingState.set({
      room: ctx.roomKey,                 // "geum" | "jeoji"
      roomLabel: prettyRoom(ctx.roomKey),
      checkin,
      checkout,
      guestsText: getGuestsSummaryText(),
      paymentMethod,
      // 정책: 카드/계좌 모두 15%라면 booking-state.js의 discountRate(0.15)로 계산됨
      baseAmount: baseAmount || 0,
      // 아래 값들은 dataset에 이미 계산된 값이 있을 때만 참고용으로 넣음 (없으면 state가 재계산)
      ...(finalAmount ? { finalAmount } : {}),
      ...(discountAmount ? { discountAmount } : {}),
    });

    // checkout.html은 BookingState를 보므로, url은 단순히 checkout.html이면 충분
    const url = "checkout.html";
    console.log(`[booking.js] reserve -> checkout (${source})`, {
      room: ctx.roomKey,
      checkin,
      checkout,
      paymentMethod,
      baseAmount,
    });

    openCheckoutPopupOrRedirect(url);
  }

  function bindDirectButtonHandlers() {
    for (const rid of RESERVE_IDS) {
      const btn = document.getElementById(rid);
      if (!btn) continue;

      // 캡처 단계로 먼저 잡기
      btn.addEventListener("click", (e) => handleReserve(e, `direct#${rid}:click`), true);
      btn.addEventListener("pointerdown", (e) => handleReserve(e, `direct#${rid}:pointerdown`), true);

      // 혹시 inline onclick이 있더라도 덮어쓰기 (보험)
      btn.onclick = (e) => handleReserve(e, `onclick#${rid}`);
      console.log("[booking.js] bound:", rid);
    }
  }

  function watchDomForRebind() {
    // script.js 등이 DOM을 다시 그리면 버튼 이벤트가 날아갈 수 있어서 재바인딩
    const mo = new MutationObserver(() => bindDirectButtonHandlers());
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }

  document.addEventListener("DOMContentLoaded", () => {
    console.log("[booking.js] loaded ✅");

    // 문서 전체 캡처 (가장 강함)
    document.addEventListener("pointerdown", (e) => handleReserve(e, "document:pointerdown"), true);
    document.addEventListener("click", (e) => handleReserve(e, "document:click"), true);

    // 버튼 직접 바인딩 (추가 보험)
    bindDirectButtonHandlers();

    // DOM 변경에도 살아남기
    watchDomForRebind();
  });
})();
