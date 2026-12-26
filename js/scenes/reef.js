import { R, disc, fillRidge, glow, layer, line, rect, ridge, rng, sky } from './pixel.js';

export default {
  id: 'reef',
  name: 'Coral reef',
  accent: '#ff9f86',
  sounds: { waves: 0.35, brown: 0.35, lofi: 0.45 },
  create(w, h) {
    const r = rng(17);
    const sand = R(h * 0.84);
    const back = layer(w, h, (c) => {
      sky(c, 0, 0, w, h, ['#3d9aa5', '#237b90', '#165a75', '#103f58', '#0f3348'], 15);
      fillRidge(c, ridge(w, 62, 20, 9), sand + 4, '#16526b'); fillRidge(c, ridge(w, 34, 13, 26), sand + 4, '#123f55');
      sky(c, 0, sand, w, h - sand, ['#c4ab82', '#8f8a74', '#5c6f6c'], 8);
      for (let x = 0; x < w; x++) rect(c, x, sand - 2 + Math.sin(x * 0.045) * 2, 1, 4, '#d9c193');
      for (let i = 0; i < w / 2; i++) rect(c, r() * w, sand + 3 + r() * (h - sand), 2, 1, r() < 0.5 ? '#e2cd9f' : '#7a7a68');
      const colors = ['#e8735f', '#f0a35e', '#d9607f', '#e9c46a', '#5fb59b'];
      for (const [k, s] of [[0.05, 1.2], [0.15, 0.8], [0.24, 1], [0.7, 0.85], [0.8, 1.3], [0.93, 1.1]]) reefClump(c, w * k, sand + 6, s, colors, r);
      star(c, w * 0.42, sand + 16); shell(c, w * 0.56, sand + 22);
      chest(c, R(w * 0.61), sand + 9);
    });
    const weeds = Array.from({ length: R(w / 17) }, () => ({ x: r() * w, n: 18 + r() * 40, p: r() * 6, c: r() < 0.5 ? '#3f9a72' : '#2c7a68' }));
    const schools = [{ y: 0.42, v: 13, n: 13, c: '#ffc65c', b: '#e8735f' }, { y: 0.6, v: -9, n: 9, c: '#9fe0dc', b: '#4aa3b0' }, { y: 0.27, v: 7, n: 7, c: '#ff9f86', b: '#fff0d8' }]
      .map((s) => ({ ...s, fish: Array.from({ length: s.n }, () => ({ x: r() * 95, y: r() * 34 - 17, p: r() * 6 })) }));
    const jellies = Array.from({ length: 4 }, (_, i) => ({ x: w * (0.1 + i * 0.27 + r() * 0.05), y: r(), s: 7 + r() * 5, p: r() * 6, c: ['255,176,160', '180,226,232', '255,214,150'][i % 3] }));
    const bubbles = Array.from({ length: 34 }, () => ({ x: r() * w, y: r() * h, v: 9 + r() * 15, p: r() * 6, s: r() < 0.25 ? 3 : r() < 0.6 ? 2 : 1 }));
    return (c, t) => {
      c.drawImage(back, 0, 0);
      for (let i = 0; i < 6; i++) {
        const a = 0.055 + 0.035 * Math.sin(t * 0.5 + i * 1.9), x = w * (i * 0.19 - 0.06) + Math.sin(t * 0.2 + i) * 8;
        for (let y = 0; y < h * 0.8; y += 2) rect(c, x + y * 0.33, y, 8 + (i % 3) * 7 + y * 0.09, 2, `rgba(214,250,240,${a * (1 - y / (h * 0.82))})`);
      }
      for (let x = 0; x < w; x += 3) rect(c, x, 0, 3, 3 + Math.sin(x * 0.09 + t * 1.4) * 2 + Math.sin(x * 0.23 - t) * 1.5, 'rgba(228,252,244,.4)');
      schools.forEach((s, i) => { if (i !== 1) swim(c, s, w, h, t); });
      for (const j of jellies) jelly(c, j.x + Math.sin(t * 0.25 + j.p) * 13, (1 - ((j.y + t * 0.008) % 1)) * (h * 0.95) - 14, j, t);
      turtle(c, w + 60 - ((t * 11 + w * 0.42) % (w + 120)), h * 0.5 + Math.sin(t * 0.45) * 11, t);
      swim(c, schools[1], w, h, t);
      for (const s of weeds) for (let i = 0; i < s.n; i++) { const k = i / s.n, x = s.x + Math.sin(t * 1.1 + s.p + k * 3) * 6 * k; rect(c, x, sand + 5 - i, 3 - k * 1.5, 1, s.c); if (i % 6 === 3) rect(c, x + (i % 12 === 3 ? 2 : -3), sand + 4 - i, 4, 2, s.c); }
      for (const b of bubbles) {
        const y = h - ((b.y + t * b.v) % (h + 10)), x = b.x + Math.sin(t * 1.4 + b.p) * 3;
        if (b.s < 3) rect(c, x, y, b.s, b.s, 'rgba(226,250,246,.5)');
        else { rect(c, x - 1, y - 2, 3, 1, 'rgba(226,250,246,.6)'); rect(c, x - 1, y + 2, 3, 1, 'rgba(226,250,246,.6)'); rect(c, x - 2, y - 1, 1, 3, 'rgba(226,250,246,.6)'); rect(c, x + 2, y - 1, 1, 3, 'rgba(226,250,246,.6)'); }
      }
    };
  },
};

function reefClump(c, x, y, s, colors, r) {
  disc(c, x, y, 34 * s, '#2a4f5a', 11 * s);
  for (let n = 0; n < 7; n++) {
    const color = colors[Math.floor(r() * colors.length)], px = x + (r() - 0.5) * 56 * s, kind = r();
    if (kind < 0.42) branch(c, px, y - 3, -Math.PI / 2, 15 * s, color, 4, r);
    else if (kind < 0.72) { disc(c, px, y - 7 * s, 12 * s, color, 10 * s); for (let i = 0; i < 16; i++) rect(c, px + (r() - 0.5) * 18 * s, y - 7 * s + (r() - 0.6) * 13 * s, 2, 1, 'rgba(255,245,225,.4)'); }
    else for (let i = 0; i < 4; i++) { const tall = (12 + r() * 21) * s, tx = px + i * 6 * s - 9 * s; rect(c, tx, y - tall, 5 * s, tall, color); rect(c, tx, y - tall, 5 * s, 2, 'rgba(20,40,55,.6)'); rect(c, tx, y - tall, 1, tall, 'rgba(255,245,225,.35)'); }
  }
}

function branch(c, x, y, a, len, color, depth, r) {
  const nx = x + Math.cos(a) * len, ny = y + Math.sin(a) * len;
  line(c, x, y, nx, ny, color, Math.max(1, depth)); if (depth < 2) { rect(c, nx, ny, 2, 2, '#fff0d8'); return; }
  for (const d of [-0.5, 0.45]) branch(c, nx, ny, a + d + (r() - 0.5) * 0.3, len * 0.72, color, depth - 1, r);
}

function star(c, x, y) { for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; line(c, x, y, x + Math.cos(a) * 8, y + Math.sin(a) * 6, '#e8735f', 3); } rect(c, x, y, 2, 2, '#ffd0a8'); }
function shell(c, x, y) { for (let i = 0; i < 7; i++) rect(c, x - i, y - 7 + i, i * 2 + 1, 1, i % 2 ? '#f6dfc0' : '#e9b8a0'); }
function chest(c, x, y) {
  glow(c, x, y - 13, 26, '255,214,120', 0.05);
  rect(c, x - 15, y - 12, 31, 14, '#7a4f35'); rect(c, x - 15, y - 12, 31, 2, '#e9c46a'); rect(c, x - 11, y - 12, 2, 14, '#e9c46a'); rect(c, x + 10, y - 12, 2, 14, '#e9c46a');
  for (let i = 0; i < 9; i++) rect(c, x - 15 - i * 0.4, y - 23 + i, 31, 1, i < 2 ? '#e9c46a' : '#63402c'); for (let i = 0; i < 9; i++) rect(c, x - 11 + i * 2.6, y - 14 - (i % 3), 3, 3, i % 4 ? '#ffd76b' : '#fff0b8');
}

function swim(c, s, w, h, t) {
  const dir = Math.sign(s.v), lead = (((t * s.v) % (w + 220)) + w + 220) % (w + 220) - 110;
  for (const f of s.fish) {
    const x = lead + (f.x - 47), y = h * s.y + f.y + Math.sin(t * 0.8 + f.p) * 5, flick = Math.sin(t * 9 + f.p) > 0 ? 1 : 0;
    disc(c, x, y, 4, s.c, 2); rect(c, x - dir * 1, y - 2, 1, 5, s.b); rect(c, x - dir * 6 - (dir > 0 ? 1 : 0), y - 1 - flick, 2, 3 + flick * 2, s.b); rect(c, x + dir * 3, y - 1, 1, 1, '#123247');
  }
}

function jelly(c, x, y, j, t) {
  const pulse = Math.sin(t * 2 + j.p), rx = j.s + pulse * 1.5;
  glow(c, x, y, j.s * 2.3, j.c, 0.045);
  for (let k = -2; k <= 2; k++) for (let i = 0; i < 21; i++) rect(c, x + k * rx * 0.4 + Math.sin(i * 0.35 - t * 2 + k) * 2, y + 2 + i, 1, 1, `rgba(${j.c},${0.75 - i * 0.032})`);
  for (let i = 0; i < j.s; i++) { const half = Math.sqrt(1 - ((j.s - i) / (j.s + 0.5)) ** 2) * rx; rect(c, x - half, y - j.s + i + 3, half * 2 + 1, 1, `rgba(${j.c},${0.55 + i * 0.03})`); }
  rect(c, x - rx * 0.4, y - j.s * 0.5, 3, 1, 'rgba(255,255,255,.8)');
}

function turtle(c, x, y, t) {
  const flap = Math.sin(t * 1.9) * 9, skin = '#8dbb7a';
  line(c, x - 6, y + 1, x - 15, y + 8 + flap, skin, 5); line(c, x - 15, y + 8 + flap, x - 11, y + 15 + flap, skin, 3); line(c, x + 13, y + 3, x + 22, y + 7 - flap * 0.4, skin, 4);
  disc(c, x - 22, y - 1, 6, skin, 5); rect(c, x - 25, y - 3, 2, 2, '#123247'); rect(c, x - 17, y - 2, 6, 5, skin);
  disc(c, x + 1, y - 2, 17, '#4c6b45', 10); disc(c, x + 1, y - 4, 15, '#6f8f4f', 8); rect(c, x - 13, y + 6, 29, 2, '#e2d3a0');
  for (const [dx, dy] of [[-8, -5], [1, -8], [10, -5], [-3, 0], [6, 0]]) { disc(c, x + dx, y + dy, 3, '#4c6b45', 2); rect(c, x + dx - 1, y + dy - 1, 2, 1, '#a9b86a'); }
}
