// reviews-gallery.js
document.addEventListener("DOMContentLoaded", () => {
  const gallery = document.querySelector(".review-masonry");
  const modal = document.getElementById("review-modal");

  if (!gallery || !modal) return;

  const modalImg = document.getElementById("review-modal-img");
  const backdrop = modal.querySelector(".review-modal-backdrop");

  // 이미지 클릭 → 모달 열기
  gallery.addEventListener("click", (event) => {
    const img = event.target.closest("img");
    if (!img) return;

    modalImg.src = img.getAttribute("data-full") || img.src;
    modal.classList.add("show");
  });

  function closeModal() {
    modal.classList.remove("show");
    modalImg.src = "";
  }

  // 배경이나 이미지 클릭 → 모달 닫기
  modal.addEventListener("click", (event) => {
    if (event.target === backdrop || event.target === modalImg) {
      closeModal();
    }
  });

  // ESC 키로 닫기
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("show")) {
      closeModal();
    }
  });
});
