import { COATS, sleepingCat } from './cat.js';
import { R, cable, disc, glow, layer, line, rect, rng, sky, stars, steam } from './pixel.js';
import { playable, spot } from './play.js';

export default {
  id: 'rooftop',
  name: 'Rooftop night',
  tags: 'city skyline night telescope moon cat stars lights new york',
  accent: '#ffd27a',
  sounds: { city: 0.5, wind: 0.15, purr: 0.2, lofi: 0.4 },
  create(w, h) {
    const r = rng(1201);
    const wallTop = R(h * 0.74), roof = R(h * 0.81), stand = R(h * 0.9);
    const windows = [];
    let beacon = [w * 0.5, h * 0.5];
    const back = layer(w, h, (c) => {
      sky(c, 0, 0, w, wallTop, ['#0b1328', '#16274a', '#36406f', '#7d5a78', '#c77b74'], 16);
      const mx = R(w * 0.13), my = R(h * 0.2); glow(c, mx, my, 48, '240,236,214', 0.05); disc(c, mx, my, 17, '#f7efd2');
      for (const [dx, dy, s] of [[-6, -4, 4], [5, 5, 5], [7, -7, 2], [-5, 8, 2], [0, -11, 2]]) disc(c, mx + dx, my + dy, s, '#ded2b0', s * 0.8);
      for (const [row, color, low, high] of [[0, '#34406b', 0.2, 0.34], [1, '#25305a', 0.12, 0.28], [2, '#182142', 0.06, 0.18]]) {
        for (let x = -6; x < w;) {
          const bw = 15 + r() * 25, bh = h * (low + r() * (high - low)), y = wallTop - bh;
          rect(c, x, y, bw, bh, color); rect(c, x, y, 1, bh, 'rgba(255,190,170,.16)');
          if (r() < 0.4) { rect(c, x + bw * 0.4, y - 6, 6, 6, color); rect(c, x + bw * 0.4 + 2, y - 15, 1, 9, color); }
          for (let v = y + 5; v < wallTop - 3; v += 6) for (let q = 3; q < bw - 3; q += 5) if (r() < 0.55) windows.push({ x: x + q, y: v, row, p: r() * 6.3, v: 0.05 + r() * 0.12, c: ['#ffd27a', '#ffb45e', '#9fd8dc'][r() < 0.12 ? 2 : R(r())] });
          x += bw + (row ? 1 : 3);
          if (row === 0 && x > w * 0.76 && x < w * 0.84) { tower(c, R(x + 8), wallTop, h * 0.5, windows); beacon = [R(x + 8), wallTop - h * 0.5 - 23]; x += 18; }
          if (row > 0) for (let i = windows.length - 1; i >= 0; i--) if (windows[i].row < row && windows[i].y > y - 3 && windows[i].x > x - bw - 4 && windows[i].x < x) windows.splice(i, 1);
        }
      }
    });
    const front = layer(w, h, (c) => {
      for (let y = wallTop; y < roof; y += 5) { rect(c, 0, y, w, 5, '#7a4a48'); rect(c, 0, y + 4, w, 1, '#54323c'); for (let x = (y % 2) * 6; x < w; x += 12) { rect(c, x, y, 1, 4, '#54323c'); if (r() < 0.2) rect(c, x + 1, y, 11, 4, '#8d584f'); } }
      rect(c, 0, wallTop - 4, w, 5, '#b58a7c'); rect(c, 0, wallTop - 4, w, 1, '#d9b39c');
      sky(c, 0, roof, w, h - roof, ['#4a4358', '#353044'], 5); for (let i = 0; i < w * 0.6; i++) rect(c, r() * w, roof + r() * (h - roof), 2, 1, r() < 0.5 ? '#5a526a' : '#2c283a');
      tank(c, R(w * 0.9), roof + 5);
      for (const x of [R(w * 0.04), R(w * 0.72)]) { rect(c, x, h * 0.52, 3, roof - h * 0.52 + 5, '#2b2438'); rect(c, x - 3, roof + 3, 9, 4, '#6b5f70'); }
    });
    const twinkle = stars(w, h * 0.42, R(w / 5), 41);
    let bulbsOn = true, cityOn = true;
    const seat = R(w * (w < 300 ? 0.76 : 0.66)), scope = R(w * (w < 300 ? 0.32 : 0.26));
    const spots = [
      spot([w * 0.13, h * 0.2], 18, 18, (fx, t, x, y) => fx.sparks(x, y, '#fff6dc')),
      spot([w * 0.5, h * 0.66], w * 0.5, h * 0.06, () => (cityOn = !cityOn)),
      spot([w * 0.38, h * 0.525 + 14], w * 0.33, 11, () => (bulbsOn = !bulbsOn)),
      spot([w * 0.9, roof - 30], 22, 40, (fx) => fx.ripple(w * 0.9, roof + 6)),
      spot([scope - 14, stand - 44], 18, 16, (fx, t) => fx.star(w * 0.2, h * 0.12)),
      spot([scope + 28, stand - 24], 14, 26, (fx) => fx.say(scope + 28, stand - 54, 'WOW!')),
      spot([seat - 9, stand - 24], 22, 14, (fx) => { fx.say(seat - 14, stand - 36, 'MEOW'); fx.hearts(seat - 14, stand - 34); }),
    ];
    const anywhere = (fx, t, x, y) => { if (y < wallTop) fx.firework(x, y); else fx.sparks(x, y); };

    return playable(spots, anywhere, (c, t) => {
      c.drawImage(back, 0, 0);
      twinkle(c, t);
      if (cityOn) for (const v of windows) if (Math.sin(t * v.v + v.p) > -0.45) rect(c, v.x, v.y, 2, 3, v.c);
      if (t % 2.4 < 1.2) { glow(c, beacon[0], beacon[1], 9, '255,90,80', 0.12); rect(c, beacon[0] - 1, beacon[1], 3, 3, '#ff6b5e'); }
      const px = w + 30 - ((t * 9) % (w + 60)), py = h * 0.08 + px * 0.03; rect(c, px, py, 5, 1, '#c9d2e0'); if (t % 1 < 0.5) rect(c, px + 5, py, 1, 1, '#ff6b5e'); else rect(c, px, py, 1, 1, '#fff');
      c.drawImage(front, 0, 0);
      const x0 = w * 0.04 + 1, x1 = w * 0.72 + 1, y0 = h * 0.525, sag = 22;
      cable(c, x0, y0, x1, y0, sag, '#1c1828');
      const n = R((x1 - x0) / 17);
      for (let i = 1; i < n; i++) { const k = i / n, x = x0 + (x1 - x0) * k, y = y0 + sag * 4 * k * (1 - k) + 2, on = 0.75 + 0.25 * Math.sin(t * 1.4 + i * 2); if (bulbsOn) glow(c, x, y + 1, 8, '255,205,120', 0.1 * on); rect(c, x - 1, y, 3, 4, !bulbsOn ? '#5d5468' : on > 0.62 ? '#ffe6a8' : '#eab868'); }
      telescope(c, scope, stand, t);
      nook(c, seat, stand, t);
      steam(c, w * 0.9 - 42, roof - 12, 24, t * 0.7, 0.22, 5); rect(c, w * 0.9 - 47, roof - 12, 11, 18, '#6b5f70'); rect(c, w * 0.9 - 49, roof - 14, 15, 3, '#8d8090');
    });
  },
};

function tower(c, x, ground, tall, windows) {
  for (const [half, k] of [[10, 0.7], [7, 0.88], [4, 1]]) { rect(c, x - half, ground - tall * k, half * 2, tall * k, '#2e3a68'); rect(c, x - half, ground - tall * k, 1, tall * k, '#6a6f98'); }
  rect(c, x, ground - tall - 20, 1, 20, '#6a6f98');
  for (let y = ground - tall * 0.67; y < ground - 40; y += 5) for (let q = -7; q < 8; q += 4) windows.push({ x: x + q, y, row: 0, p: (y * 3 + q) % 6, v: 0.07, c: '#ffd27a' });
}

function tank(c, x, y) {
  for (const dx of [-16, -1, 14]) rect(c, x + dx, y - 27, 3, 28, '#2f2738'); line(c, x - 15, y - 3, x + 14, y - 25, '#2f2738'); line(c, x + 14, y - 3, x - 15, y - 25, '#2f2738');
  rect(c, x - 21, y - 29, 43, 3, '#2f2738'); rect(c, x - 18, y - 64, 37, 35, '#7a4f42'); for (let i = -18; i < 19; i += 5) rect(c, x + i, y - 64, 1, 35, '#5a3735'); rect(c, x - 17, y - 64, 4, 35, '#a8705a'); for (const dy of [-57, -45, -34]) rect(c, x - 18, y + dy, 37, 1, '#3a2a35');
  for (let i = 0; i < 13; i++) rect(c, x - 2 - i * 1.55, y - 77 + i, 5 + i * 3.1, 1, i > 10 ? '#3a2a35' : '#5d4652');
}

function telescope(c, x, y, t) {
  disc(c, x + 6, y + 1, 34, 'rgba(15,12,28,.4)', 4);
  for (const k of [-14, 1, 15]) line(c, x, y - 33, x + k, y, '#a8705a', 2);
  disc(c, x + 1, y - 34, 4, '#d9b39c');
  // Pointed at the moon
  for (let i = -20; i < 32; i++) { const s = i > 24 ? 6 : i > 6 ? 5 : 3; rect(c, x - i * 0.86, y - 37 - i * 0.52 - s, 2, s * 2, i > 24 ? '#e6c06a' : i === 6 || i === 7 ? '#e6c06a' : '#e9e6d6'); rect(c, x - i * 0.86, y - 37 - i * 0.52 + s - 3, 2, 3, '#a9aebb'); }
  // Stargazer on a stool
  const px = x + 28, look = Math.sin(t * 0.6) > 0 ? 1 : 0;
  rect(c, px - 5, y - 14, 17, 3, '#a8705a'); rect(c, px - 4, y - 11, 2, 11, '#7a4f42'); rect(c, px + 9, y - 11, 2, 11, '#7a4f42');
  line(c, px + 3, y - 17, px - 9, y - 15, '#33476b', 6); line(c, px - 9, y - 14, px - 9, y - 3, '#33476b', 5); rect(c, px - 14, y - 3, 10, 4, '#f3e2c2');
  for (let i = 0; i < 20; i++) rect(c, px - 5 + i * 0.2, y - 35 + i, 14, 1, i % 7 === 5 ? '#f0c25e' : '#c9574a');
  line(c, px - 1, y - 30, px - 11, y - 29, '#c9574a', 4); rect(c, px - 14, y - 30, 4, 4, '#d9a27c');
  disc(c, px - 1, y - 42 + look, 8, '#d9a27c', 8); disc(c, px + 2, y - 45 + look, 9, '#2f2230', 7); rect(c, px + 3, y - 44 + look, 8, 13, '#2f2230'); rect(c, px - 6, y - 42 + look, 2, 1, '#2f2230');
}

function nook(c, x, y, t) {
  disc(c, x, y + 2, 52, 'rgba(15,12,28,.35)', 5);
  // Pallet sofa with the cat on it
  rect(c, x - 37, y - 9, 74, 9, '#8d5f47'); for (let i = 0; i < 4; i++) rect(c, x - 33 + i * 19, y - 6, 12, 4, '#3a2a35');
  rect(c, x - 37, y - 17, 74, 9, '#4f8f96'); rect(c, x - 37, y - 17, 74, 2, '#7dbab8'); rect(c, x - 1, y - 16, 1, 8, '#3a6f78');
  rect(c, x + 19, y - 30, 16, 14, '#f0c25e'); rect(c, x + 19, y - 30, 16, 2, '#ffe0a0'); rect(c, x + 22, y - 25, 10, 1, '#c9574a'); rect(c, x + 22, y - 21, 10, 1, '#c9574a');
  sleepingCat(c, x - 9, y - 17, 8, COATS.ginger, t);
  const z = (t * 0.35) % 1; for (let i = 0; i < 2; i++) { const k = (z + i * 0.5) % 1, zx = x - 14 + k * 9, zy = y - 34 - k * 15, col = `rgba(255,240,205,${1 - k})`; rect(c, zx, zy, 5, 1, col); line(c, zx + 4, zy + 1, zx, zy + 4, col); rect(c, zx, zy + 4, 5, 1, col); }
}
