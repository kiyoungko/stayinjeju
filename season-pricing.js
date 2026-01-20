// season-pricing.js
// ===============================
//  단순 주중/주말 기반 가격표
//  - 금등첨화: 주중 450,000 / 주말 500,000
//  - 저지맨션: 주중 170,000 / 주말 190,000
// ===============================

// 객실별 기본 요금표
const pricingTable = {
  geum: {
    weekday: 450000, // 월~목
    weekend: 500000, // 금·토
  },
  jeoji: {
    weekday: 170000, // 월~목
    weekend: 190000, // 금·토
  },
};

// 주말 여부 체크 (금=5, 토=6)
function isWeekend(dateStr) {
  const d = new Date(dateStr); // "yyyy-mm-dd"
  const day = d.getDay();      // 0=일 ~ 6=토
  return day === 5 || day === 6;
}

// room-calendar.js 에서 부르는 함수
// roomKey: "geum" | "jeoji"
// dateStr: "yyyy-mm-dd"
window.stayGetSeason = function (roomKey, dateStr) {
  const base = pricingTable[roomKey];
  if (!base) return null;

  const weekend = isWeekend(dateStr);

  return {
    price: weekend ? base.weekend : base.weekday,
  };
};
