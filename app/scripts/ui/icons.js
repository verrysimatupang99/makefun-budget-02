const strokeIcon = (paths) => paths;

export const iconPaths = {
  barn: strokeIcon('<path d="M3 10.5 12 4l9 6.5v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5v-8Z"/><path d="m7 20 5-5 5 5M7 12h10M12 4v5"/>'),
  dashboard: strokeIcon('<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/>'),
  envelope: strokeIcon('<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5h11A2.5 2.5 0 0 1 20 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5v-9Z"/><path d="M4 8.5h16M8 5v4M16 5v4"/>'),
  ledger: strokeIcon('<path d="M6 3.5h12A1.5 1.5 0 0 1 19.5 5v14A1.5 1.5 0 0 1 18 20.5H6A1.5 1.5 0 0 1 4.5 19V5A1.5 1.5 0 0 1 6 3.5Z"/><path d="M8 8h8M8 12h8M8 16h4"/>'),
  target: strokeIcon('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>'),
  chart: strokeIcon('<path d="M4 19V5"/><path d="M4 19h16"/><path d="m7 14 3-4 3 2 4-6"/><path d="M17 6h2v2"/>'),
  basket: strokeIcon('<path d="M5 9h14l-1.5 10a2 2 0 0 1-2 1.7h-7A2 2 0 0 1 6.5 19L5 9Z"/><path d="M8 9a4 4 0 0 1 8 0M9 13v4M15 13v4M12 13v5"/>'),
  home: strokeIcon('<path d="m4 11 8-6 8 6v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8Z"/><path d="M9.5 20v-6h5v6"/>'),
  book: strokeIcon('<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v16H6.5A1.5 1.5 0 0 0 5 20.5v-16Z"/><path d="M5 19a1.5 1.5 0 0 1 1.5-1.5H19M9 7h6"/>'),
  bolt: strokeIcon('<path d="M13 2 5 13h5l-1 9 8-11h-5l1-9Z"/>'),
  wheel: strokeIcon('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 4v6M5 15l5-2M19 15l-5-2"/>'),
  heart: strokeIcon('<path d="M12 20s-7-4.3-8.5-9A4.7 4.7 0 0 1 12 6.7 4.7 4.7 0 0 1 20.5 11c-1.5 4.7-8.5 9-8.5 9Z"/>'),
  people: strokeIcon('<circle cx="8" cy="9" r="3"/><circle cx="16.5" cy="10" r="2.5"/><path d="M3.5 19c.5-3 2.4-5 4.5-5s4 2 4.5 5M13 18c.6-2.3 1.9-3.7 3.5-3.7 1.4 0 2.7 1.1 3.2 3"/>'),
  gift: strokeIcon('<path d="M4.5 9h15v10.5h-15V9Z"/><path d="M3 5.5h18V9H3zM12 5.5v14M12 5.5c-4 0-4.5-3-2.5-3.5C11 1.7 12 5.5 12 5.5Zm0 0c4 0 4.5-3 2.5-3.5C13 1.7 12 5.5 12 5.5Z"/>'),
  cup: strokeIcon('<path d="M5 8h11v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8Z"/><path d="M16 9h1.5a2.5 2.5 0 0 1 0 5H16M8 4.5c0 1-1 1.4-1 2.4M12 4.5c0 1-1 1.4-1 2.4"/>'),
  shield: strokeIcon('<path d="M12 3 19 6v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z"/><path d="m9 12 2 2 4-5"/>'),
  route: strokeIcon('<circle cx="5" cy="17" r="2"/><circle cx="19" cy="7" r="2"/><path d="M7 17h6a3.5 3.5 0 0 0 0-7h-2a3.5 3.5 0 0 1 0-7h6"/>'),
  hammer: strokeIcon('<path d="m14 5 5 5-2 2-5-5 2-2Z"/><path d="m12 7-8.5 8.5a2.1 2.1 0 0 0 3 3L15 10M16 3l5 5"/>'),
  cap: strokeIcon('<path d="m2.5 9 9.5-5 9.5 5-9.5 5-9.5-5Z"/><path d="M6 11v4c0 2 2.7 4 6 4s6-2 6-4v-4M21 9v6"/>'),
  plus: strokeIcon('<path d="M12 5v14M5 12h14"/>'),
  minus: strokeIcon('<path d="M5 12h14"/>'),
  arrow: strokeIcon('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  search: strokeIcon('<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>'),
  filter: strokeIcon('<path d="M4 5h16l-6 7v5l-4 2v-7L4 5Z"/>'),
  download: strokeIcon('<path d="M12 3v11m0 0 4-4m-4 4-4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'),
  print: strokeIcon('<path d="M7 8V3h10v5M7 17H4v-6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6h-3"/><path d="M7 14h10v7H7v-7Z"/>'),
  calendar: strokeIcon('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>'),
  check: strokeIcon('<path d="m4.5 12.5 5 5 10-11"/>'),
  clock: strokeIcon('<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3.5 2"/>'),
  spark: strokeIcon('<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m18.5 15.5.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"/>'),
  warning: strokeIcon('<path d="M12 4 2.8 20h18.4L12 4Z"/><path d="M12 9v5M12 17.5v.1"/>'),
  close: strokeIcon('<path d="m6 6 12 12M18 6 6 18"/>'),
  refresh: strokeIcon('<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/>'),
  leaf: strokeIcon('<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15Z"/><path d="M5 19c3-6 7-9 12-11"/>'),
};

export function icon(name, size = 20, label = '') {
  const paths = iconPaths[name] ?? iconPaths.spark;
  const aria = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return `<svg class="icon icon-${name}" ${aria} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}
