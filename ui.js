const shapes = {
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M7 14h2m3 0h2m-7 3h2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  spark: '<path d="m10 4 2.5 6.5L19 13l-6.5 2.5L10 22l-2.5-6.5L1 13l6.5-2.5Z"/><path d="M19 2v6m-3-3h6"/>',
  more: '<g fill="currentColor"><circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/></g>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/>',
  bookmark: '<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z"/>',
  route: '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M9 6h5a4 4 0 0 1 0 8h-4a2 2 0 0 0 0 4h5"/>',
  map: '<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2V5Zm6-2v15m6-12v15"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1"/>',
  previous: '<path d="m14 6-6 6 6 6"/>',
  next: '<path d="m10 6 6 6-6 6"/>',
  brand: '<path d="M21 3c.9.9.1 2.7-.9 3.8l-4.2 4.5 1.7 8.3-2.1 2.1-3.6-7-4.8 4-.1 2.5-1.6 1.4-1.2-3.4L1 18l1.3-1.6 2.5-.1 4.1-4.8-7.1-3.6 2.1-2.1 8.4 1.7 4.5-4.2C18 2.3 20.2 2.1 21 3Z" fill="currentColor" stroke-width=".8"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
  pin: '<path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/>',
  search: '<circle cx="10.7" cy="10.7" r="6.2"/><path d="m15.5 15.5 4.2 4.2"/>',
  target: '<circle cx="12" cy="12" r="6.6"/><circle cx="12" cy="12" r="2.2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  sliders: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="white"/><circle cx="15" cy="17" r="2" fill="white"/>',
  sort: '<path d="M8 4v15m-3-3 3 3 3-3m3-10h6m-6 4h5m-5 4h4"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  all: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  beach: '<path d="M3 13c0-4 4-7 9-7s9 3 9 7c-2-2-4-2-6 0-2-2-4-2-6 0-2-2-4-2-6 0Zm9 0v7m-7 0h14M12 4v2"/>',
  heritage: '<path d="m3 9 9-5 9 5H3Zm2 11h14M7 12v5m5-5v5m5-5v5"/>',
  leaf: '<path d="M20 4c0 9-4 14-9 14a5 5 0 0 1-5-5c0-6 7-8 14-9ZM4 20l9-9"/>',
  mountain: '<path d="m3 19 6-11 3 5 3-7 6 13H3Zm4-7 2 2 2-2m3-3 2 2 1-1"/>',
  waterfall: '<path d="M6 3h12M8 4v8l-3 5m7-13v10l-2 5m6-15v9l3 5M4 22h16"/>',
  wildlife: '<ellipse cx="7" cy="9" rx="2" ry="2.6" transform="rotate(-20 7 9)"/><ellipse cx="12" cy="6" rx="2" ry="2.6"/><ellipse cx="17" cy="9" rx="2" ry="2.6" transform="rotate(20 17 9)"/><path d="M7 17c0-2.5 2.7-5 5-5s5 2.5 5 5c0 2.7-3 3-5 1.9-2 1.1-5 .8-5-1.9Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  fit: '<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/><circle cx="12" cy="12" r="3"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8v.1"/>'
};

export function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name] ?? shapes.pin}</svg>`;
}

export function escapeHtml(value) {
  const chars = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value).replace(/[&<>"']/g, char => chars[char]);
}
