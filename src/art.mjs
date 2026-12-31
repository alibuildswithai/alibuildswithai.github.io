// All drawings on the site. Everything is generated, so there are no image files to maintain.
// street():  the row of small shops on the home page and in the footer, at night or in the morning.
// skyline(): a city where the number of lit windows is a real number.
// cover():   one small picture per case study. Each shows the result itself, not decoration.

const N = '#0e1d52', N2 = '#16297a', D = '#1f3fa6', M = '#2a55d6', B = '#1b4fff', S = '#6a90f5', SL = '#b4c9ff';
const W = '#ffffff', P = '#ffc2a0', P2 = '#ffe3d4', INK = '#0c1633', G = '#0f9a68', C = '#e0523a', GLOW = '#ffd9a0';

const f1 = (v) => +(+v).toFixed(1);
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const random = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const rect = (x, y, w, h, fill, rx = 0, more = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${more && ' ' + more}/>`;
const circ = (x, y, r, fill, more = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill}"${more && ' ' + more}/>`;
const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more && ' ' + more}/>`;
const line = (d, stroke, width, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${more && ' ' + more}/>`;
const text = (x, y, s, size, fill, more = '') => `<text x="${f1(x)}" y="${f1(y)}" font-size="${size}" fill="${fill}"${more && ' ' + more}>${s}</text>`;
const mid = 'text-anchor="middle"';
const DISPLAY = 'font-family="Funnel Display,Segoe UI,Arial,sans-serif" font-weight="700"';
const SANS = 'font-family="Funnel Sans,Segoe UI,Arial,sans-serif" font-weight="500"';
const dotsPath = (pts, r, fill) => `<path d="${pts.map(([x, y]) => `M${f1(x)} ${f1(y)}h0`).join('')}" stroke="${fill}" stroke-width="${r * 2}" stroke-linecap="round" fill="none"/>`;
const boxPath = (pts, w, h, fill) => `<path d="${pts.map(([x, y]) => `M${f1(x)} ${f1(y)}h${w}v${h}h-${w}z`).join('')}" fill="${fill}"/>`;
const range = (n) => Array.from({ length: n }, (_, i) => i);
const each = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const svg = (w, h, body, cls = 'art', ratio = 'xMidYMid slice') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="${ratio}" aria-hidden="true" focusable="false">${body}</svg>`;

/** A chat bubble. side "in" has its small corner bottom left, "out" bottom right. */
const bubble = (x, y, w, h, fill, side = 'in', r = 20, more = '') => {
  const a = side === 'in' ? 5 : r, b = side === 'in' ? r : 5;
  return path(`M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - b}Q${x + w} ${y + h} ${x + w - b} ${y + h}H${x + a}Q${x} ${y + h} ${x} ${y + h - a}V${y + r}Q${x} ${y} ${x + r} ${y}Z`, fill, more);
};
const tick = (x, y, s, stroke, w = 3) => line(`M${x - s} ${y}l${f1(s * 0.75)} ${f1(s * 0.75)}l${f1(s * 1.35)} ${f1(-s * 1.55)}`, stroke, w);

/* ---------- The street ---------- */

const SHOP_NIGHT = '#101c55';

/** The same row of shops, painted for night or for the morning. */
export function street(night, { words = true, cls = '' } = {}) {
  const uid = night ? 'n' : 'd';
  const wallOf = (c) => (night ? mix(c, SHOP_NIGHT, 0.74) : c);
  const dark = (c, t = 0.16) => mix(c, night ? '#070d2e' : '#1b2a66', t);
  const lite = (c, t = 0.3) => mix(c, night ? '#5673d8' : '#ffffff', t);
  const glassA = night ? '#0b1440' : '#d9e9ff', glassB = night ? '#16246a' : '#f3f8ff';
  const ground = 380;
  const out = [];
  const add = (...s) => out.push(...s);

  // Far city, then trees behind the shops
  const far = night ? '#3b4fae' : '#a9c8f8';
  const farBlocks = [[0, 70, 150], [66, 60, 196], [130, 90, 128], [226, 52, 214], [284, 88, 160], [380, 60, 240], [446, 96, 176], [548, 56, 226], [610, 84, 150], [700, 62, 262], [768, 96, 190], [870, 58, 232], [934, 90, 168], [1030, 66, 268], [1102, 94, 184], [1202, 60, 238], [1268, 90, 170], [1364, 64, 252], [1434, 88, 160], [1528, 80, 210]];
  add(`<g fill="${far}" opacity="${night ? 0.62 : 0.75}">`, ...farBlocks.map(([x, w, h]) => rect(x, ground - h, w, h, far)), '</g>');
  const leaf = night ? '#17306a' : '#5fa184', leaf2 = night ? '#1d3b7c' : '#7bb899';
  const tree = (x, s = 1) => add(rect(x - 3 * s, ground - 60 * s, 6 * s, 60 * s, night ? '#0c1540' : '#6d4f46'), circ(x, ground - 86 * s, 34 * s, leaf), circ(x - 20 * s, ground - 66 * s, 24 * s, leaf), circ(x + 22 * s, ground - 70 * s, 26 * s, leaf), circ(x - 9 * s, ground - 96 * s, 18 * s, leaf2));
  for (const [x, s] of [[168, 1.9], [452, 1.5], [1010, 2], [1246, 1.6], [1470, 1.9]]) tree(x, s);

  const wall = (x, w, h, base) => {
    const c = wallOf(base);
    add(rect(x, ground - h, w, h, c), rect(x + w - 15, ground - h, 15, h, dark(c)), rect(x, ground - h, 3, h, lite(c)));
    return c;
  };
  const parapet = (x, w, h, c, t = 12) => add(rect(x - 5, ground - h - t, w + 10, t, lite(c, 0.18)), rect(x - 5, ground - h - 1, w + 10, 5, dark(c, 0.24)));
  const glass = (x, y, w, h, frame, lit = false) => {
    add(rect(x - 4, y - 4, w + 8, h + 8, frame), rect(x, y, w, h, lit && night ? GLOW : glassA), path(`M${x} ${y + h}V${y + h * 0.55}L${x + w * 0.62} ${y}H${x + w * 0.9}L${x + w * 0.16} ${y + h}Z`, lit && night ? '#ffe9c9' : glassB));
  };
  const awning = (x, y, w, a, b) => {
    const n = Math.round(w / 24), s = w / n;
    add(each(n, (i) => path(`M${f1(x + i * s)} ${y}h${f1(s)}v24a${f1(s / 2)} 9 0 0 1 ${f1(-s)} 0Z`, i % 2 ? wallOf(b) : wallOf(a))), rect(x, y, w, 4, dark(wallOf(a), 0.2)));
    add(rect(x + 6, y + 34, w - 12, 7, night ? '#080f36' : '#1b2a66', 0, 'opacity=".18"'));
  };
  const door = (x, y, w, c) => {
    const h = ground - y;
    add(rect(x - 4, y - 4, w + 8, h + 4, dark(wallOf(c), 0.3)), rect(x, y, w, h, wallOf(c)), rect(x + 8, y + 9, w - 16, h - 40, glassA), circ(x + w - 7, y + h * 0.62, 2.6, night ? '#8ea4ee' : '#fff'));
    add(line(`M${x + w / 2} ${y + 20}l-13 11M${x + w / 2} ${y + 20}l13 11`, night ? '#8ea4ee' : '#53648f', 1.4), rect(x + w / 2 - 25, y + 31, 50, 19, night ? '#f4ede4' : '#0f8a5f', 3));
    if (words) add(text(x + w / 2, y + 45, night ? 'CLOSED' : 'OPEN', night ? 11 : 12.5, night ? '#8d2f1c' : '#fff', `${mid} ${DISPLAY} letter-spacing=".5"`));
  };
  const sign = (x, y, w, h, s, bg, fg, size = 25) => {
    add(rect(x, y + 4, w, h, '#0a1238', 5, 'opacity=".25"'), rect(x, y, w, h, night ? mix(bg, bg === '#ffffff' || bg === '#fff5ea' ? '#ffd9a0' : SHOP_NIGHT, bg === '#ffffff' || bg === '#fff5ea' ? 0.35 : 0.3) : bg, 5));
    if (words) add(text(x + w / 2, y + h / 2 + size * 0.35, s, size, night ? mix(fg, fg === '#ffffff' || fg === '#ffe3d4' ? '#ffd9a0' : '#101c55', fg === '#ffffff' || fg === '#ffe3d4' ? 0.45 : 0.4) : fg, `${mid} ${DISPLAY} letter-spacing="1.5"`));
  };

  // 1 Heating and cooling
  let c = wall(-34, 200, 176, '#f3e3d2'); parapet(-34, 200, 176, c);
  sign(-14, 220, 150, 38, 'HVAC', '#1b4fff', '#ffffff', 27);
  glass(-6, 282, 74, 66, dark(c, 0.4)); door(96, 282, 48, '#3a5bd0');
  // 2 Roofing, with a gable
  c = wall(184, 236, 196, '#e8785a');
  const roof = wallOf('#5a3f4e');
  add(path(`M172 ${ground - 192}L302 ${ground - 270}L432 ${ground - 192}Z`, roof), path(`M302 ${ground - 270}L432 ${ground - 192}H404L302 ${ground - 253}Z`, dark(roof, 0.35)));
  add(each(3, (i) => line(`M${202 + i * 27} ${ground - 201 - i * 16}H${402 - i * 27}`, lite(roof, 0.16), 2)));
  add(circ(302, ground - 222, 16, dark(c, 0.4)), circ(302, ground - 222, 12, night ? GLOW : glassA));
  sign(206, 208, 176, 38, 'ROOFING', '#fff5ea', '#8d2f1c', 26);
  awning(200, 262, 128, '#ffffff', '#1f3fa6'); glass(208, 300, 112, 52, dark(c, 0.4)); door(346, 280, 50, '#5a3f4e');
  // 3 Dental
  c = wall(440, 214, 164, '#e6eeff'); parapet(440, 214, 164, c, 16);
  sign(460, 232, 154, 36, 'DENTAL', '#ffffff', '#1b4fff', 25);
  glass(458, 288, 116, 70, dark(c, 0.3)); door(592, 286, 46, '#1b4fff');
  add(path('M512 312c7-7 14-3 18-1c4-2 11-6 18 1c6 8 1 17-2 22c-2 6-2 16-7 16c-5 0-4-11-9-11c-5 0-4 11-9 11c-5 0-5-10-7-16c-3-5-8-14-2-22Z', night ? '#8ea4ee' : '#ffffff', 'opacity=".9"'));
  // 4 Auto care, two garage doors
  c = wall(674, 330, 150, '#ffcf8a'); parapet(674, 330, 150, c, 14);
  sign(738, 224, 190, 36, 'AUTO CARE', '#0c1633', '#ffe3d4', 25);
  for (const x of [692, 812]) add(rect(x - 4, 276, 108, 104, dark(c, 0.36)), each(5, (i) => rect(x, 280 + i * 20, 100, 18, night ? '#24357d' : '#f4f7ff')), rect(x + 12, 303, 32, 11, glassA), rect(x + 56, 303, 32, 11, glassA));
  door(936, 284, 46, '#c8452c');
  // 5 Fitness, the tallest
  c = wall(1024, 214, 258, '#3e66e0'); parapet(1024, 214, 258, c, 14);
  glass(1046, 140, 68, 62, dark(c, 0.4), true); glass(1140, 140, 68, 62, dark(c, 0.4));
  add(path('M1072 202v-20c0-12 16-12 16 0v20Z', night ? '#6d4a35' : '#8fb0ff'), circ(1080, 172, 8, night ? '#6d4a35' : '#8fb0ff'));
  sign(1042, 222, 164, 38, 'FITNESS', '#ffffff', '#1f3fa6', 26);
  glass(1044, 286, 104, 70, dark(c, 0.4)); door(1168, 282, 48, '#0c1633');
  add(line('M1072 322h48', night ? '#8ea4ee' : '#1f3fa6', 6), rect(1066, 306, 10, 32, night ? '#8ea4ee' : '#1f3fa6', 3), rect(1116, 306, 10, 32, night ? '#8ea4ee' : '#1f3fa6', 3));
  // 6 Clinic
  c = wall(1258, 190, 182, '#bfe3ea'); parapet(1258, 190, 182, c);
  sign(1278, 214, 132, 36, 'CLINIC', '#ffffff', '#0b6f7f', 25);
  awning(1270, 264, 110, '#0b8a9b', '#ffffff'); glass(1278, 302, 94, 50, dark(c, 0.35)); door(1390, 284, 44, '#0b6f7f');
  // 7 Real estate
  c = wall(1468, 200, 210, '#ffb49b'); parapet(1468, 200, 210, c, 14);
  sign(1486, 196, 150, 36, 'REALTY', '#0c1633', '#ffffff', 24); glass(1488, 262, 76, 90, dark(c, 0.35)); door(1584, 280, 48, '#7a3a55');

  // Sidewalk and road
  add(rect(0, ground, 1600, 20, night ? '#24367f' : '#e6ebf7'), rect(0, ground, 1600, 3, night ? '#3a50ab' : '#ffffff'), rect(0, ground + 20, 1600, 6, night ? '#141f57' : '#b9c4de'), rect(0, ground + 26, 1600, 60, night ? '#0a1237' : '#4a5a86'));
  add(each(12, (i) => rect(30 + i * 140, ground + 48, 70, 5, night ? '#2b3c86' : '#d9e2f7', 2)));

  // The work van, parked outside
  const van = night ? '#8c9fe0' : '#ffffff', vanD = night ? '#5f73bd' : '#d5def3', glassV = night ? '#0b1440' : '#20336f';
  add(`<ellipse cx="596" cy="${ground + 27}" rx="112" ry="7" fill="#050a26" opacity=".35"/>`);
  add(path(`M494 ${ground + 18}V${ground - 52}Q494 ${ground - 64} 506 ${ground - 64}H640Q654 ${ground - 64} 662 ${ground - 52}L684 ${ground - 24}L698 ${ground - 16}Q704 ${ground - 12} 704 ${ground - 4}V${ground + 18}Z`, van), rect(494, ground - 8, 210, 26, vanD, 4));
  add(path(`M636 ${ground - 54}H648Q653 ${ground - 54} 656 ${ground - 49}L672 ${ground - 26}H636Z`, glassV), rect(494, ground - 20, 210, 6, night ? '#3a5bd0' : '#1b4fff'));
  add(line(`M512 ${ground - 74}H640M520 ${ground - 74}v8M632 ${ground - 74}v8`, night ? '#4a5da8' : '#6c7dac', 4), line(`M512 ${ground - 80}H640`, night ? '#4a5da8' : '#6c7dac', 3));
  for (const x of [540, 660]) add(circ(x, ground + 18, 17, '#070d2e'), circ(x, ground + 18, 8, night ? '#4a5da8' : '#c4cee6'));

  // Street lamps
  const lamp = (x) => {
    if (night) add(`<circle cx="${x}" cy="${ground - 176}" r="150" fill="url(#glow-${uid})"/><ellipse cx="${x}" cy="${ground + 12}" rx="120" ry="16" fill="url(#pool-${uid})"/>`);
    add(rect(x - 3, ground - 168, 6, 176, night ? '#070d2e' : '#33436f'), rect(x - 8, ground, 16, 9, night ? '#070d2e' : '#33436f', 2), path(`M${x - 13} ${ground - 166}L${x - 9} ${ground - 190}H${x + 9}L${x + 13} ${ground - 166}Z`, night ? '#fff0d6' : '#f4f7ff'), path(`M${x - 13} ${ground - 190}H${x + 13}L${x} ${ground - 200}Z`, night ? '#070d2e' : '#33436f'));
  };
  [430, 1014, 1456].forEach(lamp);
  if (!night) for (const x of [168, 1240]) add(rect(x - 14, ground - 16, 28, 18, '#8d5a48', 3), circ(x, ground - 30, 17, leaf), circ(x - 10, ground - 22, 11, leaf2), circ(x + 11, ground - 23, 12, leaf));

  const defs = night ? `<defs><radialGradient id="glow-${uid}"><stop offset="0" stop-color="#ffe6bd" stop-opacity=".6"/><stop offset=".35" stop-color="#ffd9a0" stop-opacity=".2"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient><radialGradient id="pool-${uid}"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".55"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient></defs>` : '';
  return svg(1600, 440, defs + out.join(''), `street ${night ? 'street-night' : 'street-day'} ${cls}`.trim(), 'xMidYMax slice');
}

/** Stars and a moon for the night sky, clouds for the morning. */
export function skyDetail(night) {
  const r = random(8);
  if (night) return svg(1600, 500, each(70, () => { const y = 84 + r() ** 1.4 * 290; return circ(r() * 1600, y, 0.7 + r() * 1.3, '#dfe7ff', `opacity="${f1(0.35 + r() * 0.6)}"`); }), 'sky-detail night', 'xMidYMin slice') + `<svg class="moon" viewBox="-3 1 63 72" aria-hidden="true" focusable="false">${path('M32 3a34 34 0 1 0 26 56a40 40 0 0 1-26-56Z', '#fdf3e3')}</svg>`;
  const cloud = (x, y, s) => path(`M${x} ${y}c${-26 * s} 0 ${-30 * s} ${-34 * s} ${2 * s} ${-36 * s}c${6 * s} ${-30 * s} ${50 * s} ${-32 * s} ${60 * s} ${-6 * s}c${22 * s} ${-12 * s} ${46 * s} ${4 * s} ${40 * s} ${22 * s}c${22 * s} ${2 * s} ${20 * s} ${20 * s} 0 ${20 * s}Z`, W, 'opacity=".15"');
  return svg(1600, 500, cloud(1180, 150, 1.5) + cloud(690, 176, 1.1) + cloud(180, 330, 1.2) + cloud(1450, 300, 1), 'sky-detail day', 'xMidYMin slice');
}

/* ---------- The city with a real number of lit windows ---------- */

/**
 * Draws a city and lights exactly `lit` windows.
 * blocks: [x, width, height] for each building, from the back to the front.
 */
export function skyline({ w, h, lit, blocks, cell = [15, 21], win = [7, 11], seed = 5, cls = 'city', ratio = 'xMidYMax meet', body = '#0b1645', back = '#13236b' }) {
  const r = random(seed);
  const spots = [];
  const taken = [];
  // Front buildings hide the ones behind them, so windows are placed front to back.
  const front = [...blocks].reverse();
  for (const [x, bw, bh] of front) {
    const cols = Math.floor((bw - 10) / cell[0]);
    const rows = Math.floor((bh - 16) / cell[1]);
    const padX = (bw - cols * cell[0] + (cell[0] - win[0])) / 2;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const wx = x + padX + i * cell[0], wy = h - bh + 13 + j * cell[1];
      if (wx < 1 || wx + win[0] > w - 1 || wy + win[1] > h - 6) continue;
      if (taken.some(([tx, tw, th]) => wx + win[0] > tx - 2 && wx < tx + tw + 2 && wy + win[1] > h - th - 4)) continue;
      spots.push([wx, wy]);
    }
    taken.push([x, bw, bh]);
  }
  if (spots.length < lit) throw new Error(`skyline: only ${spots.length} windows for ${lit} lights`);
  const order = spots.map((s) => [r(), s]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const box = ([x, y]) => `M${f1(x)} ${f1(y)}h${win[0]}v${win[1]}h-${win[0]}z`;
  const on = order.slice(0, lit), off = order.slice(lit);
  const towers = blocks.map(([x, bw, bh], i) => rect(x, h - bh, bw, bh, mix(back, body, blocks.length < 2 ? 1 : i / (blocks.length - 1))) + rect(x, h - bh, 2, bh, '#2c43a0', 0, 'opacity=".7"')).join('');
  return svg(w, h, towers + `<path d="${off.map(box).join('')}" fill="#1b2d7d"/><path class="lit" d="${on.map(box).join('')}" fill="${GLOW}"/>`, cls, ratio);
}

export const CITY = {
  wide: { w: 1600, h: 420, blocks: [[620, 96, 230], [800, 88, 300], [980, 92, 352], [1180, 96, 330], [1370, 90, 372], [1520, 100, 300], [430, 100, 150], [700, 110, 176], [890, 104, 250], [1080, 112, 268], [1270, 108, 246], [1450, 100, 262], [-10, 120, 70], [100, 130, 104], [220, 120, 82], [330, 116, 122], [540, 100, 140], [640, 74, 112], [770, 132, 146], [1000, 96, 170], [1190, 92, 160], [1360, 104, 150], [1540, 90, 190]] },
  tall: { w: 640, h: 560, cell: [16, 22], win: [8, 12], blocks: [[40, 96, 330], [180, 92, 420], [330, 100, 500], [480, 96, 440], [-10, 100, 220], [110, 104, 300], [262, 98, 350], [400, 108, 392], [560, 100, 330], [40, 92, 160], [200, 96, 206], [500, 90, 250], [320, 90, 240]] },
  card: { w: 480, h: 230, cell: [8, 11], win: [4, 6], blocks: [[20, 50, 120], [90, 52, 170], [170, 56, 206], [260, 54, 184], [340, 58, 214], [420, 62, 170], [-6, 48, 84], [56, 54, 104], [128, 56, 136], [222, 52, 128], [300, 56, 144], [384, 50, 120], [440, 50, 108]] },
};

/* ---------- Case study covers, 480 by 300 ---------- */

const person = (x, y, s, fill, more = '') => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})"${more && ' ' + more}><circle cx="0" cy="-15" r="8.5" fill="${fill}"/><path d="M-15 14C-15 1-9-4 0-4S15 1 15 14Z" fill="${fill}"/></g>`;

const COVERS = {
  marks: (a, id) => `<defs><linearGradient id="dusk-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${N}"/><stop offset=".5" stop-color="${D}"/><stop offset=".8" stop-color="#7f93e0"/><stop offset="1" stop-color="${P}"/></linearGradient></defs>` + rect(0, 0, 480, 300, `url(#dusk-${id})`) + `<svg x="0" y="70" width="480" height="230" viewBox="0 0 480 230">${skyline({ ...CITY.card, lit: a.n }).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`,

  scan: () => {
    const flagged = new Set([10, 25, 36]);
    let o = rect(0, 0, 480, 300, D);
    for (let c = 0; c < 8; c++) {
      const x = 14 + c * 60;
      o += line(`M${x + 22} -10V310`, '#3f5cc0', 2);
      for (let r = 0; r < 7; r++) { const i = r * 8 + c; o += rect(x, 12 + r * 42, 44, 18, flagged.has(i) ? C : x < 290 ? W : '#4964c4', 5) + (x < 290 && !flagged.has(i) ? rect(x + 7, 19 + r * 42, 22, 4, SL, 2) : ''); }
    }
    return o + rect(262, 0, 58, 300, W, 0, 'opacity=".16"') + rect(318, 0, 4, 300, GLOW);
  },

  thread: () => rect(0, 0, 480, 300, P) + bubble(92, 28, 356, 62, B, 'out', 24) + text(116, 67, 'What would you like to change?', 20.5, W, SANS) + bubble(32, 108, 300, 62, W, 'in', 24) + text(56, 147, 'I want to get stronger.', 21, INK, SANS) + bubble(150, 188, 298, 74, G, 'out', 26) + tick(186, 226, 9, W, 4) + text(214, 233, 'Booked: Tue, 5:30 PM', 21, W, SANS),

  approvals: (a) => rect(0, 0, 480, 300, M) + each(a.n, (i) => { const x = 40 + (i % 5) * 84, y = 24 + Math.floor(i / 5) * 88; return `<g transform="rotate(${[-2, 1.5, -1, 2, -1.5][i % 5]} ${x + 32} ${y + 38})">${rect(x + 3, y + 4, 64, 76, N, 6, 'opacity=".25"')}${rect(x, y, 64, 76, W, 6)}${rect(x + 9, y + 12, 34, 5, S, 2)}${rect(x + 9, y + 24, 46, 4, SL, 2)}${rect(x + 9, y + 33, 40, 4, SL, 2)}${circ(x + 45, y + 57, 13, G)}${tick(x + 45, y + 57, 5.5, W, 3)}</g>`; }),

  accounts: (a) => { const at = (i) => [22 + Math.floor(i / 5) * 31.6, 22 + (i % 5) * 53], on = range(a.on).map(at), off = range(a.n - a.on).map((i) => at(i + a.on)), move = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]); return rect(0, 0, 480, 300, N) + boxPath(off, 25, 44, '#1d2f7d') + boxPath(move(off, 3, 5), 19, 32, '#152464') + boxPath(on, 25, 44, W) + boxPath(move(on, 3, 5), 19, 32, S) + boxPath(move(on, 5, 9), 11, 4, W) + boxPath(move(on, 9, 17), 11, 4, W); },

  merge: () => rect(0, 0, 480, 300, P2) + line('M-20 54C130 54 150 150 290 150', S, 40, 'stroke-linecap="butt"') + line('M-20 246C130 246 150 150 290 150', INK, 40, 'stroke-linecap="butt"') + line('M-20 150H380', B, 40, 'stroke-linecap="butt"') + circ(392, 150, 60, B) + circ(392, 150, 47, W) + `<clipPath id="who"><circle cx="392" cy="150" r="47"/></clipPath><g clip-path="url(#who)">${person(392, 166, 2.5, INK)}</g>`,

  clock: () => rect(0, 0, 480, 300, P) + rect(312, 8, 36, 26, INK, 6) + circ(330, 190, 160, INK) + circ(330, 190, 142, W) + path('M330 190V48A142 142 0 0 1 330 332Z', SL) + each(12, (i) => { const t = (i * Math.PI) / 6, s = Math.sin(t), k = -Math.cos(t); return line(`M${f1(330 + s * 122)} ${f1(190 + k * 122)}L${f1(330 + s * 134)} ${f1(190 + k * 134)}`, INK, i % 3 ? 3 : 7); }) + line('M330 190V292', C, 7) + circ(330, 190, 11, INK) + text(28, 92, '0:30', 74, INK, DISPLAY),

  break: () => {
    const y = 158, xs = [52, 146, 240, 334];
    return rect(0, 0, 480, 300, N) + line(`M-10 ${y}H372`, S, 12) + line(`M426 ${y}H500`, '#2c43a0', 12, 'stroke-dasharray="2 20"') + xs.map((x) => circ(x, y, 27, W)).join('') + xs.map((x) => tick(x - 1, y + 1, 9, D, 4)).join('') + circ(438, y, 27, 'none', 'stroke="#4964c4" stroke-width="4" stroke-dasharray="7 7"') + line(`M372 ${y - 20}l22 40M394 ${y - 20}l-22 40`, C, 7) + each(3, (i) => rect(24, 42 + i * 17, [230, 262, 180][i], 7, '#2c43a0', 3)) + each(3, (i) => rect(24, 222 + i * 17, [262, 206, 244][i], 7, '#1d2f7d', 3));
  },

  delay: () => {
    const cal = (x, y, on) => rect(x + 5, y + 7, 168, 178, N, 14, 'opacity=".35"') + rect(x, y, 168, 178, W, 14) + path(`M${x} ${y + 40}V${y + 14}Q${x} ${y} ${x + 14} ${y}H${x + 154}Q${x + 168} ${y} ${x + 168} ${y + 14}V${y + 40}Z`, on ? B : S) + each(12, (i) => rect(x + 14 + (i % 4) * 36, y + 54 + Math.floor(i / 4) * 38, 30, 30, i === 6 && on ? C : '#e4ebff', 6, i === 6 && !on ? `stroke="${C}" stroke-width="3" stroke-dasharray="5 5"` : ''));
    return rect(0, 0, 480, 300, D) + cal(34, 34, true) + cal(278, 34, false) + line('M214 123H258M246 111l13 12l-13 12', W, 5) + text(240, 262, '8 to 24 hours later', 27, W, `${mid} ${DISPLAY}`);
  },

  people: (a) => rect(0, 0, 480, 300, P2) + each(a.from, (i) => { const x = 58 + (i % 6) * 73, y = 66 + Math.floor(i / 6) * 90, real = i < a.to; return real ? person(x, y, 1.75, B) : `<g transform="translate(${x} ${y}) scale(1.75)" fill="none" stroke="${C}" stroke-width="2" stroke-dasharray="4 3.4"><circle cx="0" cy="-15" r="8.5"/><path d="M-15 14C-15 1-9-4 0-4S15 1 15 14Z"/></g>`; }),

  fall: () => rect(0, 0, 480, 300, M) + each(10, (i) => bubble(18 + i * 11, 22 + i * 18, 150, 62, mix('#3f69e6', W, i / 9), 'out', 20)) + rect(138, 206, 92, 8, SL, 4) + rect(138, 223, 62, 8, SL, 4) + line('M290 215h26M306 204l12 11l-12 11', W, 5) + bubble(338, 184, 118, 62, W, 'out', 20) + rect(356, 206, 78, 8, SL, 4) + rect(356, 223, 50, 8, SL, 4),

  needle: () => { const at = (i) => [27 + (i % 26) * 17, 32 + Math.floor(i / 26) * 19.5], [x, y] = at(199); return rect(0, 0, 480, 300, N) + dotsPath(range(332).filter((i) => i !== 199).map(at), 4.4, '#4e6bd8') + circ(x, y, 22, 'none', `stroke="${W}" stroke-width="4"`) + circ(x, y, 8, C) + line(`M${x + 16} ${y + 16}l26 27`, W, 9); },

  counts: (a) => rect(0, 0, 480, 300, P) + a.values.map((v, k) => { const x = 30 + k * 146, at = (i) => [x + (i % 10) * 12.8, 216 - Math.floor(i / 10) * 12.8], [first, second] = a.values; return boxPath(range(first).map(at), 10.6, 10.6, INK) + (k > 0 ? boxPath(range(second - first).map((i) => at(i + first)), 10.6, 10.6, B) : '') + (k > 1 ? boxPath(range(v - second).map((i) => at(i + second)), 10.6, 10.6, C) : '') + text(x + 63, 276, v, 40, INK, `${mid} ${DISPLAY}`); }).join(''),

  promise: () => rect(0, 0, 480, 300, C) + bubble(34, 40, 342, 92, W, 'in', 30) + text(64, 98, "We're on our way!", 34, INK, SANS) + line('M58 88H352', C, 6) + bubble(104, 162, 342, 92, INK, 'out', 30) + text(134, 220, 'Let me check first.', 34, W, SANS),

  bars: (a) => { const max = Math.max(...a.values), n = a.values.length, w = n > 2 ? 104 : 140, gap = n > 2 ? 30 : 44, x0 = (480 - n * w - (n - 1) * gap) / 2; return rect(0, 0, 480, 300, D) + a.values.map((v, i) => { const h = (v / max) * 190, x = x0 + i * (w + gap); return path(`M${x} 300V${f1(300 - h + 12)}q0-12 12-12h${w - 24}q12 0 12 12V300Z`, i ? S : W) + text(x + w / 2, 300 - h - 16, `${v}%`, 34, W, `${mid} ${DISPLAY}`); }).join(''); },

  dots: (a) => rect(0, 0, 480, 300, P2) + each(a.total, (i) => { const x = 48 + (i % 9) * 48, y = 72 + Math.floor(i / 9) * 78; return i < a.on ? circ(x, y, 19, B) : circ(x, y, 17, 'none', `stroke="${INK}" stroke-width="3.5"`); }),

  nodes: () => {
    const rows = [[1, 42], [3, 100], [4, 158], [3, 216], [2, 274]], pts = rows.map(([n, y]) => Array.from({ length: n }, (_, i) => [240 + (i - (n - 1) / 2) * 112, y]));
    let o = rect(0, 0, 480, 300, N), lines = '';
    for (let r = 0; r < pts.length - 1; r++) for (const [i, [x, y]] of pts[r + 1].entries()) { const up = pts[r][Math.min(pts[r].length - 1, Math.floor((i * pts[r].length) / pts[r + 1].length))]; lines += line(`M${up[0]} ${up[1]}V${(up[1] + y) / 2}H${x}V${y}`, S, 3); }
    o += lines; let k = 0;
    for (const row of pts) for (const [x, y] of row) { const tone = k === 0 ? P : k % 4 === 2 ? SL : W; o += rect(x - 44, y - 17, 88, 34, tone, 9) + circ(x - 27, y, 7, D) + rect(x - 13, y - 3, 44, 6, mix(tone, D, 0.35), 3); k++; }
    return o;
  },

  chars: () => rect(0, 0, 480, 300, M) + ['c', 'a', 'n', '\u2019', 't'].map((ch, i) => rect(34 + i * 84, 50, 74, 92, i === 3 ? C : W, 12) + text(71 + i * 84, i === 3 ? 134 : 113, ch, i === 3 ? 92 : 58, i === 3 ? W : INK, `${mid} ${DISPLAY}`)).join('') + rect(34, 184, 412, 22, '#4b71e6', 11) + rect(34, 184, 412 * (70 / 160), 22, W, 11) + text(34, 246, '70', 32, W, DISPLAY) + text(446, 246, '160', 32, SL, `text-anchor="end" ${DISPLAY}`),

  arabic: () => rect(0, 0, 480, 300, D) + bubble(134, 44, 310, 92, W, 'out', 30) + `<text x="414" y="104" font-size="42" fill="${INK}" text-anchor="start" direction="rtl" lang="ar" font-family="Segoe UI,Tahoma,Noto Naskh Arabic,Arial,sans-serif" font-weight="600">\u0623\u0647\u0644\u0627\u064b \u0648\u0633\u0647\u0644\u0627\u064b</text>` + bubble(36, 162, 318, 92, P, 'in', 30) + text(68, 220, 'Welcome. Hello!', 36, INK, SANS),

  apps: (a) => rect(0, 0, 480, 300, N) + each(a.n, (i) => { const x = 38 + (i % 5) * 84, y = 18 + Math.floor(i / 5) * 70, tone = [B, S, W, P, SL][(i * 3 + Math.floor(i / 5)) % 5]; return rect(x, y, 58, 58, tone, 15) + path(`M${x + 32} ${y + 11}L${x + 17} ${y + 33}H${x + 28}L${x + 25} ${y + 48}L${x + 42} ${y + 25}H${x + 31}Z`, tone === B || tone === S ? W : INK); }) + circ(262, 142, 66, '#0b1645', 'opacity=".55"') + rect(222, 102, 80, 80, W, 20) + path('M266 114L245 145H260L256 168L282 134H266Z', D) + circ(262, 142, 66, 'none', `stroke="${P}" stroke-width="10"`) + line('M311 190L352 232', P, 18),

  lookalike: () => rect(0, 0, 480, 300, P) + [['example.com', 52, false], ['examp1e.com', 168, true]].map(([s, y, bad]) => rect(35, y + 5, 410, 80, '#a75f3f', 40, 'opacity=".25"') + rect(35, y, 410, 80, W, 40) + path(`M73 ${y + 36}v-7a10 10 0 0 1 20 0v7h3v22h-26v-22Zm5 0h10v-7a5 5 0 0 0-10 0Z`, bad ? C : G, 'fill-rule="evenodd"') + (bad ? rect(207, y + 16, 24, 48, '#ffd5cb', 6) : '') + `<text x="116" y="${y + 53}" font-size="38" fill="${INK}" ${SANS}>${bad ? `examp<tspan fill="${C}" font-weight="700">1</tspan>e.com` : s}</text>`).join(''),
};

/** The picture for one case study. id keeps gradient names unique on a page. */
export const cover = (art, id, cls = 'cover') => {
  const draw = COVERS[art.kind];
  if (!draw) throw new Error(`Unknown art kind "${art.kind}"`);
  return svg(480, 300, draw(art, id).replaceAll('id="who"', `id="who-${id}"`).replaceAll('#who)', `#who-${id})`), cls);
};
export const coverKinds = Object.keys(COVERS);
