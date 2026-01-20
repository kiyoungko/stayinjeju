/* ======================================================
   script.js (ULTIMATE STABLE)
   - Guest modal 숫자(텍스트 노드 포함) 무조건 갱신
   - Guests summary / select / window.__GUESTS__ 동기화
   - Reserve 버튼: capture로 강제 실행 + 충돌 차단
   - Popup 차단이면 same-tab fallback
====================================================== */

/* ===============================
   i18n helper
=============================== */
function t(key, fallback = "") {
  try {
    if (window.I18N && typeof window.I18N.t === "function") return window.I18N.t(key);
  } catch (e) {}
  return fallback || key;
}

function getLang() {
  return (window.I18N && window.I18N.lang) ? window.I18N.lang : (localStorage.getItem("siteLang") || "ko");
}

/* ===============================
   Checkout popup
=============================== */
function openCheckoutPopup(url) {
  const W = 480;
  const H = 450;
  const left = Math.max(0, Math.floor((window.screen.width - W) / 2));
  const top = Math.max(0, Math.floor((window.screen.height - H) / 2));

  const popup = window.open(
    url,
    "reservePopup",
    `width=${W},height=${H},left=${left},top=${top},resizable=yes,scrollbars=yes`
  );

  if (!popup) {
    window.location.href = url; // 팝업 차단이면 같은 탭
    return;
  }
  try { popup.focus(); } catch (e) {}
}

/* ===============================
   Guests text
=============================== */
function buildGuestsText(adults, children, infants) {
  const lang = getLang();
  if (String(lang).toLowerCase() === "en") {
    let txt = `${adults} Adult${adults === 1 ? "" : "s"}`;
    if (children) txt += ` · ${children} Child${children === 1 ? "" : "ren"}`;
    if (infants) txt += ` · ${infants} Infant${infants === 1 ? "" : "s"}`;
    return txt;
  } else {
    let txt = `성인 ${adults}명`;
    if (children) txt += ` · 아동 ${children}명`;
    if (infants) txt += ` · 유아 ${infants}명`;
    return txt;
  }
}

function setSelectValue(sel, value) {
  if (!sel) return;
  const v = String(value);

  // 옵션 없으면 생성
  if (!Array.from(sel.options).some((o) => String(o.value) === v)) {
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = v;
    sel.appendChild(opt);
  }
  sel.value = v;

  // 기존 가격 계산 로직 트리거
  sel.dispatchEvent(new Event("change", { bubbles: true }));
}

function saveGuestsGlobal(adults, children, infants) {
  const total = adults + children + infants; // 유아 포함 정책
  const summaryText = buildGuestsText(adults, children, infants);

  window.__GUESTS__ = {
    adults,
    children,
    infants,
    total,
    summaryText,
  };
}

/* ======================================================
   Guest Modal (텍스트 노드까지 갱신)
====================================================== */
function setupGuestModalUltimate() {
  const modal = document.getElementById("guest-modal");
  const openBtn = document.getElementById("guest-open-btn");
  if (!modal || !openBtn) return;

  const closeBtn = document.getElementById("guest-close-btn");
  const doneBtn = document.getElementById("guest-done-btn");
  const summaryEl = document.getElementById("guest-summary");

  let adults = 1, children = 0, infants = 0;

  // ✅ 핵심: plus/minus 버튼을 기준으로 같은 "컨트롤 줄"을 잡고
  // 그 안에서 "숫자"를 찾되, element 뿐 아니라 TEXT NODE도 교체한다.
  function findRowByType(type) {
    const plus = modal.querySelector(`.plus[data-type="${type}"]`);
    const minus = modal.querySelector(`.minus[data-type="${type}"]`);
    const anchor = plus || minus;
    if (!anchor) return null;

    // 가장 가까운 공통 컨테이너 추정 (여러 케이스 커버)
    return (
      anchor.closest(".guest-row") ||
      anchor.closest(".guest-item") ||
      anchor.closest(".row") ||
      anchor.closest("li") ||
      anchor.parentElement
    );
  }

  function setNumberInsideRow(row, value) {
    if (!row) return false;

    // 1) element 중 숫자만 있는 span/div/p/strong을 먼저 교체
    const candidates = Array.from(row.querySelectorAll("span, div, p, strong"));
    for (const el of candidates) {
      const txt = (el.textContent || "").trim();
      if (/^\d+$/.test(txt)) {
        el.textContent = String(value);
        return true;
      }
    }

    // 2) children 중에서 TEXT NODE가 숫자인 경우 교체
    // (예: <div class="controls"> <button>-</button> 1 <button>+</button> </div>)
    for (const node of Array.from(row.childNodes)) {
      if (node.nodeType === Node.TEXT_NODE) {
        const txt = (node.textContent || "").trim();
        if (/^\d+$/.test(txt)) {
          node.textContent = " " + String(value) + " ";
          return true;
        }
      }
    }

    // 3) 버튼의 형제들을 훑어서 숫자 요소/텍스트 노드 교체
    const plus = row.querySelector(".plus");
    if (plus) {
      let prev = plus.previousSibling;
      while (prev) {
        if (prev.nodeType === Node.TEXT_NODE) {
          const txt = (prev.textContent || "").trim();
          if (/^\d+$/.test(txt)) {
            prev.textContent = " " + String(value) + " ";
            return true;
          }
        } else if (prev.nodeType === Node.ELEMENT_NODE) {
          const txt = (prev.textContent || "").trim();
          if (/^\d+$/.test(txt)) {
            prev.textContent = String(value);
            return true;
          }
        }
        prev = prev.previousSibling;
      }
    }

    const minus = row.querySelector(".minus");
    if (minus) {
      let next = minus.nextSibling;
      while (next) {
        if (next.nodeType === Node.TEXT_NODE) {
          const txt = (next.textContent || "").trim();
          if (/^\d+$/.test(txt)) {
            next.textContent = " " + String(value) + " ";
            return true;
          }
        } else if (next.nodeType === Node.ELEMENT_NODE) {
          const txt = (next.textContent || "").trim();
          if (/^\d+$/.test(txt)) {
            next.textContent = String(value);
            return true;
          }
        }
        next = next.nextSibling;
      }
    }

    return false;
  }

  function render() {
    // 모달 숫자 3줄 강제 업데이트
    setNumberInsideRow(findRowByType("adult"), adults);
    setNumberInsideRow(findRowByType("child"), children);
    setNumberInsideRow(findRowByType("infant"), infants);

    // 요약 표시
    const summaryText = buildGuestsText(adults, children, infants);
    if (summaryEl) summaryEl.textContent = summaryText;

    // select 동기화 (가격 계산 트리거)
    const total = adults + children + infants;
    setSelectValue(document.getElementById("geumdeung-guests"), total);
    setSelectValue(document.getElementById("jeoji-guests"), total);

    // 전역 저장(예약하기에서 사용)
    saveGuestsGlobal(adults, children, infants);
  }

  function open() {
    modal.style.display = "flex";
    render();
  }
  function close() {
    modal.style.display = "none";
    render();
  }

  // 중복 바인딩 방지
  if (!openBtn.dataset.bound) {
    openBtn.dataset.bound = "1";
    openBtn.addEventListener("click", open);
  }
  if (closeBtn && !closeBtn.dataset.bound) {
    closeBtn.dataset.bound = "1";
    closeBtn.addEventListener("click", close);
  }
  if (doneBtn && !doneBtn.dataset.bound) {
    doneBtn.dataset.bound = "1";
    doneBtn.addEventListener("click", close);
  }

  // plus/minus 클릭
  modal.querySelectorAll(".plus").forEach((btn) => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = "1";
    btn.addEventListener("click", () => {
      const type = btn.dataset.type;
      if (type === "adult") adults++;
      if (type === "child") children++;
      if (type === "infant") infants++;
      render();
    });
  });

  modal.querySelectorAll(".minus").forEach((btn) => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = "1";
    btn.addEventListener("click", () => {
      const type = btn.dataset.type;
      if (type === "adult" && adults > 1) adults--;
      if (type === "child" && children > 0) children--;
      if (type === "infant" && infants > 0) infants--;
      render();
    });
  });

  // 초기 1회
  render();
}

/* ======================================================
   Reserve button (CAPTURE 강제 실행)
====================================================== */
function getGuestsPayload(selectId) {
  if (window.__GUESTS__ && window.__GUESTS__.total != null) {
    return {
      guests: String(window.__GUESTS__.total),
      guestsText: String(window.__GUESTS__.summaryText || ""),
    };
  }
  const sel = document.getElementById(selectId);
  const val = sel && sel.value ? String(sel.value) : "1";
  return { guests: val, guestsText: "" };
}

function setupReserveCaptureUltimate() {
  if (window.__RESERVE_CAPTURE_BOUND__) return;
  window.__RESERVE_CAPTURE_BOUND__ = true;

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("#geum-main-reserve-btn, #jeoji-main-reserve-btn");
    if (!btn) return;

    // 충돌 차단
    e.preventDefault();
    e.stopPropagation();
    if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();

    const isGeum = btn.id === "geum-main-reserve-btn";
    const roomCode = isGeum ? "geumdeung" : "jeoji";

    const checkin = document.getElementById(isGeum ? "geumdeung-checkin" : "jeoji-checkin")?.value || "";
    const checkout = document.getElementById(isGeum ? "geumdeung-checkout" : "jeoji-checkout")?.value || "";
    if (!checkin || !checkout) return;

    const totalId = isGeum ? "geum-total" : "jeoji-total";
    const total = document.getElementById(totalId)?.textContent?.replace(/\s+/g, " ").trim() || "";

    // availability.js 검증(있으면 사용)
    if (typeof window.validateBeforeCheckout === "function") {
      const v = window.validateBeforeCheckout(roomCode, checkin, checkout, total);
      if (!v.ok) {
        if (v.reason === "booked") alert("해당 기간에는 이미 다른 예약이 있어 예약할 수 없습니다.");
        if (v.reason === "total_not_ready") alert("총 금액이 아직 계산되지 않았습니다. 날짜를 다시 선택해주세요.");
        return;
      }
    }

    const g = getGuestsPayload(isGeum ? "geumdeung-guests" : "jeoji-guests");

    const roomLabel = isGeum
      ? t("stay.geum.label", "금등첨화 · Better than good")
      : t("stay.jeoji.label", "저지맨션 · Jeoji mansion");

    const params = new URLSearchParams({
      room: roomCode,
      roomLabel,
      checkin,
      checkout,
      guests: g.guests,
      guestsText: g.guestsText,
      total,
    });

    openCheckoutPopup("checkout.html?" + params.toString());
  }, true); // ✅ capture=true
}

/* ======================================================
   DOM Ready
====================================================== */
document.addEventListener("DOMContentLoaded", () => {
  setupGuestModalUltimate();
  setupReserveCaptureUltimate();
});
