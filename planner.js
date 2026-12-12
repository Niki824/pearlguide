import { distanceKm, formatDistance } from "./engine.js";
import { createMap } from "./map.js?v=trip1";
import { icon, escapeHtml as esc } from "./ui.js?v=trip1";
import { suggestDays, tripRequest } from "./trip-engine.js";

export function initPlanner({ cities, places, themes, getOrigin, getSaved, placeImage, openDetails, illustrations }) {
  const el = id => document.getElementById(id);
  const find = new Map(places.map(p => [p.id, p]));
  const lookup = id => find.get(id);
  const start = el("trip-start"), duration = el("trip-days"), pace = el("trip-pace"), interest = el("trip-theme");
  const dialog = el("trip-dialog"), body = el("trip-dialog-body");
  const key = "pearlguide.itinerary.v1";
  const options = ["All places", "Saved places", ...themes.filter(t => t !== "All places")];
  const namedOrigins = new Map([...cities].sort((a,b) => a.name.localeCompare(b.name)).map(c => [c.name, c]));
  const asOrigin = p => ({ name: p.name, excludeId: p.id, lat: p.lat, lon: p.lon });
  const option = (id, name) => `<option value="${esc(String(id))}">${esc(name)}</option>`;
  const numberText = (n, unit) => `${n} ${unit}${n === 1 ? "" : "s"}`;
  const range = n => Array.from({ length: n }, (_, i) => i);
  const getBaseKey = p => p.excludeId ? "place/" + p.excludeId : namedOrigins.has(p.name) ? p.name : null;
  const inside = o => o.lat >= 5.65 && o.lat <= 10 && o.lon >= 79.35 && o.lon <= 82.2;
  const current = () => inside(getOrigin()) ? getOrigin() : namedOrigins.get("Kandy");
  const info = text => {
    el("trip-feedback").textContent = text;
    el("trip-feedback").hidden = !text;
  };
  let trip, selected = 0, last, mapView, starts, keep = false, editing = false;
  let localNote = "";
  duration.innerHTML = range(7).map(i => option(i+1, numberText(i+1,"day"))).join("");
  interest.innerHTML = options.map(t => option(t,t === "All places" ? "All interests" : t)).join("");

  function restore() {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      if (!data || !Array.isArray(data.days) || data.days.length < 1 || data.days.length > 7 ||
        !data.days.every(d => Array.isArray(d) && d.every(id => find.has(id))) ||
        new Set(data.days.flat()).size !== data.days.flat().length ||
        !options.includes(data.theme) || ![2,3,4].includes(data.pace)) return;
      const attraction = lookup(data.start.slice(6));
      const origin = namedOrigins.get(data.start) || (attraction && asOrigin(attraction));
      if (!origin) return;
      trip = { origin, days: data.days, pace: data.pace, theme: data.theme };
      keep = true;
      localNote = "Your itinerary is saved in this browser.";
    } catch { /* Private browsing can disable local storage. */ }
  }
  restore();

  function persist() {
    const base = getBaseKey(trip.origin);
    keep = true;
    localNote = "This plan is available for this visit. Export it to keep a copy.";
    try {
      if (base) {
        localStorage.setItem(key, JSON.stringify({ start: base, days: trip.days, pace: trip.pace, theme: trip.theme }));
        localNote = "Your itinerary is saved in this browser.";
      } else {
        localNote = "Location-based trips stay in this tab. Export this itinerary to keep a copy.";
      }
    } catch { /* Keep the in-memory trip available. */ }
  }

  function controls() {
    starts = [trip.origin];
    for (const p of [getOrigin(), ...namedOrigins.values()]) {
      if (inside(p) && !starts.some(o => o.name === p.name && o.lat === p.lat && o.lon === p.lon)) starts.push(p);
    }
    start.innerHTML = starts.map((p,i) => option(i,p.name)).join("");
    start.value = "0";
    duration.value = String(trip.days.length);
    interest.value = trip.theme;
    pace.value = String(trip.pace);
    editing = false;
  }
  function checkpoint() {
    last = { plan: { ...trip, days: trip.days.map(d => [...d]) }, selected, keep };
  }
  function make(origin, length, speed, theme) {
    return { origin, pace: speed, theme, days: suggestDays(places, origin, length, speed, theme, getSaved()) };
  }
  function rebuild(origin, length, speed, theme) {
    const next = make(origin, length, speed, theme);
    if (!next.days.flat().length) {
      info(theme === "Saved places" ? "Save a place other than your starting point first, or choose another interest." :
        "No matching stops. Choose another interest.");
      return;
    }
    checkpoint();
    trip = next;
    selected = 0;
    commit();
    const count = trip.days.flat().length;
    if (count < length * speed) info(`${numberText(count, "matching stop")} available. You can add more places to any day.`);
    else if (theme === "Saved places" && getSaved().size > count) info(`Showing the closest ${count} saved places. Add more stops to include the rest.`);
    else info("Trip built. Choose a day to explore its stops.");
  }
  function commit() {
    persist();
    controls();
    info("");
    render();
  }
  function open() {
    if (!keep && (!trip || trip.origin !== current())) {
      editing = false;
      const origin = current();
      const length = 2, speed = 3;
      trip = make(origin, length, speed, "All places");
      selected = 0;
      last = null;
      info(inside(getOrigin()) ? "" : "Choose a starting point in Sri Lanka. We’ve shown Kandy as an example.");
    }
    if (!editing) controls();
    if (!mapView) {
      mapView = createMap({
        route: true, onDetails: p => openDetails(p, baseForDay(selected)),
        onPin: id => highlight(id)
      });
    }
    mapView.resize();
    render();
  }
  function baseForDay(index) {
    for (let i = index - 1; i >= 0; i--) {
      const previous = trip.days[i];
      if (previous.length) return lookup(previous[previous.length - 1]);
    }
    return trip.origin;
  }
  function highlight(id) {
    for (const card of el("trip-stops").querySelectorAll("[data-stop]")) {
      card.classList.toggle("is-selected", card.dataset.stop === id);
    }
    mapView.select(id);
  }
  function getLegs(index) {
    let prev = baseForDay(index);
    return trip.days[index].map(id => {
      const place = lookup(id);
      const leg = { place, from: prev, km: distanceKm(prev, place) };
      prev = place;
      return leg;
    });
  }
  function render() {
    const days = trip.days, origin = baseForDay(selected);
    const legs = getLegs(selected);
    const distance = legs.reduce((sum, leg) => sum + leg.km, 0);
    el("itinerary-title").textContent = keep ? "Your itinerary" : "Suggested itinerary";
    el("trip-summary").textContent = [`From ${trip.origin.name}`, numberText(days.length, "day"),
      numberText(days.flat().length, "stop"), trip.theme === "All places" ? "" : trip.theme].filter(Boolean).join(" · ");
    el("trip-local").textContent = localNote || "Build or edit a trip to keep it here.";
    el("trip-undo").hidden = !last;
    el("trip-export").disabled = !days.flat().length;
    el("empty-plan").hidden = !days.flat().length;
    el("trip-tabs").innerHTML = days.map((d,i) => `<button type="button" data-day="${i}" aria-pressed="${i === selected}">Day ${i+1}</button>`).join("");
    const active = el("trip-tabs").querySelector('[aria-pressed="true"]');
    const tabs = el("trip-tabs");
    tabs.scrollLeft = Math.max(0, active.offsetLeft - (tabs.clientWidth - active.clientWidth) / 2);
    el("trip-stops").innerHTML = legs.length ? legs.map(({place:p, from, km}, i) => `
      <article class="trip-stop" data-stop="${esc(p.id)}">
        <span class="stop-number">${i+1}</span>
        <div class="stop-card">
          <button type="button" class="stop-info" data-inspect aria-label="Details for ${esc(p.name)}">
            <span class="stop-photo">${placeImage(p)}${illustrations[p.id] ? '<span class="photo-tag">Illustrative</span>' : ""}</span>
            <span class="stop-text">
              <span class="category-label">${esc(p.category)}</span>
              <strong>${esc(p.name)}</strong>
              <span>${icon("pin")}${esc(p.city)}</span>
            </span>
          </button>
          <button class="stop-edit" type="button" data-edit aria-label="Edit ${esc(p.name)}" title="Move or remove stop">${icon("more")}</button>
          <button class="stop-distance" data-locate type="button" title="${esc(formatDistance(km))} from ${esc(from.name)}"
            aria-label="Show ${esc(p.name)} on route">${icon("route")}${esc(formatDistance(km))} from ${i === 0 ? "start" : "last stop"}</button>
        </div>
      </article>`).join("") : '<div class="empty"><h3>No stops yet</h3><p>Add a stop to plan this day.</p></div>';
    el("trip-map-title").textContent = `Day ${selected + 1} route`;
    el("trip-map-info").textContent = `From ${origin.name} · ${legs.length ? formatDistance(distance) : "0 km"}`;
    mapView.render(origin, legs.map(({place:p}) => ({...p, distance:distanceKm(origin,p)})));
  }

  el("trip-form").addEventListener("change", () => {
    editing = true;
    info("Choose Build trip to apply these changes.");
  });
  el("trip-form").addEventListener("submit", e => {
    e.preventDefault();
    rebuild(starts[Number(start.value)], Number(duration.value), Number(pace.value), interest.value);
  });
  el("trip-tabs").addEventListener("click", e => {
    const b = e.target.closest("[data-day]");
    if (!b) return;
    selected = Number(b.dataset.day);
    render();
    el("trip-tabs").querySelector('[aria-pressed="true"]').focus({ preventScroll:true });
  });
  el("empty-plan").addEventListener("click", () => {
    checkpoint();
    trip.days = trip.days.map(() => []);
    selected = 0;
    commit();
    info("Stops cleared. Add places to each day or choose Undo to restore your trip.");
    el("itinerary").scrollIntoView({block:"start"});
  });
  el("trip-undo").addEventListener("click", () => {
    if (!last) return;
    trip = last.plan;
    selected = last.selected;
    if (last.keep) persist();
    else {
      try { localStorage.removeItem(key); } catch {}
      keep = false;
      localNote = "";
    }
    last = null;
    controls();
    render();
    info("Previous itinerary restored.");
  });

  function modal(title, markup) {
    body.innerHTML = `<h2 id="trip-dialog-title">${esc(title)}</h2>${markup}`;
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  function editStop(p) {
    const stops = trip.days[selected];
    const idx = stops.indexOf(p.id);
    modal(p.name, `<form class="trip-editor" id="edit-stop-form">
      <label>Day<select id="move-day">${trip.days.map((_,i) => option(i,"Day "+(i+1))).join("")}</select></label>
      <label>Position<select id="move-position"></select></label>
      <div class="dialog-actions"><button type="submit" class="button">Save changes</button>
      <button type="button" class="text-button remove-stop" id="remove-stop">Remove stop</button></div></form>`);
    const day = el("move-day"), position = el("move-position");
    day.value = String(selected);
    function updatePositions() {
      const target = Number(day.value);
      const len = trip.days[target].length + (target === selected ? 0 : 1);
      position.innerHTML = range(len).map(i => option(i, "Stop "+(i+1))).join("");
      position.value = String(target === selected ? idx : len - 1);
    }
    day.addEventListener("change", updatePositions);
    updatePositions();
    el("remove-stop").addEventListener("click", () => {
      checkpoint();
      stops.splice(idx,1);
      dialog.close();
      commit();
      info(p.name + " removed.");
    });
    el("edit-stop-form").addEventListener("submit", e => {
      e.preventDefault();
      checkpoint();
      stops.splice(idx, 1);
      selected = Number(day.value);
      trip.days[selected].splice(Number(position.value),0,p.id);
      dialog.close();
      commit();
      info(`${p.name} is now stop ${Number(position.value) + 1} on day ${selected + 1}.`);
    });
  }
  el("trip-stops").addEventListener("click", e => {
    const row = e.target.closest("[data-stop]");
    if (!row) return;
    const p = lookup(row.dataset.stop);
    if (e.target.closest("[data-edit]")) editStop(p);
    else if (e.target.closest("[data-locate]")) {
      mapView.select(p.id,true);
      if (window.matchMedia("(max-width: 760px)").matches) el("trip-route").scrollIntoView({block:"start"});
    } else if (e.target.closest("[data-inspect]")) {
      const origin = baseForDay(selected);
      openDetails({...p, distance:distanceKm(origin,p)}, origin);
    }
  });

  function addDialog(savedOnly = false) {
    modal("Add a stop", `<div class="trip-editor">
      <label>Add to<select id="add-day">${trip.days.map((_,i) => option(i,"Day "+(i+1))).join("")}</select></label>
      <label>Find a place<input type="search" id="stop-query" placeholder="Search by name, city or category"></label>
      <label class="saved-check"><input type="checkbox" id="just-saved" ${savedOnly ? "checked" : ""}>Saved places only</label>
      <div id="add-options"></div></div>`);
    const day = el("add-day"), query = el("stop-query"), list = el("add-options"), only = el("just-saved");
    day.value = String(selected);
    function populate() {
      const d = Number(day.value), stops = trip.days[d];
      const from = lookup(stops[stops.length-1]) || baseForDay(d);
      const q = query.value.trim().toLowerCase();
      const used = new Set(trip.days.flat());
      const matches = places.filter(p => (!only.checked || getSaved().has(p.id)) &&
        [p.name,p.city,p.category].join(" ").toLowerCase().includes(q))
        .sort((a,b) => Number(used.has(a.id))-Number(used.has(b.id)) || distanceKm(from,a)-distanceKm(from,b));
      list.innerHTML = matches.map(p => `<button type="button" class="add-option" data-pick="${esc(p.id)}" ${used.has(p.id) ? "disabled" : ""}>
        <span class="saved-thumb">${placeImage(p)}</span><span><strong>${esc(p.name)}</strong>
        <small>${used.has(p.id) ? "Already on day " + (trip.days.findIndex(ids => ids.includes(p.id))+1) : esc(p.city) + " · " + esc(formatDistance(distanceKm(from,p)))}</small></span>
        ${used.has(p.id) ? "" : icon("plus")}</button>`).join("") || "<p>No matching places. Try another search or turn off the saved filter.</p>";
      list.scrollTop = 0;
    }
    for (const control of [query,only,day]) control.addEventListener("input", populate);
    list.addEventListener("click", e => {
      const b = e.target.closest("[data-pick]");
      if (!b || b.disabled) return;
      checkpoint();
      selected = Number(day.value);
      trip.days[selected].push(b.dataset.pick);
      dialog.close();
      commit();
      info(lookup(b.dataset.pick).name + " added to day " + (selected+1) + ".");
    });
    populate();
    query.focus();
  }
  el("add-stop").addEventListener("click", () => addDialog());
  el("describe-trip").addEventListener("click", () => {
    modal("Describe your trip", `<p>Include a starting city, 1–7 days, a pace or one interest. We’ll match these words to your trip settings.</p>
      <form id="request-form" class="trip-editor">
        <label>Trip description<textarea rows="3" id="trip-text" required maxlength="350" placeholder="A relaxed 3-day trip from Ella to see waterfalls"></textarea></label>
        <div class="request-examples"><button type="button">2 days of culture in Kandy</button>
        <button type="button">3 days on a relaxed beach trip in Mirissa</button></div>
        <p role="alert" id="request-error" hidden></p><button class="button" type="submit">Build trip</button>
      </form>`);
    const text = el("trip-text");
    text.focus();
    for (const b of body.querySelectorAll(".request-examples button")) {
      b.addEventListener("click", () => { text.value = b.textContent; text.focus(); });
    }
    el("request-form").addEventListener("submit", e => {
      e.preventDefault();
      const input = tripRequest(text.value,cities);
      const warning = el("request-error");
      if (!Object.values(input).some(v => v !== undefined) || input.length < 1 || input.length > 7) {
        warning.hidden = false;
        warning.textContent = "Try a listed city, 1–7 days, or an interest like beaches.";
        return;
      }
      dialog.close();
      rebuild(input.city ?? starts[Number(start.value)], input.length ?? Number(duration.value),
        input.pace ?? Number(pace.value), input.theme ?? interest.value);
    });
  });
  el("trip-export").addEventListener("click", () => {
    const text = ["PearlGuide | Sri Lanka", `From ${trip.origin.name} · ${numberText(trip.days.length,"day")}`, ""];
    trip.days.forEach((ids,d) => {
      text.push(`Day ${d+1} · Start at ${baseForDay(d).name}`);
      if (!ids.length) text.push("No stops planned");
      getLegs(d).forEach(({place:p,km}, i) => {
        text.push(`${i+1}. ${p.name} (${p.city}) · ${formatDistance(km)}`,
          `https://www.google.com/maps/search/?api=1&query=${p.lat}%2C${p.lon}`);
      });
      text.push("");
    });
    text.push("Distances are straight-line estimates between consecutive stops.");
    const summary = text.join("\n");
    modal("Export itinerary", `<pre id="trip-print">${esc(summary)}</pre>
      <div class="dialog-actions"><a class="button" download="PearlGuide-itinerary.txt" href="data:text/plain;charset=utf-8,${encodeURIComponent(summary)}">Download text</a>
      <button class="button outline" id="trip-copy">Copy</button><button class="button outline" id="print-btn">Print</button></div>`);
    el("print-btn").addEventListener("click", () => window.print());
    el("trip-copy").addEventListener("click", async e => {
      const b = e.currentTarget;
      try {
        await navigator.clipboard.writeText(summary);
        b.textContent = "Copied";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(el("trip-print"));
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
        b.textContent = "Selected for copying";
      }
    });
  });

  let pendingId, wantSaved = false;
  function handleEntry() {
    open();
    if (pendingId) {
      const p = lookup(pendingId);
      const day = trip.days.findIndex(ids => ids.includes(pendingId));
      if (day < 0) {
        checkpoint();
        trip.days[selected].push(pendingId);
        commit();
      } else {
        selected = day;
        if (!keep) persist();
        render();
      }
      info(`${p.name} is on day ${selected+1}.`);
      highlight(pendingId);
      pendingId = null;
      el("itinerary").scrollIntoView({block:"start"});
    } else if (wantSaved && getSaved().size) {
      if (keep) addDialog(true);
      else rebuild(current(), Math.min(7,Math.ceil(getSaved().size/3)),3,"Saved places");
    }
    wantSaved = false;
  }
  function go(id, savedOnly = false) {
    pendingId = id;
    wantSaved = savedOnly;
    if (location.hash === "#planner") handleEntry();
    else location.hash = "#planner";
  }
  return { enter: handleEntry, go, contains: id => Boolean(trip?.days.flat().includes(id)) };
}
