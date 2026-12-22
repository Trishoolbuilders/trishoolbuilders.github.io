// Home page controller: turns scrolling into the 3D story, the site board and the opening doors.
const $ = (s, r = document) => r.querySelector(s);
const root = document.documentElement;
const story = $('#story'), stage = $('.story__stage'), ui = $('.story__ui'), board = $('.board');
const clamp = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const plain = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- doors: work with or without 3D ----------
const rooms = [...document.querySelectorAll('.room__frame')];
function openDoors() {
  const h = innerHeight;
  rooms.forEach((r) => {
    const b = r.getBoundingClientRect();
    if (b.top < h * 1.2 && b.bottom > -h * 0.2) r.style.setProperty('--open', seg(h * 0.8 - b.top, 0, h * 0.5).toFixed(3));
  });
}
addEventListener('scroll', openDoors, { passive: true });
openDoors();

// ---------- the 3D story ----------
const webgl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
if (plain || !webgl) root.classList.add('no-3d');
else start().catch((e) => { console.error(e); root.classList.add('no-3d'); });

async function start() {
  const END = 13, UNIT = 0.8; // story length, and how many screens of scrolling one step takes
  story.style.setProperty('--len', END * UNIT + 1);
  const { createHouse } = await import('./house.js');
  await document.fonts.ready;
  const small = Math.min(screen.width, screen.height) < 700 || (navigator.deviceMemory || 8) < 4;
  const house = createHouse($('.story__canvas'), { small });

  const stages = [...document.querySelectorAll('.stages li')].map((el) => ({ el, from: +el.dataset.from }));
  const day = $('#day');
  const jumps = stages.map(({ el, from }, i) => { // one clickable piece of the progress line per stage
    const b = document.createElement('button'), to = stages[i + 1] ? stages[i + 1].from : 11.7;
    b.type = 'button'; b.title = $('h2', el).textContent; b.setAttribute('aria-label', b.title); b.append(document.createElement('i'));
    b.addEventListener('click', () => scrollTo({ top: story.offsetTop + (from + (to - from) * 0.6) * UNIT * screenH, behavior: 'smooth' }));
    $('.board__steps').append(b);
    return { b, from, to };
  });
  const DAYS = [[1.7, 1], [3.05, 14], [4.5, 45], [6.3, 130], [7.7, 200], [9.05, 280], [10.4, 350], [11.2, 365]];
  const dayAt = (t) => {
    let i = 0;
    while (i < DAYS.length - 2 && t > DAYS[i + 1][0]) i++;
    const [a, x] = DAYS[i], [b, y] = DAYS[i + 1];
    return Math.round(x + (y - x) * seg(t, a, b));
  };

  // measure the text blocks and give the camera only the space they leave free
  let screenH = 1;
  function measure() {
    const W = stage.clientWidth, H = stage.clientHeight, top = $('.site-header').offsetHeight, uiH = ui.clientHeight;
    const g = Math.max(10, W * 0.018), hero = $('.hero').offsetHeight, bh = board.offsetHeight;
    const beside = matchMedia('(min-aspect-ratio: 1/1) and (min-width: 540px)').matches; // same rule as home.css
    screenH = uiH;
    const room = Math.max(uiH - top - hero - g, 60), hh = Math.min(room, W * (W > H ? 0.25 : 0.36)); // keep the name close to the words, with sky above
    const heroFree = { x: g, y: top + room - hh, w: W - 2 * g, h: hh };
    const left = board.getBoundingClientRect().right;
    const free = beside ? { x: left + g, y: top + g, w: W - left - 2 * g, h: uiH - top - 2 * g } : { x: g, y: top + g / 2, w: W - 2 * g, h: Math.max(uiH - bh - 12 - top - 1.5 * g, 60) };
    house.layout(W, H, [heroFree, free, { x: 0, y: 0, w: W, h: H }]);
  }

  let t = 0, last = 0, begin = 0, current = null, running = false, slow = 0;
  const target = () => Math.min(Math.max(-story.getBoundingClientRect().top / (screenH * UNIT), 0), END);
  function words() {
    const s = stage.style, copy = 1 - seg(t, 0.2, 0.6);
    s.setProperty('--hero', (1 - seg(t, 0.4, 1)).toFixed(3));
    s.setProperty('--copy', copy.toFixed(3));
    s.setProperty('--copy-vis', copy > 0 ? 'visible' : 'hidden');
    s.setProperty('--light', seg(t, 12.4, 12.72).toFixed(3));
    board.classList.toggle('is-on', t > 1.7 && t < 11.95);
    const now = stages.filter((x) => t >= x.from).pop() || stages[0];
    if (now !== current) { current = now; stages.forEach((x) => x.el.classList.toggle('is-on', x === now)); }
    const d = dayAt(t);
    if (day.textContent !== String(d)) day.textContent = d;
    jumps.forEach(({ b, from, to }) => b.style.setProperty('--done', seg(t, from, to).toFixed(2)));
    root.classList.toggle('can-turn', t > 10 && t < 11.9);
  }
  function tick(ms) {
    if (!running) return;
    requestAnimationFrame(tick);
    const dt = Math.min((ms - last) / 1000, 0.1); last = ms;
    begin ||= ms;
    // on a slow device, lower the drawing resolution until it keeps up
    slow = dt > 0.027 ? slow + 1 : Math.max(slow - 0.5, 0);
    if (slow > 24 && ms - begin > 3000) { slow = 0; house.ease(); }
    const to = target();
    t += (to - t) * (1 - Math.exp(-dt * 7));
    if (Math.abs(to - t) < 0.0005) t = to;
    house.frame(t, ms / 1000, seg(ms - begin, 300, 3000));
    words();
  }
  measure();
  house.frame((t = target()), 0, 0);
  words();
  root.classList.add('is-ready');

  let w = innerWidth, h = innerHeight;
  addEventListener('resize', () => { // ignore the small height change when a phone hides its address bar
    if (innerWidth === w && Math.abs(innerHeight - h) < 120) return;
    w = innerWidth; h = innerHeight; measure();
  });
  if (matchMedia('(hover: hover)').matches) stage.addEventListener('pointermove', (e) => house.pointer(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5));
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) { running = true; last = performance.now(); requestAnimationFrame(tick); } else if (!e.isIntersecting) running = false;
  }).observe(stage);

  // drag the finished house to turn it, or use the buttons
  const canvas = $('.story__canvas');
  let grip = null;
  canvas.addEventListener('pointerdown', (e) => { if (root.classList.contains('can-turn')) { grip = e.clientX; canvas.setPointerCapture(e.pointerId); } });
  canvas.addEventListener('pointermove', (e) => { if (grip !== null) { house.turn((grip - e.clientX) * 0.28); grip = e.clientX; } });
  for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, () => { grip = null; });
  document.querySelectorAll('[data-turn]').forEach((b) => b.addEventListener('click', () => house.turn(+b.dataset.turn)));
  const choose = (name, act) => {
    const all = [...document.querySelectorAll(`[data-${name}]`)];
    all.forEach((b) => b.addEventListener('click', () => { act(b.dataset[name]); all.forEach((x) => x.setAttribute('aria-pressed', x === b)); }));
  };
  choose('finish', (v) => house.setFinish(v));
  choose('day', (v) => house.setDay(v === '1'));
}
