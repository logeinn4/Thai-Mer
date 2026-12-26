import { R, cable, disc, glow, layer, line, rain, rect, rng, sky, steam } from './pixel.js';
import { dim, fading, playable, spot } from './play.js';

export default {
  id: 'study',
  name: 'Rainy desk',
  tags: 'rain window city night books cat lofi girl room',
  accent: '#f2b45c',
  sounds: { lofi: 0.55, rain: 0.6 },
  create(w, h) {
    const desk = h - Math.max(74, R(h * 0.27));
    const win = { x: R(w * 0.05), y: 12, w: R(w * 0.9), h: desk - 40 };
    const bottom = win.y + win.h;
    const r = rng(11);
    const blinkers = [];

    const outside = layer(w, h, (c) => {
      sky(c, win.x, win.y, win.w, win.h, ['#101c2e', '#1c3346', '#38535c', '#6d6a62'], 11);
      for (const [color, min, max, lit] of [['#1f3645', 45, 88, 0.1], ['#14242f', 22, 62, 0.28]]) {
        for (let x = win.x - 6; x < win.x + win.w; ) {
          const bw = 15 + R(r() * 18), bh = min + R(r() * (max - min));
          rect(c, x, bottom - bh, bw, bh, color);
          if (r() < 0.4) rect(c, x + bw / 2, bottom - bh - 8, 1, 8, color);
          for (let wy = bottom - bh + 5; wy < bottom - 4; wy += 6) {
            for (let wx = x + 3; wx < x + bw - 3; wx += 5) {
              if (r() > lit) continue;
              const glass = ['#e8b063', '#d98a57', '#7fb0a6'][R(r() * 2)];
              rect(c, wx, wy, 2, 3, glass);
              if (r() < 0.12) blinkers.push({ x: wx, y: wy, p: r() * 50, color });
            }
          }
          x += bw + R(r() * 3);
        }
      }
    });

    const lampX = R(w * 0.83), manX = R(w * 0.23), catX = R(w * 0.67);
    const room = layer(w, h, (c) => {
      rect(c, 0, 0, w, h, '#33282a');
      for (let x = 0; x < w; x += 16) rect(c, x, 0, 1, desk, '#3a2e2f');
      rect(c, win.x - 5, win.y - 5, win.w + 10, win.h + 10, '#5d3f31');
      rect(c, win.x - 5, win.y - 5, win.w + 10, 1, '#7d5742');
      c.clearRect(win.x, win.y, win.w, win.h);
      for (const k of [0.14, 0.86]) {
        rect(c, win.x + win.w * k, win.y, 4, win.h, '#5d3f31');
        rect(c, win.x + win.w * k, win.y, 1, win.h, '#7d5742');
      }
      rect(c, win.x - 10, bottom + 2, win.w + 20, 5, '#8a5f46');
      rect(c, win.x - 10, bottom + 2, win.w + 20, 1, '#b07d59');
      rect(c, 0, desk, w, h - desk, '#5b3a2d');
      rect(c, 0, desk, w, 26, '#7c5140');
      rect(c, 0, desk, w, 2, '#a87154');
      for (let i = 0; i < w / 12; i++) rect(c, r() * w, desk + 5 + r() * 18, 8 + r() * 26, 1, '#704738');
      // Books beside the lamp
      [['#a8483c', 30], ['#d9b27a', 26], ['#3f6b66', 32]].forEach(([color, bw], i) => {
        rect(c, lampX + 14 + (i % 2) * 2, desk - 4 + i * -6 + 8, bw, 6, color);
        rect(c, lampX + 18 + (i % 2) * 2, desk + 4 - i * 6, 2, 6, 'rgba(255,240,210,.35)');
      });
      // Lamp
      disc(c, lampX, desk + 9, 11, '#2c4a48', 3);
      line(c, lampX, desk + 7, lampX + 7, desk - 22, '#3f6b66', 2);
      line(c, lampX + 7, desk - 22, lampX - 9, desk - 40, '#3f6b66', 2);
      for (let i = 0; i < 13; i++) rect(c, lampX - 11 - i * 0.8, desk - 44 + i, 7 + i * 1.6, 1, i < 2 ? '#7da79c' : '#4f837b');
      rect(c, lampX - 19, desk - 31, 23, 2, '#ffe3a0');
      // Cassette player
      const tx = R(w * 0.47);
      rect(c, tx, desk - 12, 42, 22, '#b5523f');
      rect(c, tx, desk - 12, 42, 2, '#d67d5f');
      rect(c, tx + 12, desk - 8, 18, 11, '#2b2023');
      rect(c, tx + 5, desk - 17, 32, 2, '#40302f');
      rect(c, tx + 5, desk - 16, 2, 4, '#40302f');
      rect(c, tx + 35, desk - 16, 2, 4, '#40302f');
      for (const sx of [6, 36]) { disc(c, tx + sx, desk + 0, 4, '#40302f'); disc(c, tx + sx, desk, 1, '#d9b27a'); }
      // Mug
      const mx = R(w * 0.67);
      rect(c, mx, desk + 1, 13, 13, '#e9dcc3');
      rect(c, mx, desk + 1, 13, 2, '#4a2c20');
      rect(c, mx + 13, desk + 4, 3, 1, '#e9dcc3'); rect(c, mx + 15, desk + 4, 1, 6, '#e9dcc3'); rect(c, mx + 13, desk + 9, 3, 1, '#e9dcc3');
      rect(c, mx, desk + 7, 13, 2, '#c4634a');
    });

    const falling = rain([win.x, win.y, win.w, win.h], R(win.w * 0.3), 5);
    const beads = Array.from({ length: R(win.w / 9) }, () => ({ x: win.x + r() * win.w, p: r() * win.h, v: 3 + r() * 9 }));
    const bulbCount = R(win.w / 17);
    const bulbs = Array.from({ length: bulbCount }, (_, i) => (i + 0.5) / bulbCount);

    let lamp = true, flash = -9;
    const spots = [
      spot([lampX - 4, desk - 22], 18, 26, () => (lamp = !lamp)),
      spot([w * 0.47 + 21, desk - 3], 22, 14, (fx) => fx.notes(w * 0.47 + 21, desk - 18)),
      spot([catX, bottom - 12], 13, 18, (fx) => { fx.say(catX, bottom - 32, 'MEOW'); fx.hearts(catX, bottom - 28); }),
      spot([w * 0.67 + 6, desk + 7], 9, 9, (fx) => fx.puff(w * 0.67 + 6, desk - 1)),
      spot([w * 0.055, desk - 16], 17, 26, (fx, t, x, y) => fx.bits(x, y, ['#5a8a5c', '#83ad72', '#48744f'])),
      spot([manX, desk + 6], 24, 40, (fx) => fx.say(manX, desk - 50, 'HI!')),
    ];
    const anywhere = (fx, t, x, y) => { if (y < bottom) flash = t; else fx.sparks(x, y); };

    return playable(spots, anywhere, (c, t) => {
      c.drawImage(outside, 0, 0);
      for (const b of blinkers) if (Math.sin(t * 0.13 + b.p) > 0.3) rect(c, b.x, b.y, 2, 3, b.color);
      falling(c, t);
      for (const b of beads) {
        const y = win.y + ((b.p + t * b.v) % win.h);
        rect(c, b.x, y - 5, 1, 5, 'rgba(200,228,236,.12)');
        rect(c, b.x, y, 1, 2, 'rgba(220,240,244,.5)');
      }
      // Lightning, from a click on the window
      const bolt = fading(t, flash, 0.7); if (bolt > 0) rect(c, 0, 0, w, h, `rgba(214,230,255,${bolt * (Math.sin(t * 40) > 0 ? 0.5 : 0.2)})`);
      c.drawImage(room, 0, 0);

      // Fairy lights
      cable(c, win.x, win.y - 1, win.x + win.w, win.y - 1, 9, '#2b1f1f');
      bulbs.forEach((k, i) => {
        const x = win.x + win.w * k, y = win.y + 36 * k * (1 - k);
        const on = Math.sin(t * 1.3 + i * 2.1) > -0.4;
        if (on) glow(c, x, y + 1, 7, '255,196,110', 0.05);
        rect(c, x, y, 2, 3, on ? '#ffd98c' : '#a5713f');
      });

      const flicker = Math.sin(t * 9) * Math.sin(t * 2.3) > 0.8 ? 0.005 : 0;
      if (lamp) { glow(c, lampX - 8, desk - 22, 74, '255,190,100', 0.045 - flicker); disc(c, lampX - 10, desk + 9, 42, 'rgba(255,205,125,.16)', 7); }
      else rect(c, lampX - 19, desk - 31, 23, 2, '#4a5a58');
      steam(c, R(w * 0.67) + 6, desk - 1, 22, t);
      const tx = R(w * 0.47);
      for (const k of [16, 25]) {
        const a = t * 2.4 + k;
        rect(c, tx + k, desk - 4, 2, 2, '#d9b27a');
        rect(c, tx + k + R(Math.cos(a) * 2), desk - 4 + R(Math.sin(a) * 2), 1, 1, '#fff0cf');
      }
      if (t % 1.6 < 0.8) rect(c, tx + 37, desk - 9, 2, 1, '#ffd98c');

      cat(c, catX, bottom + 2, t);
      plant(c, R(w * 0.055), desk + 10, t);
      student(c, manX, desk, h, t);
      if (!lamp) dim(c, w, h, 0.3);
    });
  },
};

function cat(c, x, y, t) {
  const fur = '#1d171b';
  const swing = Math.sin(t * 1.1);
  for (let i = 0; i < 17; i++) rect(c, x + 9 + i * 0.75 + Math.sin(i * 0.25 + swing) * 2, y + i * 0.6 + Math.sin(i * 0.3 + t * 1.1) * 1.4, 3, 2, fur);
  disc(c, x, y - 8, 10, fur, 9);
  disc(c, x - 1, y - 21, 8, fur, 6);
  const ear = t % 5.3 < 0.18 ? 1 : 0;
  for (const [ex, d] of [[-8, 0], [3, ear]]) for (let i = 0; i < 5; i++) rect(c, x + ex + i * 0.5, y - 26 - i + d, 5 - i, 1, fur);
  rect(c, x + 8, y - 13, 1, 8, '#5b4238');
}

function plant(c, x, y, t) {
  rect(c, x - 7, y - 11, 15, 12, '#c4714f');
  rect(c, x - 8, y - 13, 17, 3, '#dd8d66');
  [[-13, -26], [-7, -36], [1, -42], [9, -34], [14, -23]].forEach(([dx, dy], i) => {
    const sway = Math.sin(t * 0.9 + i) * 1.3;
    line(c, x, y - 13, x + dx * 0.7 + sway * 0.5, y + dy, '#3c5f46');
    disc(c, x + dx + sway, y + dy, 5, i % 2 ? '#5a8a5c' : '#48744f', 4);
    rect(c, x + dx + sway - 2, y + dy - 2, 3, 1, '#83ad72');
  });
}

function student(c, x, desk, h, t) {
  const nod = Math.sin(t * 3.9) > 0.35 ? 1 : 0;
  const write = R(Math.sin(t * 7) * 1.5) * (Math.sin(t * 0.5) > -0.5 ? 1 : 0);
  const y = desk - 24;
  // Notebook, hand and pencil
  rect(c, x + 28, desk + 9, 30, 9, '#efe3c8');
  rect(c, x + 28, desk + 17, 30, 2, '#b9a682');
  for (let i = 0; i < 3; i++) rect(c, x + 32, desk + 11 + i * 2, 13 + i * 3, 1, '#a99a86');
  line(c, x + 49 + write, desk + 12, x + 54 + write, desk + 3, '#f2b45c');
  // Hoodie, lit from the lamp side
  disc(c, x + 2, y + 57, 35, '#7a9c8a', 32);
  disc(c, x, y + 58, 35, '#4a7266', 32);
  rect(c, x - 35, y + 58, 70, h, '#4a7266');
  line(c, x + 25, y + 44, x + 45 + write, desk + 15, '#5b8676', 7);
  rect(c, x + 47 + write, desk + 11, 6, 6, '#d99f78');
  disc(c, x, y + 27, 18, '#3b5d53', 8);
  disc(c, x, y + 24, 14, '#5b8676', 5);
  // Hair, bun and headphones
  disc(c, x + 1, y - 18 + nod, 7, '#4b2d26', 6);
  disc(c, x, y - 17 + nod, 7, '#372120', 6);
  for (let a = Math.PI; a < Math.PI * 2; a += 0.05) rect(c, x + Math.cos(a) * 18, y + 3 + nod + Math.sin(a) * 19, 2, 3, '#e9dcc3');
  disc(c, x + 1, y + 4 + nod, 16, '#4b2d26', 18);
  disc(c, x, y + 4 + nod, 16, '#372120', 18);
  rect(c, x - 8, y - 7 + nod, 9, 1, '#573630');
  rect(c, x - 10, y - 3 + nod, 5, 1, '#573630');
  for (const s of [-21, 15]) {
    rect(c, x + s, y - 2 + nod, 7, 15, '#c4634a');
    rect(c, x + s + (s > 0 ? 5 : 0), y + nod, 2, 11, '#e28a68');
  }
}
