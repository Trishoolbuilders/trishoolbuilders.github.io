// node .claude/planner.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { landSqft, sizes, fmt, num, message, drawing, SQM } from '../src/js/planner.js';

const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const html = read('./parts/planner.html'), js = read('../src/js/planner.js');

assert.equal(landSqft('ktm', 1, 0), 5476);
assert.equal(landSqft('ktm', 0, 16), 5476);
assert.equal(landSqft('chitwan', 1, 0), 3645);
assert.equal(landSqft('chitwan', 0, 20), 3645);
assert.equal(landSqft('ktm', '', 'abc'), 0);
assert.equal(landSqft('ktm', -1, Infinity), 0);
assert.equal(num('0.25'), 0.25);
assert.equal(SQM, 0.09290304);
const r = sizes(1000, 0.6, 2.5);
assert.deepEqual(r, { ground: 600, whole: 1500, open: 400 });

const words = (lang) => Object.fromEntries([...html.matchAll(/data-([a-z-]+)="([^"]*)"/g)]
  .map(([, k, v]) => [k.replace(/-(.)/g, (_, c) => c.toUpperCase()), v.replace(/\[\[(.*?)\|\|(.*?)\]\]/g, lang === 'en' ? '$1' : '$2')]));
const plan = { place: 'ktm', placeName: 'Kathmandu Valley', land: ['0', '4'], percent: 60, bedrooms: 4, floors: 2.5, floorsName: '2½', have: ['Survey map (napi naksa)', 'Photos of the land'] };
assert.equal(message(words('en'), plan), `Hello Trishool Builders, here is my house plan.
Land: 4 aana (1,369 sq ft), Kathmandu Valley
Floors: 2½
Bedrooms: 4
House covers: 60% of the land
Whole house: about 2,054 sq ft
I have: Survey map (napi naksa), Photos of the land`);
const ne = message(words('ne'), { ...plan, have: [] });
assert.ok(ne.startsWith('नमस्ते त्रिशूल बिल्डर्स, यो मेरो घरको योजना हो।\nजग्गा: 4 आना'));
assert.ok(!ne.includes('मसँग') && !ne.includes('undefined'));
assert.equal(fmt(123456), '1,23,456');

// the drawing stays inside the viewBox at every setting
for (let share = 30; share <= 80; share += 5) for (let floors = 1; floors <= 4; floors += 0.5) {
  const svg = drawing(share / 100, floors);
  assert.ok(!svg.includes('NaN'));
  for (const [, list] of svg.matchAll(/points="([^"]+)"/g)) for (const p of list.split(' ')) {
    const [x, y] = p.split(',').map(Number);
    assert.ok(x >= 0 && x <= 400 && y >= 0 && y <= 350, `${share}% ${floors}: ${p}`);
  }
}

// markup: balanced, complete language pairs, ids used in JS exist
for (const tag of ['section', 'div', 'fieldset', 'legend', 'label', 'p', 'h2', 'dl', 'dt', 'dd', 'output', 'button', 'a', 'svg', 'span'])
  assert.equal(html.match(new RegExp(`<${tag}[\\s>]`, 'g'))?.length, html.match(new RegExp(`</${tag}>`, 'g'))?.length, tag);
assert.ok(!/\[\[|\|\||\]\]/.test(html.replace(/\[\[[^[\]|]+\|\|[^[\]|]+\]\]/g, '')), 'broken [[..||..]]');
for (const [, id] of js.matchAll(/#(plan[a-z-]*)(?![\w$-])/g)) assert.ok(id === 'plan-' || html.includes(`id="${id}"`), id);
for (const id of ['ropani', 'aana', 'kattha', 'dhur']) assert.ok(html.includes(`id="plan-${id}"`), id);
for (const [, name] of js.matchAll(/\[name=([a-z-]+)\]/g)) assert.ok(html.includes(`name="${name}"`), name);
for (const [, key] of js.matchAll(/(?:\bw|dataset)\.([a-zA-Z]+)/g)) if (!['place', 'step'].includes(key)) assert.ok(key in words('en'), key);
console.log('planner: all checks passed');
