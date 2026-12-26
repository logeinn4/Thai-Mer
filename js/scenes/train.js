import { R, disc, fillRidge, glow, layer, line, pine, rect, ridge, rng, sky, stars, steam } from './pixel.js';
import { dim, playable, spot } from './play.js';

export default {
  id: 'train',
  name: 'Night train',
  tags: 'railway night dog shiba window tea moon travel',
  accent: '#f0a36b',
  sounds: { train: 0.7, lofi: 0.45 },
  create(w, h) {
    const table = h - Math.max(66, R(h * 0.24));
    const win = { x: R(w * 0.1), y: 22, w: R(w * 0.8), h: table - 44 };
    const bottom = win.y + win.h;
    const r = rng(42);

    const back = layer(w, h, (c) => {
      sky(c, 0, 0, w, bottom, ['#12213b', '#1f4257', '#4d6f72', '#c98f6c', '#eeb578'], 15);
      const mx = win.x + win.w * 0.82, my = win.y + 27;
      glow(c, mx, my, 34, '255,240,205', 0.05);
      disc(c, mx, my, 11, '#fbeccb');
      disc(c, mx - 3, my - 2, 2, '#e6d2ab'); disc(c, mx + 4, my + 4, 1, '#e6d2ab');
    });

    // Strips that repeat, each sliding at its own speed
    const strip = (n, paint) => layer(n, bottom, paint);
    const strips = [
      [3, strip(700, (c) => fillRidge(c, ridge(700, 48, 13, 3), bottom, '#3a5a66'))],
      [9, strip(760, (c) => {
        const line1 = ridge(760, 31, 9, 8);
        fillRidge(c, line1, bottom, '#24424d');
        for (let i = 0; i < 26; i++) {
          const x = 10 + R(r() * 735);
          rect(c, x, bottom - line1[x] + 7 + r() * 8, 2, 1, '#f6c272');
        }
      })],
      [34, strip(820, (c) => {
        const land = ridge(820, 17, 4, 21);
        fillRidge(c, land, bottom, '#17303a');
        for (let i = 0; i < 48; i++) { const x = 12 + R(r() * 790); pine(c, x, bottom - land[x] + 2, 14 + R(r() * 14), '#17303a'); }
        for (const x of [140, 420, 655]) {
          const y = R(bottom - land[x]) + 1;
          rect(c, x, y - 11, 21, 12, '#0f2129');
          for (let i = 0; i < 7; i++) rect(c, x - 3 + i, y - 12 - i, 27 - i * 2, 1, '#0f2129');
          rect(c, x + 4, y - 7, 4, 4, '#ffcf7d'); rect(c, x + 13, y - 7, 4, 4, '#ffcf7d');
        }
      })],
      [120, strip(900, (c) => {
        const land = ridge(900, 7, 2, 33);
        fillRidge(c, land, bottom, '#0d1d24');
        for (let i = 0; i < 90; i++) { const x = R(r() * 890); disc(c, x, bottom - land[x], 3 + r() * 6, '#0d1d24', 2 + r() * 4); }
      })],
    ];

    const cabin = layer(w, h, (c) => {
      rect(c, 0, 0, w, h, '#4a2f28');
      for (let x = 0; x < w; x += 22) { rect(c, x, 0, 1, h, '#3b2520'); rect(c, x + 1, 0, 1, h, '#5a3a30'); }
      rect(c, 0, 0, w, 10, '#2f1d1b'); rect(c, 0, 10, w, 2, '#c98f55');
      // Window surround with rounded corners
      rect(c, win.x - 7, win.y - 5, win.w + 14, win.h + 10, '#8c5b3f');
      rect(c, win.x - 5, win.y - 7, win.w + 10, win.h + 14, '#8c5b3f');
      rect(c, win.x - 5, win.y - 7, win.w + 10, 1, '#c08a5c');
      rect(c, win.x - 3, win.y - 3, win.w + 6, win.h + 6, '#2f1d1b');
      c.clearRect(win.x, win.y, win.w, win.h);
      for (const [x, y] of [[0, 0], [win.w - 3, 0], [0, win.h - 3], [win.w - 3, win.h - 3]]) rect(c, win.x + x, win.y + y, 3, 3, '#2f1d1b');
      // Table
      rect(c, 0, table, w, h - table, '#6d4433');
      rect(c, 0, table, w, 3, '#b27a52');
      rect(c, 0, table + 3, w, 2, '#8a5940');
      for (let i = 0; i < w / 14; i++) rect(c, r() * w, table + 9 + r() * 40, 10 + r() * 30, 1, '#62392b');
      // Open book
      const bx = R(w * 0.3), by = table + 12;
      disc(c, bx, by + 7, 34, 'rgba(30,14,12,.3)', 4);
      for (let i = 0; i < 9; i++) { rect(c, bx - 30 - i * 0.6, by - 2 + i, 30, 1, '#f1e4c6'); rect(c, bx + 1, by - 2 + i, 30 + i * 0.6, 1, '#e4d3b0'); }
      rect(c, bx - 36, by + 7, 73, 2, '#a8483c');
      for (let i = 0; i < 3; i++) { rect(c, bx - 27, by + i * 2, 21, 1, '#b3a184'); rect(c, bx + 6, by + i * 2, 21, 1, '#b3a184'); }
      // Ticket
      rect(c, w * 0.52, table + 14, 22, 10, '#e0b161'); rect(c, w * 0.52 + 4, table + 17, 10, 1, '#8f6a34'); rect(c, w * 0.52 + 4, table + 20, 7, 1, '#8f6a34');
    });

    const twinkle = stars(w, win.h * 0.45, R(w / 9), 77);
    let lamp = true;
    const spots = [
      spot([w * 0.74, table - 14], 18, 22, () => (lamp = !lamp)),
      spot([w * 0.1 + 4, table + 3], 28, 15, (fx) => { fx.say(w * 0.1 + 18, table - 8, 'WOOF'); fx.hearts(w * 0.1 + 10, table - 6); }),
      spot([w * 0.62 + 6, table + 3], 9, 13, (fx) => fx.puff(w * 0.62 + 6, table - 6)),
      spot([w * 0.3, table + 15], 36, 9, (fx) => fx.bits(w * 0.3, table + 8, ['#f1e4c6', '#fff8e4'])),
    ];
    const anywhere = (fx, t, x, y) => { if (y < bottom) fx.star(x, y); else fx.sparks(x, y); };

    return playable(spots, anywhere, (c, t) => {
      const jolt = t % 1.4 < 0.09 ? 1 : 0;
      c.drawImage(back, 0, 0);
      twinkle(c, t);
      for (const [speed, image] of strips) {
        const x = -(R(t * speed) % image.width);
        for (let at = x; at < w; at += image.width) c.drawImage(image, at, jolt);
      }
      const gap = 310, pole = w - ((t * 230) % (gap * 2)) + 60;
      rect(c, pole, 0, 5, bottom, '#0a161b'); rect(c, pole - 10, win.y + 14, 25, 2, '#0a161b');
      for (const [dy, a] of [[16, 0], [24, 1]]) for (let x = 0; x < w; x += 2) {
        rect(c, x, win.y + dy + 6 * Math.abs(Math.sin((x + t * 230) * 0.0051 + a * 0.1)), 2, 1, 'rgba(10,22,27,.75)');
      }
      // Reflection on the glass
      for (let i = 0; i < 26; i++) rect(c, win.x + win.w * 0.12 + i, win.y + i * 3, 9, 3, 'rgba(255,240,215,.035)');
      c.drawImage(cabin, 0, 0);

      for (const side of [0, 1]) curtain(c, side ? win.x + win.w + 5 : win.x - 5, win.y - 9, win.h + 13, side, t);

      const lx = R(w * 0.74), ly = table - 2 + jolt;
      // Table lamp
      if (lamp) { glow(c, lx, ly - 24, 66, '255,186,105', 0.05); disc(c, lx, ly + 11, 46, 'rgba(255,200,125,.15)', 7); }
      disc(c, lx, ly + 10, 9, '#8f6a34', 2);
      rect(c, lx - 1, ly - 13, 3, 23, '#c98f55');
      for (let i = 0; i < 17; i++) rect(c, lx - 7 - i * 0.55, ly - 31 + i, 15 + i * 1.1, 1, i > 14 ? '#c4634a' : lamp ? '#f8cf8a' : '#8a7455');

      // Tea in a glass
      const gx = R(w * 0.62), gy = table + 1 + jolt;
      rect(c, gx, gy - 6, 12, 18, 'rgba(255,245,225,.25)');
      rect(c, gx + 1, gy - 1 + (Math.sin(t * 4) > 0.5 ? 1 : 0), 10, 12, '#c9702f');
      rect(c, gx + 2, gy - 4, 1, 14, 'rgba(255,255,255,.5)');
      rect(c, gx - 2, gy + 11, 16, 2, '#d8c3a0');
      steam(c, gx + 6, gy - 6, 20, t, 0.3);
      napper(c, R(w * 0.1), table, t, jolt);
      if (!lamp) dim(c, w, h, 0.28);
    });
  },
};

function curtain(c, x, y, height, side, t) {
  for (let i = 0; i < 20; i++) {
    const px = side ? x - i : x + i;
    const sway = Math.sin(t * 1.3 + i * 0.5) * 1.2;
    const pinch = 1 - Math.max(0, i - 11) * 0.03;
    rect(c, px, y, 1, height * pinch + sway, ['#8d3f38', '#a34b40', '#b65a4a', '#a34b40'][i % 4]);
  }
  rect(c, side ? x - 20 : x, y + height * 0.62, 20, 3, '#e0b161');
}

// A shiba asleep on the table, because every night train should have one.
function napper(c, x, y, t, jolt) {
  const breath = Math.sin(t * 1.5) > 0 ? 1 : 0;
  y += 13 + jolt;
  disc(c, x + 6, y + 1, 27, 'rgba(30,14,12,.3)', 3);
  disc(c, x, y - 8, 21, '#d58a4c', 9 + breath);
  disc(c, x - 18, y - 12 - breath, 7, '#d58a4c', 6);
  disc(c, x - 18, y - 11 - breath, 3, '#f3dfbd', 3);
  disc(c, x + 19, y - 5, 10, '#e29a5b', 7);
  disc(c, x + 23, y - 2, 7, '#f3dfbd', 4);
  for (const ex of [12, 21]) for (let i = 0; i < 5; i++) rect(c, x + ex + i * 0.5, y - 11 - i, 5 - i, 1, '#b56d38');
  line(c, x + 15, y - 6, x + 18, y - 6, '#5a3226'); line(c, x + 23, y - 6, x + 26, y - 6, '#5a3226');
  rect(c, x + 27, y - 3, 3, 2, '#3a201b');
  const z = (t * 0.4) % 1;
  rect(c, x + 31 + z * 5, y - 14 - z * 15, 4, 1, `rgba(255,244,220,${1 - z})`);
  rect(c, x + 33 + z * 5, y - 13 - z * 15, 1, 1, `rgba(255,244,220,${1 - z})`);
  rect(c, x + 31 + z * 5, y - 12 - z * 15, 4, 1, `rgba(255,244,220,${1 - z})`);
}
