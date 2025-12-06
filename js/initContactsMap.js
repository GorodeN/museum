export default function initContactsMap() {
  const mapEl = document.getElementById("contacts-map");

  if (!mapEl || typeof L === "undefined") return;

  const rawMarkers = [
    [2.3364, 48.86091],
    [2.3333, 48.8602],
    [2.3397, 48.8607],
    [2.333, 48.8619],
    [2.3365, 48.8625],
  ];

  const markers = rawMarkers.map((m) => [m[1], m[0]]);
  const center = markers[0];
  const defaultZoom = 17;

  const map = L.map(mapEl, {
    center,
    zoom: defaultZoom,
    scrollWheelZoom: false,
    zoomControl: true,
    attributionControl: false,
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    tileSize: 256,
    detectRetina: false,
  }).addTo(map);

  function makePinSvg(fillColor, innerColor) {
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" width="44" height="45" aria-hidden="true" role="img">
        <g transform="translate(540 368.67) scale(10.35)">
          <circle cx="0" cy="0" r="35" fill="${fillColor}" />
        </g>
        <g transform="translate(540 820.04) scale(8.06 -7.82)">
          <polygon points="-37.43,32.41 0,-32.41 37.43,32.41" fill="${fillColor}" />
        </g>
        <g transform="translate(540 352.62) scale(4.11)">
          <circle cx="0" cy="0" r="35" fill="${innerColor}" />
        </g>
      </svg>
    `;
  }

  function createDivIcon(type) {
    const isMain = type === "main";
    const color = isMain ? "#171717" : "#757575";
    const inner = "#ffffff";

    const html = `<div class="custom-pin">${makePinSvg(color, inner)}</div>`;

    const iconWidth = 44;
    const iconHeight = 45;

    return L.divIcon({
      className: "",
      html,
      iconSize: [iconWidth, iconHeight],
      iconAnchor: [Math.round(iconWidth / 2), iconHeight],
      popupAnchor: [0, iconHeight],
    });
  }

  markers.forEach((coords, idx) => {
    const isMain = idx === 0;
    const icon = createDivIcon(isMain ? "main" : "secondary");
    const marker = L.marker(coords, { icon, keyboard: false }).addTo(map);

    marker.addTo(map);
  });

  try {
    const bounds = L.latLngBounds(markers);
    map.fitBounds(bounds.pad(0));
  } catch (e) {
    map.setView(center, defaultZoom);
  }

  const ro = new ResizeObserver(() => {
    setTimeout(() => {
      try {
        map.invalidateSize();
      } catch (e) {}
    }, 60);
  });
  ro.observe(mapEl);
}
