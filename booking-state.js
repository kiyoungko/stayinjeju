// booking-state.js
(function () {
  const KEY = "booking_state_v1";

  const DEFAULTS = {
    minAdult: 1,
    maxGuests: 8,
  };

  const DEFAULT = {
    room: "",
    roomLabel: "",
    checkin: "",
    checkout: "",
    guests: { adult: 1, child: 0, infant: 0 },
    guestsText: "",
    paymentMethod: "card",
    baseAmount: 0,
    discountRate: 0.15,
    discountAmount: 0,
    finalAmount: 0,
    currency: "KRW",
    orderId: ""
  };

  const subs = new Set();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { ...DEFAULT, guests: { ...DEFAULT.guests } };
      const obj = JSON.parse(raw);
      const merged = { ...DEFAULT, ...(obj || {}) };
      merged.guests = { ...DEFAULT.guests, ...(merged.guests || {}) };
      // adult 최소 1 보정
      if (!merged.guests.adult || merged.guests.adult < DEFAULTS.minAdult) merged.guests.adult = DEFAULTS.minAdult;
      return merged;
    } catch {
      return { ...DEFAULT, guests: { ...DEFAULT.guests } };
    }
  }

  function save(state) {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  function notify() {
    const st = api.get();
    subs.forEach((fn) => {
      try { fn(st.guests, st); } catch (e) {}
    });
  }

  function makeOrderId() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const ymd = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
    const hms = `${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
    const rand = Math.random().toString(16).slice(2, 6).toUpperCase();
    return `${ymd}-${hms}-${rand}`;
  }

  function calcAmounts(state) {
    const base = Number(state.baseAmount || 0);
    const rate = Number(state.discountRate ?? 0.15);
    const discount = Math.round(base * rate);
    const finalAmount = base - discount;
    return { baseAmount: base, discountAmount: discount, finalAmount };
  }

  function totalGuests(st = api.get()) {
    const g = st.guests || {};
    return (Number(g.adult || 0) + Number(g.child || 0) + Number(g.infant || 0));
  }

  function guestsText(lang = "ko", st = api.get()) {
    const g = st.guests || {};
    const a = Number(g.adult || 0);
    const c = Number(g.child || 0);
    const i = Number(g.infant || 0);

    if (lang === "en") {
      const parts = [];
      parts.push(`${a} Adult${a === 1 ? "" : "s"}`);
      if (c) parts.push(`${c} Child${c === 1 ? "" : "ren"}`);
      if (i) parts.push(`${i} Infant${i === 1 ? "" : "s"}`);
      return parts.join(", ");
    } else {
      const parts = [];
      parts.push(`성인 ${a}명`);
      if (c) parts.push(`아동 ${c}명`);
      if (i) parts.push(`유아 ${i}명`);
      return parts.join(", ");
    }
  }

  function setGuests(patchGuests) {
    const st = api.get();
    const nextGuests = { ...st.guests, ...(patchGuests || {}) };

    // adult min
    if (!nextGuests.adult || nextGuests.adult < DEFAULTS.minAdult) nextGuests.adult = DEFAULTS.minAdult;

    // maxGuests (adult+child+infant)
    const t = Number(nextGuests.adult || 0) + Number(nextGuests.child || 0) + Number(nextGuests.infant || 0);
    if (t > DEFAULTS.maxGuests) return st; // 초과면 무시

    return api.set({ guests: nextGuests });
  }

  function inc(type) {
    const st = api.get();
    const g = { ...st.guests };
    g[type] = Number(g[type] || 0) + 1;
    return setGuests(g);
  }

  function dec(type) {
    const st = api.get();
    const g = { ...st.guests };
    g[type] = Number(g[type] || 0) - 1;

    if (type === "adult") {
      if (g.adult < DEFAULTS.minAdult) g.adult = DEFAULTS.minAdult;
    } else {
      if (g[type] < 0) g[type] = 0;
    }
    return setGuests(g);
  }

  const api = {
    DEFAULTS,           // ✅ booking-ui가 씀
    get() { return load(); },

    set(patch) {
      const st = load();
      const next = { ...st, ...(patch || {}) };

      if (!next.orderId) next.orderId = makeOrderId();

      // guests merge + adult min
      next.guests = { ...st.guests, ...(next.guests || {}) };
      if (!next.guests.adult || next.guests.adult < DEFAULTS.minAdult) next.guests.adult = DEFAULTS.minAdult;

      // amount recalc
      const amounts = calcAmounts(next);
      next.baseAmount = amounts.baseAmount;
      next.discountAmount = amounts.discountAmount;
      next.finalAmount = amounts.finalAmount;

      save(next);
      notify();
      return next;
    },

    clear() { localStorage.removeItem(KEY); notify(); },

    subscribe(fn) { subs.add(fn); notify(); return () => subs.delete(fn); }, // ✅ booking-ui가 씀
    inc, dec,                                              // ✅ booking-ui가 씀
    total() { return totalGuests(); },                      // ✅ booking.js가 씀
    guestsText,                                             // ✅ booking.js가 씀
    calcAmounts, makeOrderId, KEY
  };

  window.BookingState = api;
})();
