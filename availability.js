// availability.js (FINAL)
// ics 예약 날짜 기반 검증만 제공 (예약 버튼 클릭 리스너 없음)

function isBooked(dateStr, bookedList) {
  if (!bookedList) return false;
  return bookedList.includes(dateStr);
}

function isRangeAvailable(checkin, checkout, bookedList) {
  if (!checkin || !checkout) return false;

  const start = new Date(checkin);
  const end = new Date(checkout);

  for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
    const y = d.getFullYear();
    const m = (d.getMonth() + 1).toString().padStart(2, "0");
    const day = d.getDate().toString().padStart(2, "0");
    const key = `${y}-${m}-${day}`;
    if (isBooked(key, bookedList)) return false;
  }
  return true;
}

// ✅ script.js가 호출할 검증 함수만 노출
window.validateBeforeCheckout = function (roomCode, checkin, checkout, totalText) {
  if (!checkin || !checkout) return { ok: false, reason: "missing_dates" };

  const bookedList =
    roomCode === "geumdeung" ? window.geumBookedDates : window.jeojiBookedDates;

  if (!isRangeAvailable(checkin, checkout, bookedList)) {
    return { ok: false, reason: "booked" };
  }

  if (!totalText || String(totalText).includes("날짜를 선택하면")) {
    return { ok: false, reason: "total_not_ready" };
  }

  return { ok: true };
};
