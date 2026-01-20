// mypage.js (i18n 적용 버전)
// - 기존 로직 유지 + 화면/confirm/alert/prompt 문구 i18n-data.js에서 가져오게 변경
// - i18n-data.js에서 window.I18N.t(key) 제공한다고 가정

import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  query,
  where,
  orderBy,
  getDocs,
  doc,
  updateDoc,
} from "https://www.gstatic.com/firebasejs/10.0.0/firebase-firestore.js";

// Firebase 설정
const firebaseConfig = {
  apiKey: "AIzaSyDIfxu0e4NnvcOrVg_f6PA1T5yUlqXdecY",
  authDomain: "geumdeungchumhwa.firebaseapp.com",
  projectId: "geumdeungchumhwa",
  storageBucket: "geumdeungchumhwa.appspot.com",
  messagingSenderId: "389956664656",
  appId: "1:389956664656:web:eb53a8d8059c17054e49ad",
};

// 이미 초기화된 앱이 있으면 재사용, 없으면 새로 초기화
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// i18n helper
function tt(key, fallback = "") {
  try {
    if (window.I18N && typeof window.I18N.t === "function") return window.I18N.t(key);
  } catch (e) {}
  return fallback || key;
}

// DOM 요소 캐싱
const userEmailEl = document.getElementById("mypage-user-email");
const reservationsBox = document.getElementById("reservations-list");
const resCountEl = document.getElementById("mypage-res-count");

// 예약 카드 HTML 생성 함수
function createReservationCard(resId, data) {
  const wrapper = document.createElement("article");
  wrapper.className = "reservation-card";
  wrapper.dataset.id = resId;

  const { stayName, stayId, checkIn, checkOut, guests, status, createdAt, updatedAt } = data;

  const statusLabel =
    status === "cancelled"
      ? tt("mypage.status.cancelled", "취소됨")
      : status === "changed"
      ? tt("mypage.status.changed", "변경됨")
      : tt("mypage.status.confirmed", "확정");

  const titleText =
    stayName ||
    (stayId === "jeoji" ? tt("stay.jeoji.name", "저지맨션") : tt("stay.geum.name", "금등첨화"));

  const guestLabel = tt("common.people", "명"); // KO: 명 / EN: guests or people (아래 i18n에서 처리)

  wrapper.innerHTML = `
    <div class="reservation-main">
      <h3 class="reservation-title">${titleText}</h3>
      <div class="reservation-meta">
        <span>${checkIn} ~ ${checkOut}</span>
        <span class="dot">·</span>
        <span>${guests || 2}${guestLabel}</span>
        <span class="dot">·</span>
        <span class="reservation-status reservation-status-${status}">
          ${statusLabel}
        </span>
      </div>
    </div>
    <div class="reservation-actions">
      <button class="reservation-btn-change">${tt("mypage.btn.change", "변경")}</button>
      <button class="reservation-btn-cancel">${tt("mypage.btn.cancel", "취소")}</button>
    </div>
    <div class="reservation-dates">
      <small>${tt("mypage.createdAt", "예약 생성")}: ${createdAt || "-"}</small>
      ${updatedAt ? `<small> / ${tt("mypage.updatedAt", "마지막 변경")}: ${updatedAt}</small>` : ""}
    </div>
  `;

  // 버튼 이벤트 연결
  const btnChange = wrapper.querySelector(".reservation-btn-change");
  const btnCancel = wrapper.querySelector(".reservation-btn-cancel");

  btnCancel.addEventListener("click", () => handleCancel(resId, data));
  btnChange.addEventListener("click", () => handleChange(resId, data));

  // 취소된 예약이면 버튼 비활성화
  if (status === "cancelled") {
    btnCancel.disabled = true;
    btnChange.disabled = true;
  }

  return wrapper;
}

// 예약 취소
async function handleCancel(resId, data) {
  const titleText =
    data.stayName ||
    (data.stayId === "jeoji" ? tt("stay.jeoji.name", "저지맨션") : tt("stay.geum.name", "금등첨화"));

  const guestLabel = tt("common.people", "명");
  const ok = confirm(
    tt("mypage.confirm.cancel.header", "이 예약을 취소하시겠습니까?") +
      "\n\n" +
      `${titleText}\n${data.checkIn} ~ ${data.checkOut} / ${data.guests || 2}${guestLabel}`
  );
  if (!ok) return;

  try {
    await updateDoc(doc(db, "reservations", resId), {
      status: "cancelled",
      updatedAt: new Date().toISOString(),
    });
    alert(tt("mypage.alert.cancelled", "예약이 취소되었습니다."));
    await reloadReservations();
  } catch (err) {
    console.error(err);
    alert(tt("mypage.alert.cancelError", "예약 취소 중 오류가 발생했습니다."));
  }
}

// 예약 변경 (prompt 버전)
async function handleChange(resId, data) {
  const newCheckIn = prompt(
    tt("mypage.prompt.newCheckIn", "새 체크인 날짜를 입력해주세요 (YYYY-MM-DD)\n현재: ") + data.checkIn,
    data.checkIn
  );
  if (!newCheckIn) return;

  const newCheckOut = prompt(
    tt("mypage.prompt.newCheckOut", "새 체크아웃 날짜를 입력해주세요 (YYYY-MM-DD)\n현재: ") + data.checkOut,
    data.checkOut
  );
  if (!newCheckOut) return;

  const currentGuests = String(data.guests || 2);
  const newGuestsStr = prompt(
    tt("mypage.prompt.newGuests", "새 인원 수를 입력해주세요\n현재: ") + currentGuests,
    currentGuests
  );
  if (!newGuestsStr) return;

  const newGuests = parseInt(newGuestsStr, 10);
  if (Number.isNaN(newGuests) || newGuests <= 0) {
    alert(tt("mypage.alert.invalidGuests", "인원 수가 올바르지 않습니다."));
    return;
  }

  try {
    await updateDoc(doc(db, "reservations", resId), {
      checkIn: newCheckIn,
      checkOut: newCheckOut,
      guests: newGuests,
      status: "changed",
      updatedAt: new Date().toISOString(),
    });
    alert(tt("mypage.alert.changed", "예약 정보가 변경되었습니다."));
    await reloadReservations();
  } catch (err) {
    console.error(err);
    alert(tt("mypage.alert.changeError", "예약 변경 중 오류가 발생했습니다."));
  }
}

// 예약 목록 다시 불러오기
async function reloadReservations() {
  const user = auth.currentUser;
  if (!user) return;

  if (!reservationsBox) return;

  reservationsBox.innerHTML = `
    <div class="reservation-empty">
      ${tt("mypage.loading", "예약 내역을 불러오는 중입니다…")}
    </div>
  `;

  try {
    const q = query(
      collection(db, "reservations"),
      where("userId", "==", user.uid),
      orderBy("checkIn", "desc")
    );

    const snapshot = await getDocs(q);

    reservationsBox.innerHTML = "";

    if (snapshot.empty) {
      reservationsBox.innerHTML = `
        <div class="reservation-empty">
          ${tt("mypage.empty", "아직 등록된 예약 내역이 없습니다.")}<br>
          ${tt("mypage.emptyHint", "금등첨화 또는 저지맨션의 페이지에서 예약을 진행해 보세요.")}
        </div>
      `;
      if (resCountEl) resCountEl.textContent = tt("mypage.count.zero", "(0건)");
      return;
    }

    let count = 0;
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const card = createReservationCard(docSnap.id, data);
      reservationsBox.appendChild(card);
      count += 1;
    });

    // KO: (3건) / EN: (3)
    if (resCountEl) {
      const tpl = tt("mypage.count.format", "({n}건)");
      resCountEl.textContent = tpl.replace("{n}", String(count));
    }
  } catch (err) {
    console.error(err);
    reservationsBox.innerHTML = `
      <div class="reservation-empty">
        ${tt("mypage.loadError", "예약 내역을 불러오는 중 오류가 발생했습니다.")}
      </div>
    `;
  }
}

// 로그인 상태 체크 후 로딩
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    alert(tt("mypage.alert.needLogin", "로그인이 필요합니다. 로그인 페이지로 이동합니다."));
    window.location.href = "login.html";
    return;
  }

  if (userEmailEl) {
    userEmailEl.textContent = user.email || tt("mypage.noEmail", "(이메일 정보 없음)");
  }

  await reloadReservations();
});
