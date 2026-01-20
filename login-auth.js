// login-auth.js (i18n 적용 버전)
// - 기존 로직 그대로 + alert/모달 타이틀/서브타이틀 문구를 i18n-data.js에서 가져오도록 변경
// - i18n-data.js에서 window.I18N.t(key) 제공한다고 가정

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.0.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "https://www.gstatic.com/firebasejs/10.0.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
} from "https://www.gstatic.com/firebasejs/10.0.0/firebase-firestore.js";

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
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// ===============================
// i18n helper
// ===============================
function tt(key, fallback = "") {
  try {
    if (window.I18N && typeof window.I18N.t === "function") return window.I18N.t(key);
  } catch (e) {}
  return fallback || key;
}

function getLang() {
  try {
    if (window.I18N && typeof window.I18N.getLang === "function") return window.I18N.getLang();
  } catch (e) {}
  return localStorage.getItem("lang") || document.documentElement.lang || "ko";
}

// ===============================
//  Email 모달 + 로그인/회원가입 로직
// ===============================
function setupEmailModalAndAuth() {
  const modal = document.getElementById("email-modal");
  if (!modal) return;

  const loginLink = document.querySelector('.login-link[data-i18n="login.email"]');
  const signupLink = document.querySelector('.login-link[data-i18n="login.signup"]');

  const loginForm = document.getElementById("email-login-form");
  const signupForm = document.getElementById("email-signup-form");
  const titleEl = document.getElementById("email-modal-title");
  const subtitleEl = document.getElementById("email-modal-subtitle");
  const closeBtn = modal.querySelector(".email-modal-close");
  const backdrop = modal.querySelector(".email-modal-backdrop");
  const switchToSignup = modal.querySelector('[data-switch="signup"]');
  const switchToLogin = modal.querySelector('[data-switch="login"]');

  // ----- 모달 열고 닫기 -----
  function openModal(mode) {
    modal.classList.add("is-open");

    if (mode === "signup") {
      loginForm?.classList.remove("is-active");
      signupForm?.classList.add("is-active");

      // ✅ i18n 문구
      if (titleEl) titleEl.textContent = tt("login.modal.title.signup", "Create an account");
      if (subtitleEl) subtitleEl.textContent = tt("login.modal.subtitle.signup", "Sign up to manage reservations.");
    } else {
      signupForm?.classList.remove("is-active");
      loginForm?.classList.add("is-active");

      // ✅ i18n 문구
      if (titleEl) titleEl.textContent = tt("login.modal.title.login", "Login with Email");
      if (subtitleEl) subtitleEl.textContent = tt("login.modal.subtitle.login", "Sign in to manage reservations.");
    }
  }

  function closeModal() {
    modal.classList.remove("is-open");
  }

  loginLink?.addEventListener("click", (e) => {
    e.preventDefault();
    openModal("login");
  });

  signupLink?.addEventListener("click", (e) => {
    e.preventDefault();
    openModal("signup");
  });

  switchToSignup?.addEventListener("click", (e) => {
    e.preventDefault();
    openModal("signup");
  });

  switchToLogin?.addEventListener("click", (e) => {
    e.preventDefault();
    openModal("login");
  });

  closeBtn?.addEventListener("click", closeModal);
  backdrop?.addEventListener("click", closeModal);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  // ===============================
  //  이메일 로그인
  // ===============================
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const email = document.getElementById("login-email")?.value?.trim() || "";
      const password = document.getElementById("login-password")?.value?.trim() || "";

      if (!email || !password) {
        alert(tt("auth.alert.missingEmailPass", "이메일과 비밀번호를 모두 입력해주세요."));
        return;
      }

      signInWithEmailAndPassword(auth, email, password)
        .then(() => {
          alert(tt("auth.alert.loginSuccess", "로그인되었습니다."));
          window.location.href = "index.html";
        })
        .catch((error) => {
          console.error(error);
          if (error.code === "auth/user-not-found") {
            alert(
              tt(
                "auth.alert.userNotFound",
                "해당 이메일로 가입된 계정이 없습니다. 'Sign up'을 먼저 진행해주세요."
              )
            );
          } else if (error.code === "auth/wrong-password") {
            alert(tt("auth.alert.wrongPassword", "비밀번호가 올바르지 않습니다."));
          } else {
            const msg =
              tt("auth.alert.loginError", "로그인 중 오류가 발생했습니다: ") + (error.message || "");
            alert(msg);
          }
        });
    });
  }

  // ===============================
  //  이메일 회원가입 + 마케팅 동의 저장
  // ===============================
  if (signupForm) {
    signupForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const email = document.getElementById("signup-email")?.value?.trim() || "";
      const password = document.getElementById("signup-password")?.value?.trim() || "";
      const confirm = document.getElementById("signup-password-confirm")?.value?.trim() || "";
      const marketing = document.getElementById("signup-marketing")?.checked || false;

      if (!email || !password || !confirm) {
        alert(tt("auth.alert.fillAll", "모든 필드를 입력해주세요."));
        return;
      }
      if (password.length < 6) {
        alert(tt("auth.alert.passwordMin", "비밀번호는 6자 이상이어야 합니다."));
        return;
      }
      if (password !== confirm) {
        alert(tt("auth.alert.passwordMismatch", "비밀번호가 서로 다릅니다."));
        return;
      }

      createUserWithEmailAndPassword(auth, email, password)
        .then(async (cred) => {
          try {
            await setDoc(doc(db, "users", cred.user.uid), {
              email,
              marketing,
              createdAt: new Date().toISOString(),
              lang: getLang(), // ✅ 사용 언어도 저장(원치 않으면 지워도 됨)
            });
          } catch (err) {
            console.error("Firestore 저장 오류:", err);
          }

          alert(tt("auth.alert.signupSuccess", "회원가입이 완료되었습니다. 자동으로 로그인됩니다."));
          window.location.href = "index.html";
        })
        .catch((error) => {
          console.error(error);
          if (error.code === "auth/email-already-in-use") {
            alert(
              tt(
                "auth.alert.emailInUse",
                "이미 가입된 이메일입니다. 'Login with Email'로 로그인해주세요."
              )
            );
          } else {
            const msg =
              tt("auth.alert.signupError", "회원가입 중 오류가 발생했습니다: ") + (error.message || "");
            alert(msg);
          }
        });
    });
  }
}

// ===============================
//  DOM 로드 후 실행
// ===============================
document.addEventListener("DOMContentLoaded", () => {
  setupEmailModalAndAuth();

  // Google 로그인 버튼
  const googleBtn = document.querySelector(".btn-social.google");
  if (googleBtn) {
    googleBtn.addEventListener("click", (e) => {
      e.preventDefault();
      signInWithPopup(auth, googleProvider)
        .then(() => {
          alert(tt("auth.alert.googleSuccess", "Google 로그인 성공!"));
          window.location.href = "index.html";
        })
        .catch((err) => {
          console.error(err);
          alert(tt("auth.alert.googleError", "로그인 오류: ") + (err.message || ""));
        });
    });
  }
});
