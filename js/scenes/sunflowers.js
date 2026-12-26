import { R, disc, fillRidge, glow, layer, line, rect, ridge, rng, sky } from './pixel.js';
import { playable, spot } from './play.js';

export default {
  id: 'sunflowers',
  name: 'Sunflower field',
  tags: 'flowers field windmill summer bees yellow nature farm',
  accent: '#ffd14f',
  sounds: { birds: 0.5, wind: 0.35, lofi: 0.4 },
  create(w, h) {
    const r = rng(52);
    const field = R(h * 0.6);
    const mill = R(w * 0.76);
    const heads = [4, 6, 9, 13, 17].map((s) => layer(s * 2 + 7, s * 2 + 7, (c, n) => flower(c, n / 2 - 0.5, n / 2 - 0.5, s)));
    const back = layer(w, h, (c) => {
      sky(c, 0, 0, w, field, ['#2b7690', '#4f9aa3', '#9dc0a4', '#f0cf8d', '#f7b873'], 15);
      const sx = w * 0.2, sy = field - 28;
      glow(c, sx, sy, 62, '255,236,170', 0.07); disc(c, sx, sy, 14, '#fff0b8');
      fillRidge(c, ridge(w, 28, 8, 6), field + 4, '#6f9c86'); fillRidge(c, ridge(w, 14, 5, 17), field + 4, '#4f8163');
      for (let i = 0; i < w / 22; i++) disc(c, r() * w, field - 3 - r() * 4, 5 + r() * 6, '#3c6b50', 4 + r() * 4);
      windmill(c, mill, field + 5);
      // The far rows melt into stripes of yellow
      rect(c, 0, field, w, h - field, '#3d6a3a');
      for (let y = field; y < h * 0.76; y += 2 + (y - field) * 0.07) {
        const s = 1 + (y - field) / 17;
        for (let x = -r() * 5; x < w; x += s * 2.1 + r() * 2) { rect(c, x, y - s, s * 1.6, s, r() < 0.25 ? '#e39a2e' : '#f4bd3a'); rect(c, x + s * 0.5, y - s * 0.6, s * 0.5, s * 0.5, '#6b4023'); rect(c, x + s * 0.5, y, 1, s, '#2f5733'); }
      }
    });
    const rows = [[0.79, 0, 11], [0.84, 1, 15], [0.9, 2, 22], [0.985, 3, 32], [1.09, 4, 45]].map(([k, size, gap]) => ({
      y: h * k, size, list: Array.from({ length: Math.ceil(w / gap) + 2 }, (_, i) => ({ x: (i - 0.5) * gap + r() * gap * 0.5, up: r() * gap * 0.4, p: r() * 1.3 })),
    }));
    const clouds = Array.from({ length: 5 }, () => ({ x: r() * w, y: field * (0.07 + r() * 0.55), s: 0.7 + r() * 0.8, v: 1 + r() * 1.5 }));
    const bugs = Array.from({ length: 5 }, (_, i) => ({ x: r() * w, y: h * (0.62 + r() * 0.2), p: r() * 9, bee: i % 2 }));
    let turn = 0, last = 0, push = 0;
    const spots = [
      spot([w * 0.2, field - 28], 15, 15, (fx, t, x, y) => fx.sparks(x, y)),
      spot([mill, field - 40], 34, 42, () => (push = Math.min(12, push + 6))),
    ];
    const anywhere = (fx, t, x, y) => { if (y < field) fx.puff(x, y, '255,243,214'); else fx.bits(x, y, ['#ffcb3f', '#f7bf35', '#ffd95e', '#5c9c4b'], 18); };

    return playable(spots, anywhere, (c, t) => {
      c.drawImage(back, 0, 0);
      for (const k of clouds) {
        const x = ((k.x + t * k.v) % (w + 130)) - 65;
        for (const [dx, dy, a] of [[0, 0, 9], [13, -6, 13], [29, -3, 11], [41, 1, 7]]) disc(c, x + dx * k.s, k.y + dy * k.s, a * k.s, '#fff3d6', a * 0.75 * k.s);
        rect(c, x - 7 * k.s, k.y + 3 * k.s, 53 * k.s, 4 * k.s, '#fff3d6');
        rect(c, x - 4 * k.s, k.y + 6 * k.s, 47 * k.s, 2, '#dccfae');
      }
      // A click pushes the sails; they slow down again on their own
      const passed = Math.min(0.3, Math.max(0, t - last));
      last = t; push *= Math.exp(-passed * 0.7); turn += passed * (1 + push);
      sails(c, mill, field - 47, turn);
      rows.forEach((row, n) => {
        if (n === 3) for (const b of bugs) flutter(c, b, t);
        for (const f of row.list) {
          const image = heads[row.size], s = image.width;
          const gust = Math.sin(t * 1.1 - f.x * 0.018 + f.p) + 0.4 * Math.sin(t * 2.3 + f.p * 5);
          const x = f.x + gust * (0.6 + row.size * 0.6), y = row.y - s * 1.1 - f.up;
          line(c, f.x, row.y + 20, x, y, n > 2 ? '#3f7a3c' : '#38693a', 1 + (row.size >> 1));
          disc(c, f.x - s * 0.36, row.y - s * 0.12 - f.up * 0.4, s * 0.32, '#4d8a43', s * 0.13); disc(c, f.x + s * 0.36, row.y - s * 0.3 - f.up * 0.4, s * 0.32, '#5c9c4b', s * 0.12);
          c.drawImage(image, R(x - s / 2), R(y - s / 2));
        }
        rect(c, 0, row.y + 8, w, 2, 'rgba(24,56,34,.25)');
      });
    });
  },
};

function flower(c, x, y, s) {
  // Two rings of pointed petals, the back one darker and showing in the gaps
  const petals = Math.round(8 + s * 0.35);
  for (const [reach, color, off] of [[1.06, '#d98a24', 0.5], [1, '#ffcb3f', 0]]) {
    for (let i = 0; i < petals; i++) {
      const a = ((i + off) / petals) * 6.283;
      for (let d = s * 0.4; d < s * reach; d += 0.5) {
        const wide = s * 0.2 * Math.sqrt(Math.max(0, 1 - ((d - s * 0.55) / (s * 0.52)) ** 2));
        for (let k = -wide; k <= wide; k += 0.5) rect(c, x + Math.cos(a) * d - Math.sin(a) * k, y + Math.sin(a) * d + Math.cos(a) * k, 1, 1, color);
      }
    }
  }
  disc(c, x, y, s * 0.52, '#6b3f22', s * 0.52); disc(c, x, y, s * 0.34, '#4a2a1b', s * 0.34);
  for (let i = 0; i < s * 1.6; i++) { const a = i * 2.4, d = Math.sqrt(i / (s * 1.6)) * s * 0.48; rect(c, x + Math.cos(a) * d, y + Math.sin(a) * d, 1, 1, '#a5672f'); }
}

function windmill(c, x, y) {
  for (let i = 0; i < 50; i++) { const half = 7 + i * 0.13; rect(c, x - half, y - 50 + i, half * 2, 1, i % 12 === 11 ? '#d3c09a' : '#f1e2c0'); rect(c, x + half * 0.3, y - 50 + i, half * 0.7, 1, 'rgba(120,80,60,.24)'); }
  for (let i = 0; i < 11; i++) rect(c, x - 1 - i * 0.85, y - 61 + i, 2 + i * 1.7, 1, '#b4533c');
  rect(c, x - 3, y - 12, 7, 13, '#7a4a35'); rect(c, x - 2, y - 33, 5, 6, '#4b7a80');
}

function sails(c, x, y, t) {
  for (let i = 0; i < 4; i++) {
    const a = t * 0.45 + (i * Math.PI) / 2, cos = Math.cos(a), sin = Math.sin(a);
    for (let d = 8; d < 33; d++) for (let s = 0; s < 6; s++) if (d % 5 === 0 || s === 5 || s === 0 || (s + d) % 2) rect(c, x + cos * d - sin * s, y + sin * d + cos * s, 1, 1, '#fff6dd');
    line(c, x, y, x + cos * 33, y + sin * 33, '#7a4a35');
  }
  disc(c, x, y, 2, '#7a4a35');
}

function flutter(c, b, t) {
  const x = b.x + Math.sin(t * 0.5 + b.p) * 46, y = b.y + Math.sin(t * 1.3 + b.p) * 12, open = Math.sin(t * 16 + b.p) > 0 ? 3 : 1;
  if (b.bee) { rect(c, x - 2, y, 5, 3, '#ffc93d'); rect(c, x, y, 1, 3, '#33241c'); rect(c, x + 2, y, 1, 3, '#33241c'); rect(c, x - 1, y - open, 3, open, 'rgba(255,255,255,.75)'); }
  else { rect(c, x - open, y - 2, open, 4, '#ff9d76'); rect(c, x + 1, y - 2, open, 4, '#ff9d76'); rect(c, x, y - 2, 1, 5, '#33241c'); }
}
