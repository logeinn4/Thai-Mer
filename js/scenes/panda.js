import { R, disc, layer, letters, line, rect, rng, sky } from './pixel.js';
import { fading, playable, spot } from './play.js';

const INK = '#23272b', FUR = '#f4f0e2', SHADE = '#d3d3c4';

export default {
  id: 'panda',
  name: 'Panda zoo',
  tags: 'bamboo animals zoo cute waterfall forest nature',
  accent: '#a9dc7c',
  sounds: { stream: 0.5, birds: 0.45, lofi: 0.4 },
  create(w, h) {
    const r = rng(64);
    const lawn = R(h * 0.66);
    const back = layer(w, h, (c) => {
      sky(c, 0, 0, w, lawn, ['#1f5a58', '#3a8070', '#7aac84', '#c4cf98'], 12);
      for (const [n, color, tall] of [[w / 7, '#4d8a72', 1], [w / 10, '#356f5c', 1.1]]) for (let i = 0; i < n; i++) { const x = r() * w; stalk(c, x, lawn + 4, lawn * tall, 2, color, color, r); }
      for (let i = 0; i < w / 9; i++) disc(c, r() * w, lawn - r() * 6, 8 + r() * 12, '#2d6150', 6 + r() * 9);
      sky(c, 0, lawn, w, h - lawn, ['#6fa657', '#548c4c', '#3f7343'], 8);
      for (let i = 0; i < w * 1.1; i++) { const y = lawn + 3 + r() * (h - lawn); rect(c, r() * w, y, 1, 2 + r() * 2, r() < 0.5 ? '#86ba62' : '#3f7543'); }
      for (let i = 0; i < w / 13; i++) { const x = r() * w, y = lawn + 8 + r() * (h - lawn - 40); rect(c, x, y, 2, 2, ['#fff3d6', '#ffcf6b', '#f29a86'][i % 3]); }
      falls(c, R(w * 0.9), lawn);
      if (w > 300) board(c, R(w * 0.6), lawn + 7); // No room for it on a phone
      frame(c, R(w * 0.42), lawn);
    });
    const near = Array.from({ length: 6 }, (_, i) => ({ x: (i < 3 ? i * 0.045 : 0.89 + (i - 3) * 0.05) * w + r() * 6, p: r() * 6, s: 4 + r() * 2 }));
    const leaves = Array.from({ length: 13 }, () => ({ x: r() * w, y: r() * h, p: r() * 6 }));
    let shove = -99;
    const at = { cub: R(w * 0.42), nap: R(w * 0.7), eat: R(w * 0.22) };
    const spots = [
      spot([w * 0.9 - 4, lawn], 48, 34, (fx) => fx.ripple(w * 0.9 - 6, lawn + 22)),
      spot([at.cub, lawn - 14], 32, 30, (fx, t) => { shove = t; fx.hearts(at.cub, lawn - 36); }),
      spot([at.nap, lawn + 24], 42, 22, (fx) => { fx.say(at.nap - 25, lawn + 8, '!'); fx.hearts(at.nap - 25, lawn + 12); }),
      spot([at.eat, lawn + 6], 34, 46, (fx) => { fx.say(at.eat, lawn - 38, 'YUM'); fx.hearts(at.eat, lawn - 32); }),
    ];
    const anywhere = (fx, t, x, y) => fx.bits(x, y, ['#c5dd84', '#86b455', '#5d9a4a']);

    return playable(spots, anywhere, (c, t) => {
      c.drawImage(back, 0, 0);
      // Slanted light through the canopy
      for (let i = 0; i < 4; i++) {
        const a = 0.05 + 0.03 * Math.sin(t * 0.4 + i * 1.7), x = w * (0.18 + i * 0.2);
        for (let y = 0; y < lawn + 26; y += 2) rect(c, x + y * 0.42, y, 15 + i * 5, 2, `rgba(255,244,190,${a})`);
      }
      water(c, R(w * 0.9), lawn, h, t);
      cub(c, R(w * 0.42), lawn, t, fading(t, shove, 7));
      sleeper(c, R(w * 0.7), lawn + 34, t);
      eater(c, R(w * 0.22), lawn + 45, t);
      for (const n of near) { const s = Math.sin(t * 0.7 + n.p) * 3; for (let i = 0; i < h; i += 1) { const k = 1 - i / h; const x = n.x + s * k * k; rect(c, x, i, n.s, 1, i % 38 < 2 ? '#c5dd84' : '#5d9a4a'); rect(c, x + n.s - 2, i, 2, 1, i % 38 < 2 ? '#8fb45e' : '#417a3f'); } for (let k = 0; k < 4; k++) tuft(c, n.x + s * (1 - k * 0.2) + 2, 20 + k * 52 + n.p * 5, k % 2 ? 1 : -1, Math.sin(t * 1.3 + k + n.p)); }
      for (const l of leaves) { const y = (l.y + t * 9) % h, x = (((l.x + Math.sin(t * 0.9 + l.p) * 13 + t * 2) % w) + w) % w; rect(c, x, y, 3, 1, '#c5dd84'); rect(c, x + 1, y + 1, 2, 1, '#86b455'); }
      fence(c, w, h);
    });
  },
};

function stalk(c, x, ground, tall, size, color, joint, r) {
  rect(c, x, ground - tall, size, tall, color);
  for (let y = ground - tall; y < ground; y += 19) { rect(c, x - 1, y, size + 2, 1, joint); if (r() < 0.4) tuft(c, x, y, r() < 0.5 ? 1 : -1, 0, color); }
}

function tuft(c, x, y, side, sway, color = '#79b355') {
  for (let k = 0; k < 3; k++) for (let i = 0; i < 15; i++) rect(c, x + side * i, y + (k - 1) * i * 0.42 + (i * i) / 26 + sway * (i / 8), 2, i < 11 ? 2 : 1, color);
}

function falls(c, x, y) {
  for (const [dx, dy, s] of [[-32, 2, 15], [-19, -16, 16], [22, -18, 18], [34, 0, 16], [0, -32, 21], [-10, 4, 13]]) { disc(c, x + dx, y + dy, s, '#6f7f78', s * 0.8); disc(c, x + dx - 2, y + dy - 3, s * 0.72, '#93a196', s * 0.45); rect(c, x + dx - s * 0.5, y + dy - s * 0.75, s * 0.8, 2, '#6ea05a'); }
  disc(c, x - 4, y + 22, 54, '#5a7a6c', 15); disc(c, x - 4, y + 22, 50, '#3f8f98', 13);
}
function water(c, x, y, h, t) {
  for (let i = 0; i < 50; i++) for (let k = 0; k < 7; k++) rect(c, x - 9 + k * 2.6, y - 31 + i, 3, 1, ['#d8f0e6', '#8fcdcb', '#b5e2da'][Math.abs(Math.floor(i * 0.22 - t * 5 + k * 1.7)) % 3]);
  for (let i = 0; i < 6; i++) { const k = (t * 0.45 + i / 6) % 1; rect(c, x - 4 - k * 42, y + 20 + (i % 3) * 3, 6 + k * 6, 1, `rgba(216,240,230,${0.7 * (1 - k)})`); rect(c, x + k * 34, y + 21 + (i % 3) * 3, 6 + k * 5, 1, `rgba(216,240,230,${0.7 * (1 - k)})`); }
  for (let i = 0; i < 8; i++) rect(c, x - 11 + i * 3, y + 18 - Math.abs(Math.sin(t * 5 + i * 2)) * 4, 2, 2, '#eefaf2');
}

function board(c, x, y) {
  rect(c, x - 18, y - 22, 3, 25, '#6b4a33'); rect(c, x + 16, y - 22, 3, 25, '#6b4a33'); rect(c, x - 25, y - 34, 51, 17, '#8a6242'); rect(c, x - 25, y - 34, 51, 2, '#b88a5c'); letters(c, 'PANDA', x - 20, y - 30, '#fff3d6', 2);
}

function frame(c, x, y) {
  for (const s of [-1, 1]) line(c, x + s * 34, y + 12, x + s * 27, y - 42, '#7a5539', 4);
  rect(c, x - 34, y - 44, 70, 5, '#9a6e49'); rect(c, x - 34, y - 44, 70, 1, '#c59763');
}

function face(c, x, y, s, t, eyes = true) {
  for (const k of [-1, 1]) disc(c, x + k * s * 0.72, y - s * 0.72, s * 0.34, INK, s * 0.34);
  disc(c, x, y, s, FUR, s * 0.86); rect(c, x - s * 0.7, y + s * 0.62, s * 1.4, 1, SHADE);
  for (const k of [-1, 1]) { disc(c, x + k * s * 0.42, y - s * 0.02, s * 0.25, INK, s * 0.29); if (eyes && t % 4.6 > 0.2) rect(c, x + k * s * 0.4, y - s * 0.12, Math.max(1, s * 0.11), Math.max(1, s * 0.13), '#fff'); }
  rect(c, x - s * 0.13, y + s * 0.26, s * 0.3, s * 0.17, INK);
}

function eater(c, x, y, t) {
  const chew = Math.sin(t * 6) > 0 ? 1 : 0, lift = Math.sin(t * 0.8) > 0.2 ? 0 : 7, sway = Math.sin(t * 0.8);
  disc(c, x, y + 4, 42, 'rgba(24,56,34,.35)', 5);
  disc(c, x, y - 20, 28, FUR, 25); disc(c, x + 6, y - 14, 20, '#fffaf0', 16);
  for (const k of [-1, 1]) { disc(c, x + k * 21, y - 2, 13, INK, 8); disc(c, x + k * 27, y - 5, 7, INK, 8); disc(c, x + k * 28, y - 5, 4, '#6f5a55', 5); }
  disc(c, x, y - 39, 24, INK, 8);
  line(c, x - 21, y - 38, x - 13, y - 17, INK, 9); disc(c, x - 7, y - 14, 6, INK, 5);
  face(c, x + sway, y - 57, 21, t);
  rect(c, x - 3 + sway, y - 47 + chew, 7, 2, '#8a5a52');
  // Bamboo snack
  line(c, x + 6, y - 45 + lift, x + 34, y - 58 + lift, '#8cc152', 3); tuft(c, x + 34, y - 59 + lift, 1, sway, '#a9dc7c'); tuft(c, x + 27, y - 56 + lift, 1, -sway, '#79b355');
  line(c, x + 21, y - 38, x + 21, y - 49 + lift, INK, 9); disc(c, x + 23, y - 50 + lift, 6, INK, 5);
}

function cub(c, x, y, t, more) {
  const a = Math.sin(t * 1.25) * (0.4 + more * 0.45), px = x + Math.sin(a) * 36, py = y - 40 + Math.cos(a) * 36;
  line(c, x, y - 40, px, py - 11, '#d9c39a', 2);
  disc(c, x + 2, y + 13, 18, 'rgba(24,56,34,.3)', 3);
  disc(c, px, py, 14, INK, 14); disc(c, px, py, 8, '#548c4c', 8);
  disc(c, px, py - 6, 10, FUR, 9); disc(c, px, py - 12, 10, INK, 3);
  for (const k of [-1, 1]) { disc(c, px + k * 8, py + 3, 5, INK, 4); line(c, px + k * 8, py - 12, px + k * 6, py - 18, INK, 3); }
  face(c, px, py - 21, 10, t + 2);
}

function sleeper(c, x, y, t) {
  const breath = Math.sin(t * 1.4) > 0 ? 1 : 0;
  disc(c, x, y + 11, 44, 'rgba(24,56,34,.35)', 4);
  rect(c, x - 40, y, 80, 11, '#7a5539'); rect(c, x - 40, y, 80, 2, '#a87c53'); disc(c, x + 40, y + 5, 4, '#c59763', 5); disc(c, x + 40, y + 5, 2, '#7a5539', 3);
  disc(c, x + 5, y - 9 - breath, 25, FUR, 11 + breath); disc(c, x - 12, y - 7, 9, INK, 11); disc(c, x + 27, y - 4, 9, INK, 7);
  line(c, x - 13, y - 2, x - 16, y + 9, INK, 6); line(c, x + 24, y, x + 26, y + 10, INK, 6);
  face(c, x - 25, y - 9 - breath, 13, t, false);
  const z = (t * 0.35) % 1; for (let i = 0; i < 2; i++) { const k = (z + i * 0.5) % 1; const zx = x - 16 + k * 9, zy = y - 27 - k * 17, col = `rgba(255,250,225,${1 - k})`; rect(c, zx, zy, 5, 1, col); line(c, zx + 4, zy + 1, zx, zy + 4, col); rect(c, zx, zy + 4, 5, 1, col); }
}

function fence(c, w, h) {
  const y = h - 25;
  for (const dy of [6, 16]) { rect(c, 0, y + dy, w, 4, '#8a6242'); rect(c, 0, y + dy, w, 1, '#c59763'); }
  for (let x = 5; x < w; x += 27) { rect(c, x, y, 7, 26, '#7a5539'); rect(c, x, y, 2, 26, '#a87c53'); rect(c, x + 1, y - 1, 5, 1, '#c59763'); }
}
