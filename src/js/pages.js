// Photos that open large, and tick lists that write a WhatsApp message.
const ne = document.documentElement.lang === 'ne';

const photos = [...document.querySelectorAll('.shots button')];
if (photos.length) {
  const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const box = document.createElement('dialog');
  box.className = 'viewer';
  box.innerHTML = `<img alt=""><div><p></p>
    <button type="button" data-go="-1" aria-label="${ne ? 'अघिल्लो फोटो' : 'Previous photo'}">${icon('M15 5l-7 7 7 7')}</button>
    <button type="button" data-go="1" aria-label="${ne ? 'अर्को फोटो' : 'Next photo'}">${icon('M9 5l7 7-7 7')}</button>
    <button type="button" data-close aria-label="${ne ? 'बन्द गर्नुहोस्' : 'Close'}">${icon('M5 5l14 14M19 5L5 19')}</button></div>`;
  document.body.append(box);
  let now = photos[0];
  const show = (b) => {
    const img = b.querySelector('img');
    now = b;
    box.querySelector('img').src = img.src;
    box.querySelector('img').alt = img.alt;
    box.querySelector('p').textContent = b.parentElement.querySelector('figcaption').textContent;
  };
  const go = (step) => {
    const seen = photos.filter((b) => b.offsetParent); // a filter may hide some
    show(seen[(seen.indexOf(now) + step + seen.length) % seen.length]);
  };
  photos.forEach((b) => b.addEventListener('click', () => { show(b); box.showModal(); }));
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b?.dataset.go) go(+b.dataset.go); else if (b || e.target.tagName === 'IMG') box.close();
  });
  box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
}

for (const form of document.querySelectorAll('.pick')) {
  const send = form.querySelector('a.btn'), base = send.href;
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('change', () => {
    const list = [...form.querySelectorAll('input:checked')].map((c) => `- ${c.nextElementSibling.textContent.trim()}`);
    send.href = list.length ? `${base}?text=${encodeURIComponent([form.dataset.hello, ...list].join('\n'))}` : base;
  });
}
