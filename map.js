import { escapeHtml } from "./ui.js?v=trip1";
import { formatDistance } from "./engine.js";

export function createMap({ onPin, onOrigin, onDetails, onCancel, route = false }) {
  const L = window.L;
  const control = id => document.getElementById((route ? "trip-" : "") + id);
  const element = control("map");
  const map = L.map(element, { zoomControl: false, scrollWheelZoom: false, minZoom: 6, maxZoom: 17 })
    .setView([7.35, 80.7], 7);

  L.control.scale({ imperial: false, maxWidth: 75 }).addTo(map);
  map.attributionControl.setPrefix(false);
  map.attributionControl.addAttribution('<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>');

  const outline = L.layerGroup().addTo(map);
  const labels = L.layerGroup().addTo(map);
  const tilesPane = map.createPane("detail-tiles");
  tilesPane.style.zIndex = "410";
  if (route) map.createPane("route-lines").style.zIndex = "420";

  fetch("./assets/outline.geojson")
    .then(response => response.ok ? response.json() : null)
    .then(data => {
      if (!data) return;
      L.geoJSON(data, { interactive: false, style: { color: "#a5c3b2", weight: 1, fillColor: "#e2ebd7", fillOpacity: 1, smoothFactor: 1.5 } }).addTo(outline);
      for (const [name, lat, lon] of [
        ["Colombo", 6.927, 79.86], ["Kandy", 7.2906, 80.6337], ["Galle", 6.032, 80.218],
        ["Ella", 6.867, 81.047], ["Jaffna", 9.661, 80.026], ["Trincomalee", 8.588, 81.215],
        ["Dambulla", 7.874, 80.651], ["Nuwara Eliya", 6.9497, 80.789],
        ["Batticaloa", 7.731, 81.674], ["Badulla", 6.989, 81.057], ["Matara", 5.9496, 80.5469],
        ["Negombo", 7.209, 79.835], ["Ratnapura", 6.6828, 80.3992], ["Kurunegala", 7.482, 80.360]
      ]) {
        L.tooltip({ permanent: true, direction: "right", offset: [3, 10], className: "outline-label" })
          .setLatLng([lat, lon]).setContent(name).addTo(labels);
      }
    }).catch(() => { /* Live tiles and markers remain usable if the overview fails to load. */ });

  let tileLoaded = false;
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    pane: "detail-tiles", maxZoom: 17,
    attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'
  }).on("tileload", () => {
    if (tileLoaded) return;
    tileLoaded = true;
    labels.remove();
  }).addTo(map);

  const markers = L.layerGroup().addTo(map);
  const pins = new Map();
  let start;
  let ranked = [];
  let active = null;
  let picking = false;
  let needsFit = true;

  function makeMarker(location, text, name, origin = false) {
    return L.marker([location.lat, location.lon], {
      icon: L.divIcon({
        html: `<span class="map-dot ${origin ? "origin-dot" : ""}">${text}</span>`,
        className: "ranked-marker", iconSize: [32, 32], iconAnchor: [16, 16], popupAnchor: [0, -16]
      }),
      alt: name, title: name, zIndexOffset: origin ? 1000 : 0
    }).addTo(markers);
  }

  function fit() {
    if (!start || !element.clientWidth) {
      needsFit = true;
      return;
    }
    needsFit = false;
    const originNearIsland = start.lat >= 5.65 && start.lat <= 10 && start.lon >= 79.35 && start.lon <= 82.2;
    if (!originNearIsland && !ranked.length) {
      map.setView([7.35, 80.7], 7);
      return;
    }
    const coordinates = ranked.map(place => [place.lat, place.lon]);
    if (originNearIsland) coordinates.push([start.lat, start.lon]);
    if (coordinates.length === 1) {
      map.setView(coordinates[0], 11);
      return;
    }
    map.fitBounds(coordinates, { paddingTopLeft: [38, 41], paddingBottomRight: [62, 28], maxZoom: route ? 16 : 12, animate: false });
  }

  function render(origin, results) {
    start = origin;
    ranked = results;
    active = null;
    markers.clearLayers();
    pins.clear();
    if (route && results.length) {
      const points = [start, ...results].map(p => [p.lat, p.lon]);
      L.polyline(points, { pane: "route-lines", weight: 7, color: "white", opacity: 0.9, interactive: false }).addTo(markers);
      L.polyline(points, { pane: "route-lines", weight: 4, color: "#0865e4", dashArray: "7 6", interactive: false }).addTo(markers);
    }
    makeMarker(start, "●", `Starting point: ${start.name}`, true)
      .bindPopup(`<div class="map-popup"><strong>${escapeHtml(start.name)}</strong><span>Starting point</span></div>`);
    // Draw distant markers first so lower ranks are easier to select in dense areas.
    for (let i = ranked.length - 1; i >= 0; i -= 1) {
      const place = ranked[i];
      const marker = makeMarker(place, i + 1, place.name);
      const popup = document.createElement("div");
      popup.className = "map-popup";
      popup.innerHTML = `<strong>${escapeHtml(place.name)}</strong><span>${escapeHtml(formatDistance(place.distance))} from ${route ? "day start" : "your start"}</span><button type="button">View details</button>`;
      popup.querySelector("button").addEventListener("click", () => onDetails(place));
      for (const nearby of ranked.filter(other => other !== place && other.lat === place.lat && other.lon === place.lon)) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = `Details for ${nearby.name}`;
        button.addEventListener("click", () => {
          onPin(nearby.id);
          onDetails(nearby);
        });
        popup.append(button);
      }
      marker.bindPopup(popup);
      marker.on("popupopen", () => onPin(place.id));
      pins.set(place.id, marker);
    }
    fit();
  }

  function select(id, open = false) {
    if (active && active !== id) {
      const previous = pins.get(active);
      previous?.getElement()?.classList.remove("marker-selected");
      previous?.setZIndexOffset(0);
    }
    if (!id) {
      active = null;
      map.closePopup();
      return;
    }
    active = id;
    const marker = pins.get(id);
    marker?.getElement()?.classList.add("marker-selected");
    marker?.setZIndexOffset(900);
    if (open && marker) {
      map.panTo(marker.getLatLng(), { animate: false });
      marker.openPopup();
    }
  }

  function setPicking(enabled) {
    picking = enabled;
    element.classList.toggle("is-picking", enabled);
    if (enabled) map.closePopup();
  }

  element.addEventListener("keydown", event => {
    if (!route && event.key === "Escape" && picking) onCancel();
    if (event.target === element && event.key === "Enter" && picking) {
      event.preventDefault();
      const { lat, lng } = map.getCenter();
      onOrigin(lat, lng);
    }
  });
  map.on("click", event => {
    if (picking) onOrigin(event.latlng.lat, event.latlng.lng);
  });
  control("zoom-in").addEventListener("click", () => map.zoomIn());
  control("zoom-out").addEventListener("click", () => map.zoomOut());
  control("fit-map").addEventListener("click", fit);
  function resize() {
    if (!element.clientWidth) return;
    map.invalidateSize({ pan: false });
    if (needsFit) fit();
  }
  new ResizeObserver(resize).observe(element);
  return { render, select, setPicking, resize };
}
