// Land and house planner: sizes, an isometric drawing and a ready-made WhatsApp message.
export const SQM = 0.09290304;
export const UNITS = { // [name, sq ft] for the big and the small unit
  ktm: [['ropani', 5476], ['aana', 342.25]],
  chitwan: [['kattha', 3645], ['dhur', 182.25]],
};

export const num = (v) => { const n = Number(v); return n > 0 && Number.isFinite(n) ? n : 0; };
export const landSqft = (place, big, small) => num(big) * UNITS[place][0][1] + num(small) * UNITS[place][1][1];
export function sizes(land, share, floors) { // share is 0 to 1
  const ground = land * share;
  return { ground, whole: ground * floors, open: land - ground };
}
export const fmt = (n) => n.toLocaleString('en-IN', { maximumFractionDigits: 0 });

export function message(w, p) {
  const land = UNITS[p.place].map(([unit], i) => num(p.land[i]) && `${num(p.land[i])} ${w[unit]}`).filter(Boolean).join(' ');
  const area = landSqft(p.place, ...p.land);
  return [
    w.greeting,
    `${w.land}: ${land} (${fmt(area)} ${w.sqft}), ${p.placeName}`,
    `${w.floors}: ${p.floorsName}`,
    `${w.bedrooms}: ${p.bedrooms}`,
    `${w.covers}: ${p.percent}${w.coversOf}`,
    `${w.whole}: ${w.about} ${fmt(sizes(area, p.percent / 100, p.floors).whole)} ${w.sqft}`,
    p.have.length && `${w.have}: ${p.have.join(', ')}`,
  ].filter(Boolean).join('\n');
}

// Plot corners are (u, v) from 0 to 1; z is height in viewBox units.
const pt = (u, v, z = 0) => [200 + (u - v) * 180, 150 + (u + v) * 90 - z];
const poly = (points, fill, extra = '') => `<polygon points="${points.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')}" fill="${fill}" ${extra}/>`;
// a piece of an upright face that runs from a to b: s along it, z up
const panel = (a, b, s0, s1, z0, z1, fill) => {
  const at = (s, z) => pt(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, z);
  return poly([at(s0, z0), at(s1, z0), at(s1, z1), at(s0, z1)], fill);
};

export function drawing(share, floors) {
  const k = Math.sqrt(share), lo = (1 - k) / 2, hi = lo + k, H = 34; // square footprint: area = share of the plot
  const wall = (a, b) => panel(a, b, 0, 1, 0, 9, '#cfd8de') + `<path d="M${pt(...a, 9)}L${pt(...b, 9)}" stroke="#8b9195" stroke-width="2"/>`;
  let house = '';
  for (let i = 0; i < Math.ceil(floors); i++) {
    const half = floors - i < 1, v1 = half ? lo + k / 2 : hi; // the half floor sits at the back
    const z = i * H, L = [lo, v1], C = [hi, v1], R = [hi, lo];
    house += panel(L, C, 0, 1, z, z + H, '#f3f4f2') + panel(C, R, 0, 1, z, z + H, '#cfd8de');
    for (const [a, b] of [[L, C], [C, R]]) for (const s of [0.14, 0.66]) house += panel(a, b, s, s + 0.2, z + 10, z + 25, '#ffd58a');
    house += panel(C, R, 0.42, 0.56, z, z + H, '#9b4f38');
    if (i === 0) house += panel(L, C, 0.43, 0.57, 0, 24, '#9b4f38');
    if (!half) house += panel(L, C, 0.93, 1, z, z + H, '#f0a01c');
    house += poly([pt(lo, lo, z + H), pt(hi, lo, z + H), pt(hi, v1, z + H), pt(lo, v1, z + H)], '#f3f4f2', 'stroke="#8b9195" stroke-width="2.5"');
  }
  return poly([pt(0, 0), pt(1, 0), pt(1, 1), pt(0, 1)], '#8fa36a') + wall([0, 0], [1, 0]) + wall([0, 0], [0, 1])
    + `<g>${house}</g>` + wall([0, 1], [1, 1]) + wall([1, 0], [1, 1]);
}

if (typeof document !== 'undefined') init(document.getElementById('planner'));

function init(root) {
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const send = $('#plan-send'), base = send.getAttribute('href');
  let beds = 4, drawn = '';

  function update() {
    const place = $('[name=planner-place]:checked');
    const floors = $('[name=planner-floors]:checked');
    const percent = +$('#plan-share').value;
    const land = UNITS[place.value].map(([unit]) => $(`#plan-${unit}`).value);
    const area = landSqft(place.value, ...land);
    const r = sizes(area, percent / 100, +floors.value);
    const show = (n) => (area ? `${fmt(n)} ${root.dataset.sqft}` : '–');

    $$('[data-place]').forEach((el) => { el.hidden = el.dataset.place !== place.value; });
    $('#plan-share-out').textContent = `${percent}%`;
    $('#plan-beds').textContent = beds;
    $('#plan-land').textContent = area ? `${show(area)} (${fmt(area * SQM)} ${root.dataset.sqm})` : '–';
    $('#plan-ground').textContent = show(r.ground);
    $('#plan-whole').textContent = show(r.whole);
    $('#plan-open').textContent = show(r.open);

    const text = area && message(root.dataset, {
      place: place.value, placeName: place.nextElementSibling.textContent, land, percent, bedrooms: beds,
      floors: +floors.value, floorsName: floors.nextElementSibling.textContent,
      have: $$('[name=planner-have]:checked').map((c) => c.nextElementSibling.textContent),
    });
    send.href = text ? `${base}?text=${encodeURIComponent(text)}` : base;
    send.setAttribute('aria-disabled', !text);

    const key = `${percent} ${floors.value}`;
    if (key === drawn) return;
    const svg = $('#plan-drawing');
    svg.innerHTML = drawing(percent / 100, +floors.value);
    if (drawn && !still.matches) svg.querySelector('g').animate([{ opacity: 0.3, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' });
    drawn = key;
  }

  root.addEventListener('input', update);
  $$('[data-step]').forEach((b) => b.addEventListener('click', () => {
    beds = Math.min(10, Math.max(1, beds + +b.dataset.step));
    update();
  }));
  send.addEventListener('click', (e) => { if (send.getAttribute('aria-disabled') === 'true') e.preventDefault(); });
  update();
}
