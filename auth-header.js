// auth-header.js
// 헤더 로그인 상태 + MY PAGE 표시 관리

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.0.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDIfxu0e4NnvcOrVg_f6PA1T5yUlqXdecY",
  authDomain: "geumdeungchumhwa.firebaseapp.com",
  projectId: "geumdeungchumhwa",
  storageBucket: "geumdeungchumhwa.appspot.com",
  messagingSenderId: "389956664656",
  appId: "1:389956664656:web:eb53a8d8059c17054e49ad",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

document.addEventListener("DOMContentLoaded", () => {
  // 헤더 요소들
  const loginLink  = document.querySelector(".header-right .header-login"); // LOGIN 버튼
  const userInfo   = document.getElementById("user-info");
  const userPhoto  = document.getElementById("user-photo");
  const userName   = document.getElementById("user-name");
  const logoutBtn  = document.getElementById("logoutBtn");
  const myPageLink = document.getElementById("mypage-link");

  if (!loginLink || !userInfo) return;

  // 로그인 상태 감지
  onAuthStateChanged(auth, (user) => {
    if (user) {
      // ✅ 로그인 상태
      loginLink.style.display = "none";
      userInfo.style.display  = "flex";

      if (myPageLink) {
        myPageLink.style.display = "inline-block";  // ⭐ 여기서 MY PAGE 표시
      }

      if (user.photoURL) {
        userPhoto.src = user.photoURL;
      }
      userName.textContent = user.displayName || user.email || "Guest";
    } else {
      // ✅ 로그아웃 상태
      loginLink.style.display = "inline-block";
      userInfo.style.display  = "none";

      if (myPageLink) {
        myPageLink.style.display = "none";
      }
    }
  });

  // 로그아웃
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      signOut(auth).then(() => {
        window.location.href = "login.html";
      });
    });
  }
});
