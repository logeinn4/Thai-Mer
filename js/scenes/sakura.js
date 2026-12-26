import { R, disc, glow, layer, line, mirror, rect, rng, sky } from './pixel.js';
import { playable, spot } from './play.js';

const PINKS = ['#f7a8bd', '#ffc9d6', '#e98aa6', '#ffe3ea'];

export default {
  id: 'sakura',
  name: 'Blossom garden',
  tags: 'japan cherry flowers bridge koi pond pink spring garden pagoda',
  accent: '#ffb3c7',
  sounds: { stream: 0.4, chimes: 0.35, birds: 0.25, lofi: 0.35 },
  create(w, h) {
    const r = rng(33);
    const bank = R(h * 0.66), water = R(h * 0.74);
    const scenery = layer(w, water, (c) => {
      sky(c, 0, 0, w, bank, ['#35557c', '#6f78a0', '#d096ac', '#fbc9b4'], 16);
      const mx = R(w * 0.79), mh = 78;
      for (let i = 0; i < mh; i++) { const half = 7 + i * 1.15 + (i / mh) ** 3 * 34; rect(c, mx - half, bank - mh + i, half * 2, 1, '#6d7ba0'); rect(c, mx - half, bank - mh + i, half * 0.55, 1, '#8b90ae'); if (i < 27) for (let k = -half; k < half; k++) if (i < 17 + Math.sin(k * 0.8) * 5 + Math.sin(k * 0.31) * 4) rect(c, mx + k, bank - mh + i, 1, 1, k < half * 0.1 ? '#fff6f2' : '#dcd3e0'); }
      for (let i = 0; i < w / 7; i++) disc(c, i * 7 + r() * 6, bank + 2, 9 + r() * 7, i % 3 ? '#4f7f78' : '#d98aa4', 7 + r() * 9);
      sky(c, 0, bank, w, water - bank, ['#7fae6e', '#578c5c'], 5);
      pagoda(c, R(w * 0.17), bank + 6);
      for (let i = 0; i < w / 3; i++) rect(c, r() * w, bank + 2 + r() * (water - bank - 3), 2, 1, PINKS[i % 4]);
    });
    const front = layer(w, h, (c) => {
      for (let x = 0; x < w; x += 9) { const s = 4 + r() * 4; disc(c, x, water + 1, s, '#7b8590', s * 0.5); disc(c, x - 1, water, s * 0.7, '#a5adae', s * 0.25); }
      tree(c, R(w * 0.03), h * 0.97, 1, h, r); tree(c, R(w * 0.97), h * 0.95, -1, h, r);
    });
    const lit = [[w * 0.31, 1], [w * 0.71, 1.1]];
    const petals = Array.from({ length: R(w / 8) + 14 }, () => ({ x: r() * w, y: r() * h, p: r() * 6, v: 8 + r() * 9, c: PINKS[Math.floor(r() * 4)] }));
    const drift = Array.from({ length: R(w / 11) }, () => ({ x: r() * w, y: water + 9 + r() * (h - water - 12), v: 1 + r() * 2, c: PINKS[Math.floor(r() * 4)] }));
    const fish = Array.from({ length: 6 }, (_, i) => ({ x: w * ((i + 0.5) / 6), y: water + 16 + ((i * 13) % Math.max(8, h - water - 40)), p: i * 1.9, c: [['#f0673f', '#fff3e6'], ['#fff3e6', '#e2503a'], ['#ffb347', '#fff3e6']][i % 3], d: i % 2 ? 1 : -1 }));
    const pads = Array.from({ length: 7 }, (_, i) => ({ x: w * (0.09 + i * 0.14) + r() * 14, y: water + 13 + r() * (h - water - 40), s: 6 + r() * 4, f: i % 2 }));

    let glowing = true;
    const spots = [
      spot([w * 0.79, bank - 44], 40, 34, (fx, t, x, y) => fx.sparks(x, y, '#fff6f2')),
      spot([w * 0.17, bank - 26], 24, 36, (fx) => fx.sparks(w * 0.17, bank - 66, '#ffdf9c')),
      spot([w * 0.5, water - 18], Math.min(78, w * 0.4), 18, (fx, t, x, y) => fx.sparks(x, y, '#f08a6a')),
      ...lit.map(([x]) => spot([x, bank - 6], 12, 22, () => (glowing = !glowing))),
      ...[0.1, 0.9].map((k) => spot([w * k, h * 0.2], w * 0.1, h * 0.2, (fx, t, x, y) => fx.bits(x, y, PINKS, 24))),
    ];
    const anywhere = (fx, t, x, y) => { if (y > water) fx.ripple(x, y, '255,240,244'); else fx.bits(x, y, PINKS); };

    return playable(spots, anywhere, (c, t) => {
      c.drawImage(scenery, 0, 0);
      for (const [x, s] of lit) lantern(c, R(x), bank + 13, s, t, glowing);
      sky2(c, water, w, h);
      mirror(c, scenery, water, h - water, t, { alpha: 0.4, ripple: 1.4 });
      if (glowing) for (const [x] of lit) for (let i = 0; i < 26; i += 2) rect(c, x - 5 + Math.sin(i + t * 2) * 3, water + 6 + i, 10, 1, `rgba(255,214,140,${0.36 - i * 0.012})`);
      for (let i = 0; i < w / 12; i++) if (Math.sin(t * 1.2 + i * 2.3) > 0.4) rect(c, (i * 67 + t * 1.5) % w, water + 6 + ((i * 23) % (h - water)), 7, 1, 'rgba(255,240,240,.25)');
      for (const f of fish) koi(c, f, w, t);
      for (const p of pads) { const y = p.y + (Math.sin(t + p.x) > 0 ? 1 : 0); disc(c, p.x, y, p.s, '#3f7a58', p.s * 0.4); disc(c, p.x - 1, y - 1, p.s * 0.8, '#69a86b', p.s * 0.26); if (p.f) { disc(c, p.x + 1, y - 3, 4, '#f7a8bd', 2); disc(c, p.x + 1, y - 4, 2, '#fff0f3', 2); } }
      bridge(c, R(w * 0.5), water - 1, Math.min(78, w * 0.4), t);
      c.drawImage(front, 0, 0);
      for (const d of drift) rect(c, (d.x + t * d.v) % w, d.y + Math.sin(t + d.x), 2, 1, d.c);
      for (const p of petals) {
        const x = (((p.x + t * 7 + Math.sin(t * 1.1 + p.p) * 12) % w) + w) % w, y = (p.y + t * p.v) % h, flip = Math.sin(t * 3 + p.p) > 0;
        rect(c, x, y, flip ? 3 : 2, flip ? 1 : 2, p.c);
      }
    });
  },
};

function sky2(c, water, w, h) {
  const colors = ['#8d86a6', '#6f86a0', '#4f7d8c', '#3d6c78', '#315b6a'];
  const step = Math.ceil((h - water) / colors.length);
  colors.forEach((color, i) => rect(c, 0, water + i * step, w, step, color));
}

function pagoda(c, x, y) {
  let up = 0;
  for (const [half, tall] of [[25, 16], [20, 14], [15, 13]]) {
    rect(c, x - half * 0.68, y - up - tall, half * 1.36, tall, '#b8483f'); rect(c, x - half * 0.68, y - up - tall, 3, tall, '#db6f58');
    for (let i = -0.45; i < 0.5; i += 0.3) rect(c, x + half * i - 2, y - up - tall + 6, 4, 6, '#ffdf9c');
    for (let i = 0; i < 8; i++) { const k = i / 8; rect(c, x - half * (0.5 + k * k * 0.75), y - up - tall - 6 + i, half * (1 + k * k * 1.5), 1, i < 2 ? '#6b7690' : '#3f4a68'); }
    up += tall + 6;
  }
  rect(c, x, y - up - 13, 1, 13, '#e6c06a'); for (let i = 0; i < 3; i++) rect(c, x - 2, y - up - 10 + i * 3, 5, 1, '#e6c06a');
}

function lantern(c, x, y, s, t, on) {
  const stone = '#8d949b', shade = '#6c747f';
  rect(c, x - 8 * s, y - 3, 16 * s, 5, shade); rect(c, x - 3 * s, y - 17 * s, 6 * s, 15 * s, stone); rect(c, x + 1 * s, y - 17 * s, 2 * s, 15 * s, shade); rect(c, x - 7 * s, y - 20 * s, 14 * s, 3 * s, stone);
  rect(c, x - 5 * s, y - 29 * s, 10 * s, 9 * s, shade); rect(c, x - 3 * s, y - 28 * s, 6 * s, 7 * s, !on ? '#4a525e' : Math.sin(t * 5 + x) > -0.7 ? '#ffe39a' : '#ffc766');
  for (let i = 0; i < 7; i++) rect(c, x - (3 + i * 1.2) * s, y - (36 - i) * s, (6 + i * 2.4) * s, s + 1, i < 2 ? '#b5bbbb' : stone);
  rect(c, x - 1, y - 39 * s, 3, 4, stone); if (on) glow(c, x, y - 24 * s, 27, '255,214,130', 0.07);
}

function bridge(c, x, y, half) {
  const arch = (i) => 25 * Math.cos((i / half) * 1.45);
  for (let i = -half; i <= half; i++) {
    const top = y - arch(i);
    rect(c, x + i, top, 1, 6, '#c9473d'); rect(c, x + i, top, 1, 1, '#f08a6a'); rect(c, x + i, top + 6, 1, 2, '#7d2c33');
    rect(c, x + i, top - 13, 1, 2, '#e0604c'); rect(c, x + i, top - 7, 1, 1, '#c9473d');
  }
  for (let k = -4; k <= 4; k++) { const i = (k / 4) * half, top = y - arch(i); rect(c, x + i - 1, top - 17, 4, 19, '#a83a38'); rect(c, x + i - 1, top - 18, 4, 2, '#e6c06a'); }
  for (const k of [-0.55, 0.55]) rect(c, x + k * half - 1, y - arch(k * half) + 7, 4, arch(k * half) - 1, '#7d2c33');
}

function koi(c, f, w, t) {
  const span = w * 0.13, a = t * 0.32 + f.p, x = f.x + Math.sin(a) * span, y = f.y + Math.sin(a * 2.1) * 4, dir = Math.cos(a) > 0 ? 1 : -1;
  for (let i = 0; i < 17; i++) {
    const k = i / 17, wide = 1 + Math.sin(Math.min(1, k * 1.15 + 0.12) * Math.PI) * 3.4, bend = Math.sin(t * 5 - i * 0.35 + f.p) * k * 2;
    rect(c, x - dir * i, y - wide / 2 + bend, 1, wide, (i > 3 && i < 8) || (i > 10 && i < 13) ? f.c[1] : f.c[0]);
  }
  const wag = Math.sin(t * 5 - 6 + f.p) * 2; rect(c, dir > 0 ? x - 19 : x + 16, y - 3 + wag, 3, 6, f.c[1]); rect(c, x - dir * 5, y + 2, 3, 2, f.c[1]);
}

function tree(c, x, y, side, h, r) {
  const limbs = [[0, 0, 0, -h * 0.5, 11], [0, -h * 0.42, side * 48, -h * 0.68, 6], [0, -h * 0.5, side * 22, -h * 0.86, 6], [side * 26, -h * 0.55, side * 74, -h * 0.6, 4]];
  for (const [x0, y0, x1, y1, s] of limbs) { line(c, x + x0 - s / 2, y + y0, x + x1, y + y1, '#5a3a44', s); line(c, x + x0 - s / 2, y + y0, x + x1, y + y1, '#80545a', 2); }
  for (const [dx, dy, s, n] of [[0, -0.82, 34, 46], [32, -0.88, 32, 40], [54, -0.7, 26, 34], [78, -0.61, 17, 22], [-4, -0.62, 24, 28], [66, -0.95, 24, 24]]) for (let i = 0; i < n; i++) {
    const a = r() * 6.28, q = Math.sqrt(r()) * s, py = Math.sin(a) * q * 0.62;
    disc(c, x + side * dx + Math.cos(a) * q, y + h * dy + py, 4 + r() * 5, py > s * 0.2 ? '#d9789a' : PINKS[Math.floor(r() * 3)], 3 + r() * 3);
    if (i % 2) rect(c, x + side * dx + Math.cos(a) * q, y + h * dy + py - 2, 2, 1, PINKS[3]);
  }
}
