const paths = {
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  arrowUp: '<path d="M7 17 17 7M7 7h10v10"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4 4"/>',
  bookmark: '<path d="M6 4h12v17l-6-4-6 4z"/>',
  voice: '<path d="M21 11a8 8 0 0 1-8 8H6l-4 3V11a9 9 0 0 1 18 0Z"/><path d="M7 10h8m-8 4h5"/>',
  explore: '<circle cx="12" cy="12" r="9"/><path d="m16 8-3 5-5 3 3-5z"/>',
  perspectives: '<path d="M3 4h7a3 3 0 0 1 3 3v14a4 4 0 0 0-4-3H3zM21 4h-5a3 3 0 0 0-3 3v14a4 4 0 0 1 4-3h4z"/>',
  power: '<path d="m3 8 9-5 9 5H3Zm2 3v7m5-7v7m4-7v7m5-7v7M3 21h18"/>',
  trimarc: '<path d="M5 4v16M12 4v16M19 4v16"/><circle cx="5" cy="14" r="2"/><circle cx="12" cy="8" r="2"/><circle cx="19" cy="16" r="2"/>',
  energy: '<path d="m13 2-9 12h7l-1 8L20 9h-7z"/>',
  water: '<path d="M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Z"/><path d="M8 15a4 4 0 0 0 4 4"/>',
  transport: '<rect x="5" y="3" width="14" height="15" rx="3"/><path d="M5 11h14M8 18l-2 3m10-3 2 3M9 6h6"/><circle cx="9" cy="14.5" r=".8"/><circle cx="15" cy="14.5" r=".8"/>',
  ai: '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4M10 10h4v4h-4z"/>',
  democracy: '<path d="M4 8h16v13H4zM8 4l5-2 4 8-5 3zM8 16h8"/>',
  all: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z"/><path d="m8 12 3 3 5-6"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5"/>',
  edit: '<path d="m4 16 12-12 4 4L8 20l-5 1zM13 7l4 4"/>',
  history: '<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v6l4 2"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
  link: '<path d="m10 13 4-4M8 15l-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 2 1-1a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  leaf: '<path d="M20 3C9 1 2 8 5 15s16 4 15-12ZM5 20l9-10"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
};
export function icon(name, className = '') {
  return `<svg class="icon ${className}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.voice}</svg>`;
}
export function forumGraphic() {
  return `<svg class="forum-graphic" viewBox="0 0 450 340" fill="none" aria-hidden="true">
  <circle cx="243" cy="169" r="135" stroke="currentColor" stroke-opacity=".13"/><circle cx="243" cy="169" r="100" stroke="currentColor" stroke-opacity=".13"/><circle cx="243" cy="169" r="65" stroke="currentColor" stroke-opacity=".13"/>
  <path d="M68 248 181 198M323 68 285 120M366 249l-79-51M90 73l109 64" stroke="currentColor" stroke-opacity=".3" stroke-dasharray="4 5"/>
  <rect x="151" y="115" width="177" height="110" rx="19" fill="#e8e9d8"/><path d="m176 222-9 23 42-22" fill="#e8e9d8"/><path d="M181 145h114M181 164h95M181 183h67" stroke="#506658" stroke-width="5" stroke-linecap="round"/>
  <rect x="36" y="39" width="116" height="76" rx="14" fill="#cbb08b"/><path d="m117 110 12 18-37-17" fill="#cbb08b"/><path d="M58 64h68M58 82h44" stroke="#5e4b35" stroke-width="4" stroke-linecap="round"/>
  <rect x="318" y="29" width="82" height="74" rx="14" fill="#789c88"/><path d="m336 99-4 14 22-12" fill="#789c88"/><path d="m338 66 13 12 25-27" stroke="#ecf0e5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="325" y="239" width="100" height="60" rx="13" fill="#ad7052"/><path d="m342 241-4-14 24 14" fill="#ad7052"/><path d="M347 263h56M347 278h33" stroke="#f7e8d9" stroke-width="4" stroke-linecap="round"/>
  <circle cx="65" cy="255" r="29" fill="#99ac95"/><path d="M65 268v-20m0 10c-12 0-16-7-15-15 10 0 16 5 15 15Zm0-7c0-10 6-15 14-14 1 9-4 15-14 14Z" stroke="#29473b" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="246" cy="29" r="4" fill="#cbb08b"/><circle cx="422" cy="170" r="5" fill="#99ac95"/><circle cx="163" cy="295" r="4" fill="#ad7052"/>
  </svg>`;
}
