# How a page file is written

Copy the shape of `services/construction.html`. First the `key: value` lines, then `---`, then the sections.

Keys: `title`, `description`, `name` (short, for the path line), `h1`, `intro`, `image` (name width height), `alt`, optional `focus` (object-position), optional `service` (an English option value of the form in home.template.html, chosen in advance), optional `ask` (heading over the form at the end of the page).

Every visible text, alt and label is `[[English||नेपाली]]`. Links use `/@L/...`. `@W` is the WhatsApp icon. The header, footer, path line, top photo and the contact form are added by the generator: never write them.

Building blocks (no new classes, no inline styles, no scripts):
- `<section class="part">` or `<section class="part part--mist">` (light blue ground) with `<div class="wrap">` inside. Alternate the two grounds.
- `<div class="wrap split">`: `<h2>` left, one block right. The block is often `<div class="prose">` with `p` and `h3`.
- `<ul class="cells">`: 3 to 11 short items, each `<li><h3/><p/></li>`. Not for steps in order.
- `<ul class="ticks">`: plain list of short lines.
- `<section class="steps">` with `<ol>`: only real sequences, `<li><h3/><p/></li>`. Add `steps--short` when there is no `<p>`.
- `<div class="shots">`: photos that open large when tapped, exactly as in construction.html.
- `<section class="faq">`: questions, exactly as in construction.html.
- Tick list that writes a WhatsApp message:
```html
<form class="pick" data-hello="[[Hello Trishool Builders, I need help with:||नमस्ते त्रिशूल बिल्डर्स, मलाई यसमा सहयोग चाहिएको छ:]]">
  <fieldset><legend>[[Tick what you need||चाहिएको कुरामा चिनो लगाउनुहोस्]]</legend>
    <label class="planner__check"><input type="checkbox"><span>[[Crack repair||चिरा मर्मत]]</span></label>
  </fieldset>
  <a class="btn btn--navy" target="_blank" rel="noopener" href="https://wa.me/9779801130903">@W[[Send on WhatsApp||ह्वाट्सएपमा पठाउनुहोस्]]</a>
</form>
```
- `<!--PLANNER-->`: the land and house planner section. `<!--NEXT-->`: links to the other services (last line of every service page).

Photos (file, size, what it shows):
construction-foundation 1200 900 dug ground · construction-structure 1200 900 footings with steel mats · construction-masonry 1200 900 workers between column steel · construction-frame 1200 900 ground beams and column steel · construction-progress 1200 900 workers and slab steel · masonry-progress 1200 900 brick house, mixer, workers · construction-front 768 1024 unfinished house front with columns and scaffold · construction-side 768 1024 unfinished brick house from the side · finishing-detail 1200 1600 brick shell with open windows · exterior-01 1200 1600 finished grey-white house · exterior-02 1200 1600 plastered house, nearly finished · exterior-03 1200 1600 plastered house behind an unfinished gate · exterior-04 1200 1600 finished house in brick and white · exterior-finished 768 1024 finished cream house with columns · hero 1920 1440 finished villa with a garden · interior-wip-01 1200 1600 bedroom being furnished · interior-wip-02 1200 1600 bathroom with a round tub, being finished · interior-pool 768 1024 room with a wide door to a pool, being finished
3D pictures of the same house as on the home page: still-marked, still-columns, still-walls, still-scaffold, still-day, still-evening (all 1400 1050)

Words: short plain sentences, as you would say them. Say only what the old page says: no new promises, prices, numbers, awards or guarantees. No "pending owner confirmation" notes. English: no exclamation marks, no arrows, no all-capitals labels. Nepali: everyday spoken Nepali written new, not a word-by-word translation; the old Nepali pages are stiff, so take the facts from them and not the wording. Use the same words as home.template.html (स्ट्रक्चर, ढलान, गारो, पिलर, BOQ, इस्टिमेट, नक्सा पास, ठेकेदार, फिनिसिङ, सुपरिवेक्षण, मर्मतसम्भार, नवीकरण र भित्री सजावट).
