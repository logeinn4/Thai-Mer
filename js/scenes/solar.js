import { R, disc, glow, layer, letters, rect, rng, sky, stars } from './pixel.js';
import { playable, spot } from './play.js';

// Order, looks and relative speeds are real. Sizes and distances are squeezed,
// or the inner planets would be too small to see.
const PLANETS = [
  { name: 'MERCURY', fact: 'Mercury is the smallest planet. Its year lasts only 88 Earth days.', a: 0.17, s: 3, year: 0.24, at: 3.6, bands: ['#a89c92', '#8b8079', '#bdb1a4'] },
  { name: 'VENUS', fact: 'Venus is the hottest planet, at about 465 °C.', a: 0.26, s: 5, year: 0.62, at: 0.5, bands: ['#eac98a', '#d9a860', '#f3dca8'] },
  { name: 'EARTH', fact: 'Earth is home, and the only place we know of with life.', a: 0.36, s: 6, year: 1, at: 2.45, bands: ['#3f86b8', '#3f86b8', '#4c96c4'], land: '#6fae62', cap: '#f4f7f2', moon: true },
  { name: 'MARS', fact: 'Mars has the tallest known volcano in the solar system, Olympus Mons.', a: 0.455, s: 4, year: 1.88, at: 5.6, bands: ['#cf6a45', '#b9553a', '#e08a5e'], cap: '#f6e6da' },
  { name: 'JUPITER', fact: 'Jupiter is the largest planet. One day there lasts about 10 hours.', a: 0.62, s: 15, year: 11.9, at: 2.05, bands: ['#e2b98c', '#c48a63', '#f0d9b5', '#b87650', '#ead0a6'], spot: '#b84f3a' },
  { name: 'SATURN', fact: 'Saturn’s rings are made mostly of ice.', a: 0.765, s: 11, year: 29.5, at: 0.35, bands: ['#e9cf96', '#d8b878', '#f3e2b8'], ring: ['#cdb07c', '#f0dcae', '#a88c62'] },
  { name: 'URANUS', fact: 'Uranus spins on its side.', a: 0.885, s: 8, year: 84, at: 3.75, bands: ['#a5dfe0', '#8fd0d6', '#bdeaea'], tilt: true },
  { name: 'NEPTUNE', fact: 'Neptune is the farthest planet. Its year lasts about 165 Earth years.', a: 1, s: 8, year: 165, at: 5.85, bands: ['#4a76d6', '#3d62bf', '#6a92e2'] },
];

export default {
  id: 'solar',
  name: 'Solar system',
  tags: 'planets space sun galaxy universe earth mars jupiter saturn venus mercury uranus neptune astronomy stars',
  accent: '#ffcf70',
  sounds: { drone: 0.55, lofi: 0.4 },
  create(w, h) {
    const r = rng(8);
    const small = w < 300;
    const cx = R(w * 0.5), cy = R(h * 0.7);
    const rx = w * (small ? 0.44 : 0.455), ry = Math.min(rx * 0.62, h * 0.205);
    const scale = small ? 0.62 : Math.min(1.15, h / 290);
    const sun = R(17 * scale);
    const place = (a, angle) => [cx + Math.cos(angle) * a * rx, cy + Math.sin(angle) * a * ry];
    const back = layer(w, h, (c) => {
      sky(c, 0, 0, w, h, ['#070a18', '#0d1229', '#141a38', '#0c1126'], 10);
      nebula(c, w, h);
      for (let i = 0; i < w * 1.3; i++) rect(c, r() * w, r() * h, 1, 1, `rgba(${r() < 0.25 ? '255,206,180' : '222,230,255'},${0.12 + r() * 0.4})`);
      galaxy(c, w * 0.88, h * 0.19, Math.min(38, w * 0.12), r);
      for (const p of PLANETS) for (let a = 0; a < 6.283; a += 1 / (p.a * rx)) { const [x, y] = place(p.a, a); rect(c, x, y, 1, 1, `rgba(180,200,240,${0.17 + 0.13 * Math.sin(a)})`); }
    });
    const rocks = Array.from({ length: R(w / 2.6) }, () => ({ a: 0.51 + r() * 0.045, p: r() * 6.283, c: r() < 0.5 ? '#8d8078' : '#6b625f' }));
    const twinkle = stars(w, h, R(w / 5), 71);

    // Kepler’s law sets the pace: the farther out, the slower.
    const angleOf = (p, t) => p.at + (t * 0.16) / Math.sqrt(p.year);
    const spots = [
      spot([w * 0.88, h * 0.19], Math.min(38, w * 0.12), Math.min(20, w * 0.07), (fx, t, x, y) => { fx.sparks(x, y, '#cfd8ff'); fx.tell('A distant spiral galaxy, a lot like our own Milky Way.'); }),
      spot([cx, cy], sun, sun, (fx, t, x, y) => { fx.sparks(x, y, '#ffb545'); fx.tell('The Sun is a star. It holds about 99.8% of the solar system’s mass.'); }),
      ...PLANETS.map((p) => spot((t) => place(p.a, angleOf(p, t)), p.s * scale * (p.ring ? 1.8 : 1), p.s * scale, (fx, t, x, y) => { fx.sparks(x, y, p.bands[2]); fx.tell(p.fact); })),
    ];
    const anywhere = (fx, t, x, y) => fx.star(x, y);

    return playable(spots, anywhere, (c, t) => {
      c.drawImage(back, 0, 0);
      twinkle(c, t, '235,240,255');
      comet(c, w, h, t);
      const bodies = PLANETS.map((p) => { const angle = angleOf(p, t); const [x, y] = place(p.a, angle); return { p, x, y, depth: Math.sin(angle) }; });
      const belt = (front) => { for (const q of rocks) { const a = q.p + t * 0.07; if (Math.sin(a) > 0 === front) { const [x, y] = place(q.a, a); rect(c, x, y, 1, 1, q.c); } } };
      bodies.sort((a, b) => a.y - b.y);
      belt(false);
      for (const b of bodies) if (b.depth <= 0) planet(c, b, cx, cy, scale, t);
      star(c, cx, cy, sun, t);
      belt(true);
      for (const b of bodies) if (b.depth > 0) planet(c, b, cx, cy, scale, t);
      if (!small) for (const { p, x, y, depth } of bodies) {
        // Far planets are named above and near ones below, which keeps names off their neighbours
        const half = p.name.length * 2, gap = p.s * scale + (p.ring || p.tilt ? 7 : 4), ly = depth < 0 ? y - gap - 5 : y + gap;
        if (ly < h * 0.91 && Math.hypot(x - cx, ly + 2 - cy) > sun + 8) letters(c, p.name, R(x - half), R(ly), 'rgba(236,240,255,.72)');
      }
    });
  },
};

function nebula(c, w, h) {
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
    const d = y - h * 0.62 + (x / w) * h * 0.5 + Math.sin(x * 0.025) * 13 + Math.sin(x * 0.06 + y * 0.05) * 8;
    const v = Math.exp(-((d / (h * 0.17)) ** 2)) * (0.72 + 0.28 * Math.sin(x * 0.04 + 1) * Math.sin(y * 0.07)), step = ((x / 2) % 2) * 0.12 + ((y / 2) % 2) * 0.06;
    if (v > 0.32 + step) rect(c, x, y, 2, 2, v > 0.74 + step ? 'rgba(210,150,170,.17)' : 'rgba(96,110,190,.15)');
  }
}

// A distant spiral galaxy
function galaxy(c, x, y, s, r) {
  for (let i = 0; i < s * 34; i++) {
    const k = Math.sqrt(r()), arm = i % 2 ? Math.PI : 0, a = k * 5.2 + arm + (r() - 0.5) * (0.5 + (1 - k)), q = k * s + (r() - 0.5) * 4;
    const dx = Math.cos(a) * q, dy = Math.sin(a) * q * 0.45;
    rect(c, x + dx - dy * 0.5, y + dy + dx * 0.24, 1, 1, `rgba(${k < 0.35 ? '255,226,180' : r() < 0.3 ? '255,170,190' : '170,196,255'},${0.75 - k * 0.45})`);
  }
  glow(c, x, y, s * 0.4, '255,226,180', 0.09); disc(c, x, y, 3, '#fff0cf', 2);
}

function star(c, x, y, s, t) {
  glow(c, x, y, s * (3 + 0.12 * Math.sin(t * 1.3)), '255,190,90', 0.075);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283 + t * 0.05, reach = s + 2 + 2.5 * Math.sin(t * 1.9 + i * 2.4); disc(c, x + Math.cos(a) * reach, y + Math.sin(a) * reach, 2, '#ff9d3f'); }
  disc(c, x, y, s, '#ffb545'); disc(c, x, y, s * 0.86, '#ffd062'); disc(c, x, y, s * 0.6, '#ffe48c');
  for (let i = 0; i < 9; i++) { const a = i * 2.4, q = Math.sqrt(i / 9) * s * 0.85; rect(c, x + Math.cos(a) * q + Math.sin(t * 0.5 + i) * 1.5, y + Math.sin(a) * q, 3, 1, i % 2 ? '#fff3c4' : '#f59a38'); }
}

function planet(c, { p, x, y }, cx, cy, scale, t) {
  const s = Math.max(2, R(p.s * scale));
  x = R(x); y = R(y);
  const ring = (front) => {
    if (!p.ring) return;
    for (let a = 0; a < Math.PI; a += 0.03) p.ring.forEach((color, k) => { const px = Math.cos(a) * s * (1.45 + k * 0.24), py = Math.sin(a) * s * (0.4 + k * 0.07) * (front ? 1 : -1); rect(c, x + px, y + py - px * 0.18, 2, 1, color); });
  };
  ring(false);
  // Uranus lies on its side, so its thin ring stands almost upright
  const upright = (from) => { if (p.tilt) for (let a = from; a < from + Math.PI; a += 0.05) { const u = Math.cos(a) * s * 1.75, v = Math.sin(a) * s * 0.35; rect(c, x + u * 0.42 - v * 0.91, y - u * 0.91 - v * 0.42, 1, 1, '#d8f2f2'); } };
  upright(0);
  const far = Math.hypot(cx - x, cy - y) || 1, lx = (cx - x) / far, ly = (cy - y) / far;
  for (let i = -s; i <= s; i++) {
    const half = R(Math.sqrt(1 - (i / (s + 0.5)) ** 2) * s);
    rect(c, x - half, y + i, half * 2 + 1, 1, p.bands[Math.abs(Math.floor(((i + s) / (s * 2)) * p.bands.length * 1.7)) % p.bands.length]);
    if (p.cap && Math.abs(i) >= s - (s > 5 ? 1 : 0)) rect(c, x - half, y + i, half * 2 + 1, 1, p.cap);
    for (let j = -half; j <= half; j++) {
      if (p.land && Math.abs(i) < s - 1 && Math.sin((j + t * 1.5) * 0.75) + Math.sin(i * 1.1 + (j + t * 1.5) * 0.35) > 0.65) rect(c, x + j, y + i, 1, 1, p.land);
      // The side away from the sun is in shadow
      const light = (j * lx + i * ly) / s;
      if (light < -0.15) rect(c, x + j, y + i, 1, 1, light < -0.5 ? 'rgba(6,8,26,.62)' : 'rgba(6,8,26,.36)');
      else if (light > 0.72) rect(c, x + j, y + i, 1, 1, 'rgba(255,246,214,.3)');
    }
  }
  if (p.spot) { const k = ((t * 0.12) % 2) - 1; if (Math.abs(k) < 0.7) disc(c, x + k * s, y + s * 0.35, s * 0.2, p.spot, s * 0.13); }
  upright(Math.PI);
  ring(true);
  if (p.moon) { const a = t * 0.9; rect(c, x + Math.cos(a) * s * 1.9, y + Math.sin(a) * s * 0.9, 2, 2, '#dcdcd6'); }
}

function comet(c, w, h, t) {
  const k = (t % 26) / 13; if (k > 1) return;
  const x = w * (1.1 - k * 1.25), y = h * (0.05 + k * 0.32);
  for (let i = 0; i < 40; i++) rect(c, x + i * 1.6, y - i * 0.42 + Math.sin(i * 0.5 + t * 3) * i * 0.03, 2, i < 14 ? 2 : 1, `rgba(170,220,255,${0.6 - i * 0.015})`);
  disc(c, x, y, 2, '#f2fbff');
}
