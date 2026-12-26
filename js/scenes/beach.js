import { R, disc, fillRidge, glow, layer, line, rect, rng, sky, steam } from './pixel.js';
import { playable, spot } from './play.js';

export default {
  id: 'beach',
  name: 'Island sunset',
  tags: 'sea ocean sand palm summer thailand sunset holiday',
  accent: '#ffc46b',
  sounds: { waves: 0.75, lofi: 0.4 },
  create(w, h) {
    const horizon = R(h * 0.56), shore = R(h * 0.77);
    const sunX = R(w * 0.5), sunR = R(Math.min(w * 0.14, 34));
    const r = rng(19);
    const back = layer(w, h, (c) => {
      sky(c, 0, 0, w, horizon, ['#1f5d74', '#3f8587', '#a7a98a', '#f3b36f', '#f58a5b'], 16);
      glow(c, sunX, horizon - 8, sunR * 2.5, '255,226,150', 0.07);
      disc(c, sunX, horizon - 8, sunR, '#ffe7a6');
      for (let i = 0; i < 4; i++) rect(c, sunX - sunR, horizon - 12 - i * 7, sunR * 2 + 1, 3 - i * 0.6, '#f9b06d');
      karst(c, w * 0.13, horizon, 52, 58, '#3b6b74', 3);
      karst(c, w * 0.3, horizon, 26, 34, '#5a8a88', 5);
      karst(c, w * 0.9, horizon, 60, 42, '#4a7b7e', 8);
      karst(c, w * 0.74, horizon, 18, 40, '#33616b', 12);
      sky(c, 0, horizon, w, shore - horizon + 14, ['#e88a5f', '#5a9391', '#2b7a83', '#4a9e98'], 12);
      rect(c, 0, horizon, w, 1, '#ffd694');
    });
    const sand = layer(w, h - shore + 24, (c, sw, sh) => {
      sky(c, 0, 0, sw, sh, ['#c98f62', '#dba875', '#c08a61'], 8);
      for (let i = 0; i < sw * 1.3; i++) rect(c, r() * sw, r() * sh, 1, 1, r() < 0.5 ? '#e9bf8d' : '#a87550');
      for (let i = 0; i < 6; i++) { const x = r() * sw, y = 26 + r() * 20; rect(c, x, y, 3, 2, '#f6dfc0'); rect(c, x + 1, y - 1, 1, 1, '#e79a80'); }
    });
    const clouds = Array.from({ length: 7 }, () => ({ x: r() * w, y: horizon * (0.12 + r() * 0.55), s: 0.6 + r(), v: 0.6 + r() * 1.2 }));
    const birds = Array.from({ length: 5 }, (_, i) => ({ x: i * 13 + r() * 6, y: r() * 14, p: r() * 6 }));

    const spots = [
      spot([sunX, horizon - 14], sunR, sunR * 0.8, (fx, t, x, y) => fx.sparks(x, y)),
      spot([w * 0.93 - 38, h - 12 - Math.min(h * 0.62, 176)], 46, 20, (fx, t, x, y) => fx.bits(x, y, ['#2f5b4d', '#6d9a5b', '#6b4530'])),
      spot([w * 0.27 + 17, h - 94], 38, 12, (fx, t, x, y) => fx.bits(x, y, ['#d9614c', '#fbeccb'])),
      spot([w * 0.27 - 8, h - 36], 26, 17, (fx) => fx.say(w * 0.27 - 26, h - 56, 'ZZZ')),
      spot([w * 0.27 + 40, h - 31], 9, 12, (fx) => fx.ripple(w * 0.27 + 40, h - 38, '255,250,232')),
    ];
    const anywhere = (fx, t, x, y) => { if (y < horizon) fx.firework(x, y); else if (y < shore - 4) fx.fish(x, y); else fx.bits(x, y, ['#e9bf8d', '#f6dfc0', '#c98f62']); };

    return playable(spots, anywhere, (c, t) => {
      c.drawImage(back, 0, 0);
      for (const k of clouds) {
        const x = ((k.x + t * k.v) % (w + 120)) - 60;
        [[0, 34, 2], [6, 24, 3], [-9, 26, 2]].forEach(([dx, cw, ch], i) =>
          rect(c, x + dx * k.s, k.y + (i - 1) * 3, cw * k.s, ch, i ? 'rgba(255,214,164,.5)' : 'rgba(255,236,200,.55)'));
      }
      const flock = ((t * 7) % (w + 160)) - 80;
      for (const b of birds) {
        const up = Math.sin(t * 5 + b.p) > 0 ? 1 : -1, x = flock + b.x, y = horizon * 0.38 + b.y;
        rect(c, x - 2, y - up, 2, 1, '#23464f'); rect(c, x, y, 1, 1, '#23464f'); rect(c, x + 1, y - up, 2, 1, '#23464f');
      }
      // Sun path and sparkle on the sea
      for (let y = horizon + 1; y < shore + 6; y += 2) {
        const k = (y - horizon) / (shore - horizon);
        const half = sunR * (0.75 + k * 0.7) * (0.65 + 0.35 * Math.sin(y * 1.9 + t * 2.4));
        rect(c, sunX - half + Math.sin(y + t) * 2, y, half * 2, 1, `rgba(255,226,150,${0.62 - k * 0.42})`);
      }
      for (let i = 0; i < w / 9; i++) {
        const y = horizon + 3 + ((i * 29) % (shore - horizon));
        if (Math.sin(t * 1.7 + i * 1.9) > 0.2) rect(c, (i * 83 + R(t * 2)) % w, y, 3 + (i % 4) * 2, 1, 'rgba(255,240,205,.3)');
      }
      sail(c, w * 0.66 + Math.sin(t * 0.05) * 14, horizon + 5 + (Math.sin(t) > 0 ? 1 : 0));

      // Waves sliding up the sand
      const swash = Math.sin(t * 0.56);
      const edge = (x, off) => shore + off + swash * 5 + Math.sin(x * 0.035 + 1) * 4 + Math.sin(x * 0.09 + t * 0.4) * 1.4;
      c.drawImage(sand, 0, shore - 12);
      for (let x = 0; x < w; x++) {
        const y = edge(x, 0), wet = shore + 9 + Math.sin(x * 0.035 + 1) * 4;
        rect(c, x, y, 1, Math.max(0, wet - y), 'rgba(96,66,52,.35)');
        rect(c, x, shore - 14, 1, y - shore + 14, '#4a9e98');
        rect(c, x, y - 5 + Math.sin(x * 0.2) * 1.5, 1, 2, '#86c4b4');
        rect(c, x, y - 1, 1, 2 + (Math.sin(x * 0.4 + t) > 0.3 ? 1 : 0), '#fdf3dc');
      }
      const chair = R(w * 0.27), floor = h - 32;
      lounge(c, chair, floor, t);
      palm(c, R(w * 0.93), h - 12, Math.min(h * 0.62, 176), t);
    });
  },
};

function karst(c, x, ground, width, height, color, seed) {
  const r = rng(seed);
  const p = r() * 6;
  for (let i = -width / 2; i <= width / 2; i++) {
    const k = Math.abs(i) / (width / 2);
    const tall = height * (1 - k ** 3.2) * (0.86 + 0.1 * Math.sin(i * 0.33 + p) + 0.06 * Math.sin(i * 0.9));
    rect(c, x + i, ground - tall, 1, tall, color);
    if (i > 0 && r() < 0.5) rect(c, x + i, ground - tall * (0.3 + r() * 0.6), 1, 5 + r() * 7, 'rgba(255,196,130,.22)');
    if (r() < 0.6) rect(c, x + i, ground - tall, 2, 2 + r() * 5, 'rgba(28,72,66,.5)');
  }
}

function sail(c, x, y) {
  for (let i = 0; i < 17; i++) rect(c, x, y - 19 + i, i * 0.55 + 1, 1, '#fdf0d2');
  for (let i = 0; i < 13; i++) rect(c, x - 1 - i * 0.5, y - 15 + i, i * 0.5, 1, '#f3b27a');
  rect(c, x - 9, y - 1, 21, 2, '#6b3a33'); rect(c, x - 7, y + 1, 17, 1, '#4a2828');
}

function lounge(c, x, y, t) {
  disc(c, x + 6, y + 15, 40, 'rgba(90,52,42,.3)', 3);
  // Parasol
  line(c, x + 24, y + 14, x + 17, y - 54, '#f1e2c4', 2);
  for (let i = 0; i < 17; i++) {
    const half = Math.sqrt(1 - ((17 - i) / 17.5) ** 2) * 37;
    for (let k = -half; k < half; k++) rect(c, x + 17 + k, y - 70 + i, 1, 1, Math.floor((k / (half + 1)) * 3.5 + 10) % 2 ? '#d9614c' : '#fbeccb');
  }
  for (let k = -36; k < 36; k += 4) rect(c, x + 17 + k, y - 53, 3, 2 + (Math.sin(t * 2 + k) > 0.3 ? 1 : 0), '#fbeccb');
  // Deck chair
  line(c, x - 34, y - 15, x - 12, y + 6, '#3f8587', 4); line(c, x - 12, y + 6, x + 18, y + 3, '#3f8587', 4);
  line(c, x - 28, y + 15, x - 6, y - 1, '#7a4a35', 2); line(c, x + 14, y + 15, x + 4, y + 5, '#7a4a35', 2); line(c, x - 30, y - 10, x - 14, y + 15, '#7a4a35', 2);
  // Someone napping under a straw hat
  const breath = Math.sin(t * 1.4) > 0 ? 1 : 0;
  disc(c, x - 14, y - 2 - breath, 9, '#f3e2bd', 6); line(c, x - 6, y, x + 19, y - 2, '#d99f78', 4); rect(c, x + 19, y - 6, 3, 6, '#d99f78');
  disc(c, x - 27, y - 15, 6, '#d99f78', 5); disc(c, x - 26, y - 19, 11, '#e2b867', 2); disc(c, x - 26, y - 22, 6, '#e2b867', 3); rect(c, x - 32, y - 20, 12, 1, '#c4634a');
  // Coconut on a stump
  rect(c, x + 34, y + 4, 13, 11, '#8a5940'); rect(c, x + 34, y + 4, 13, 2, '#c08a5c');
  disc(c, x + 40, y - 1, 6, '#6d9a5b', 5); rect(c, x + 36, y - 6, 9, 2, '#f7efd8'); line(c, x + 41, y - 6, x + 45, y - 14, '#d9614c');
}

function palm(c, x, ground, height, t) {
  const sway = Math.sin(t * 0.7) * 1.8;
  let top;
  for (let i = 0; i < height; i++) {
    const k = i / height;
    const px = x - k * k * height * 0.22 + sway * k * k;
    rect(c, px, ground - i, 6 - k * 2.4, 1, i % 7 < 2 ? '#3b2a2a' : '#5b3d33');
    top = [px + 2, ground - i];
  }
  const fronds = [-2.95, -2.5, -2.05, -1.5, -0.95, -0.5, -0.1, 0.35, 2.8];
  fronds.forEach((a, n) => {
    const reach = height * 0.36 * (0.85 + 0.15 * (n % 2));
    for (let i = 0; i < reach; i++) {
      const k = i / reach;
      const px = top[0] + Math.cos(a) * i, py = top[1] + Math.sin(a) * i * 0.75 + k * k * 25 + Math.sin(t * 1.4 + n + k * 2) * k * 2.6;
      rect(c, px, py, 2, 2, '#2f5b4d');
      if (i > 4 && i % 2) rect(c, px, py, 1, 11 * Math.sin(k * Math.PI) + 2, n % 2 ? '#1f4642' : '#2a5449');
    }
  });
  for (const [dx, dy] of [[-4, 4], [3, 5], [0, 8]]) disc(c, top[0] + dx, top[1] + dy, 3, '#6b4530');
}
