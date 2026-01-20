// site-init.js
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    // =========================
    // 1) Language init + dropdown
    // =========================
    const langCurrent = document.getElementById("lang-current");
    const langMenu = document.getElementById("lang-menu");

    // 기본 언어
    const saved = localStorage.getItem("siteLang") || "ko";

    // applyTranslations는 script.js에 있어야 함
    if (typeof window.applyTranslations === "function") {
      window.applyTranslations(saved);
    } else if (typeof applyTranslations === "function") {
      applyTranslations(saved);
    }

    if (langCurrent) langCurrent.textContent = saved.toUpperCase() + " ▾";

    if (langCurrent && langMenu) {
      // 열고 닫기
      langCurrent.addEventListener("click", (e) => {
        e.stopPropagation();
        langMenu.style.display =
          langMenu.style.display === "block" ? "none" : "block";
      });

      // 언어 선택
      langMenu.querySelectorAll("li[data-lang]").forEach((item) => {
        item.addEventListener("click", () => {
          const code = item.getAttribute("data-lang") || "ko";
          localStorage.setItem("siteLang", code);

          langCurrent.textContent = code.toUpperCase() + " ▾";
          langMenu.style.display = "none";

          if (typeof window.applyTranslations === "function") {
            window.applyTranslations(code);
          } else if (typeof applyTranslations === "function") {
            applyTranslations(code);
          }
        });
      });

      // 바깥 클릭 시 닫기
      document.addEventListener("click", () => {
        langMenu.style.display = "none";
      });
    }

    // =========================
    // 2) Swiper (있을 때만)
    // =========================
    if (window.Swiper && document.querySelector(".main-slider")) {
      new Swiper(".main-slider", {
        loop: true,
        autoHeight: true,
        pagination: { el: ".swiper-pagination", clickable: true },
        navigation: { nextEl: ".swiper-button-next", prevEl: ".swiper-button-prev" },
      });
    }
  });
})();
