import { COATS, sittingCat, sleepingCat } from './cat.js';
import { R, disc, glow, layer, letters, line, rain, rect, rng, sky, steam } from './pixel.js';
import { dim, fading, playable, spot } from './play.js';

const WOOD = '#8a5a40', LIGHT = '#b88258', DARK = '#5a382f';

export default {
  id: 'catcafe',
  name: 'Cat café',
  tags: 'cats coffee rain cozy kitten shop animals',
  accent: '#ffc78a',
  sounds: { purr: 0.45, cafe: 0.4, rain: 0.3, lofi: 0.35 },
  create(w, h) {
    const r = rng(77);
    const narrow = w < 300;
    const win = { x: R(w * (narrow ? 0.08 : 0.31)), y: R(h * 0.07), w: R(w * (narrow ? 0.84 : 0.65)), h: R(h * 0.55) };
    const sill = win.y + win.h, floor = R(h * 0.8), stand = R(h * 0.89);
    const lights = Array.from({ length: 16 }, () => ({ x: win.x + r() * win.w, y: win.y + win.h * (0.45 + r() * 0.5), s: 3 + r() * 5, c: ['255,190,110', '255,120,100', '130,210,210'][Math.floor(r() * 3)], p: r() * 6 }));
    const back = layer(w, h, (c) => {
      sky(c, 0, 0, w, floor, ['#4a2f33', '#6b443c', '#7d5143'], 8);
      for (let x = 0; x < w; x += 16) rect(c, x, 0, 1, floor, 'rgba(40,20,26,.18)');
      rect(c, 0, floor - 24, w, 24, DARK); rect(c, 0, floor - 24, w, 2, WOOD);
      sky(c, win.x, win.y, win.w, win.h, ['#162c3d', '#274759', '#4a6470'], 10);
      for (let x = win.x; x < win.x + win.w;) { const bw = 20 + r() * 26, bh = win.h * (0.3 + r() * 0.4), wide = Math.min(bw, win.x + win.w - x); rect(c, x, sill - bh, wide, bh, r() < 0.5 ? '#1c3547' : '#213d4f'); for (let y = sill - bh + 6; y < sill - 8; y += 10) for (let q = 5; q < wide - 5; q += 9) if (r() < 0.4) rect(c, x + q, y, 3, 4, '#b98a5c'); x += bw; }
      sky(c, 0, floor, w, h - floor, ['#9a6547', '#7d4d3b'], 6);
      for (let y = floor; y < h; y += 9) { rect(c, 0, y, w, 1, '#6b4033'); for (let x = (y * 7) % 60; x < w; x += 71) rect(c, x, y, 1, 9, '#6b4033'); }
      disc(c, w * 0.55, stand + 2, 84, '#a8483f', 11); disc(c, w * 0.55, stand + 2, 76, '#d9775a', 9); disc(c, w * 0.55, stand + 2, 62, '#f0c98e', 7);
    });
    const front = layer(w, h, (c) => {
      const { x, y } = win;
      for (const [dx, dy, ww, hh] of [[-4, -4, win.w + 8, 4], [-4, 0, 4, win.h], [win.w, 0, 4, win.h]]) rect(c, x + dx, y + dy, ww, hh, WOOD);
      for (let k = 1; k < 4; k++) rect(c, x + (win.w * k) / 4 - 1, y, 3, win.h, WOOD);
      rect(c, x, y + win.h * 0.3, win.w, 2, WOOD);
      rect(c, x - 9, sill, win.w + 18, 5, LIGHT); rect(c, x - 9, sill + 5, win.w + 18, 2, DARK);
      if (!narrow) { shelves(c, w, h, r); counter(c, w, h, floor); }
      table(c, R(w * 0.87), stand);
    });
    const wet = rain([win.x, win.y, win.w, win.h], R(win.w / 4), 5);
    const lamps = narrow ? [0.2, 0.8] : [0.14, 0.42, 0.68, 0.94];

    let lamp = true, flash = -9;
    const cat = (x, y, s = 9) => spot([x, y - s * 1.3], s * 1.9, s * 1.8, (fx) => { fx.say(x, y - s * 3.4, 'MEOW'); fx.hearts(x, y - s * 3); });
    const kitten = R(w * (narrow ? 0.4 : 0.52));
    const spots = [
      cat(win.x + win.w * 0.16, sill, 8),
      cat(win.x + win.w * 0.86, sill, 9),
      ...(narrow ? [] : [cat(w * 0.09, h * 0.28, 7), cat(w * 0.2, h * 0.48, 8), spot([w * 0.14 + 23, h * 0.62 - 14], 23, 14, (fx) => fx.puff(w * 0.19, h * 0.62 - 26)), spot([w * 0.065, h * 0.62 - 8], 16, 9, (fx) => fx.sparks(w * 0.065, h * 0.62 - 12, '#ffd0c0'))]),
      spot([w * 0.87, stand - 34], 24, 9, (fx) => { fx.puff(w * 0.87 - 9, stand - 40); fx.puff(w * 0.87 + 9, stand - 40); }),
      spot([kitten - 2, stand - 14], 22, 16, (fx) => { fx.say(kitten + 2, stand - 28, 'MEW'); fx.hearts(kitten + 2, stand - 26); }),
      ...lamps.map((k) => spot([w * k, h * 0.05 + 5], 12, 8, () => (lamp = !lamp))),
    ];
    const anywhere = (fx, t, x, y) => { if (x > win.x && x < win.x + win.w && y < sill) flash = t; else fx.sparks(x, y); };

    return playable(spots, anywhere, (c, t) => {
      c.drawImage(back, 0, 0);
      for (const b of lights) disc(c, b.x, b.y, b.s, `rgba(${b.c},${0.24 + 0.08 * Math.sin(t * 0.8 + b.p)})`);
      wet(c, t);
      const bolt = fading(t, flash, 0.7); if (bolt > 0) rect(c, win.x, win.y, win.w, win.h, `rgba(214,230,255,${bolt * (Math.sin(t * 40) > 0 ? 0.5 : 0.2)})`);
      c.drawImage(front, 0, 0);
      if (!narrow) { const on = Math.sin(t * 7) * Math.sin(t * 1.3) > -0.9; glow(c, w * 0.885, h * 0.15, 30, '255,150,120', on ? 0.05 : 0.02); letters(c, 'CAFE', R(w * 0.885) - 15, R(h * 0.13), on ? '#ffb49a' : '#8f5f5a', 2); }
      sleepingCat(c, win.x + win.w * 0.16, sill, 8, COATS.cream, t);
      sittingCat(c, win.x + win.w * 0.86, sill, 7, COATS.grey, t, Math.sin(t * 0.3) > 0 ? 1 : -1);
      if (!narrow) {
        sleepingCat(c, w * 0.09, R(h * 0.28), 7, COATS.ginger, t);
        sittingCat(c, w * 0.2, R(h * 0.48), 6, COATS.black, t + 1, 1);
        steam(c, w * 0.19, h * 0.62 - 25, 20, t, 0.45);
      }
      steam(c, w * 0.87 - 9, stand - 40, 20, t, 0.5); steam(c, w * 0.87 + 9, stand - 40, 18, t + 2, 0.4);
      play(c, R(w * (narrow ? 0.4 : 0.52)), stand, sill + 6, t);
      for (const k of lamps) { const lx = R(w * k); rect(c, lx, 0, 1, h * 0.05, '#2b1c20'); for (let i = 0; i < 8; i++) rect(c, lx - 3 - i, h * 0.05 + i, 7 + i * 2, 1, '#d9614c'); rect(c, lx - 4, h * 0.05 + 8, 9, 2, lamp ? '#ffeec0' : '#6b4a44'); if (lamp) glow(c, lx, h * 0.05 + 10, 36, '255,214,150', 0.045); }
      if (!lamp) dim(c, w, h, 0.32);
    });
  },
};

function shelves(c, w, h, r) {
  for (const y of [R(h * 0.28), R(h * 0.48)]) {
    rect(c, w * 0.025, y, w * 0.24, 4, LIGHT); rect(c, w * 0.025, y + 4, w * 0.24, 1, DARK);
    for (const k of [0.05, 0.235]) rect(c, w * k, y + 4, 3, 7, WOOD);
  }
  for (let i = 0; i < 8; i++) { const x = w * 0.175 + i * 5, tall = 13 + r() * 9; rect(c, x, h * 0.28 - tall, 4, tall, ['#4f8f96', '#d9614c', '#f0c25e', '#f3e2c2'][i % 4]); rect(c, x, h * 0.28 - tall + 3, 4, 1, 'rgba(255,255,255,.4)'); }
  const px = w * 0.06, py = h * 0.48;
  rect(c, px - 6, py - 10, 13, 10, '#f3e2c2'); for (let i = 0; i < 12; i++) { const a = -2.9 + i * 0.24; line(c, px, py - 10, px + Math.cos(a) * 14, py - 11 + Math.sin(a) * 14, i % 2 ? '#5f9a62' : '#3f7550', 2); }
}

function counter(c, w, h, floor) {
  const y = R(h * 0.62), cw = R(w * 0.275);
  rect(c, 0, y, cw, floor - y + 14, '#6b4033'); for (let x = 5; x < cw - 14; x += 26) { rect(c, x, y + 10, 20, floor - y - 4, '#7d4d3b'); rect(c, x, y + 10, 20, 1, '#a86b48'); }
  rect(c, 0, y, cw + 4, 5, '#e6c39a'); rect(c, 0, y + 5, cw + 4, 1, DARK);
  // Espresso machine
  const x = w * 0.14; rect(c, x, y - 27, 46, 27, '#4f8f96'); rect(c, x, y - 27, 46, 4, '#8cc4c0'); rect(c, x + 4, y - 16, 38, 13, '#22343f'); rect(c, x + 12, y - 16, 5, 5, '#d8d5c5'); rect(c, x + 29, y - 16, 5, 5, '#d8d5c5'); rect(c, x + 11, y - 8, 8, 5, '#fffaf0'); rect(c, x + 28, y - 8, 8, 5, '#fffaf0'); disc(c, x + 23, y - 20, 2, '#ffd58a');
  // Cakes under glass
  const g = w * 0.065; rect(c, g - 16, y - 2, 33, 2, '#f3e2c2'); for (let i = 0; i < 3; i++) { rect(c, g - 13 + i * 10, y - 8, 8, 6, ['#d9775a', '#8a5a40', '#f3c7b0'][i]); rect(c, g - 13 + i * 10, y - 9, 8, 2, '#fffaf0'); }
  disc(c, g, y - 9, 17, 'rgba(190,230,235,.16)', 9); rect(c, g - 9, y - 15, 5, 1, 'rgba(255,255,255,.7)');
}

function table(c, x, y) {
  disc(c, x, y + 1, 32, 'rgba(50,24,30,.3)', 4); rect(c, x - 2, y - 27, 5, 27, DARK); rect(c, x - 13, y - 2, 27, 3, DARK);
  disc(c, x, y - 28, 31, DARK, 4); disc(c, x, y - 30, 31, '#d9a273', 4);
  for (const [dx, col] of [[-9, '#d9614c'], [9, '#4f8f96']]) { disc(c, x + dx, y - 30, 8, '#fffaf0', 1); rect(c, x + dx - 5, y - 38, 10, 7, col); rect(c, x + dx + 5, y - 37, 3, 4, col); rect(c, x + dx - 4, y - 38, 8, 1, '#5a382f'); }
}

// A kitten batting at a feather on a string
function play(c, x, y, top, t) {
  const a = Math.sin(t * 1.7) * 0.5, len = y - top - 25;
  const fx = x + 16 + Math.sin(a) * len, fy = top + Math.cos(a) * len;
  line(c, x + 16, top, fx, fy, '#f3e2c2'); disc(c, fx, fy, 3, '#ef5a4a'); for (const k of [-1, 0, 1]) line(c, fx, fy + 2, fx + k * 4 - a * 6, fy + 10, ['#f0c25e', '#ffb49a', '#8cc4c0'][k + 1], 2);
  const { fur, dark, light } = COATS.ginger, hop = Math.max(0, Math.sin(t * 1.7 + 0.5)) * 6, by = y - hop;
  disc(c, x - 6, y + 1, 19 - hop, 'rgba(80,30,30,.3)', 2);
  for (let i = 0; i < 18; i++) rect(c, x - 20 - i * 0.7, by - 9 - i * 0.9 + Math.sin(t * 4 + i * 0.3) * 2, 3, 2, i > 14 ? light : fur);
  disc(c, x - 9, by - 8, 13, fur, 7); for (let i = 0; i < 3; i++) rect(c, x - 15 + i * 5, by - 15, 2, 5, dark);
  rect(c, x - 18, by - 4, 4, 5, fur); rect(c, x - 11, by - 4, 4, 5, fur);
  const reach = Math.min(12, Math.max(4, 8 + a * 10));
  line(c, x, by - 8, x + reach, by - 16 - hop, fur, 4); line(c, x + 1, by - 6, x + 6, by - 1, fur, 4); rect(c, x + reach, by - 17 - hop, 4, 3, light);
  disc(c, x + 2, by - 17, 9, fur, 7);
  for (const k of [-4, 5]) for (let i = 0; i < 6; i++) rect(c, x + 2 + k - (6 - i) / 2, by - 21 - i, 6 - i, 1, i > 2 ? dark : fur);
  disc(c, x + 5, by - 14, 4, light, 2); rect(c, x + 1, by - 20, 2, 3, '#20181f'); rect(c, x + 7, by - 20, 2, 3, '#20181f'); rect(c, x + 5, by - 16, 1, 1, '#c96a6a');
}
