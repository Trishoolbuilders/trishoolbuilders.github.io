// One house from foundation to finish: slide through the site photos, or pick a stage.
const $ = (s) => document.querySelector(s);
const clamp = (v) => Math.min(Math.max(v, 0), 1);
const plain = matchMedia('(prefers-reduced-motion: reduce)').matches;
const slide = $('.case input'), photos = [...document.querySelectorAll('.case__photo img')], steps = [...document.querySelectorAll('.case li button')];
let move = 0;
const show = () => {
  const v = +slide.value, now = Math.round(v), name = steps[now].textContent;
  photos.forEach((p, i) => { if (i) p.style.opacity = clamp(v - i + 1); }); // each photo fades in over the one before
  steps.forEach((b, i) => b.setAttribute('aria-pressed', i === now));
  slide.setAttribute('aria-valuetext', name);
  $('.case__now').textContent = name;
};
const go = (to) => {
  cancelAnimationFrame(move);
  if (plain) { slide.value = to; show(); return; }
  const from = +slide.value, begin = performance.now();
  (function step(ms) { const k = clamp((ms - begin) / 500); slide.value = from + (to - from) * k; show(); if (k < 1) move = requestAnimationFrame(step); })(begin);
};
slide.addEventListener('input', () => { cancelAnimationFrame(move); show(); });
slide.addEventListener('change', () => go(Math.round(slide.value))); // let go: settle on the nearest photo
steps.forEach((b, i) => b.addEventListener('click', () => go(i)));
show();
