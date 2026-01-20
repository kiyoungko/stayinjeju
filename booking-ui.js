// booking-ui.js
(() => {
  function qs(sel, root = document) { return root.querySelector(sel); }
  function qsa(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

  function getLang() {
    return (localStorage.getItem("siteLang") || "ko").toLowerCase();
  }

  function openModal(modal) {
    if (!modal) return;
    modal.style.display = "flex"; // styles.css가 display:none 사용 중
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.style.display = "none";
  }

  function renderGuests(g) {
    const adultEl = document.getElementById("adult-count");
    const childEl = document.getElementById("child-count");
    const infantEl = document.getElementById("infant-count");
    if (adultEl) adultEl.textContent = String(g.adult);
    if (childEl) childEl.textContent = String(g.child);
    if (infantEl) infantEl.textContent = String(g.infant);

    // 요약 표시
    const lang = getLang();
    const summaryEl = document.getElementById("guest-summary");
    if (summaryEl) {
      // 버튼 안에서는 너무 길지 않게: 기본은 "1 Adult" 형태
      if (lang === "en") {
        summaryEl.textContent = `${g.adult + g.child + g.infant} Guest${(g.adult + g.child + g.infant) === 1 ? "" : "s"}`;
      } else {
        summaryEl.textContent = `${g.adult + g.child + g.infant}명`;
      }
    }

    // minus 버튼 비활성화 (성인 최소 1)
    qsa('.minus[data-type="adult"]').forEach((btn) => {
      btn.disabled = g.adult <= BookingState.DEFAULTS.minAdult;
    });
  }

  function initGuestUI() {
    const openBtn = document.getElementById("guest-open-btn");
    const modal = document.getElementById("guest-modal");
    const closeBtn = document.getElementById("guest-close-btn");
    const doneBtn = document.getElementById("guest-done-btn");

    if (!modal) {
      console.warn("[booking-ui] #guest-modal not found");
      return;
    }

    // 상태 구독 → 화면 갱신
    BookingState.subscribe(renderGuests);

    // ✅ 팝업 열기 (capture=true로 다른 코드가 방해해도 열리게)
    if (openBtn) {
      openBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        openModal(modal);
      }, true);
    } else {
      console.warn("[booking-ui] #guest-open-btn not found");
    }

    // 닫기 버튼
    if (closeBtn) {
      closeBtn.addEventListener("click", (e) => {
        e.preventDefault();
        closeModal(modal);
      }, true);
    }

    // Done 버튼
    if (doneBtn) {
      doneBtn.addEventListener("click", (e) => {
        e.preventDefault();
        closeModal(modal);
      }, true);
    }

    // 바깥 클릭 닫기 (모달 배경 클릭)
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal(modal);
    });

    // ESC 닫기
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal(modal);
    });

    // ✅ +/- 버튼 이벤트: 모달에 위임(버튼이 여러개라도 확실히 잡힘)
    modal.addEventListener("click", (e) => {
      const btn = e.target && e.target.closest ? e.target.closest("button") : null;
      if (!btn) return;

      const type = btn.dataset.type; // adult / child / infant
      if (!type) return;

      // plus/minus 판별
      if (btn.classList.contains("plus")) {
        e.preventDefault();
        BookingState.inc(type);
      } else if (btn.classList.contains("minus")) {
        e.preventDefault();
        BookingState.dec(type);
      }
    });
  }

  // DOM 준비되면 실행
  document.addEventListener("DOMContentLoaded", () => {
    if (!window.BookingState) {
      console.error("[booking-ui] BookingState not loaded. Check script order.");
      return;
    }
    initGuestUI();
  });
})();
