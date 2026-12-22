// The 3D story on the home page: the "I" of TRISHOOL is a concrete column.
// A crane lifts it out of the name and it becomes the first column of a house.
// Everything is driven by one number, t = how many screens the visitor has scrolled.
import * as THREE from '../vendor/three.min.js';
import LETTERS from './letters.js';

// ---------- small helpers ----------
const { clamp, lerp } = THREE.MathUtils;
const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const smooth = (x) => x * x * (3 - 2 * x);
const out3 = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = (h) => new THREE.Color(h);
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- textures drawn in code, so there is nothing extra to download ----------
function tileNoise(size, cells, rand) {
  const g = Array.from({ length: cells * cells }, rand);
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const fx = (x / size) * cells, fy = (y / size) * cells;
      const x0 = fx | 0, y0 = fy | 0, x1 = (x0 + 1) % cells, y1 = (y0 + 1) % cells;
      const u = smooth(fx - x0), v = smooth(fy - y0);
      out[y * size + x] = lerp(lerp(g[y0 * cells + x0], g[y0 * cells + x1], u), lerp(g[y1 * cells + x0], g[y1 * cells + x1], u), v);
    }
  }
  return out;
}
function canvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
}
function texture(c, repeat = 1) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.anisotropy = 8;
  return t;
}
// light grey noise that multiplies the material colour
function grain(seed, amount, octaves, stretchY = 1) {
  const S = 256, r = rng(seed);
  const layers = octaves.map((o) => tileNoise(S, o, r));
  return texture(canvas(S, S, (g) => {
    const im = g.createImageData(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let n = 0, w = 0;
      layers.forEach((l, k) => { const a = 1 / (k + 1); n += a * l[(((y * stretchY) | 0) % S) * S + x]; w += a; });
      const v = 255 * (1 - amount * (1 - n / w) - 0.04 * r());
      const i = (y * S + x) * 4;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  }));
}
// what you see through a window: warm wall, curtains, lamp, furniture shapes
function roomCard(seed) {
  const r = rng(seed);
  return texture(canvas(256, 192, (g, w, h) => {
    const wall = g.createRadialGradient(w * (0.3 + r() * 0.4), h * 0.25, 8, w / 2, h / 2, w * 0.75);
    wall.addColorStop(0, '#fff0cf'); wall.addColorStop(0.45, '#f0c98c'); wall.addColorStop(1, '#9a6a3c');
    g.fillStyle = wall; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(84,50,28,.55)';
    g.fillRect(w * 0.2, h * 0.7, w * 0.42, h * 0.3); g.fillRect(w * 0.17, h * 0.6, w * 0.07, h * 0.4); g.fillRect(w * 0.6, h * 0.6, w * 0.07, h * 0.4);
    g.fillStyle = 'rgba(60,84,44,.7)';
    for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(w * 0.76 + r() * 22, h * 0.56 + r() * 34, 5, 17, r() * 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(50,30,20,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(w * 0.45, 0); g.lineTo(w * 0.45, h * 0.24); g.stroke();
    g.fillStyle = '#fffbe9'; g.beginPath(); g.ellipse(w * 0.45, h * 0.28, 17, 11, 0, 0, 7); g.fill();
    for (const side of [0, 1]) for (let i = 0; i < 6; i++) {
      g.fillStyle = i % 2 ? 'rgba(250,238,214,.92)' : 'rgba(222,199,163,.92)';
      g.fillRect(side ? w - (i + 1) * 8 : i * 8, 0, 8, h);
    }
  }));
}
const brickTile = () => texture(canvas(256, 256, (g, w, h) => {
  const r = rng(5);
  g.fillStyle = '#8f7c6d'; g.fillRect(0, 0, w, h);
  const bh = 16, bw = 42.67;
  for (let y = 0; y < 16; y++) for (let x = -1; x < 7; x++) {
    g.fillStyle = `hsl(${14 + r() * 9} ${27 + r() * 10}% ${27 + r() * 11}%)`;
    g.fillRect(x * bw + (y % 2 ? bw / 2 : 0) + 1, y * bh + 1, bw - 2.5, bh - 2.5);
  }
}));
const pavers = () => texture(canvas(256, 256, (g, w, h) => {
  const r = rng(9);
  g.fillStyle = '#7d7f7c'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) {
    const l = 60 + r() * 13;
    g.fillStyle = `hsl(35 6% ${l}%)`;
    g.fillRect(x * 64 + (y % 2 ? 32 : 0) + 1.5, y * 32 + 1.5, 61, 29);
  }
}));
const glowTex = () => texture(canvas(128, 128, (g) => {
  const a = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  a.addColorStop(0, 'rgba(255,214,150,1)'); a.addColorStop(0.35, 'rgba(255,178,92,.32)'); a.addColorStop(1, 'rgba(255,160,70,0)');
  g.fillStyle = a; g.fillRect(0, 0, 128, 128);
}));

// ---------- geometry helpers ----------
function leafGeo(w, h) { // a pointed leaf, two triangles
  const g = new THREE.PlaneGeometry(1, 1), p = g.attributes.position;
  [[0, h / 2], [w / 2, h * 0.08], [-w / 2, h * 0.08], [0, -h / 2]].forEach(([x, y], i) => p.setXYZ(i, x, y, 0));
  return g;
}
// uv from world position so textures keep one scale on every surface
function worldUV(geo, s = 0.5) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i));
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const [u, v] = ny > nx && ny > nz ? [x, z] : nx > nz ? [z, y] : [x, y];
    uv[i * 2] = u * s; uv[i * 2 + 1] = v * s;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}
// box given by its two corners
function box(x0, y0, z0, x1, y1, z1) {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return worldUV(g).toNonIndexed();
}
function rod(a, b, r = 0.03, sides = 6) {
  const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), sides, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g.toNonIndexed();
}
function tint(geo, color) {
  const c = C(color), n = geo.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return geo;
}
const merge = (list) => THREE.mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g)));

export function createHouse(canvasEl, { small = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.3, 1400);
  scene.fog = new THREE.Fog(0xcfdde6, 60, 620);

  const u = { time: { value: 0 }, brick: { value: 0 }, lawn: { value: 0 } };
  const parts = []; // functions called with t on every frame
  const on = (fn) => parts.push(fn);
  const add = (o, parent = scene) => { parent.add(o); return o; };
  function mesh(geo, mat, { cast = true, receive = true, parent = scene } = {}) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast; m.receiveShadow = receive;
    return add(m, parent);
  }
  function instances(geo, mat, list, { cast = true, receive = true, parent = scene } = {}) {
    const m = new THREE.InstancedMesh(geo, mat, list.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    list.forEach((o, i) => {
      e.set(o.rx || 0, o.ry || 0, o.rz || 0);
      M.compose(V(...o.p), q.setFromEuler(e), V(...(o.s || [1, 1, 1])));
      m.setMatrixAt(i, M);
      if (o.c) m.setColorAt(i, o.c);
    });
    m.castShadow = cast; m.receiveShadow = receive; m.frustumCulled = false;
    return add(m, parent);
  }

  // ---------- materials ----------
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.9, ...o });
  const clipPlaster = new THREE.Plane(V(0, -1, 0), 0);
  const clipBrick = new THREE.Plane(V(0, -1, 0), 0);
  const M = {
    concrete: std({ color: 0xbcbfbd, map: grain(1, 0.34, [3, 9, 40]) }),
    slab: std({ color: 0xbcbfbd, map: grain(2, 0.2, [4, 12, 50]) }),
    frame: std({ color: 0xbcbfbd, map: grain(8, 0.2, [3, 9, 40]) }),
    plaster: std({ color: 0xf3f4f2, map: grain(3, 0.07, [4, 24]), clippingPlanes: [clipPlaster], clipShadows: true }),
    trim: std({ color: 0xf7f8f7, roughness: 0.8 }),
    mortar: std({ color: 0x9a8f84, clippingPlanes: [clipBrick], clipShadows: true }),
    fin: std({ color: 0xffffff, map: brickTile(), clippingPlanes: [clipPlaster], clipShadows: true }),
    rust: std({ color: 0x6d4430, metalness: 0.35, roughness: 0.7 }),
    wood: std({ color: 0x8a5532, map: grain(4, 0.45, [2, 60], 0.06), roughness: 0.6 }),
    dark: std({ color: 0x26292b, roughness: 0.45, metalness: 0.4 }),
    glass: std({ color: 0x9fb4bd, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.26, envMapIntensity: 2.2 }),
    mark: std({ color: 0xf0a01c, map: grain(9, 0.12, [3, 12, 60]), roughness: 0.7 }), // the I, in marigold
    crane: std({ color: 0xf0a01c, roughness: 0.55 }),
    bamboo: std({ color: 0xc6a262, roughness: 0.75 }),
    paint: std({ vertexColors: true, roughness: 0.75 }),
    soil: std({ color: 0xd6b07c, map: grain(6, 0.36, [7, 23, 90]), roughness: 1 }),
    paver: std({ map: pavers() }),
    letters: std({ color: 0x1a5583, roughness: 0.5 }),
    lawn: std({ color: 0x5f8a35, map: grain(7, 0.4, [6, 30, 90]), roughness: 1, transparent: true }),
    lamp: new THREE.MeshBasicMaterial({ color: 0xffdca0 }),
  };
  [M.concrete, M.slab].forEach((m) => { m.map.repeat.set(0.8, 0.8); });
  M.soil.map.repeat.set(0.35, 0.35); M.lawn.map.repeat.set(0.3, 0.3);

  // ---------- sky, sun, hills ----------
  const skyU = { top: { value: C(0) }, mid: { value: C(0) }, low: { value: C(0) }, sun: { value: V(0, 0, 0) }, glow: { value: C(0) }, stars: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 top,mid,low,sun,glow; uniform float stars;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.98,78.23,37.71))) * 43758.5); }
      void main(){ float y = max(d.y, 0.); vec3 c = mix(low, mid, smoothstep(0., .16, y)); c = mix(c, top, smoothstep(.12, .7, y));
        c += glow * pow(max(dot(d, normalize(sun)), 0.), 7.) * .55;
        vec3 g = floor(d * 190.); c += stars * step(.9975, h(g)) * smoothstep(.08, .4, y) * .8;
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  sky.frustumCulled = false;
  scene.add(sky);

  const sun = add(new THREE.DirectionalLight(0xffffff, 3));
  sun.castShadow = true;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 110 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.035; sun.shadow.radius = 2.5;
  scene.add(sun.target);
  const hemi = add(new THREE.HemisphereLight(0xffffff, 0xffffff, 1));

  // surroundings stay pale and misty like a card model; only our house gets full colour
  const DAY = { top: C(0x3d86c6), mid: C(0x8fc0e2), low: C(0xe9efec), glow: C(0xffe9bd), fog: C(0xc9dae4), sun: C(0xffe8c6), hs: C(0xc9dcec), hg: C(0x7d7758), si: 3.7, hi: 1.05, env: 0.35, ex: 1.02, peak: C(0xffffff), dir: V(34, 27, 20) };
  const DUSK = { top: C(0x0c2242), mid: C(0x46587f), low: C(0xf09a5c), glow: C(0xff8a3a), fog: C(0x77708a), sun: C(0xff9a5a), hs: C(0x6d86b4), hg: C(0x3b3440), si: 0.7, hi: 0.8, env: 0.2, ex: 1.05, peak: C(0xb98a96), dir: V(-52, 13, -22) };

  let peaks;
  (function hills() {
    const mix = (a, b, k) => C(a).lerp(C(b), clamp(k, 0, 1));
    function range(radius, height, seed, rows, colour, extra = {}) {
      const N = 512, n1 = tileNoise(N, 8, rng(seed)), n2 = tileNoise(N, 32, rng(seed + 1)), n3 = tileNoise(N, 128, rng(seed + 2));
      const ridge = (n, i, j) => 1 - Math.abs(2 * n[(((j * 11) | 0) % N) * N + (i % N)] - 1);
      const pos = [], col = [], idx = [];
      for (let i = 0; i <= N; i++) {
        const a = (i / N) * Math.PI * 2;
        for (let j = 0; j <= rows; j++) {
          const v = j / rows, rough = 0.3 * ridge(n2, i, j + 3) + 0.17 * ridge(n3, i, j + 5);
          const y = height * Math.pow(v, 1.1) * (0.22 + 0.62 * Math.pow(ridge(n1, i, 9), 1.8) + rough);
          const R = radius + height * (1.6 * v + 0.9 * (ridge(n2, i, j + 7) - 0.5) * (1 - v));
          pos.push(Math.sin(a) * R, y - 1, Math.cos(a) * R);
          const c = colour(y / height, n3[((j * 13) % N) * N + (i % N)], mix); col.push(c.r, c.g, c.b);
        }
      }
      for (let i = 0; i < N; i++) for (let j = 0; j < rows; j++) {
        const q = i * (rows + 1) + j; idx.push(q, q + 1, q + rows + 1, q + 1, q + rows + 2, q + rows + 1);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setIndex(idx); g.computeVertexNormals();
      return mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, ...extra }), { cast: false, receive: false }).material;
    }
    range(190, 13, 31, 6, (y, n, m) => m(0x5d7450, 0x7d8f68, n));
    range(290, 30, 41, 8, (y, n, m) => m(0x4f6b5e, 0x6d8676, n));
    range(400, 52, 51, 10, (y, n, m) => m(0x4c6a7e, 0x66839a, n));
    // the Himalaya behind Kathmandu: a height map with branching ridges, only on the side the camera looks at
    const S = 256, P = tileNoise(S, 16, rng(63)), I = small ? 520 : 1100, K = small ? 22 : 34;
    const noise = (x, y) => {
      const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, w = (n) => ((n % S) + S) % S;
      const at = (a, b) => P[w(y0 + b) * S + w(x0 + a)];
      return lerp(lerp(at(0, 0), at(1, 0), fx), lerp(at(0, 1), at(1, 1), fx), fy);
    };
    const terrain = (x, z) => {
      let f = 0.1, amp = 1, sum = 0, keep = 1;
      for (let o = 0; o < 5; o++, f *= 2.1, amp *= 0.48) { const n = Math.pow(1 - Math.abs(2 * noise(x * f + o * 37, z * f + o * 71) - 1), 2) * keep; sum += n * amp; keep = clamp(n * 1.8, 0, 1); }
      return sum / 1.6;
    };
    const pos = [], col = [], idx = [], foot = C(0xbdd0de), rock = C(0x647f9b), snow = C(0xffffff), shade = C(0x7fa2c6), L = V(0.78, 0.46, 0.42).normalize();
    for (let i = 0; i <= I; i++) for (let k = 0; k <= K; k++) {
      const a = 1.4 + (i / I) * 3.7, v = k / K, R = 560 + 260 * v, x = Math.sin(a) * R, z = Math.cos(a) * R;
      pos.push(x, smooth(clamp(v * 1.7, 0, 1)) * (10 + 88 * Math.pow(terrain(x, z), 1.15)) - 1, z);
      if (i < I && k < K) { const q = i * (K + 1) + k; idx.push(q, q + K + 1, q + 1, q + 1, q + K + 1, q + K + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const nor = g.attributes.normal, n = V(0, 0, 0);
    for (let q = 0; q < nor.count; q++) {
      n.fromBufferAttribute(nor, q); if (n.y < 0) n.negate();
      const y = pos[q * 3 + 1], lit = smooth(clamp((n.dot(L) - 0.12) / 0.62, 0, 1));
      const c = shade.clone().lerp(snow, lit).lerp(rock, 0.75 * clamp((0.62 - n.y) * 5, 0, 1) * clamp((62 - y) / 30, 0, 1)).lerp(foot, 1 - smooth(clamp((y - 6) / 30, 0, 1)));
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    peaks = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide });
    scene.add(new THREE.Mesh(g, peaks));
  })();

  // ---------- valley floor: rice fields, neighbours, trees ----------
  const fields = texture(canvas(1024, 1024, (g, w) => {
    const r = rng(77);
    g.fillStyle = '#8b9a72'; g.fillRect(0, 0, w, w);
    for (let y = 0; y < w;) {
      const h = 34 + r() * 60;
      for (let x = -40; x < w;) {
        const l = 50 + r() * 120;
        g.fillStyle = `hsl(${74 + r() * 26} ${17 + r() * 12}% ${43 + r() * 12}%)`;
        g.fillRect(x, y, l - 3, h - 3);
        x += l;
      }
      y += h;
    }
  }));
  fields.repeat.set(7, 7);
  const floor = new THREE.Shape();
  floor.absarc(0, 0, 900, 0, Math.PI * 2);
  const hole = new THREE.Path(); // room for the plot, which can be dug
  hole.moveTo(-9, 7); hole.lineTo(9, 7); hole.lineTo(9, -12); hole.lineTo(-9, -12);
  floor.holes.push(hole);
  const floorGeo = new THREE.ShapeGeometry(floor, 48).rotateX(-Math.PI / 2);
  { const p = floorGeo.attributes.position, uv = floorGeo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 900, p.getZ(i) / 900); }
  const ground = std({ map: fields, roughness: 1 });
  ground.onBeforeCompile = (sh) => { // plain grass near the house, fields further out
    sh.uniforms.uGrass = { value: M.lawn.map };
    sh.fragmentShader = 'uniform sampler2D uGrass;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      vec2 gp = vMapUv * 128.571;
      vec3 turf = vec3(.21,.255,.105) * (.45 + texture2D(uGrass, gp * .21).r * texture2D(uGrass, gp * .043).g);
      diffuseColor.rgb = mix(turf, diffuseColor.rgb, smoothstep(38., 90., length(gp)));`);
  };
  mesh(floorGeo, ground, { cast: false });

  // the middle of the view stays clear so nothing blocks the camera
  const inView = (x, z) => { const a = Math.atan2(x, z); return a > -0.62 && a < 0.95 && Math.hypot(x, z) < 150; };
  const facade = (lit) => texture(canvas(256, 256, (g, w, h) => {
    const r = rng(55);
    g.fillStyle = lit ? '#000' : '#fff'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) {
      const on1 = r() > 0.45;
      g.fillStyle = lit ? (on1 ? ['#ffc873', '#ffdca4', '#f2a850'][(r() * 3) | 0] : '#000') : '#8d9aa2';
      g.fillRect(18 + x * 60, 22 + y * 84, 34, 40);
      if (!lit) { g.fillStyle = '#e3e6e6'; g.fillRect(12 + x * 60, 64 + y * 84, 46, 5); }
    }
  }));
  const block = new THREE.BoxGeometry(1, 1, 1);
  { const uv = block.attributes.uv; for (let i = 8; i < 16; i++) uv.setXY(i, 0.02, 0.02); } // no windows on roofs
  const townMat = std({ map: facade(false), emissiveMap: facade(true), emissive: 0xffffff, emissiveIntensity: 0, roughness: 1 });
  {
    const r = rng(101), tones = [0xf4f3ef, 0xeceae4, 0xe9d9c0, 0xd2a48c, 0xd5e0e0, 0xf0dfb8, 0xc98f78], list = [], rooms = [];
    for (let i = 0; i < 500 && list.length < (small ? 90 : 190); i++) {
      const a = r() * Math.PI * 2, d = 62 + r() * 140, x = Math.sin(a) * d, z = Math.cos(a) * d;
      if (inView(x, z)) continue;
      const w = 5.5 + r() * 4, h = 6.4 + Math.floor(r() * 3) * 3, dp = 6 + r() * 4, c = C(tones[(r() * tones.length) | 0]), ry = Math.round(r() * 4) * 0.35;
      list.push({ p: [x, h / 2, z], s: [w, h, dp], ry, c });
      list.push({ p: [x, h + 0.12, z], s: [w + 0.7, 0.24, dp + 0.7], ry, c });
      if (r() > 0.3) rooms.push({ p: [x, h + 1.3, z], s: [w * 0.42, 2.4, dp * 0.45], ry, c });
    }
    instances(block, townMat, list, { cast: false });
    instances(block, std({ roughness: 1 }), rooms, { cast: false });
  }
  {
    // one leafy crown, repeated all over the valley: fine leaves near, coarse ones far
    const crown = (n, size, seed) => {
      const r = rng(seed), q = [], lobes = Array.from({ length: 8 }, () => [(r() - 0.5) * 1.2, 0.85 + r() * 0.95, (r() - 0.5) * 1.2, 0.42 + r() * 0.25]);
      for (let i = 0; i < n; i++) {
        const [cx, cy, cz, R] = lobes[i % 8], a = r() * 6.283, b = Math.acos(2 * r() - 1), d = V(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a));
        const l = leafGeo(size, size * 1.5).rotateX(r() * 6).rotateY(r() * 6).translate(cx + d.x * R, cy + d.y * R, cz + d.z * R).toNonIndexed();
        const m = l.attributes.normal; for (let k = 0; k < m.count; k++) m.setXYZ(k, d.x, d.y + 0.3, d.z);
        q.push(l);
      }
      return merge(q);
    };
    const m = std({ roughness: 1, side: THREE.DoubleSide });
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);'); };
    const r = rng(131), near = [], far = [];
    for (let i = 0; i < 1600 && far.length < (small ? 130 : 260); i++) {
      const a = r() * Math.PI * 2, d = 38 + Math.pow(r(), 0.8) * 190, x = Math.sin(a) * d, z = Math.cos(a) * d;
      if (inView(x, z)) continue;
      const s = 1.9 + r() * 2.2;
      (d < 90 ? near : far).push({ p: [x, -0.4, z], s: [s, s * (0.9 + r() * 0.6), s], ry: r() * 6, c: new THREE.Color().setHSL(0.21 + r() * 0.09, 0.22 + r() * 0.12, 0.17 + r() * 0.1) });
    }
    instances(crown(small ? 170 : 620, small ? 0.27 : 0.16, 5), m, near, { cast: false });
    instances(crown(small ? 90 : 190, 0.3, 6), m, far, { cast: false });
  }

  // the name stands in front of the plot
  const NAME_Z = 22, NAME_H = 3.3, k = NAME_H / LETTERS.cap;
  const word = [...'TRISHOOL'], gap = 0.1;
  const width = word.reduce((a, c) => a + LETTERS.g[c].w * k + gap, -gap);

  // grass: thousands of small blades that bend a little in the wind
  function grass(list, grow) {
    const g = new THREE.BufferGeometry(), pos = [], nor = [];
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7, dx = Math.cos(a) * 0.035, dz = Math.sin(a) * 0.035, ox = Math.cos(a * 2.3) * 0.09, oz = Math.sin(a * 2.3) * 0.09;
      pos.push(ox - dx, 0, oz - dz, ox + dx, 0, oz + dz, ox * 1.9, 0.17 + 0.05 * i, oz * 1.9);
      nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    const m = std({ side: THREE.DoubleSide, roughness: 1 });
    m.onBeforeCompile = (s) => {
      s.uniforms.uTime = u.time; s.uniforms.uGrow = grow;
      s.vertexShader = 'uniform float uTime, uGrow;\n' + s.vertexShader.replace('#include <begin_vertex>',
        `#include <begin_vertex>
         transformed.y *= uGrow;
         transformed.x += sin(uTime * 1.6 + instanceMatrix[3].x * .7 + instanceMatrix[3].z) * .05 * position.y * 2.;`);
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);');
    };
    return instances(g, m, list, { cast: false });
  }
  const blade = (r, x, z, s) => ({ p: [x, 0, z], s: [s, s * (0.7 + r() * 0.8), s], ry: r() * 6, c: new THREE.Color().setHSL(0.19 + r() * 0.08, 0.36 + r() * 0.16, 0.13 + r() * 0.1) });
  {
    const r = rng(151), list = [], n = small ? 4200 : 17000;
    while (list.length < n) {
      const x = (r() - 0.5) * 60, z = -14 + r() * 62;
      if ((Math.abs(x) < 9.2 && z > -7.2 && z < 12.2) || (Math.abs(x) < width / 2 + 1 && Math.abs(z - NAME_Z) < 1.7)) continue;
      list.push(blade(r, x, z, 0.8 + r() * 0.9));
    }
    grass(list, { value: 1 });
  }

  // ---------- the plot: soil that gets dug and filled ----------
  const plotGeo = new THREE.PlaneGeometry(18, 19, 72, 76).rotateX(-Math.PI / 2).translate(0, 0, 2.5);
  worldUV(plotGeo, 1);
  const pit = new Float32Array(plotGeo.attributes.position.count), bump = new Float32Array(pit.length);
  {
    const p = plotGeo.attributes.position, r = rng(3);
    for (let i = 0; i < p.count; i++) {
      const x = Math.abs(p.getX(i)), z = Math.abs(p.getZ(i));
      pit[i] = smooth(seg(Math.max(x - 5.7, z - 4.7), 0.8, 0));
      bump[i] = Math.max(x - 8.9, Math.abs(p.getZ(i) - 2.5) - 9.4) > 0 ? 0 : (r() - 0.35) * 0.09;
    }
  }
  mesh(plotGeo, M.soil, { cast: false });
  let lastDig = -1;
  on((t) => {
    const dig = smooth(seg(t, 3.05, 3.75)) - smooth(seg(t, 4.75, 5.1)), flat = seg(t, 8.9, 9.6);
    const key = dig + flat * 10;
    if (key === lastDig) return;
    lastDig = key;
    const p = plotGeo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, -1.35 * pit[i] * dig + bump[i] * (1 - flat) - 0.02);
    p.needsUpdate = true;
    plotGeo.computeVertexNormals();
  });

  // string lines and pegs that mark the house on empty land
  const lines = add(new THREE.Group());
  {
    const w = [], s = [];
    for (const x of [-5, -1.6, 1.6, 5]) { w.push(box(x - 0.04, 0, -5.4, x + 0.04, 0.75, -5.32), box(x - 0.04, 0, 5.32, x + 0.04, 0.75, 5.4)); s.push(rod(V(x, 0.6, -5.4), V(x, 0.6, 5.4), 0.014, 4)); }
    for (const z of [-4, 0, 4]) { w.push(box(-6.4, 0, z - 0.04, -6.32, 0.75, z + 0.04), box(6.32, 0, z - 0.04, 6.4, 0.75, z + 0.04)); s.push(rod(V(-6.4, 0.6, z), V(6.4, 0.6, z), 0.014, 4)); }
    mesh(merge(w), M.wood, { parent: lines });
    mesh(merge(s), new THREE.MeshBasicMaterial({ color: 0xf7f4ea }), { parent: lines });
  }
  on((t) => { const k = out3(seg(t, 1.7, 2.3)) * (1 - seg(t, 3.0, 3.25)); lines.visible = k > 0.01; lines.scale.y = Math.max(k, 0.01); });

  // ---------- structure ----------
  const L0 = 0.45, L1 = 3.55, L2 = 6.65, L3 = 9.2;
  const colX = [-4.81, -1.6, 1.6, 4.81], colZ = [-3.81, 0, 3.81];
  const grid = colX.flatMap((x) => colZ.map((z) => [x, z]));
  const HERO = [4.81, 3.81]; // where the "I" goes
  const isHero = (x, z) => x === HERO[0] && z === HERO[1];

  // footings and tie beams
  const foot = add(new THREE.Group());
  mesh(merge(grid.flatMap(([x, z]) => [box(x - 0.7, -1.36, z - 0.7, x + 0.7, -1.08, z + 0.7), box(x - 0.42, -1.08, z - 0.42, x + 0.42, -0.85, z + 0.42)])), M.concrete, { parent: foot });
  on((t) => { const k = seg(t, 3.6, 3.95); foot.visible = k > 0 && t < 5.2; foot.position.y = -0.55 * (1 - out3(k)); });
  const tie = mesh(merge([...colZ.map((z) => box(-5, -0.12, z - 0.16, 5, 0.2, z + 0.16)), ...colX.map((x) => box(x - 0.16, -0.12, -4, x + 0.16, 0.2, 4))]), M.concrete);
  on((t) => { const k = seg(t, 4.45, 4.75); tie.visible = k > 0; tie.scale.set(out3(k) || 0.001, 1, out3(k) || 0.001); });
  const plinth = mesh(merge([box(-4.99, -0.2, -3.99, 4.99, L0, 3.99), box(1.9, -0.1, 4, 4.4, 0.3, 4.4), box(1.9, -0.1, 4.4, 4.4, 0.15, 4.8)]), M.slab);
  on((t) => { const k = seg(t, 4.8, 5.1); plinth.visible = k > 0; plinth.position.y = -0.62 * (1 - out3(k)); });

  // steel cages, then concrete columns, floor by floor
  const cage = [];
  for (const [x, z] of grid) if (!isHero(x, z)) for (const a of [-0.11, 0.11]) for (const b of [-0.11, 0.11]) cage.push([x + a, z + b]);
  function steel(y0, y1, list, a, b, c, d) {
    const m = instances(new THREE.CylinderGeometry(0.017, 0.017, 1, 5).translate(0, 0.5, 0), M.rust, list.map(([x, z]) => ({ p: [x, 0, z] })));
    on((t) => { const k = out3(seg(t, a, b)) * (1 - seg(t, c, d)); m.visible = k > 0; m.position.y = y0; m.scale.y = Math.max(k, 0.001) * (y1 - y0); });
  }
  steel(-1, 1.2, cage, 3.9, 4.3, 5.35, 5.4);
  steel(L0, L1 + 0.8, cage, 4.55, 4.85, 5.8, 5.85);
  steel(L1, L2 + 0.75, cage, 5.4, 5.65, 9.0, 9.1);
  const topCage = cage.filter(([x, z]) => x < -1.3 && z < 0.4);
  steel(L2, L3 + 0.55, topCage, 5.95, 6.15, 7.7, 7.8);
  // slabs and columns are painted with the walls; the I keeps its raw concrete
  const raw1 = M.slab.color.clone(), painted = C(0xf0f1ef);
  on((t) => { const q = smooth(seg(t, 7.9, 8.8)); M.slab.color.lerpColors(raw1, painted, q); M.frame.color.lerpColors(raw1, painted, q); });
  function columns(y0, y1, list, a, b) {
    list.forEach(([x, z], i) => {
      const m = mesh(worldUV(new THREE.BoxGeometry(0.35, y1 - y0, 0.35).translate(x, (y1 - y0) / 2, z)), M.frame);
      const s = a + (i / list.length) * (b - a) * 0.5;
      on((t) => { const k = out3(seg(t, s, s + (b - a) * 0.5)); m.visible = k > 0; m.position.y = y0; m.scale.y = Math.max(k, 0.001); });
    });
  }
  columns(-0.9, L1 - 0.2, grid.filter(([x, z]) => !isHero(x, z)), 4.8, 5.3);
  columns(L1, L2 - 0.2, grid, 5.5, 5.8);
  columns(L2, L3 - 0.1, grid.filter(([x, z]) => x < -1.3 && z < 0.4), 6.02, 6.22);

  // slabs with their edge beams, poured from back to front
  function slab(y, list, a, b, mat = M.slab) {
    const m = mesh(merge(list.map((s) => box(...s))), mat);
    m.geometry.translate(0, 0, 4.2);
    m.position.z = -4.2;
    on((t) => { const k = smooth(seg(t, a, b)); m.visible = k > 0; m.scale.z = Math.max(k, 0.001); });
    return m;
  }
  const beams = (y, x0, x1, z0, z1) => [[x0, y - 0.45, z1 - 0.3, x1, y - 0.15, z1], [x0, y - 0.45, z0, x1, y - 0.15, z0 + 0.3], [x0, y - 0.45, z0, x0 + 0.3, y - 0.15, z1], [x1 - 0.3, y - 0.45, z0, x1, y - 0.15, z1]];
  slab(L1, [[-4.985, L1 - 0.15, -3.985, 4.985, L1, 3.985], [1.6, L1 - 0.15, 3.98, 5.15, L1, 4.95], ...beams(L1, -4.985, 4.985, -3.985, 3.985)], 5.2, 5.5);
  slab(L2, [[-4.985, L2 - 0.15, -4.3, 5.3, L2, 3.985], [1.6, L2 - 0.15, 3.98, 5.3, L2, 4.35], ...beams(L2, -4.985, 4.985, -3.985, 3.985)], 5.7, 5.98);
  slab(L3, [[-4.98, L3 - 0.15, -4.3, -1.2, L3, 0.6]], 6.14, 6.32);

  // bamboo props under wet concrete
  function props(y0, y1, x0, x1, z0, z1, a, b, c, d) {
    const list = [];
    for (let x = x0; x <= x1; x += 1.25) for (let z = z0; z <= z1; z += 1.45) list.push({ p: [x, 0, z] });
    const m = instances(new THREE.CylinderGeometry(0.045, 0.055, 1, 6).translate(0, 0.5, 0), M.bamboo, list);
    on((t) => { const k = out3(seg(t, a, b)) * (1 - seg(t, c, d)); m.visible = k > 0.01; m.position.y = y0; m.scale.y = Math.max(k * (y1 - y0), 0.001); });
  }
  props(L0, L1 - 0.15, -4.3, 4.5, -3.3, 3.6, 5.12, 5.3, 6.1, 6.35);
  props(L1, L2 - 0.15, -4.3, 4.5, -3.3, 3.6, 5.6, 5.78, 6.5, 6.8);

  // ---------- walls ----------
  // one list describes every wall; bricks, mortar and plaster are all made from it
  // dir x: along x at depth `at`; dir z: along z. holes are [from, bottom, to, top]
  const WALLS = [
    { dir: 'x', at: 3.87, a: -5, b: 1.6, y0: L0, y1: L1, holes: [[-2.5, 1.1, 0.9, 2.95]] },
    { dir: 'z', at: 1.6, a: 2.33, b: 3.74, y0: L0, y1: L1, holes: [] },
    { dir: 'x', at: 2.2, a: 1.47, b: 5, y0: L0, y1: L1, holes: [[2.25, L0, 3.65, 2.95], [4.05, 1.1, 4.55, 2.95]] },
    { dir: 'z', at: 4.87, a: -3.74, b: 2.07, y0: L0, y1: L1, holes: [[-2.9, 1.25, -1.4, 2.8], [-0.1, 1.25, 1.4, 2.8]] },
    { dir: 'z', at: -4.87, a: -3.74, b: 3.74, y0: L0, y1: L1, holes: [[-2.6, 1.25, -1.2, 2.8], [1, 1.25, 2.4, 2.8]] },
    { dir: 'x', at: -3.87, a: -5, b: 5, y0: L0, y1: L1, holes: [[-3.6, 1.25, -2.2, 2.8], [2, 1.25, 3.4, 2.8]] },
    { dir: 'x', at: 3.87, a: -5, b: 1.6, y0: L1, y1: L2, holes: [[-2.5, 4.15, 0.9, 6.05]] },
    { dir: 'z', at: 1.6, a: 2.33, b: 3.74, y0: L1, y1: L2, holes: [] },
    { dir: 'x', at: 2.2, a: 1.47, b: 5, y0: L1, y1: L2, holes: [[2.05, L1, 4.5, 6.05]] },
    { dir: 'z', at: 4.87, a: -3.74, b: 2.07, y0: L1, y1: L2, holes: [[-2.9, 4.35, -1.4, 5.9], [-0.1, 4.35, 1.4, 5.9]] },
    { dir: 'z', at: -4.87, a: -3.74, b: 3.74, y0: L1, y1: L2, holes: [[-2.6, 4.35, -1.2, 5.9], [1, 4.35, 2.4, 5.9]] },
    { dir: 'x', at: -3.87, a: -5, b: 5, y0: L1, y1: L2, holes: [[-3.6, 4.35, -2.2, 5.9], [2, 4.35, 3.4, 5.9]] },
    // parapet and stair room
    { dir: 'x', at: 3.87, a: -5, b: 1.6, y0: L2, y1: 7.45, holes: [], low: true },
    { dir: 'z', at: 4.87, a: -3.74, b: 0.4, y0: L2, y1: 7.45, holes: [], low: true },
    { dir: 'x', at: -3.87, a: -1.6, b: 5, y0: L2, y1: 7.45, holes: [], low: true },
    { dir: 'z', at: -4.87, a: 0.27, b: 3.74, y0: L2, y1: 7.45, holes: [], low: true },
    { dir: 'x', at: 0.14, a: -5, b: -1.42, y0: L2, y1: L3, holes: [[-4.1, 7.35, -2.5, 8.5]] },
    { dir: 'z', at: -1.55, a: -3.74, b: 0.01, y0: L2, y1: L3, holes: [[-1.5, L2, -0.6, 8.7]] },
    { dir: 'z', at: -4.87, a: -3.74, b: 0.01, y0: L2, y1: L3, holes: [] },
    { dir: 'x', at: -3.87, a: -5, b: -1.42, y0: L2, y1: L3, holes: [] },
  ];
  function wallGeo(w, thick, y0 = w.y0, y1 = w.y1) {
    const s = new THREE.Shape();
    s.moveTo(w.a, y0); s.lineTo(w.b, y0); s.lineTo(w.b, y1); s.lineTo(w.a, y1);
    for (const [a, b, c, d] of w.holes) {
      const h = new THREE.Path(); h.moveTo(a, Math.max(b, y0 + 0.002)); h.lineTo(a, d); h.lineTo(c, d); h.lineTo(c, Math.max(b, y0 + 0.002)); s.holes.push(h);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }).translate(0, 0, -thick / 2);
    if (w.dir === 'z') g.rotateY(-Math.PI / 2);
    g.translate(w.dir === 'z' ? w.at : 0, 0, w.dir === 'z' ? 0 : w.at);
    return worldUV(g);
  }
  const brickTop = (w) => (w.low ? w.y1 : w.y1 - 0.42);
  const mortar = mesh(merge(WALLS.map((w) => wallGeo(w, 0.17, w.y0, brickTop(w)))), M.mortar);
  const plaster = mesh(merge(WALLS.map((w) => wallGeo(w, 0.26, w.y0 === L0 ? 0.02 : w.y0, w.y1))), M.plaster);

  const bricks = [], order = [];
  {
    const r = rng(7), len = 0.4, hgt = 0.15, base = C(0x9b563f);
    const top = 9.2;
    for (const w of WALLS) {
      let row = 0;
      for (let y = w.y0; y + hgt * 0.6 < brickTop(w); y += hgt, row++) {
        for (let x = w.a + 0.03 - (row % 2 ? len / 2 : 0); x < w.b - 0.05; x += len) {
          let a = Math.max(x, w.a + 0.03), b = Math.min(x + len, w.b - 0.03);
          const mid = y + hgt / 2;
          for (const [h0, hy0, h1, hy1] of w.holes) if (mid > hy0 && mid < hy1) {
            if (a >= h0 && b <= h1) { a = b; } else if (a < h0 && b > h0) b = h0; else if (a < h1 && b > h1) a = h1;
          }
          if (b - a < 0.06) continue;
          const c = (a + b) / 2, col = base.clone().offsetHSL((r() - 0.5) * 0.025, (r() - 0.5) * 0.14, (r() - 0.5) * 0.11);
          bricks.push({ p: w.dir === 'z' ? [w.at, mid, c] : [c, mid, w.at], s: [b - a - 0.018, hgt - 0.02, 0.2 + r() * 0.012], ry: w.dir === 'z' ? Math.PI / 2 : 0, c: col });
          order.push(clamp((y - L0) / (top - L0) + r() * 0.02, 0, 1));
        }
      }
    }
  }
  const brickGeo = new THREE.BoxGeometry(1, 1, 1);
  brickGeo.setAttribute('aOrder', new THREE.InstancedBufferAttribute(new Float32Array(order), 1));
  const dropIn = (s) => {
    s.uniforms.uP = u.brick;
    s.vertexShader = 'attribute float aOrder; uniform float uP;\n' + s.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>
       float k = clamp((uP - aOrder) / .05, 0., 1.);
       transformed = k <= 0. ? vec3(0., -1e4, 0.) : transformed + vec3(0., (1. - k) * (1. - k) * 9., 0.);`);
  };
  const brickMat = std({ roughness: 0.95 });
  brickMat.onBeforeCompile = dropIn;
  const wallBricks = instances(brickGeo, brickMat, bricks);
  wallBricks.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  wallBricks.customDepthMaterial.onBeforeCompile = dropIn;

  let finish = 'white';
  on((t) => {
    const p = seg(t, 6.35, 7.6) * 1.06;
    u.brick.value = p;
    clipBrick.constant = L0 + (p - 0.05) * (9.2 - L0);
    mortar.visible = p > 0.05;
    const k = smooth(seg(t, 7.85, 8.85));
    clipPlaster.constant = -0.1 + k * 11;
    const raw = finish === 'brick' && k === 1;
    plaster.visible = k > 0 && !raw;
    wallBricks.visible = p > 0 && (k < 1 || raw);
  });

  // brick-tile feature wall at the front corner
  const fin = mesh(merge([box(-5.1, 0, 3.98, -3.3, 9.9, 4.26), box(-5.26, 0, 2.7, -4.98, 9.9, 4.26)]), M.fin);
  on((t) => { fin.visible = t > 7.85; });

  // ---------- windows and door ----------
  const cards = [11, 12, 13].map((s) => new THREE.MeshBasicMaterial({ map: roomCard(s) }));
  const openings = [];
  WALLS.forEach((w, wi) => w.holes.forEach((h) => {
    if (wi === 2 && h[0] === 2.25) return; // front door is separate
    const [a, b, c, d] = h, g = new THREE.Group(), W = c - a, H = d - b, f = 0.07, frame = [];
    const outSign = w.dir === 'z' ? (w.at === 1.6 || w.at === -1.55 || w.at > 0 ? 1 : -1) : w.at === -3.87 ? -1 : 1;
    const B = (x0, y0, x1, y1, z0 = -0.06, z1 = 0.08) => frame.push(box(x0, y0, z0, x1, y1, z1));
    B(-W / 2, 0, W / 2, f); B(-W / 2, H - f, W / 2, H); B(-W / 2, 0, -W / 2 + f, H); B(W / 2 - f, 0, W / 2, H);
    const n = Math.max(1, Math.round(W / 0.9));
    for (let i = 1; i < n; i++) B(-W / 2 + (W * i) / n - 0.028, 0, -W / 2 + (W * i) / n + 0.028, H, -0.04, 0.05);
    if (H < 2.2 && W > 1.2) B(-W / 2, H * 0.74, W / 2, H * 0.74 + 0.05, -0.04, 0.05);
    mesh(merge(frame), M.dark, { parent: g });
    const glass = mesh(new THREE.PlaneGeometry(W - 0.04, H - 0.04).translate(0, H / 2, 0), M.glass, { parent: g, cast: false, receive: false });
    glass.renderOrder = 2;
    mesh(new THREE.PlaneGeometry(W + 0.1, H + 0.1).translate(0, H / 2, -0.5), cards[openings.length % 3], { parent: g, cast: false, receive: false });
    // white hood above, sill below
    const trim = [box(-W / 2 - 0.12, H + 0.02, 0.1, W / 2 + 0.12, H + 0.1, 0.52), box(-W / 2 - 0.08, -0.08, 0.1, W / 2 + 0.08, 0, 0.26)];
    if (H < 2.2 && w.y1 !== L3) mesh(merge(trim), M.trim, { parent: g });
    g.rotation.y = w.dir === 'z' ? (outSign * Math.PI) / 2 : outSign < 0 ? Math.PI : 0;
    const home = w.dir === 'z' ? V(w.at, b, (a + c) / 2) : V((a + c) / 2, b, w.at);
    const dir = w.dir === 'z' ? V(outSign, 0, 0) : V(0, 0, outSign);
    const s = 9.0 + (openings.length % 9) * 0.05 + (b > 3 ? 0.12 : 0);
    openings.push(g);
    scene.add(g);
    on((t) => { const k = seg(t, s, s + 0.3); g.visible = k > 0; g.position.copy(home).addScaledVector(dir, 1.6 * (1 - out3(k))); g.scale.setScalar(0.6 + 0.4 * out3(k)); });
  }));

  // carved timber front door, two leaves on real hinges
  const door = add(new THREE.Group());
  door.position.set(2.95, L0, 2.2);
  mesh(merge([box(-0.7, 0, -0.1, -0.6, 2.5, 0.14), box(0.6, 0, -0.1, 0.7, 2.5, 0.14), box(-0.7, 2.4, -0.1, 0.7, 2.5, 0.14)]), M.wood, { parent: door });
  const doorway = mesh(new THREE.PlaneGeometry(1.2, 2.4).translate(0, 1.2, -0.7), new THREE.MeshBasicMaterial({ color: 0xffe3b4 }), { parent: door, cast: false, receive: false });
  const leaves = [-1, 1].map((s) => {
    const l = new THREE.Group(); l.position.set(s * 0.6, 0, 0); door.add(l);
    const g = [box(Math.min(0, -s * 0.595), 0, -0.03, Math.max(0, -s * 0.595), 2.4, 0.03)];
    for (const [a, b] of [[0.15, 0.85], [1.0, 1.5], [1.65, 2.25]]) {
      g.push(box(-s * 0.3 - 0.2, a, 0.03, -s * 0.3 + 0.2, b, 0.055), box(-s * 0.3 - 0.12, a + 0.08, 0.055, -s * 0.3 + 0.12, b - 0.08, 0.08));
    }
    mesh(merge(g), M.wood, { parent: l });
    mesh(rod(V(-s * 0.54, 0.95, 0.09), V(-s * 0.54, 1.35, 0.09), 0.016, 8), M.crane, { parent: l });
    return l;
  });
  on((t) => {
    const k = seg(t, 9.25, 9.6); door.visible = k > 0; door.position.y = L0 + 2.2 * (1 - out3(k));
    const o = smooth(seg(t, 12.15, 12.75)) * 1.75; leaves[0].rotation.y = o; leaves[1].rotation.y = -o;
  });

  // ---------- details that arrive last ----------
  function arrive(list, mat, a, { drop = 2.5, cast = true } = {}) {
    const m = mesh(merge(list), mat, { cast });
    on((t) => { const k = seg(t, a, a + 0.35); m.visible = k > 0; m.position.y = drop * (1 - out3(k)); });
    return m;
  }
  const rail = [], pane = [];
  function railing(x0, z0, x1, z1, y) {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 1.1);
    rail.push(rod(V(x0, y + 1, z0), V(x1, y + 1, z1), 0.032, 8), rod(V(x0, y + 0.1, z0), V(x1, y + 0.1, z1), 0.02));
    for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(x0, x1, k), z = lerp(z0, z1, k); rail.push(rod(V(x, y, z), V(x, y + 1, z), 0.025)); }
    const g = new THREE.PlaneGeometry(L, 0.82); if (x0 === x1) g.rotateY(Math.PI / 2);
    pane.push(g.translate((x0 + x1) / 2, y + 0.54, (z0 + z1) / 2));
  }
  railing(1.7, 4.85, 5.05, 4.85, L1); railing(5.05, 4.0, 5.05, 4.85, L1);
  railing(1.6, 4.2, 5.15, 4.2, L2); railing(5.15, 0.4, 5.15, 4.2, L2);
  arrive(rail, M.dark, 9.35);
  arrive(pane, M.glass, 9.4, { cast: false }).renderOrder = 2;
  {
    const p = [];
    for (const x of [-1.2, 4.7]) for (const z of [0.7, 3.5]) p.push(box(x - 0.07, L2, z - 0.07, x + 0.07, 9.0, z + 0.07));
    for (const z of [0.7, 3.5]) p.push(box(-1.35, 9.0, z - 0.06, 4.9, 9.18, z + 0.06));
    for (let x = -1.2; x <= 4.8; x += 0.5) p.push(box(x - 0.035, 9.18, 0.45, x + 0.035, 9.32, 3.8));
    arrive(p, M.wood, 9.5);
  }
  {
    // black water tank and solar heater: on nearly every roof in Nepal
    const tank = [new THREE.CylinderGeometry(0.72, 0.72, 1.25, 24).translate(-4, L3 + 0.75, -3), new THREE.CylinderGeometry(0.3, 0.7, 0.24, 24).translate(-4, L3 + 1.49, -3)];
    for (let i = 0; i < 4; i++) tank.push(new THREE.TorusGeometry(0.73, 0.03, 6, 28).rotateX(Math.PI / 2).translate(-4, L3 + 0.3 + i * 0.3, -3));
    const kit = [...tank.map((g) => tint(g, 0x1b1d1f)), tint(new THREE.BoxGeometry(1.5, 0.05, 1.3).rotateX(0.62).translate(-2.3, L3 + 0.5, -1.6), 0x14263f), tint(new THREE.CylinderGeometry(0.2, 0.2, 1.7, 14).rotateZ(Math.PI / 2).translate(-2.3, L3 + 0.98, -2.2), 0xdfe5e8)];
    kit.forEach((g) => g.deleteAttribute('uv'));
    arrive(kit, M.paint, 9.65);
  }

  // ---------- garden, gate, path ----------
  const gardenAt = 9.55;
  const wallG = [];
  for (const [x0, x1] of [[-9, 1.3], [5.2, 9]]) wallG.push(box(x0, 0, 11.85, x1, 1.15, 12.05), box(x0, 1.15, 11.8, x1, 1.23, 12.1));
  for (const x of [-8.95, 8.95]) wallG.push(box(x - 0.1, 0, -7, x + 0.1, 1.15, 12), box(x - 0.15, 1.15, -7, x + 0.15, 1.23, 12));
  for (const x of [1.3, 5.2]) wallG.push(box(x - 0.24, 0, 11.7, x + 0.24, 1.85, 12.18), box(x - 0.32, 1.85, 11.62, x + 0.32, 1.95, 12.26));
  const boundary = mesh(merge(wallG), M.trim);
  on((t) => { const k = out3(seg(t, gardenAt - 0.1, gardenAt + 0.3)); boundary.visible = k > 0; boundary.scale.y = Math.max(k, 0.001); });
  {
    const g = [];
    for (const s of [-1, 1]) { // open gate leaves
      const x = s < 0 ? 1.6 : 4.9;
      for (let i = 0; i < 9; i++) g.push(rod(V(x, 0.1, 11.7 - i * 0.2), V(x, 1.5 + Math.sin((i / 8) * Math.PI) * 0.18, 11.7 - i * 0.2), 0.018));
      g.push(rod(V(x, 0.18, 11.75), V(x, 0.18, 10.05), 0.025), rod(V(x, 1.35, 11.75), V(x, 1.35, 10.05), 0.025));
    }
    arrive(g, M.dark, gardenAt + 0.15);
  }
  const path = mesh(merge([box(1.9, -0.05, 4.8, 4.4, 0.02, 12.4), box(-5.6, -0.05, 4.3, 1.9, 0.015, 5.4)]), M.paver, { cast: false });
  on((t) => { const k = seg(t, 9.2, 9.6); path.visible = k > 0; path.position.y = -0.12 * (1 - out3(k)); });
  const lawn = mesh(worldUV(new THREE.PlaneGeometry(17.8, 18.8).rotateX(-Math.PI / 2).translate(0, 0.012, 2.5), 1), M.lawn, { cast: false });
  on((t) => { const k = seg(t, 9.3, 9.9); lawn.visible = k > 0; M.lawn.opacity = k; u.lawn.value = out3(seg(t, 9.5, 10.2)); });
  {
    const r = rng(171), list = [], n = small ? 1800 : 6000;
    while (list.length < n) {
      const x = (r() - 0.5) * 17.4, z = -6.8 + r() * 18.4;
      if ((Math.abs(x) < 5.3 && Math.abs(z) < 4.5) || (x > 1.8 && x < 4.5 && z > 4) || (x > -5.7 && x < 2 && z > 4.2 && z < 5.5)) continue;
      list.push(blade(r, x, z, 0.45 + r() * 0.35));
    }
    const m = grass(list, u.lawn);
    on(() => { m.visible = u.lawn.value > 0; });
  }
  // trees made of leaves, lit as one round crown
  const leafMat = std({ side: THREE.DoubleSide, roughness: 0.85 });
  leafMat.onBeforeCompile = (s) => {
    s.uniforms.uTime = u.time;
    s.vertexShader = 'attribute vec3 aN; uniform float uTime;\n' + s.vertexShader
      .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\n transformedNormal = normalize(normalMatrix * aN);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.x += sin(uTime * 1.3 + aN.x * 5. + aN.y * 3.) * .06;');
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);');
  };
  function tree(x, z, h, spread, start, seed, hue = 0.25) {
    const r = rng(seed), g = add(new THREE.Group()), n = small ? 420 : 1100, list = [], normals = [];
    g.position.set(x, 0, z);
    mesh(merge([rod(V(0, 0, 0), V(0.06, h * 0.62, 0), 0.09, 7), rod(V(0.04, h * 0.42, 0), V(spread * 0.45, h * 0.72, 0.2), 0.045), rod(V(0.04, h * 0.38, 0), V(-spread * 0.4, h * 0.7, -0.2), 0.045)]), M.wood, { parent: g });
    const lobes = Array.from({ length: 6 }, () => [(r() - 0.5) * spread, h * (0.62 + r() * 0.3), (r() - 0.5) * spread, spread * (0.36 + r() * 0.2)]);
    for (let i = 0; i < n; i++) {
      const [cx, cy, cz, R] = lobes[i % 6], a = r() * 6.283, b = Math.acos(2 * r() - 1), d = V(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)), q = R * (0.72 + r() * 0.34);
      const s = 0.12 + r() * 0.1;
      list.push({ p: [cx + d.x * q, cy + d.y * q * 0.85, cz + d.z * q], s: [s, s * 1.7, s], rx: r() * 6, ry: r() * 6, rz: r() * 6, c: new THREE.Color().setHSL(hue + r() * 0.05, 0.42 + r() * 0.2, 0.17 + r() * 0.14) });
      normals.push(d.x, d.y + 0.35, d.z);
    }
    const leaf = leafGeo(1.3, 1.1);
    leaf.setAttribute('aN', new THREE.InstancedBufferAttribute(new Float32Array(normals), 3));
    instances(leaf, leafMat, list, { parent: g });
    on((t) => { const k = seg(t, start, start + 0.6); g.visible = k > 0; g.scale.setScalar(Math.max(back(k), 0.001)); });
  }
  tree(-7.2, 8.6, 5.2, 3.2, 9.6, 1); tree(7.5, 10, 2.7, 1.7, 9.7, 2, 0.22); tree(-7.4, -4.6, 6.2, 3.6, 9.65, 3, 0.27); tree(7.3, -4.8, 5.4, 3.2, 9.75, 4);
  tree(-13, 3, 7, 4.2, -1, 5, 0.26); tree(15, -9, 7.5, 4.6, -1, 6, 0.24);
  // marigolds along the path and a tulsi shrine in the yard
  {
    const r = rng(191), pots = [], flowers = [], leaves2 = [];
    for (let i = 0; i < 6; i++) for (const x of [1.55, 4.75]) {
      const z = 5.9 + i * 0.85;
      if (x === 1.55 && z < 5.6) continue;
      pots.push(new THREE.CylinderGeometry(0.17, 0.12, 0.28, 12).translate(x, 0.14, z));
      for (let k = 0; k < 9; k++) {
        const a = r() * 6.28, d = r() * 0.17;
        flowers.push({ p: [x + Math.cos(a) * d, 0.42 + r() * 0.13, z + Math.sin(a) * d], s: [1, 0.75, 1], c: C(r() > 0.35 ? 0xf59a12 : 0xf7c325) });
        leaves2.push({ p: [x + Math.cos(a) * d, 0.34, z + Math.sin(a) * d], s: [1.3, 1.1, 1.3], c: C(0x3f6b2a) });
      }
    }
    arrive(pots, std({ color: 0xa8583a }), 9.75, { drop: 1 });
    for (const [g, l] of [[new THREE.IcosahedronGeometry(0.07, 1), flowers], [new THREE.IcosahedronGeometry(0.075, 0), leaves2]]) {
      const m = instances(g, std({ roughness: 1 }), l);
      on((t) => { const k = seg(t, 9.95, 10.25); m.visible = k > 0; m.scale.y = Math.max(out3(k), 0.001); });
    }
    const shrine = [box(-2.4, 0, 7.6, -1.2, 0.2, 8.8), box(-2.2, 0.2, 7.8, -1.4, 0.38, 8.6), box(-2.08, 0.38, 7.92, -1.52, 1.15, 8.48), box(-2.18, 1.15, 7.82, -1.42, 1.28, 8.58)];
    arrive(shrine, M.trim, 9.8, { drop: 1.2 });
    const tulsi = instances(new THREE.IcosahedronGeometry(0.11, 0), std({ roughness: 1 }), Array.from({ length: 26 }, () => ({ p: [-1.8 + (r() - 0.5) * 0.42, 1.4 + r() * 0.5, 8.2 + (r() - 0.5) * 0.42], c: C(0x47752f).offsetHSL(0, 0, (r() - 0.5) * 0.08) })));
    on((t) => { tulsi.visible = t > 10.1; });
  }

  // ---------- building site: heaps, brick stacks, mixer, bamboo, people ----------
  const site = add(new THREE.Group());
  function heap(x, z, R, h, color, seed) {
    const g = new THREE.CylinderGeometry(0.05, R, h, 40, 9), p = g.attributes.position, r = rng(seed);
    for (let i = 0; i < p.count; i++) { const k = 1 + 0.12 * Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 5 + seed) + (r() - 0.5) * 0.05; p.setXYZ(i, p.getX(i) * k, p.getY(i) + (r() - 0.5) * 0.06, p.getZ(i) * k); }
    g.translate(x, h / 2 - 0.03, z); g.computeVertexNormals(); worldUV(g, 1);
    return mesh(g, std({ color, map: M.soil.map, roughness: 1 }), { parent: site });
  }
  const earth = heap(-7, -4.6, 2.1, 1.5, 0xd6b07c, 3);
  on((t) => { const k = smooth(seg(t, 3.1, 3.8)) * (1 - 0.6 * seg(t, 4.75, 5.1)); earth.scale.setScalar(Math.max(k, 0.001)); earth.visible = k > 0.01; });
  heap(-7.2, 6.4, 1.5, 1.0, 0xcdbb95, 5); heap(-7.1, 9.6, 1.6, 1.05, 0x8f9290, 6);
  {
    const list = [], r = rng(8);
    for (const [bx, bz] of [[6.6, 8.2], [6.6, 9.6], [7.9, 8.9]]) for (let y = 0; y < 8; y++) for (let x = 0; x < 3; x++) for (let z = 0; z < 5; z++) list.push({ p: [bx + x * 0.4, 0.08 + y * 0.13, bz + z * 0.21], s: [0.38, 0.12, 0.19], c: C(0x9b563f).offsetHSL(0, 0, (r() - 0.5) * 0.1) });
    const m = instances(new THREE.BoxGeometry(1, 1, 1), std({ roughness: 0.95 }), list, { parent: site });
    on((t) => { m.count = Math.round(list.length * (1 - 0.85 * seg(t, 6.35, 7.6))); });
  }
  let signMat; // the company's logo: a signboard on the site and a banner on the scaffold
  {
    const c = canvas(1024, 760, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); }), map = texture(c), img = new Image();
    img.onload = () => { const w = 860, h = w * img.height / img.width; c.getContext('2d').drawImage(img, (1024 - w) / 2, (760 - h) / 2, w, h); map.needsUpdate = true; };
    img.src = '/images/web/logo.webp';
    signMat = std({ map, roughness: 0.7, side: THREE.DoubleSide });
    const board = new THREE.Group();
    mesh(new THREE.PlaneGeometry(3, 2.2).translate(0, 1.95, 0.05), signMat, { parent: board });
    mesh(merge([box(-1.56, 0.8, -0.03, 1.56, 3.1, 0.04), box(-1.35, 0, -0.12, -1.23, 3, -0.03), box(1.23, 0, -0.12, 1.35, 3, -0.03)]), M.dark, { parent: board });
    board.position.set(-7.3, 0, 2.6); board.rotation.y = 0.2; board.scale.setScalar(0.85);
    site.add(board);
  }
  const drum = new THREE.Group();
  {
    const c = [tint(new THREE.CylinderGeometry(0.34, 0.62, 0.55, 18).translate(0, 0.45, 0), 0xe0761f), tint(new THREE.CylinderGeometry(0.62, 0.5, 0.6, 18).translate(0, -0.12, 0), 0xe0761f), tint(new THREE.BoxGeometry(0.1, 0.5, 1.3).translate(0, 0.1, 0), 0xc4631a)];
    c.forEach((g) => g.deleteAttribute('uv'));
    mesh(merge(c), M.paint, { parent: drum });
    drum.position.set(7.4, 1.05, 5.6);
    site.add(drum);
    const legs = [rod(V(6.8, 0, 5), V(7.2, 1.1, 5.4), 0.04), rod(V(8, 0, 5), V(7.6, 1.1, 5.4), 0.04), rod(V(6.8, 0, 6.2), V(7.2, 1.1, 5.8), 0.04), rod(V(8, 0, 6.2), V(7.6, 1.1, 5.8), 0.04)];
    mesh(merge(legs), M.dark, { parent: site });
    on(() => { drum.rotation.set(0.5, 0, 0.3); drum.rotateY(u.time.value * 1.6); });
  }
  on((t) => { const k = out3(seg(t, 1.8, 2.4)) * (1 - smooth(seg(t, 8.9, 9.25))); site.visible = k > 0.01; site.scale.y = Math.max(k, 0.001); });

  const scaffold = add(new THREE.Group());
  {
    const p = [], planks = [], z = 5.0, x = 5.95;
    for (let i = -5.4; i <= 5.9; i += 1.4) p.push(rod(V(i, 0, z), V(i + 0.05, 9.6, z), 0.045));
    for (let i = -4; i <= 4.6; i += 1.45) p.push(rod(V(x, 0, i), V(x, 9.0, i + 0.05), 0.045));
    for (const y of [1.7, 3.5, 5.3, 7.1, 8.8]) {
      p.push(rod(V(-5.7, y, z + 0.06), V(6.2, y + 0.05, z + 0.06), 0.04), rod(V(x + 0.06, y, -4.3), V(x + 0.06, y - 0.05, 5.2), 0.04));
      if (y < 8) planks.push(box(-5.2, y + 0.05, z - 0.55, 5.7, y + 0.1, z - 0.05), box(x - 0.5, y + 0.05, -4, x - 0.05, y + 0.1, 4.4));
    }
    p.push(rod(V(-5.4, 0, z + 0.1), V(-1.2, 7, z + 0.1), 0.035), rod(V(5.9, 0, z + 0.1), V(1.6, 7, z + 0.1), 0.035));
    mesh(new THREE.PlaneGeometry(2.75, 2.04).translate(-2.6, 6.25, z + 0.14), signMat, { parent: scaffold });
    mesh(merge(p), M.bamboo, { parent: scaffold }); mesh(merge(planks), M.wood, { parent: scaffold });
  }
  on((t) => { const k = out3(seg(t, 7.55, 7.95)) * (1 - smooth(seg(t, 8.8, 9.1))); scaffold.visible = k > 0.01; scaffold.scale.y = Math.max(k, 0.001); });

  function person(x, y, z, ry, { vest, trousers = 0x2d3a4a, helmet, h = 1 }, from, to) {
    const g = [
      tint(new THREE.CapsuleGeometry(0.075, 0.68, 3, 8).translate(-0.1, 0.42, 0), trousers), tint(new THREE.CapsuleGeometry(0.075, 0.68, 3, 8).translate(0.1, 0.42, 0.04), trousers),
      tint(new THREE.CapsuleGeometry(0.17, 0.36, 4, 10).translate(0, 1.12, 0), vest),
      tint(new THREE.CapsuleGeometry(0.05, 0.5, 3, 6).rotateZ(0.16).translate(-0.24, 1.08, 0.03), vest), tint(new THREE.CapsuleGeometry(0.05, 0.5, 3, 6).rotateX(-0.5).translate(0.24, 1.1, 0.12), vest),
      tint(new THREE.SphereGeometry(0.115, 14, 10).translate(0, 1.56, 0), 0x9b6a49),
      tint(new THREE.SphereGeometry(helmet ? 0.145 : 0.124, 14, 8, 0, 6.3, 0, 1.55).translate(0, 1.585, 0), helmet || 0x1a1512),
    ];
    const m = mesh(merge(g), M.paint);
    m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(h);
    on((t) => { m.visible = t > from && t < to; });
    return m;
  }
  const crew = { vest: 0xf07a1a, helmet: 0xf6c21c }, lead = { vest: 0x0f4670, helmet: 0xffffff };
  person(5.9, 0, 9.4, -2.4, lead, 1.95, 9.1); person(6.7, 0, 9.0, -2.0, crew, 2.0, 5.2);
  person(-6.6, 0, 1.4, 1.4, crew, 3.2, 6.3); person(-2.2, L1, 1.2, 0.4, crew, 5.55, 6.4); person(2.8, L2, 2.4, -0.5, crew, 6.05, 7.5); person(0.2, L1, 3.0, 0.1, crew, 6.3, 7.0);
  person(-1.8, 1.8, 4.7, 3.1, crew, 7.95, 8.8); person(3.2, 5.4, 4.7, 3.1, crew, 7.95, 8.8); person(6.4, 0, 6.6, -1.2, crew, 6.3, 8.8);
  // the family, coming home; they step aside when the camera walks to the door
  const family = [person(0.1, 0.05, 5.0, 2.9, { vest: 0xa8243a, trousers: 0xa8243a, h: 0.97 }, 10.35, 99),
    person(0.95, 0.05, 4.95, 3.3, { vest: 0xe9e4d8, trousers: 0x3a4654 }, 10.35, 99),
    person(0.52, 0.05, 5.1, 3.1, { vest: 0xf2b01e, trousers: 0x35506e, h: 0.62 }, 10.35, 99)].map((m) => [m, m.position.x, m.rotation.y]);
  on((t) => { const q = smooth(seg(t, 11.8, 12.3)); family.forEach(([m, x, ry]) => { m.position.x = x - q * 4.6; m.rotation.y = lerp(ry, 4.7, Math.min(q * 4, 1)); }); });

  // ---------- the name, the column and the crane ----------
  let penX = -width / 2, columnX = 0;
  const letterMeshes = [];
  word.forEach((c, i) => {
    const w = LETTERS.g[c].w * k;
    if (c === 'I') columnX = penX + w / 2;
    else {
      const p = new THREE.ShapePath();
      for (const [op, ...a] of LETTERS.g[c].o) {
        if (op === 'M') p.moveTo(...a); else if (op === 'L') p.lineTo(...a); else if (op === 'Q') p.quadraticCurveTo(...a); else if (op === 'C') p.bezierCurveTo(...a);
      }
      const g = new THREE.ExtrudeGeometry(p.toShapes(), { depth: 270, bevelEnabled: true, bevelSize: 9, bevelThickness: 9, bevelSegments: 2, curveSegments: 14 });
      g.scale(k, k, k);
      const m = mesh(g, M.letters);
      m.position.set(penX, 0, NAME_Z - 0.35);
      letterMeshes.push([m, i]);
    }
    penX += w + gap;
  });
  on((t) => letterMeshes.forEach(([m, i]) => { const q = smooth(seg(t, 1.0 + i * 0.05, 1.75 + i * 0.05)); m.position.y = 0.12 - q * (NAME_H + 0.6); m.visible = q < 1; }));

  const strip = mesh(box(-width / 2 - 0.9, -0.3, NAME_Z - 1.5, width / 2 + 0.9, 0.14, NAME_Z + 1.5), M.slab);
  on((t) => { const q = smooth(seg(t, 1.35, 2)); strip.position.y = -q * 0.6; strip.visible = q < 1; });

  const column = add(new THREE.Group());
  const CW = 1;
  const body = mesh(worldUV(new THREE.BoxGeometry(CW, NAME_H, CW, 1, 1, 1).translate(0, NAME_H / 2, 0), 0.4), M.mark, { parent: column });
  const prongs = new THREE.Group(); column.add(prongs); prongs.position.y = NAME_H;
  {
    const s = [rod(V(0, -0.2, 0), V(0, 1.05, 0), 0.05, 8)];
    for (const d of [-1, 1]) s.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(d * 0.12, -0.2, 0), V(d * 0.14, 0.12, 0), V(d * 0.36, 0.34, 0), V(d * 0.38, 0.62, 0), V(d * 0.3, 0.86, 0)]), 18, 0.05, 8).toNonIndexed());
    s.push(rod(V(-0.3, 0.27, 0), V(0.3, 0.27, 0), 0.03, 6));
    mesh(merge(s), M.rust, { parent: prongs });
  }

  // crane
  const CX = -12.5, CZ = -6, CH = 21;
  const mast = add(new THREE.Group()); mast.position.set(CX, 0, CZ);
  function lattice(len, w, step, out) {
    const h = w / 2;
    for (const a of [-h, h]) for (const b of [-h, h]) out.push(rod(V(a, 0, b), V(a, len, b), 0.075, 5));
    for (let y = 0, f = 1; y < len - 0.1; y += step, f = -f) {
      const y1 = Math.min(y + step, len);
      for (const s of [-h, h]) { out.push(rod(V(s, y, -h * f), V(s, y1, h * f), 0.04, 4), rod(V(-h * f, y, s), V(h * f, y1, s), 0.04, 4)); }
    }
    return out;
  }
  mesh(merge(lattice(CH, 1.3, 1.5, [])), M.crane, { parent: mast });
  mesh(box(-1.6, -0.2, -1.6, 1.6, 0.35, 1.6), M.concrete, { parent: mast });
  const top = new THREE.Group(); top.position.y = CH; mast.add(top); // turns
  {
    const jib = lattice(34, 1.0, 1.4, []).map((g) => g.rotateX(Math.PI / 2).translate(0, 1.2, 0));
    const tail = lattice(10, 1.0, 1.4, []).map((g) => g.rotateX(-Math.PI / 2).translate(0, 1.2, 0));
    const tie1 = [rod(V(0, 5.6, 0), V(0, 1.7, 22), 0.05), rod(V(0, 5.6, 0), V(0, 1.7, 11), 0.05), rod(V(0, 5.6, 0), V(0, 1.7, -9), 0.05)];
    const peak = lattice(4.4, 0.8, 1.1, []).map((g) => g.translate(0, 1.3, 0));
    mesh(merge([...jib, ...tail, ...tie1, ...peak]), M.crane, { parent: top });
    mesh(merge([box(-0.9, -1.4, -9.8, 0.9, 1.0, -7.8)]), M.concrete, { parent: top });
    mesh(merge([box(0.7, -0.7, 0.2, 2.0, 1.1, 1.9)]), M.trim, { parent: top });
    mesh(merge([box(0.78, -0.1, 1.86, 1.92, 0.9, 1.94), box(1.96, -0.1, 0.4, 2.04, 0.9, 1.8)]), M.dark, { parent: top });
  }
  const trolley = mesh(merge([box(-0.6, 0.35, -0.5, 0.6, 0.62, 0.5)]), M.dark, { parent: top });
  const cable = mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6).translate(0, 0.5, 0), M.dark, { receive: false });
  const hook = add(new THREE.Group());
  mesh(merge([box(-0.24, 0.35, -0.16, 0.24, 1.0, 0.16)]), M.crane, { parent: hook });
  mesh(new THREE.TorusGeometry(0.17, 0.05, 8, 18, 4.6).rotateZ(2.5).translate(0, 0.16, 0), M.dark, { parent: hook });
  const slings = add(new THREE.Group());
  mesh(merge([rod(V(0, 0, 0), V(-0.42, -1.5, 0.3), 0.022, 5), rod(V(0, 0, 0), V(0.42, -1.5, 0.3), 0.022, 5), rod(V(0, 0, 0), V(-0.42, -1.5, -0.3), 0.022, 5), rod(V(0, 0, 0), V(0.42, -1.5, -0.3), 0.022, 5)]), M.dark, { parent: slings });
  const bucket = mesh(merge([new THREE.CylinderGeometry(0.62, 0.3, 1.1, 14).translate(0, -1.9, 0), new THREE.TorusGeometry(0.62, 0.04, 6, 20).rotateX(Math.PI / 2).translate(0, -1.35, 0)]), M.crane);

  // hook path [t, x, y, z]. y is the hook; the column hangs 1.5 below it
  const REST = 0.14 + NAME_H + 1.5;
  const COLH = 4.25, COLW = 0.38; // size of the column once it is part of the house
  const PATH = [
    [0, columnX, REST, NAME_Z], [0.62, columnX, REST, NAME_Z], [1.15, columnX, 11, NAME_Z - 1], [2.1, 7.2, 12, 5.5], [4.1, 6, 11.5, 4.4],
    [4.42, HERO[0], -0.9 + COLH + 1.55, HERO[1]], [4.6, HERO[0], -0.9 + COLH + 1.55, HERO[1]], [4.8, 4, 12, 2], [5.35, -2, 11.5, 0], [5.75, 1, 14, 1], [6.2, -3, 14.5, -2], [7.2, -6, 16, -4], [8.4, -16, 17, 12],
  ];
  const hookPos = V(0, 0, 0);
  function hookAt(t) {
    let i = 0;
    while (i < PATH.length - 2 && t > PATH[i + 1][0]) i++;
    const a = PATH[i], b = PATH[i + 1], q = smooth(seg(t, a[0], b[0]));
    return hookPos.set(lerp(a[1], b[1], q), lerp(a[2], b[2], q), lerp(a[3], b[3], q));
  }
  let intro = 0; // 0 → 1 once, when the page opens
  on((t) => {
    const gone = smooth(seg(t, 8.35, 9.0));
    const showing = gone < 1;
    [mast, cable, hook].forEach((o) => { o.visible = showing; });
    mast.position.y = -gone * 32;
    const p = hookAt(t);
    const held = 1 - out3(clamp(intro, 0, 1));
    p.y += held * 12;
    const free = seg(t, 0.62, 1) * (1 - seg(t, 4.2, 4.42));
    const sway = (0.02 + 0.05 * free) * Math.max(held > 0.001 ? 1 : 0, free);
    const sx = Math.sin(u.time.value * 1.7) * sway * 4, sz = Math.cos(u.time.value * 1.3) * sway * 3;
    const dx = p.x - CX, dz = p.z - CZ;
    top.rotation.y = Math.atan2(dx, dz);
    const R = Math.hypot(dx, dz);
    trolley.position.z = Math.min(R, 33);
    const topY = CH + 0.4 - gone * 32;
    hook.position.set(p.x + sx * 0.3, p.y - gone * 20, p.z + sz * 0.3);
    cable.position.copy(hook.position).setY(hook.position.y + 1);
    const up = V(p.x, topY, p.z).sub(cable.position);
    cable.scale.y = Math.max(up.length(), 0.01);
    cable.quaternion.setFromUnitVectors(V(0, 1, 0), up.normalize());
    const landed = t >= 4.42;
    slings.visible = showing && t < 4.62; slings.position.copy(hook.position);
    bucket.visible = showing && t > 4.85 && t < 6.6; bucket.position.copy(hook.position);
    const s = smooth(seg(t, 1.2, 2.1)); // shrinks to real size while it flies
    const wide = lerp(1, COLW / CW, s), tall = lerp(1, COLH / NAME_H, s);
    column.scale.set(wide, 1, wide); body.scale.y = tall; prongs.position.y = NAME_H * tall;
    prongs.scale.set(1, lerp(1, 0.8, s), 1);
    column.position.set(landed ? HERO[0] : hook.position.x, landed ? -0.9 : hook.position.y - 1.5 - NAME_H * tall, landed ? HERO[1] : hook.position.z);
    column.rotation.y = Math.sin(smooth(seg(t, 0.7, 4.3)) * Math.PI * 2) * 0.5;
    slings.scale.set(wide, 1, wide);
    prongs.visible = t < 5.5;
  });

  // ---------- evening ----------
  const glow = glowTex(), glows = [];
  const lampAt = (x, y, z, s) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); m.position.set(x, y, z); m.scale.setScalar(s); glows.push(m); scene.add(m); };
  lampAt(-0.8, 2, 4.6, 5.5); lampAt(-0.8, 5.1, 4.6, 5.5); lampAt(3.2, 4.8, 3, 5); lampAt(3.4, 3.2, 3.2, 3); lampAt(1.3, 2.1, 11.95, 1.5); lampAt(5.2, 2.1, 11.95, 1.5); lampAt(5.4, 2, 0.6, 3); lampAt(5.4, 5, 0.6, 3); 
  const bulbs = arrive([new THREE.SphereGeometry(0.13, 14, 10).translate(1.3, 2.08, 11.95), new THREE.SphereGeometry(0.13, 14, 10).translate(5.2, 2.08, 11.95), new THREE.CylinderGeometry(0.12, 0.12, 0.05, 14).translate(2.95, L1 - 0.18, 3.3), new THREE.BoxGeometry(0.05, 7.6, 0.04).translate(-3.27, 4.9, 4.2)].map((g) => { g.deleteAttribute('uv'); return g; }), M.lamp, 9.85, { drop: 0.6, cast: false });
  const porch = add(new THREE.PointLight(0xffb866, 0, 12, 1.6)); porch.position.set(3, 3.0, 3.6);
  const yard = add(new THREE.PointLight(0xffb060, 0, 16, 1.5)); yard.position.set(-0.8, 2.4, 6.4);
  const gateL = add(new THREE.PointLight(0xffb866, 0, 10, 1.6)); gateL.position.set(3.2, 2.4, 11.6);
  void bulbs;

  const cA = C(0x55636c), cB = C(0xffe9c8).multiplyScalar(0.98);
  let daylight = 0, wantDay = 0; // the day / evening switch
  function atmosphere(t, dist) {
    const n = smooth(seg(t, 10.35, 11.35)) * (1 - daylight * (1 - seg(t, 11.75, 12))), L = (a, b) => lerp(a, b, n);
    skyU.top.value.lerpColors(DAY.top, DUSK.top, n); skyU.mid.value.lerpColors(DAY.mid, DUSK.mid, n); skyU.low.value.lerpColors(DAY.low, DUSK.low, n); skyU.glow.value.lerpColors(DAY.glow, DUSK.glow, n);
    skyU.stars.value = seg(n, 0.6, 1);
    const dir = DAY.dir.clone().lerp(DUSK.dir, n); skyU.sun.value.copy(dir);
    sun.color.lerpColors(DAY.sun, DUSK.sun, n); sun.intensity = L(DAY.si, DUSK.si) * (1 - 0.55 * Math.sin(n * Math.PI));
    const q = smooth(seg(t, 0.9, 1.9)); // shadows follow the camera from the name to the house
    sun.target.position.set(lerp(-1, 0, q), 2, lerp(NAME_Z - 3, 3, q));
    sun.position.copy(sun.target.position).add(dir.setLength(55));
    hemi.color.lerpColors(DAY.hs, DUSK.hs, n); hemi.groundColor.lerpColors(DAY.hg, DUSK.hg, n); hemi.intensity = L(DAY.hi, DUSK.hi);
    peaks.color.lerpColors(DAY.peak, DUSK.peak, n);
    scene.environmentIntensity = L(DAY.env, DUSK.env); renderer.toneMappingExposure = L(DAY.ex, DUSK.ex);
    scene.fog.color.lerpColors(DAY.fog, DUSK.fog, n); scene.fog.near = dist + 25; scene.fog.far = dist + 640;
    const lit = smooth(seg(n, 0.25, 0.8));
    cards.forEach((c) => c.color.lerpColors(cA, cB, lit)); townMat.emissiveIntensity = lit * 0.9;
    doorway.material.color.lerpColors(C(0x5a5148), C(0xffe3b4).multiplyScalar(1.3), lit);
    M.lamp.color.lerpColors(C(0xf5efe0), C(0xffdca0).multiplyScalar(1.6), lit);
    glows.forEach((g) => { g.material.opacity = lit * 0.42; g.visible = lit > 0; });
    porch.intensity = lit * 26; yard.intensity = lit * 16; gateL.intensity = lit * 9;
  }

  // ---------- camera ----------
  // each stop: what to look at, from which side, and how many metres must fit in the free part of the screen
  const STOPS = [
    { t: 0, at: [0, 2.3, NAME_Z], az: -9, el: 3.2, w: width + 1.2, h: 6.6, r: 0 },
    { t: 0.6, at: [0, 2.4, NAME_Z], az: -5, el: 3.4, w: width + 1.2, h: 6.8, r: 0 },
    { t: 1.35, at: [0, 4.5, 14], az: 8, el: 13, w: 24, h: 17, r: 0.5 },
    { t: 2.1, at: [0, 2.6, 2], az: 19, el: 21, w: 23, h: 14, r: 1 },
    { t: 3.1, at: [0, 0.8, 1.5], az: 24, el: 30, w: 20, h: 12, r: 1 },
    { t: 4.3, at: [0, 1.2, 0.8], az: 31, el: 24, w: 17, h: 11, r: 1 },
    { t: 5.2, at: [0, 2.6, 0.5], az: 22, el: 17, w: 17, h: 12, r: 1 },
    { t: 6.2, at: [0, 4.6, 0], az: 6, el: 10, w: 16, h: 13, r: 1 },
    { t: 7.6, at: [0, 4.7, 0], az: -16, el: 8, w: 15.5, h: 12.5, r: 1 },
    { t: 9.0, at: [0.4, 4.6, 0.5], az: 16, el: 9, w: 16.5, h: 13, r: 1 },
    { t: 10.3, at: [0.4, 4.4, 2], az: 31, el: 11, w: 20, h: 14, r: 1 },
    { t: 11.3, at: [0.2, 4.7, 2], az: 22, el: 4.5, w: 18, h: 13.5, r: 1 },
    { t: 11.9, at: [0.2, 4.6, 2], az: 17, el: 4.5, w: 17, h: 13, r: 1 },
    { t: 12.45, at: [2.95, 1.75, 2.2], az: 2, el: 2, w: 3.6, h: 3.4, r: 2 },
    { t: 13.0, at: [2.95, 1.65, 2.2], az: 0, el: 0, w: 0.7, h: 0.6, r: 2 },
  ];
  let quality = 1, W = 1, H = 1, rects = null, look = { x: 0, y: 0 }, turned = 0, wantTurn = 0;
  const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const rectAt = (r) => {
    const a = rects[Math.floor(r)], b = rects[Math.ceil(r)], q = r % 1;
    return { x: lerp(a.x, b.x, q), y: lerp(a.y, b.y, q), w: lerp(a.w, b.w, q), h: lerp(a.h, b.h, q) };
  };
  const distFor = (s) => { const r = rectAt(s.r); return Math.max((s.w * H) / (2 * tanV * r.w), (s.h * H) / (2 * tanV * r.h)); };
  function aim(t) {
    let i = 0;
    while (i < STOPS.length - 2 && t > STOPS[i + 1].t) i++;
    const a = STOPS[i], b = STOPS[i + 1], lin = seg(t, a.t, b.t), q = lerp(lin, smooth(lin), 0.65);
    const d = Math.exp(lerp(Math.log(distFor(a)), Math.log(distFor(b)), q));
    const calm = 1 - seg(t, 11.9, 12.4);
    const az = THREE.MathUtils.degToRad(lerp(a.az, b.az, q) + (look.x * 3 + Math.sin(u.time.value * 0.25) * 0.6) * calm + turned * smooth(seg(t, 9.6, 10.3)) * (1 - smooth(seg(t, 11.7, 12))));
    const el = THREE.MathUtils.degToRad(lerp(a.el, b.el, q) + look.y * 1.2 * calm);
    const at = V(...a.at).lerp(V(...b.at), q);
    camera.position.set(at.x + d * Math.sin(az) * Math.cos(el), Math.max(at.y + d * Math.sin(el), 0.5), at.z + d * Math.cos(az) * Math.cos(el));
    camera.lookAt(at);
    const r = rectAt(lerp(a.r, b.r, q));
    camera.setViewOffset(W, H, W / 2 - (r.x + r.w / 2), H / 2 - (r.y + r.h / 2), W, H);
    return d;
  }

  // reflections come from the same sky
  {
    const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer), m = sky.clone();
    skyU.top.value.copy(DAY.top); skyU.mid.value.copy(DAY.mid); skyU.low.value.copy(DAY.low); skyU.glow.value.copy(DAY.glow); skyU.sun.value.copy(DAY.dir);
    s.add(m);
    scene.environment = pm.fromScene(s, 0, 1, 2000).texture;
    pm.dispose();
  }

  const FINISHES = { white: 0xf3f4f2, brick: 0xf3f4f2, grey: 0x8b9195, ochre: 0xd9a45b };
  return {
    end: 13,
    // rects: free screen areas [hero, story, full]; the scene is always fitted inside them
    layout(w, h, freeRects) {
      W = w; H = h; rects = freeRects;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6) * quality);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    // called when frames come too slowly: draw fewer pixels
    ease() { if (quality > 0.55) { quality *= 0.85; this.layout(W, H, rects); } },
    setFinish(name) { finish = name; M.plaster.color.set(FINISHES[name]); },
    pointer(x, y) { look = { x, y }; },
    turn(degrees) { wantTurn = clamp(wantTurn + degrees, -48, 40); }, // as far as the house and the mountains look right
    setDay(on) { wantDay = on ? 1 : 0; },
    frame(t, time, introK) {
      if (!rects) return;
      u.time.value = time; intro = introK;
      turned += (wantTurn - turned) * 0.14; daylight += (wantDay - daylight) * 0.07;
      for (const fn of parts) fn(t);
      const d = aim(t);
      atmosphere(t, d);
      sky.position.copy(camera.position);
      renderer.render(scene, camera);
    },
    info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
  };
}
