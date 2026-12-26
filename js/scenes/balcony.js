import { R, cable, disc, glow, layer, line, rect, rng, sky, steam } from './pixel.js';
import { fading, playable, spot } from './play.js';

const IRON = '#2b2338';

export default {
  id: 'balcony',
  name: 'Beirut balcony',
  tags: 'lebanon beirut sea sunset coffee city laundry mediterranean',
  accent: '#ffb27a',
  sounds: { waves: 0.4, cafe: 0.25, lofi: 0.4 },
  create(w, h) {
    const r = rng(961);
    const horizon = R(h * 0.56), rail = R(h * 0.7), floor = R(h * 0.86);
    const sunX = R(w * 0.33);
    const windows = [];
    const back = layer(w, h, (c) => {
      sky(c, 0, 0, w, horizon, ['#33325c', '#75497a', '#d0706e', '#ffb878'], 16);
      glow(c, sunX, horizon - 4, 58, '255,220,150', 0.07);
      disc(c, sunX, horizon - 4, 19, '#ffe3a0');
      sky(c, 0, horizon, w, h - horizon, ['#e58c6c', '#8a5f86', '#3c4a72', '#2a3657'], 12);
      rect(c, 0, horizon, w, 1, '#ffd694');
      rocks(c, R(w * 0.47), horizon + 15);
      // The city climbing the hill
      const from = w * 0.58;
      for (let row = 0; row < 5; row++) {
        for (let x = from + row * 9; x < w + 10;) {
          const bw = 11 + r() * 13, k = (x - from) / (w - from);
          const base = horizon + 16 - (4 - row) * k * 15, bh = 17 + r() * 22 + k * 14;
          const wall = ['#574565', '#6c4e68', '#83596a', '#9c6a6c', '#b57d70'][row];
          rect(c, x, base - bh, bw, h, wall); rect(c, x, base - bh, 2, h, 'rgba(255,196,140,.3)'); rect(c, x, base - bh, bw, 1, '#d99a7c');
          if (r() < 0.35) rect(c, x + 3, base - bh - 4, 5, 4, '#4b3b58');
          for (let y = base - bh + 4; y < base + (row === 4 ? 34 : -3); y += 6) for (let q = 3; q < bw - 3; q += 5) windows.push({ x: x + q, y, p: r() * 6.3, row });
          x += bw + 1;
        }
      }
    });
    // A later row of houses hides the windows of the one behind it
    const seen = windows.filter((a) => !windows.some((b) => b.row > a.row && Math.abs(b.x - a.x) < 7 && b.y < a.y + 1));
    const front = layer(w, h, (c) => {
      for (let y = floor; y < h; y++) {
        const k = (y - floor) / (h - floor), size = 9 + k * 16;
        for (let x = 0; x < w; x += 1) { const q = Math.floor((x - w / 2) / size) + Math.floor(Math.sqrt(k) * 5); rect(c, x, y, 1, 1, q & 1 ? '#c78a68' : '#8b5552'); }
      }
      rect(c, 0, floor, w, 2, '#5f3c47');
      rect(c, 0, rail, w, 3, IRON); rect(c, 0, rail, w, 1, '#6a5270'); rect(c, 0, floor - 4, w, 2, IRON);
      for (let x = 4; x < w; x += 11) {
        rect(c, x, rail, 1, floor - rail, IRON);
        const m = (rail + floor) / 2;
        for (let a = 0; a < 6.3; a += 0.3) rect(c, x + 5.5 + Math.cos(a) * 3.4, m + Math.sin(a) * 6, 1, 1, IRON);
      }
      wall(c, R(Math.max(16, w * 0.085)), h);
      line(c, R(w * 0.72), rail, R(w * 0.72), h * 0.43, IRON, 2);
      flowers(c, w, h, r);
      pots(c, R(w * 0.86), R(h * 0.93));
    });
    const washing = Array.from({ length: 5 }, (_, i) => ({ k: 0.13 + i * 0.18, c: ['#f6ead2', '#d9614c', '#f0c25e', '#4f8f96', '#f6ead2'][i], kind: i % 3, p: r() * 6 }));

    let lit = true, gust = -99;
    const cup = [R(w * (w < 300 ? 0.36 : 0.23)), R(h * 0.745)];
    const spots = [
      spot([sunX, horizon - 12], 20, 12, (fx, t, x, y) => fx.sparks(x, y)),
      spot([w * 0.82, horizon - 20], w * 0.19, 34, () => (lit = !lit)),
      spot([w * 0.86, h * 0.46], w * 0.14, 16, (fx, t) => (gust = t)),
      spot([w * 0.86, h * 0.86], 38, 24, (fx, t, x, y) => fx.bits(x, y, ['#ef5a4a', '#ffb0a0', '#4f8a56'])),
      spot([w * 0.04, h * 0.18], w * 0.06, h * 0.18, (fx, t, x, y) => fx.bits(x, y, ['#d6457c', '#f06a98', '#ffe3ea'], 20)),
      spot([cup[0] + 2, cup[1] - 8], 32, 14, (fx) => { fx.puff(cup[0] - 7, cup[1] - 18); fx.puff(cup[0] + 16, cup[1] - 8); }),
    ];
    const anywhere = (fx, t, x, y) => { if (y < horizon) fx.firework(x, y); else if (y < floor) fx.fish(x, y); else fx.sparks(x, y); };

    return playable(spots, anywhere, (c, t) => {
      c.drawImage(back, 0, 0);
      if (lit) for (const v of seen) if (Math.sin(t * 0.09 + v.p) > -0.15) rect(c, v.x, v.y, 2, 3, v.p > 4 ? '#ffe9b0' : '#ffc470');
      for (let y = horizon + 2; y < rail; y += 2) { const half = 17 * (0.5 + 0.5 * Math.sin(y * 1.7 + t * 2)) + 4; rect(c, sunX - half, y, half * 2, 1, `rgba(255,226,160,${0.55 - (y - horizon) / 110})`); }
      for (let i = 0; i < w / 10; i++) if (Math.sin(t * 1.6 + i * 2.1) > 0.3) rect(c, (i * 71 + t * 2) % w, horizon + 4 + ((i * 17) % (floor - horizon)), 5, 1, 'rgba(255,226,190,.28)');
      const boat = ((t * 2.2 + w * 0.2) % (w * 0.62)) - 10;
      rect(c, boat, horizon + 7, 13, 3, '#3a2c46'); rect(c, boat + 4, horizon + 3, 5, 4, '#f1dfc2'); rect(c, boat + 11, horizon + 3, 1, 1, '#ffe9b0');
      for (let i = 0; i < 4; i++) { const x = ((t * 6 + i * 11) % (w + 90)) - 45, y = h * 0.45 + ((i * 7) % 12), up = Math.sin(t * 5 + i) > 0 ? 1 : -1; rect(c, x - 2, y - up, 2, 1, '#4b3450'); rect(c, x, y, 1, 1, '#4b3450'); rect(c, x + 1, y - up, 2, 1, '#4b3450'); }
      c.drawImage(front, 0, 0);
      const x0 = w * 0.72, y0 = h * 0.435, y1 = h * 0.4;
      cable(c, x0, y0, w, y1, 7, '#efe0c8');
      for (const q of washing) cloth(c, x0 + (w - x0) * q.k, y0 + (y1 - y0) * q.k + 28 * q.k * (1 - q.k), q, t, fading(t, gust, 3));
      coffee(c, R(w * (w < 300 ? 0.36 : 0.23)), R(h * 0.745), h, t);
    });
  },
};

// The Pigeon Rocks off Raouché
function rocks(c, x, y) {
  for (let i = -26; i <= 26; i++) {
    const tall = Math.max(4, 27 * (1 - Math.abs(i / 27) ** 6) + Math.sin(i * 0.7) * 1.5 + Math.sin(i * 0.23) * 2);
    const arch = Math.abs(i + 5) < 8 ? 15 * Math.sqrt(1 - ((i + 5) / 8.2) ** 2) : 0;
    rect(c, x + i, y - tall, 1, tall - arch, i < -14 ? '#8a5a66' : '#5b4058'); rect(c, x + i, y - tall, 1, 2, '#7c6a5c');
    if (i % 5 === 0 && tall > 16) rect(c, x + i, y - tall + 6, 1, 9, '#7a5062');
  }
  for (let i = -8; i <= 8; i++) { const tall = 19 * (1 - Math.abs(i / 9) ** 3); rect(c, x + 43 + i, y - tall, 1, tall, i < -3 ? '#8a5a66' : '#5b4058'); }
  for (let i = 0; i < 7; i++) rect(c, x - 28 + i * 12, y - 1 + (i % 2), 9, 1, '#ffdcb0');
}

function wall(c, size, h) {
  rect(c, 0, 0, size, h, '#d9a77c');
  for (let y = 0; y < h; y += 13) { rect(c, 0, y, size, 1, '#b88362'); rect(c, ((y / 13) % 2 ? 0.35 : 0.7) * size, y, 1, 13, '#b88362'); }
  rect(c, size - 2, 0, 2, h, '#a87358');
  const top = R(h * 0.4);
  rect(c, 0, top, size * 0.66, h * 0.46, '#2f6a68');
  for (let y = top + 3; y < top + h * 0.45; y += 3) rect(c, 0, y, size * 0.6, 1, '#4f918a');
}

function flowers(c, w, h, r) {
  for (const [side, n] of [[0, 200], [1, 90]]) for (let i = 0; i < n; i++) {
    const k = r(), out = r() ** 1.5 * (1 - k * 0.7) * Math.min(80, w * 0.2), y = k * h * (side ? 0.2 : 0.38);
    const x = side ? w - out : out;
    disc(c, x, y, 2 + r() * 2, i % 3 ? ['#d6457c', '#f06a98', '#b1336b'][i % 3] : '#3f6b4c', 2);
    if (i % 4 === 1) rect(c, x, y, 1, 1, '#ffe3ea');
  }
}

function pots(c, x, y) {
  for (const [dx, s] of [[-24, 1], [3, 1.25], [29, 0.9]]) {
    for (let i = 0; i < 16; i++) { const a = i * 2.4, q = Math.sqrt(i) * 3.2 * s; disc(c, x + dx + Math.cos(a) * q, y - 21 * s - 7 + Math.sin(a) * q * 0.8, 3 * s, i % 2 ? '#4f8a56' : '#376b49'); }
    for (let i = 0; i < 6; i++) { const a = i * 1.9 + dx; disc(c, x + dx + Math.cos(a) * 9 * s, y - 24 * s - 7 + Math.sin(a) * 6 * s, 2, dx > 0 ? '#ef5a4a' : '#ffb0a0'); }
    for (let i = 0; i < 15 * s; i++) rect(c, x + dx - 9 * s + i * 0.2, y - 15 * s + i, 18 * s - i * 0.4, 1, '#b4573f');
    rect(c, x + dx - 10 * s, y - 16 * s, 20 * s, 3, '#d9775a');
  }
}

function cloth(c, x, y, q, t, wind) {
  const sway = Math.sin(t * 1.3 + q.p) * (1 - wind) + (2.4 + Math.sin(t * 11 + q.p)) * wind;
  const wide = [15, 11, 18][q.kind], tall = [20, 24, 15][q.kind];
  for (let i = 0; i < tall; i++) {
    const k = i / tall, shift = sway * k * k * 6 + Math.sin(t * 2.4 + i * 0.3 + q.p) * k;
    const sleeves = q.kind === 0 && i > 1 && i < 7 ? 4 : 0;
    rect(c, x - wide / 2 + shift - sleeves, y + i, wide + sleeves * 2, 1, q.c); rect(c, x + wide / 2 + shift - 3, y + i, 3, 1, 'rgba(60,30,60,.2)');
    if (q.kind === 2 && i % 5 === 3) rect(c, x - wide / 2 + shift, y + i, wide, 1, '#d9614c');
  }
  rect(c, x - wide / 2 + 1, y - 2, 2, 4, '#7a5539'); rect(c, x + wide / 2 - 3, y - 2, 2, 4, '#7a5539');
}

function coffee(c, x, y, h, t) {
  const ground = R(h * 0.93);
  disc(c, x + 6, ground, 46, 'rgba(50,24,40,.35)', 4);
  // Chair
  line(c, x + 58, ground, x + 60, y - 22, '#7a4a35', 3); line(c, x + 38, ground, x + 38, y + 18, '#7a4a35', 3); rect(c, x + 36, y + 14, 26, 4, '#a86b48'); rect(c, x + 37, y + 10, 23, 5, '#d9614c');
  for (let i = 0; i < 4; i++) rect(c, x + 58, y - 20 + i * 8, 4, 3, '#a86b48');
  // Table
  rect(c, x - 2, y + 4, 5, ground - y - 4, IRON); line(c, x, ground - 9, x - 15, ground, IRON, 3); line(c, x, ground - 9, x + 14, ground, IRON, 3);
  disc(c, x, y + 3, 33, '#8b5a4a', 4); disc(c, x, y + 1, 33, '#f0d9b5', 4); for (let i = -28; i < 28; i += 7) rect(c, x + i, y + 1, 3, 1, '#4f8f96');
  // Copper pot with its long handle
  line(c, x - 12, y - 14, x - 32, y - 21, '#7a4a35', 2);
  for (let i = 0; i < 17; i++) { const half = i < 5 ? 5 + (4 - i) * 0.5 : 5 + (i - 5) * 0.42; rect(c, x - 7 - half, y - 17 + i, half * 2, 1, '#c9713f'); rect(c, x - 7 - half + 1, y - 17 + i, 2, 1, '#f5b678'); }
  rect(c, x - 14, y - 18, 15, 1, '#5a2f28'); steam(c, x - 7, y - 19, 26, t, 0.5);
  for (const [dx, p] of [[10, 0], [22, 2]]) { disc(c, x + dx, y + 1, 6, '#fffaf0', 1); rect(c, x + dx - 3, y - 6, 7, 6, '#fffaf0'); rect(c, x + dx - 3, y - 4, 7, 1, '#d9614c'); rect(c, x + dx - 2, y - 6, 5, 1, '#4a2828'); steam(c, x + dx, y - 7, 13, t + p, 0.4, 2); }
}
