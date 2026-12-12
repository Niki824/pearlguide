import { distanceKm } from "./engine.js";

// Keep each leg close to the previous stop. A small tie-breaker favors variety.
export function suggestDays(places, origin, length, pace, theme, saved) {
  const pool = places.filter(p => p.id !== origin.excludeId &&
    (theme === "All places" || (theme === "Saved places" ? saved.has(p.id) : theme === p.category)));
  const days = Array.from({ length }, () => []);
  let current = origin;
  const count = Math.min(pool.length, length * pace);
  for (let day = 0; day < length && pool.length; day++) {
    const target = Math.floor(count / length) + (day < count % length ? 1 : 0);
    for (let i = 0; i < target; i++) {
      const cost = p => distanceKm(current, p) + (current.category === p.category ? 0.65 : 0);
      pool.sort((a, b) => cost(a) - cost(b) || a.name.localeCompare(b.name));
      current = pool.shift();
      days[day].push(current.id);
    }
  }
  return days;
}

export function tripRequest(text, cities) {
  const query = text.toLowerCase().replace(/[-_]/g, " ");
  const city = [...cities].sort((a, b) => b.name.length - a.name.length)
    .find(c => (" " + query.replace(/[^a-z ]/g, " ") + " ").includes(" " + c.name.toLowerCase() + " "));
  const duration = query.match(/\b(\d+)\s*(?:(?:relaxed|busy|slow|balanced|active)\s+)?days?\b/);
  const categories = [
    [/beach|ocean|coast|sea\b/, "Beaches"], [/waterfall/, "Waterfalls"],
    [/wildlife|safari|elephant|national park/, "Wildlife"], [/tea\b|plantation|hill country/, "Tea country"],
    [/heritage|cultur|temple|historic|museum/, "Heritage"], [/nature|garden|forest|lake/, "Nature"],
    [/saved|bookmark/, "Saved places"], [/anything|all places|mix/, "All places"]
  ];
  const theme = categories.find(([re]) => re.test(query))?.[1];
  const pace = /relax|slow|easy/.test(query) ? 2 : /active|busy|packed/.test(query) ? 4 :
    /balanced/.test(query) ? 3 : undefined;
  return { city, length: duration ? Number(duration[1]) : undefined, theme, pace };
}
