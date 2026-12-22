# The Trishool web style

How this site looks and works, written so the same style can be used for another site.

## The idea

1. **The brand name is part of the story.** The page opens with TRISHOOL in big 3D letters. One letter is a real object from the trade (here the "I" is a concrete column). It is lifted out and becomes the first piece of the product.
2. **Scrolling makes the product.** Every screen of scrolling is one real stage of the work, in the true order, with one short sentence each. At the end the visitor can play with the finished product (turn it, day or evening, change colour).
3. **Then useful things, not slogans.** A tool that gives an answer in one minute (the planner), real photos, what we do, how it goes, questions, contact.
4. **Everything ends in WhatsApp.** Tools, tick lists and the form write the message for the visitor.

For another trade, keep these four and change the object, the stages and the tool.

## Colours (top of `src/css/home.css`)

| Name | Value | Use |
|---|---|---|
| night | `#06243a` | dark ground, main buttons |
| navy | `#0b3a5c` | big letters, hover |
| marigold | `#f0a01c` | the one accent: main action, handles, underlines |
| brick | `#9b4f38` | small marks |
| mist | `#e4edf2` | light ground, every second section |
| paper | `#ffffff` | ground |
| ink / soft | `#0f2738` / `#466071` | text / quieter text |

Marigold is never a text colour on white: it is too pale to read.

## Letters

One family, **Anek**, for English and Nepali (`src/fonts/`, free licence). Headings are wide and heavy (`font-weight: 720; font-stretch: 116%`), text is normal width. Nepali needs taller lines: 1.65 for text, 1.22 for headings. All sizes use `clamp()`, so they are small on phones and grow with the screen.

## Rules

- Nothing overlaps at any screen size, from 320 px phones to 2560 px screens. Floating buttons live in the header, never over the page.
- No all-capitals labels, no arrows in buttons, no small label above headings, no shadows on cards. Corners 4 to 8 px.
- White and mist sections take turns. Text on the left, never centred.
- Nothing moves by itself except the 3D scene, and it follows the visitor's finger. With reduced motion or without WebGL the page still says everything.
- Short, plain sentences. Nepali is written new, not translated word by word.
- Only true facts: no invented numbers, prices, awards or guarantees. A computer picture is always called one.

## Where things are

| What | File |
|---|---|
| All styles | `src/css/home.css` |
| 3D scene and its stages | `src/js/house.js`, letters in `src/js/letters.js`, three.js in `src/vendor/` |
| Scrolling and stage texts | `src/js/home.js` |
| One-minute tool | `src/js/planner.js`, `.claude/parts/planner.html` |
| Before and after slider | `src/js/case.js` |
| Large photos, tick lists to WhatsApp | `src/js/pages.js` |
| Menu and form | `src/js/main.js` |
| Logo and photos | `images/`, small web copies in `images/web/` |
| Page texts, both languages | `.claude/home.template.html`, `.claude/pages/` (guide: `.claude/pages/README.md`) |

## Build and test

```
python .claude/build_pages.py        # writes every page, English and Nepali
python .claude/serve.py 8774         # preview at http://localhost:8774
node .claude/planner.test.mjs        # checks the planner's maths and messages
```

Never edit the pages in `en/` and `ne/` by hand: the next build writes over them. The build reads the first version of the site from git history, so it needs a full clone, not a downloaded ZIP.

Overlap test: open `http://localhost:8774/.claude/view.html` and run in the console `await audit('en', SIZES, true)` for the home page, or `await auditPages(['/en/about/'], SIZES, true)` for any other page. Every line should end in `ok`.
