(function () {
  function initStayMap() {
    const el = document.getElementById("stay-map");
    if (!el) return;

    const title = el.dataset.title || "STAY";
    const lat = parseFloat(el.dataset.lat || "");
    const lng = parseFloat(el.dataset.lng || "");

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      console.warn("[map] lat/lng missing. Set data-lat / data-lng.");
      return;
    }

    // 지도 생성
    const map = new naver.maps.Map(el, {
      center: new naver.maps.LatLng(lat, lng),
      zoom: 15,
      zoomControl: true,
      zoomControlOptions: { position: naver.maps.Position.LEFT_CENTER },
    });

    // 마커
    const marker = new naver.maps.Marker({
      position: new naver.maps.LatLng(lat, lng),
      map,
    });

    // 라벨(말풍선)
    const infoWindow = new naver.maps.InfoWindow({
      content: `
        <div style="
          padding:6px 10px;
          font-size:13px;
          font-weight:700;
          border-radius:10px;
          background:#111;
          color:#fff;
          box-shadow:0 10px 18px rgba(0,0,0,0.18);
          white-space:nowrap;
        ">${title}</div>
      `,
      backgroundColor: "transparent",
      borderColor: "transparent",
      borderWidth: 0,
      anchorSize: new naver.maps.Size(0, 0),
    });

    infoWindow.open(map, marker);

    // 마커 클릭 시 토글
    naver.maps.Event.addListener(marker, "click", () => {
      if (infoWindow.getMap()) infoWindow.close();
      else infoWindow.open(map, marker);
    });
  }

  // DOM + maps.js 로드 이후 실행
  window.addEventListener("load", () => {
    if (window.naver && window.naver.maps) initStayMap();
    else console.warn("[map] Naver maps.js not loaded.");
  });
})();
