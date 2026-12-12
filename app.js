import { initPlanner } from "./planner.js";
import { places } from "./catalog.js";
import { distanceKm, formatDistance, isCoordinate, parseCoordinates, rankPlaces } from "./engine.js";
import { createMap } from "./map.js?v=trip1";
import { escapeHtml as esc, icon } from "./ui.js?v=trip1";

const $ = id => document.getElementById(id);
const icons = {
  "All places": "all", Beaches: "beach", Heritage: "heritage", Nature: "leaf",
  "Tea country": "mountain", Waterfalls: "waterfall", Wildlife: "wildlife"
};
const cities = [
  ["Kandy", 7.2906, 80.6337], ["Ella", 6.8667, 81.0466], ["Mirissa", 5.947, 80.4589],
  ["Galle", 6.0333, 80.2167], ["Sigiriya", 7.9519, 80.7537], ["Colombo", 6.9271, 79.8612],
  ["Gampola", 7.1643, 80.5697], ["Peradeniya", 7.2631, 80.598],
  ["Nuwara Eliya", 6.9497, 80.7891], ["Dambulla", 7.8742, 80.6511],
  ["Anuradhapura", 8.3114, 80.4037], ["Jaffna", 9.6615, 80.0255], ["Trincomalee", 8.5874, 81.2152],
  ["Negombo", 7.2083, 79.8358], ["Unawatuna", 6.0191, 80.2497], ["Hikkaduwa", 6.1407, 80.1012],
  ["Tangalle", 6.0243, 80.7911], ["Bentota", 6.4211, 79.9985], ["Haputale", 6.7664, 80.9595],
  ["Badulla", 6.9934, 81.055], ["Matara", 5.9485, 80.5353], ["Kegalle", 7.2523, 80.3452],
  ["Kurunegala", 7.4863, 80.3647], ["Habarana", 8.0385, 80.7532],
  ["Polonnaruwa", 7.9397, 81.0095], ["Hambantota", 6.1246, 81.1185], ["Arugam Bay", 6.8404, 81.8344],
  ["Batticaloa", 7.731, 81.6747], ["Kalutara", 6.5854, 79.9607],
  ["Nilaveli", 8.6947, 81.1921], ["Ratnapura", 6.684, 80.3992], ["Pottuvil", 6.875, 81.829],
  ["Weligama", 5.9748, 80.4297], ["Ambalangoda", 6.2355, 80.0548],
  ["Passikudah", 7.9289, 81.5624], ["Deniyaya", 6.3423, 80.5587], ["Udawalawe", 6.4191, 80.8198],
  ["Kelaniya", 6.9565, 79.921], ["Dehiwala", 6.8511, 79.8654], ["Mount Lavinia", 6.8389, 79.8622]
].map(([name, lat, lon]) => ({ name, lat, lon, hint: "City or area" }));
const cityByName = new Map(cities.map(city => [city.name, city]));
const locations = [...cities, ...places.map(place => ({
  name: place.name, lat: place.lat, lon: place.lon, excludeId: place.id, hint: place.city
}))];

const photo = {
  "abhayagiri-dagaba": "attractions/abhayagiri-dagaba.webp",
  "ambewela-farms": "attractions/ambewela-farms.webp",
  "ariyapala-mask-museum": "attractions/ariyapala-mask-museum.webp",
  "arugam-bay": "attractions/arugam-bay.webp",
  "bakers-falls": "attractions/bakers-falls.webp",
  "bentota-beach": "attractions/bentota-beach.webp",
  "bluefield-tea-gardens": "attractions/bluefield-tea-gardens.webp",
  "brief-garden-bevis-bawa": "attractions/brief-garden-bevis-bawa.webp",
  "colombo-national-museum": "attractions/colombo-national-museum.webp",
  "community-tsunami-museum": "attractions/community-tsunami-museum.webp",
  "dagoba-of-thuparama": "attractions/dagoba-of-thuparama.webp",
  "dambatenne-tea-factory": "attractions/dambatenne-tea-factory.webp",
  "damro-labookellie-tea-centre-and-tea-garden": "attractions/damro-labookellie-tea-centre-and-tea-garden.webp",
  "glenloch-tea-factory": "attractions/glenloch-tea-factory.webp",
  "gregory-lake": "attractions/gregory-lake.webp",
  "hakgala-botanic-gardens": "attractions/hakgala-botanic-gardens.webp",
  "halpewatte-tea-factory-tour": "attractions/halpewatte-tea-factory-tour.webp",
  "handunugoda-tea-estate": "attractions/handunugoda-tea-estate.webp",
  "hikkaduwa-beach": "attractions/hikkaduwa-beach.webp",
  "isurumuniya-temple": "attractions/isurumuniya-temple.webp",
  "jaya-sri-maha-bodhi": "attractions/jaya-sri-maha-bodhi.webp",
  "jethawanaramaya-stupa": "attractions/jethawanaramaya-stupa.webp",
  "jungle-beach": "attractions/jungle-beach.webp",
  "kalametiya-eco-bird-watching": "attractions/kalametiya-eco-bird-watching.webp",
  "kalutara-beach": "attractions/kalutara-beach.webp",
  "kaudulla-national-park": "attractions/kaudulla-national-park.webp",
  "kelaniya-raja-maha-vihara": "attractions/kelaniya-raja-maha-vihara.webp",
  "koneswaram-temple": "attractions/koneswaram-temple.webp",
  "kumana-national-park": "attractions/kumana-national-park.webp",
  "lipton-s-seat": "attractions/lipton-s-seat.webp",
  "lovers-leap-falls": "attractions/lovers-leap-falls.webp",
  "marble-beach": "attractions/marble-beach.webp",
  "martin-wickramasinghe-folk-museum-complex": "attractions/martin-wickramasinghe-folk-museum-complex.webp",
  "mihintale": "attractions/mihintale.webp",
  "minneriya-national-park": "attractions/minneriya-national-park.webp",
  "minneriya-tusker-safaris": "attractions/minneriya-tusker-safaris.webp",
  "mount-lavinia-beach": "attractions/mount-lavinia-beach.webp",
  "nallur-kovil": "attractions/nallur-kovil.webp",
  "national-zoological-gardens-of-sri-lanka": "attractions/national-zoological-gardens-of-sri-lanka.webp",
  "negombo-beach": "attractions/negombo-beach.webp",
  "new-ranweli-spice-garden": "attractions/new-ranweli-spice-garden.webp",
  "nilaveli-beach": "attractions/nilaveli-beach.webp",
  "passikudah-beach": "attractions/passikudah-beach.webp",
  "pedro-tea-factory": "attractions/pedro-tea-factory.webp",
  "pigeon-island-national-park": "attractions/pigeon-island-national-park.webp",
  "polonnaruwa": "attractions/polonnaruwa.webp",
  "ritigala-forest-monastery": "attractions/ritigala-forest-monastery.webp",
  "ruwanwelisaya": "attractions/ruwanwelisaya.webp",
  "samadhi-statue": "attractions/samadhi-statue.webp",
  "sea-turtle-farm-galle-mahamodara": "attractions/sea-turtle-farm-galle-mahamodara.webp",
  "sigiriya-museum": "attractions/sigiriya-museum.webp",
  "sinharaja-forest-reserve": "attractions/sinharaja-forest-reserve.webp",
  "st-clairs-falls": "attractions/st-clairs-falls.webp",
  "tissa-wewa": "attractions/tissa-wewa.webp",
  "twin-baths-kuttam-pokuna": "attractions/twin-baths-kuttam-pokuna.webp",
  "victoria-park-of-nuwara-eliya": "attractions/victoria-park-of-nuwara-eliya.webp",
  "wilpattu-national-park": "attractions/wilpattu-national-park.webp",

  "bundala-national-park": "bundala-national-park.webp",
  "ceylon-tea-museum": "ceylon-tea-museum.webp",
  "dambulla-cave-temple": "dambulla-cave-temple.webp",
  "diyaluma-falls": "diyaluma-falls.webp",
  "gangaramaya-vihara-buddhist-temple": "gangaramaya-vihara-buddhist-temple.webp",
  "horton-plains-national-park": "horton-plains-national-park.webp",
  "jaffna-fort": "jaffna-fort.webp",
  "pinnawala-elephant-orphanage": "pinnawala-elephant-orphanage.webp",
  "ramboda-waterfall": "ramboda-waterfall.webp",
  "ravana-ella-falls": "ravana-ella-falls.webp",
  "udawalawe-national-park": "udawalawe-national-park.webp",
  "world-buddhist-museum": "world-buddhist-museum.webp",

  "temple-of-the-sacred-tooth-relic": "kandy-temple.webp",
  "kandy-lake": "lake.webp",
  "udawattekele-sanctuary": "forest.webp",
  "royal-botanical-gardens": "gardens.webp",
  "nine-arch-bridge": "ella-train.webp",
  "galle-fort": "galle.webp",
  "mirissa-beach": "mirissa-palms.webp",
  "sigiriya-the-ancient-rock-fortress": "sigiriya-summit.webp"
};
const featured = [
  { city: "Mirissa", label: "Coconut Tree Hill, Mirissa", region: "Southern coast", file: "mirissa-headland.webp",
    sizes: "./assets/mirissa-headland-mobile.webp 960w, ./assets/mirissa-headland.webp 2048w" },
  { city: "Ella", label: "Nine Arch Bridge, Ella", region: "Hill country", file: "hero.webp",
    sizes: "./assets/hero-mobile.webp 960w, ./assets/hero.webp 1920w" },
  { city: "Sigiriya", label: "Sigiriya Rock", region: "Cultural Triangle", file: "sigiriya-summit.webp" },
  { city: "Kandy", label: "Temple of the Tooth, Kandy", region: "Central highlands", file: "kandy-temple.webp" }
];
const PAGE_SIZE = 6;

const state = { origin: cityByName.get("Kandy"), category: "All places", limit: PAGE_SIZE, results: [], selected: null };
const form = $("location-form");
const input = $("location-input");
const listbox = $("location-suggestions");
const message = $("location-message");
const categoryFilters = $("filters");
const radiusSelect = $("radius");
const cards = $("results");
const details = $("details");

let suggestions = [];
let activeOption = -1;
let locationRequest = 0;

const map = createMap({
  onPin: id => selectPlace(id),
  onOrigin: (lat, lon) => {
    setOrigin({ name: "Map pin", lat, lon }, false);
    $("pick-on-map").focus({ preventScroll: true });
  },
  onDetails: openDetails,
  onCancel: () => {
    setPicking(false);
    $("pick-on-map").focus({ preventScroll: true });
  }
});

document.querySelectorAll("[data-icon]").forEach(node => { node.innerHTML = icon(node.dataset.icon); });

const cityCards = [
  ["Ella", "Hikes & tea country", "ella-train.webp"],
  ["Mirissa", "Beaches & palm groves", "mirissa-palms.webp"],
  ["Sigiriya", "Ancient rock fortress", "sigiriya-summit.webp"],
  ["Kandy", "Temples & gardens", "kandy-temple.webp"]
];
const thumbnails = new Set(cityCards.map(([, , file]) => file));
function thumbnail(file) {
  if (file.startsWith("attractions/")) return file.replace("attractions/", "attractions/thumbs/");
  return thumbnails.has(file) ? file.replace(".webp", "-thumb.webp") : file;
}

// Identify representative photos so travelers know what they are looking at.
const illustrations = {
  "halpewatte-tea-factory-tour": "Tea fields near Little Adam’s Peak in Ella",
  "handunugoda-tea-estate": "A Sri Lankan tea plantation",
  "minneriya-tusker-safaris": "A safari in Minneriya National Park",
  "new-ranweli-spice-garden": "Black pepper at Ranweli Spice Garden in Matale",
  "sigiriya-museum": "The Lion Gate at Sigiriya Rock"
};

function placeImage(place, full = false) {
  const file = photo[place.id];
  if (!file) return full ? "" : `<span data-icon>${icon(icons[place.category] || "pin")}</span>`;
  const small = thumbnail(file);
  const primary = full ? file : small;
  const alternate = full ? small : file;
  const backup = alternate !== primary ? ` data-backup="./assets/${esc(alternate)}"` : "";
  const description = illustrations[place.id] || place.name;
  return `<img src="./assets/${esc(primary)}" alt="${esc(description)}" decoding="async"
    ${full ? 'class="dialog-photo"' : 'loading="lazy"'} data-place-photo${backup}>`;
}

// Retry the other bundled size once if one image is missing.
document.addEventListener("error", event => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || !image.hasAttribute("data-place-photo")) return;
  if (image.dataset.backup) {
    const backup = image.dataset.backup;
    delete image.dataset.backup;
    image.src = backup;
    return;
  }
  const parent = image.parentElement;
  if (parent?.classList.contains("card-media") || parent?.classList.contains("saved-thumb")) {
    parent.classList.add("no-photo");
    const placeholder = document.createElement("span");
    placeholder.innerHTML = icon("pin");
    image.replaceWith(placeholder);
  } else {
    image.remove();
  }
}, true);

$("featured").innerHTML = cityCards.map(([name, region, src]) => `
  <button type="button" class="destination-card" data-city="${name}">
    <span class="destination-image"><img src="./assets/${thumbnail(src)}" alt="" decoding="async"></span>
    <span class="destination-label"><strong>${name}</strong><small>${region}</small></span>
  </button>`).join("");
let featureIndex = 0;
function changeFeature(step) {
  featureIndex = (featureIndex + step + featured.length) % featured.length;
  const { city, label, region, file, sizes } = featured[featureIndex];
  const image = $("feature-image");
  if (sizes) image.srcset = sizes;
  else image.removeAttribute("srcset");
  image.src = `./assets/${file}`;
  $("feature-region").textContent = region;
  $("feature-name").textContent = label;
  $("feature-photo").dataset.city = city;
  $("feature-photo").setAttribute("aria-label", `Explore attractions near ${city}`);
}
$("photo-prev").addEventListener("click", () => changeFeature(-1));
$("photo-next").addEventListener("click", () => changeFeature(1));
categoryFilters.innerHTML = Object.entries(icons).map(([name, img]) =>
  `<button class="filter" type="button" aria-pressed="false" data-category="${name}">${icon(img)}${name}</button>`).join("");

function selectPlace(id, openPin = false) {
  state.selected = id;
  const index = state.results.findIndex(place => place.id === id);
  const needsMoreCards = index >= state.limit;
  if (needsMoreCards) {
    state.limit = Math.ceil((index + 1) / PAGE_SIZE) * PAGE_SIZE;
    renderCards();
  }
  for (const card of cards.querySelectorAll(".attraction-card")) {
    const selected = card.dataset.id === id;
    card.classList.toggle("is-selected", selected);
    card.querySelector('[data-action="map"]').setAttribute("aria-pressed", String(selected));
  }
  map.select(id, openPin);
}

function renderCards() {
  const { results, limit } = state;
  $("results-status").textContent = `${results.length} ${results.length === 1 ? "attraction" : "attractions"} found`;
  $("more").hidden = results.length <= limit;
  cards.innerHTML = results.length ? results.slice(0, limit).map((place, index) => `
    <article class="attraction-card" data-id="${esc(place.id)}">
      <div class="card-media ${photo[place.id] ? "" : "no-photo"}">
        ${placeImage(place)}
        ${illustrations[place.id] ? '<span class="photo-tag">Illustrative</span>' : ""}
        <button type="button" class="save-pin" data-save-id="${esc(place.id)}" aria-label="Save ${esc(place.name)}" aria-pressed="${saved.has(place.id)}">${icon("bookmark")}</button>
        <span class="card-rank" aria-label="Rank ${index + 1}">${index + 1}</span>
      </div>
      <div class="card-body">
        <div class="card-meta"><span class="category-label">${esc(place.category)}</span><span class="card-distance">${esc(formatDistance(place.distance))}</span></div>
        <h3 class="card-title">${esc(place.name)}</h3>
        <p class="card-city">${icon("pin")}${esc(place.city)}</p>
        <div class="card-actions">
          <button type="button" class="text-button" data-action="details" aria-label="Details for ${esc(place.name)}">Details</button>
          <button type="button" class="text-button" data-action="map" aria-pressed="false" aria-label="Show ${esc(place.name)} on map">${icon("pin")} On map</button>
        </div>
      </div>
    </article>`).join("") : `
    <div class="empty"><h3>No attractions in this range</h3><p>Try a wider distance, another category, or a different starting point in Sri Lanka.</p>
    <button type="button" class="button outline" data-action="reset">Show all places</button></div>`;
}

function refresh() {
  const radius = radiusSelect.value === "all" ? Infinity : Number(radiusSelect.value);
  state.results = rankPlaces(places, state.origin, state.category, radius);
  state.limit = PAGE_SIZE;
  state.selected = null;
  $("origin-caption").innerHTML = `Attractions near <strong>${esc(state.origin.name)}</strong>, ranked by distance.`;
  $("map-meta").textContent = `${state.results.length} ${state.results.length === 1 ? "attraction pin" : "attraction pins"}`;
  categoryFilters.querySelectorAll("button").forEach(button =>
    button.setAttribute("aria-pressed", String(button.dataset.category === state.category)));
  renderCards();
  map.render(state.origin, state.results);
}

function closeSuggestions() {
  listbox.hidden = true;
  input.setAttribute("aria-expanded", "false");
  input.removeAttribute("aria-activedescendant");
  activeOption = -1;
}

function searchMatches(text) {
  const query = text.toLocaleLowerCase().replace(/\s+/g, " ").trim();
  if (!query) return [];
  const terms = query.split(" ");
  return locations.filter(place => terms.every(term => place.name.toLocaleLowerCase().includes(term)))
    .sort((a, b) => Number(!a.name.toLocaleLowerCase().startsWith(query)) -
      Number(!b.name.toLocaleLowerCase().startsWith(query)));
}

function showSuggestions() {
  activeOption = -1;
  input.removeAttribute("aria-activedescendant");
  suggestions = input.value.trim() ? searchMatches(input.value).slice(0, 6)
    : ["Mirissa", "Kandy", "Ella", "Galle"].map(name => cityByName.get(name));
  if (!suggestions.length) {
    closeSuggestions();
    return;
  }
  listbox.innerHTML = suggestions.map((place, index) =>
    `<li id="suggestion-${index}" role="option" data-index="${index}" aria-selected="false"><span>${esc(place.name)}</span><small>${esc(place.hint)}</small></li>`).join("");
  listbox.hidden = false;
  input.setAttribute("aria-expanded", "true");
}

function stopGeolocation() {
  locationRequest += 1;
  $("use-location").disabled = false;
  $("use-location").removeAttribute("aria-busy");
}

function setOrigin(place, scroll = true) {
  if (!$("planner").hidden) {
    $("planner").hidden = true;
    $("home").hidden = false;
    location.hash = "#explore";
  }
  stopGeolocation();
  setPicking(false);
  state.origin = place;
  input.value = place.name;
  input.removeAttribute("aria-invalid");
  message.textContent = "";
  closeSuggestions();
  refresh();
  if (scroll) focusResults();
}

function scrollToSection(id) {
  $(id).scrollIntoView({ block: "start" });
}

function focusResults() {
  showView("list");
  $("explore-title").focus({ preventScroll: true });
  scrollToSection("explore");
}

input.addEventListener("input", () => {
  stopGeolocation();
  input.removeAttribute("aria-invalid");
  message.textContent = "";
  showSuggestions();
});
input.addEventListener("focus", () => {
  if (input.value !== state.origin.name) showSuggestions();
});
input.addEventListener("keydown", event => {
  if (event.key === "Escape" || event.key === "Tab") closeSuggestions();
  if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
  if (listbox.hidden) showSuggestions();
  if (!suggestions.length) return;
  event.preventDefault();
  activeOption = event.key === "ArrowDown" ? Math.min(activeOption + 1, suggestions.length - 1) : Math.max(0, activeOption - 1);
  for (const option of listbox.children) option.setAttribute("aria-selected", String(Number(option.dataset.index) === activeOption));
  input.setAttribute("aria-activedescendant", `suggestion-${activeOption}`);
});
listbox.addEventListener("pointerdown", event => event.preventDefault());
listbox.addEventListener("click", event => {
  const option = event.target.closest("[data-index]");
  if (option) setOrigin(suggestions[Number(option.dataset.index)]);
});
document.addEventListener("pointerdown", event => { if (!form.contains(event.target)) closeSuggestions(); });
form.addEventListener("focusout", event => { if (!form.contains(event.relatedTarget)) closeSuggestions(); });
form.addEventListener("submit", event => {
  event.preventDefault();
  const query = input.value.trim();
  if (activeOption >= 0) {
    setOrigin(suggestions[activeOption]);
    return;
  }
  if (query === state.origin.name) {
    closeSuggestions();
    focusResults();
    return;
  }
  const matches = searchMatches(query);
  const place = parseCoordinates(query) ?? matches.find(location => location.name.toLocaleLowerCase() === query.toLocaleLowerCase()) ??
    (matches.length === 1 ? matches[0] : null);
  if (place) {
    setOrigin(place);
    return;
  }
  input.focus();
  showSuggestions();
  if (matches.length > 1) {
    message.textContent = "Choose a starting point from the suggestions.";
    return;
  }
  input.setAttribute("aria-invalid", "true");
  message.textContent = query ? "Try a Sri Lankan city or attraction, or enter latitude, longitude." : "Enter a starting point or use your location.";
});

$("use-location").addEventListener("click", () => {
  closeSuggestions();
  input.removeAttribute("aria-invalid");
  if (!navigator.geolocation) {
    message.textContent = "Location access is unavailable. Search for a city or set a starting point on the map.";
    return;
  }
  const request = ++locationRequest;
  $("use-location").disabled = true;
  $("use-location").setAttribute("aria-busy", "true");
  message.textContent = "Finding your location…";
  navigator.geolocation.getCurrentPosition(({ coords }) => {
    if (request !== locationRequest) return;
    if (isCoordinate(coords.latitude, coords.longitude)) {
      setOrigin({ name: "My location", lat: coords.latitude, lon: coords.longitude });
    } else {
      stopGeolocation();
      message.textContent = "Your location could not be read. Try a city or map pin.";
    }
  }, error => {
    if (request !== locationRequest) return;
    stopGeolocation();
    message.textContent = error.code === 1
      ? "Location permission is off. Search for a city or set a starting point on the map."
      : "We couldn’t locate you. Try again, or search for a city.";
  }, { timeout: 10000, maximumAge: 60000 });
});

document.addEventListener("click", event => {
  const quick = event.target.closest("[data-city]");
  if (quick) setOrigin(cityByName.get(quick.dataset.city));
});
categoryFilters.addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  state.category = button.dataset.category;
  refresh();
});
radiusSelect.addEventListener("change", refresh);
$("more").addEventListener("click", () => {
  const firstNew = state.limit;
  const selected = state.selected;
  state.limit += PAGE_SIZE;
  renderCards();
  if (selected) selectPlace(selected);
  if ($("more").hidden) cards.children[firstNew]?.querySelector("button")?.focus();
});
cards.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  if (button.dataset.action === "reset") {
    radiusSelect.value = "all";
    state.category = "All places";
    refresh();
    categoryFilters.querySelector("button").focus();
    return;
  }
  const place = state.results.find(item => item.id === button.closest("article").dataset.id);
  if (!place) return;
  if (button.dataset.action === "details") openDetails(place);
  else {
    setPicking(false);
    showView("map");
    selectPlace(place.id, true);
    if (window.matchMedia("(max-width: 760px)").matches) scrollToSection("map-panel");
  }
});

function setPicking(picking) {
  $("pick-on-map").setAttribute("aria-pressed", String(picking));
  $("map-pick-instruction").hidden = !picking;
  map.setPicking(picking);
}

function showView(view) {
  $("results-layout").dataset.view = view;
  $("list-view").setAttribute("aria-pressed", String(view === "list"));
  $("map-view").setAttribute("aria-pressed", String(view === "map"));
  for (const link of document.querySelectorAll(".mobile-dock a")) {
    if (link.hash === (view === "map" ? "#map-panel" : "#explore")) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  if (view === "map") map.resize();
  else setPicking(false);
}

$("list-view").addEventListener("click", () => showView("list"));
$("map-view").addEventListener("click", () => showView("map"));
$("nav-map").addEventListener("click", event => {
  if (!$("planner").hidden) {
    event.preventDefault();
    scrollToSection("trip-route");
    $("trip-map").focus({preventScroll:true});
  } else showView("map");
});
$("start-map").addEventListener("click", () => {
  closeSuggestions();
  showView("map");
  setPicking(true);
  scrollToSection("map-panel");
  $("map").focus({ preventScroll: true });
});
function followAnchor() {
  if (["#welcomeCard", "#itineraryBuilderSection"].includes(location.hash)) {
    location.replace("#planner");
    return;
  }
  const planning = location.hash === "#planner";
  const leaving = !$("planner").hidden && !planning;
  for (const dialog of document.querySelectorAll("dialog[open]")) dialog.close();
  $("home").hidden = planning;
  $("planner").hidden = !planning;
  $("to-top").href = planning ? "#planner" : "#home";
  document.querySelector(".skip-link").href = planning ? "#planner" : "#explore";
  document.querySelector(".skip-link").textContent = planning ? "Skip to trip planner" : "Skip to recommendations";
  document.title = planning ? "PearlGuide — Trip planner" : "PearlGuide — Discover Sri Lanka";
  queueNavigationUpdate();
  if (planning) {
    stopGeolocation();
    closeSuggestions();
    setPicking(false);
    window.scrollTo({top:0, behavior:"instant"});
    $("trip-title").focus({preventScroll:true});
    planner.enter();
    return;
  }
  if (leaving) {
    map.resize();
    const target = ["#explore","#destinations","#map-panel"].includes(location.hash) ? location.hash.slice(1) : "home";
    requestAnimationFrame(() => $(target).scrollIntoView({block:"start",behavior:"instant"}));
  }
  if (location.hash === "#map-panel") showView("map");
  else if (location.hash === "#explore") showView("list");
}
window.addEventListener("hashchange", followAnchor);
document.querySelectorAll('nav a[href="#explore"]').forEach(link =>
  link.addEventListener("click", () => showView("list")));
document.querySelector('.mobile-dock a[href="#map-panel"]').addEventListener("click", () => showView("map"));
const navigation = document.querySelectorAll(".header-inner nav a, .mobile-dock a");
const header = document.querySelector(".site-header");
let pendingFrame = false;
function syncNavigation() {
  pendingFrame = false;
  const top = header.getBoundingClientRect().bottom + 32;
  const here = !$("planner").hidden ? "#planner" : $("explore").getBoundingClientRect().top <= top ? "#explore" :
    $("destinations").getBoundingClientRect().top <= top ? "#destinations" : "#home";
  for (const link of navigation) {
    let active = here;
    if (link.closest(".mobile-dock")) {
      if (here === "#destinations") active = "#home";
      if (here === "#explore" && $("results-layout").dataset.view === "map") active = "#map-panel";
    }
    if (link.hash === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
function queueNavigationUpdate() {
  if (pendingFrame) return;
  pendingFrame = true;
  requestAnimationFrame(syncNavigation);
}
window.addEventListener("scroll", queueNavigationUpdate, { passive: true });
window.addEventListener("resize", queueNavigationUpdate);
queueNavigationUpdate();
$("pick-on-map").addEventListener("click", () => {
  const picking = $("pick-on-map").getAttribute("aria-pressed") === "false";
  setPicking(picking);
  if (picking) $("map").focus({ preventScroll: true });
});
$("about-open").addEventListener("click", () => $("about").showModal());

function openDetails(place, origin = state.origin) {
  const note = illustrations[place.id];
  $("details-content").innerHTML = `
    ${placeImage(place, true)}
    ${note ? `<p class="photo-caption">Illustrative photo · ${esc(note)}</p>` : ""}
    <div class="dialog-body">
      <span class="eyebrow">${esc(place.category)}</span><h2 id="details-title">${esc(place.name)}</h2>
      <p><strong>${esc(place.city)}</strong> · ${esc(formatDistance(place.distance))} from ${esc(origin.name)}</p>
      <p>${esc(place.description)}</p>
      <div class="dialog-actions">
        <button type="button" class="button outline detail-save" data-save-id="${esc(place.id)}" aria-pressed="${saved.has(place.id)}" aria-label="Save ${esc(place.name)}">${icon("bookmark")} Save place</button>
        <button type="button" class="button" data-plan-stop>${icon("route")} ${planner.contains(place.id) ? "View in trip" : "Add to trip"}</button>
        <button type="button" class="button outline" data-detail-start>Start here</button>
        <a class="button outline" href="https://www.google.com/maps/search/?api=1&amp;query=${place.lat}%2C${place.lon}" target="_blank" rel="noopener">Open in Google Maps</a>
      </div>
    </div>`;
  $("details-content").querySelector("[data-plan-stop]").addEventListener("click", () => {
    details.close();
    planner.go(place.id);
  });
  $("details-content").querySelector("[data-detail-start]").addEventListener("click", () => {
    details.close();
    setOrigin({ name: place.name, lat: place.lat, lon: place.lon, excludeId: place.id });
  });
  if (!details.open) details.showModal();
}

const savedKey = "pearlguide.saved.places.v1";
const placeById = new Map(places.map(place => [place.id, place]));
const savedDialog = $("saved-places");
const readSaved = () => {
  try {
    const ids = JSON.parse(localStorage.getItem(savedKey) || "[]");
    return new Set(Array.isArray(ids) ? ids.filter(id => placeById.has(id)) : []);
  } catch {
    return new Set();
  }
};
let saved = readSaved();
let canPersist = true;

function renderSaved() {
  $("saved-trip").textContent = saved.size ? "Plan with saved places" : "Open trip planner";
  const nearby = rankPlaces(places.filter(place => saved.has(place.id)), { lat: state.origin.lat, lon: state.origin.lon }, "All places", Infinity);
  $("saved-summary").textContent = nearby.length
    ? `Nearest to ${state.origin.name}. ${canPersist ? "Saved in this browser." : "Saved for this visit."}`
    : "Tap the bookmark on an attraction to keep it here for your trip.";
  $("saved-list").innerHTML = nearby.map(place => `
    <li>
      <button class="saved-place" type="button" data-saved-details="${esc(place.id)}">
        <span class="saved-thumb" aria-hidden="true">${placeImage(place)}</span>
        <span class="saved-label"><strong>${esc(place.name)}</strong><small>${esc(place.city)} · ${esc(formatDistance(place.distance))}</small></span>
      </button>
      <button class="saved-remove" type="button" data-save-id="${esc(place.id)}" aria-label="Remove ${esc(place.name)} from saved places">Remove</button>
    </li>`).join("");
}
function updateSaveButtons() {
  for (const button of document.querySelectorAll("[data-save-id][aria-pressed]")) {
    button.setAttribute("aria-pressed", String(saved.has(button.dataset.saveId)));
  }
}
document.addEventListener("click", event => {
  if (event.target.closest("[data-open-saved]")) {
    renderSaved();
    savedDialog.showModal();
    return;
  }
  const open = event.target.closest("[data-saved-details]");
  if (open) {
    const place = placeById.get(open.dataset.savedDetails);
    savedDialog.close();
    openDetails({ ...place, distance: distanceKm(state.origin, place) });
    return;
  }
  const button = event.target.closest("[data-save-id]");
  if (!button) return;
  const id = button.dataset.saveId;
  if (canPersist) saved = readSaved();
  const adding = !saved.has(id);
  if (adding) saved.add(id);
  else saved.delete(id);
  try {
    localStorage.setItem(savedKey, JSON.stringify([...saved]));
    canPersist = true;
  } catch {
    canPersist = false;
  }
  updateSaveButtons();
  $("save-status").textContent = `${placeById.get(id).name} ${adding ? (canPersist ? "saved" : "saved for this visit") : "removed from saved places"}.`;
  if (savedDialog.open) {
    renderSaved();
    (savedDialog.querySelector(".saved-remove") || savedDialog.querySelector(".dialog-close")).focus();
  }
});
window.addEventListener("storage", event => {
  if (event.key !== savedKey && event.key !== null) return;
  saved = readSaved();
  updateSaveButtons();
  if (savedDialog.open) renderSaved();
});

const planner = initPlanner({
  places, cities, themes:Object.keys(icons), getOrigin:() => state.origin, getSaved:() => saved,
  placeImage, openDetails, illustrations
});
$("saved-trip").addEventListener("click", e => {
  e.preventDefault();
  savedDialog.close();
  planner.go(null, true);
});
refresh();
followAnchor();
