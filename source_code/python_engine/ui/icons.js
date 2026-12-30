const paths = {
  globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 12h18"/>',
  instagram: '<rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.4"/><circle cx="17.6" cy="6.5" r=".6" fill="currentColor"/>',
  history: '<path d="M3 11a9 9 0 1 1 2.5 7M3 5v6h5m4-4v5l3 2"/>',
  settings: '<path d="m9 5 .7-3h4.6l.7 3 2 1.2 3-.8 2.2 4-2.2 2v2l2.2 2-2.2 4-3-.9-2 1.2-.7 2.3H9.7L9 19.7l-2-1.2-3 .9-2.2-4 2.2-2v-2l-2.2-2 2.2-4 3 .8Z"/><circle cx="12" cy="12" r="3.5"/>',
  userPlus: '<circle cx="9" cy="7" r="4"/><path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1m0-12h6m-3-3v6"/>',
  users: '<circle cx="9" cy="7.5" r="4"/><path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1m0-17a4 4 0 0 1 0 7.5m2 3a6 6 0 0 1 4 5.5v1"/>',
  userMinus: '<circle cx="9" cy="7" r="4"/><path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1m0-12h6"/>',
  userX: '<circle cx="8" cy="7" r="4"/><path d="M1.5 21v-1a6 6 0 0 1 6-6h1a6 6 0 0 1 6 6v1M16 7l6 6m-6 0 6-6"/>',
  heart: '<path d="M12 21 4 13C-2 6 6 0 11 5l1 1 1-1c5-5 13 1 7 8Z"/>',
  shield: '<path d="M12 2c2 2 6 3 9 3v6q0 7-9 11-9-4-9-11V5q6-1 9-3Z M8 12l3 3 5-6"/>',
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  upload: '<path d="M12 16V3m-5 5 5-5 5 5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/>',
  download: '<path d="M12 3v13m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  close: '<path d="M6 6l12 12M6 18 18 6"/>',
  filter: '<path d="M3 7h9m6 0h3M3 17h3m6 0h9"/><circle cx="15" cy="7" r="3"/><circle cx="9" cy="17" r="3"/>',
  gauge: '<path d="M3.6 18a10 10 0 1 1 16.8 0ZM12 14l4-5"/><circle cx="12" cy="14" r="1"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/>',
  external: '<path d="M14 3h7v7m0-7L10 14m0-10H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-5"/>',
  scan: '<path d="M3 8V5q0-2 2-2h3m8 0h3q2 0 2 2v3M3 16v3q0 2 2 2h3m8 0h3q2 0 2-2v-3M3 12h18"/>',
  folder: '<path d="M3 18V6q0-2 2-2h5l3 3h6q2 0 2 2v9q0 2-2 2H5q-2 0-2-2Z"/>',
  alert: '<circle cx="12" cy="12" r="10"/><path d="M12 7v6m0 3v.2"/>',
  verified: '<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M7 12l3 3 7-7" stroke="white"/>'
};

function icon(name) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true">' + paths[name] + '</svg>';
}

for (const slot of document.querySelectorAll('[data-icon]')) slot.innerHTML = icon(slot.dataset.icon);

const waves = `<svg class="waves" aria-hidden="true" viewBox="0 0 100 50" preserveAspectRatio="none">
  <path d="M0 50C46 49 41 4 74 10Q96 13 100 0V50Z" opacity=".46"/>
  <path d="M0 50C38 49 51 15 76 21Q92 25 100 15V50Z" opacity=".68"/>
  <path d="M11 50C62 48 42 27 83 32Q94 34 100 27V50Z"/>
</svg>`;
for (const stat of document.querySelectorAll('.stats > div')) stat.insertAdjacentHTML('beforeend', waves);
