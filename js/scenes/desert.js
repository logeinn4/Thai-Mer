import { R, disc, fillRidge, glow, layer, line, rect, ridge, rng, sky, stars, steam } from './pixel.js';
import { fading, playable, spot } from './play.js';

export default {
  id: 'desert',
  name: 'Desert camp',
  tags: 'camel camp fire tent stars night dunes arabia sahara',
  accent: '#ffb35c',
  sounds: { fire: 0.6, wind: 0.35, crickets: 0.2, lofi: 0.35 },
  create(w, h) {
    const r = rng(303);
    const horizon = R(h * 0.62), camp = R(h * 0.84);
    const back = layer(w, h, (c) => {
      sky(c, 0, 0, w, horizon + 12, ['#0a1130', '#17234f', '#43386b', '#a05c6c', '#e59a72'], 18);
      for (let i = 0; i < w * 1.6; i++) { const k = r(), d = (r() + r() + r() - 1.5) * h * 0.16; rect(c, k * w, h * (0.42 - k * 0.38) + d, 1, 1, `rgba(${r() < 0.4 ? '255,205,190' : '214,220,255'},${0.12 + r() * 0.38})`); }
      const mx = R(w * 0.87), my = R(h * 0.17); glow(c, mx, my, 34, '255,238,200', 0.05); for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) if (Math.hypot(x, y) < 12.4 && Math.hypot(x + 5, y + 3) > 11) rect(c, mx + x, my + y, 1, 1, '#fff0cc');
      dune(c, ridge(w, 24, 8, 4, 3), h, horizon + 24, '#7c4b66', '#c67c74');
      dune(c, ridge(w, 28, 13, 9, 3), h, horizon + 42, '#653c57', '#b06a68');
      dune(c, ridge(w, 20, 6, 15, 2), h, horizon + 48, '#8d5450', '#cf8662');
      for (let y = horizon + 40; y < h; y += 5) for (let x = 0; x < w; x += 2) if (Math.sin(x * 0.045 + y * 0.6) > 0.25) rect(c, x, y + Math.sin(x * 0.06 + y) * 2, 2, 1, 'rgba(60,28,48,.2)');
      cactus(c, R(w * 0.035), camp - 4, 34); palms(c, R(w * 0.955), camp - 12);
    });
    const twinkle = stars(w, horizon * 0.85, R(w / 3), 23);
    const sparks = Array.from({ length: 11 }, () => ({ p: r(), x: r() * 6, v: 0.25 + r() * 0.3 }));
    let lit = true, stoke = -99;
    const hearth = [R(w * 0.5), R(h * 0.885)];
    const camels = [[w * 0.14, camp, 1], ...(w > 300 ? [[w * 0.265, camp + 10, 0.72]] : [])];
    const spots = [
      spot([w * 0.78, camp - 18], 58, 24, () => (lit = !lit)),
      ...camels.map(([x, y, s]) => spot([x + 6 * s, y - 24 * s], 38 * s, 26 * s, (fx) => { fx.say(x + 44 * s, y - 56 * s, 'HMM'); fx.hearts(x + 44 * s, y - 52 * s); })),
      spot([hearth[0] - 45, hearth[1] - 22], 18, 22, (fx) => fx.say(hearth[0] - 44, hearth[1] - 44, 'HI!')),
      spot([hearth[0] + 42, hearth[1] - 6], 26, 12, (fx) => fx.puff(hearth[0] + 52, hearth[1] - 14)),
      spot([hearth[0], hearth[1] - 14], 17, 18, (fx, t) => { stoke = t; fx.sparks(hearth[0], hearth[1] - 24, '#ffb35c'); }),
    ];
    const anywhere = (fx, t, x, y) => { if (y < horizon + 14) fx.star(x, y); else fx.bits(x, y, ['#cf8662', '#e8b98c', '#8d5450']); };

    return playable(spots, anywhere, (c, t) => {
      c.drawImage(back, 0, 0);
      twinkle(c, t);
      const shoot = t % 7;
      if (shoot < 0.7) { const even = Math.floor(t / 7) % 2; for (let i = 0; i < 20; i++) rect(c, w * (even ? 0.8 : 0.24) + (shoot * w * 0.45 - i * 2) * (even ? -1 : 1), h * 0.07 + shoot * h * 0.28 - i * 0.9, 2, 1, `rgba(255,248,225,${0.95 - i * 0.045})`); }
      const fx = R(w * 0.5), fy = R(h * 0.885), flick = Math.sin(t * 9) * 0.5 + Math.sin(t * 13.7) * 0.5;
      tent(c, R(w * 0.78), camp, t, lit);
      camel(c, R(w * 0.14), camp + 1, 1, t);
      if (w > 300) camel(c, R(w * 0.265), camp + 10, 0.72, t + 2);
      disc(c, fx, fy + 1, 92 + flick * 3, 'rgba(255,170,90,.10)', 17); disc(c, fx, fy + 1, 60 + flick * 2, 'rgba(255,180,100,.14)', 11);
      sitter(c, fx - 45, fy - 2, t); rug(c, fx + 42, fy + 1, t);
      fire(c, fx, fy, t, sparks, flick, 1 + fading(t, stoke, 4) * 0.8);
    });
  },
};

function dune(c, heights, h, bottom, color, crest) {
  fillRidge(c, heights, bottom, color);
  rect(c, 0, bottom, heights.length, h - bottom, color);
  heights.forEach((y, x) => rect(c, x, bottom - y, 1, 2, crest));
}

function cactus(c, x, y, s) {
  rect(c, x, y - s, 6, s, '#2f4d4a'); rect(c, x - 8, y - s * 0.7, 4, 12, '#2f4d4a'); rect(c, x - 8, y - s * 0.7 + 10, 9, 4, '#2f4d4a'); rect(c, x + 10, y - s * 0.85, 4, 14, '#2f4d4a'); rect(c, x + 5, y - s * 0.85 + 11, 8, 4, '#2f4d4a'); rect(c, x, y - s, 1, s, '#5a8577');
}

function palms(c, x, y) {
  for (const [dx, tall] of [[0, 74], [15, 54]]) {
    for (let i = 0; i < tall; i++) rect(c, x + dx - (i / tall) ** 2 * 8, y - i, 4, 1, i % 6 < 2 ? '#2b1c30' : '#45294a');
    for (const a of [-2.9, -2.4, -1.9, -1.2, -0.7, -0.2, 0.25, 2.8]) for (let i = 0; i < 24; i++) { const k = i / 24; rect(c, x + dx - 7 + Math.cos(a) * i, y - tall + Math.sin(a) * i * 0.7 + k * k * 15, 2, 2 + (i % 2) * 4 * (1 - k), '#23394a'); }
  }
}

function tent(c, x, y, t, lit) {
  disc(c, x, y + 2, 72, 'rgba(50,22,40,.4)', 5);
  const top = (i) => 46 - Math.abs(i) * 0.34 + Math.cos((i / 60) * 9.42) * 4;
  for (let i = -62; i <= 62; i++) { rect(c, x + i, y - top(i), 1, top(i), Math.floor((i + 62) / 9) % 2 ? '#3c2738' : '#e8cfa4'); rect(c, x + i, y - top(i), 1, 2, '#f7e6c2'); }
  // The open front, lit from inside
  for (let i = -31; i <= 31; i++) { const tall = 34 * Math.sqrt(1 - (i / 33) ** 2) + 1; rect(c, x + i, y - tall, 1, tall, lit ? '#8a3f3a' : '#2b1c30'); rect(c, x + i, y - tall * 0.72, 1, tall * 0.72, lit ? '#c9693f' : '#3a2234'); }
  if (lit) glow(c, x, y - 15, 27, '255,214,130', 0.09);
  rect(c, x, y - 34, 1, 9, '#2b1c30'); rect(c, x - 3, y - 25, 7, 9, '#2b1c30'); rect(c, x - 2, y - 23, 5, 6, !lit ? '#5a4a50' : Math.sin(t * 6) > -0.6 ? '#ffe9a8' : '#ffc95e');
  for (const [dx, col] of [[-20, '#d9614c'], [-9, '#4f8f96'], [13, '#f0c25e']]) { disc(c, x + dx, y - 4, 7, col, 4); rect(c, x + dx - 4, y - 7, 6, 1, 'rgba(255,255,255,.35)'); }
  for (const k of [-1, 1]) { line(c, x + k * 60, y - 25, x + k * 80, y + 3, '#c9a578'); rect(c, x + k * 80, y + 1, 2, 5, '#5a382f'); line(c, x + k * 33, y, x + k * 27, y - 28, '#5a382f', 2); }
  for (let i = -58; i < 60; i += 8) if (Math.abs(i) > 32) rect(c, x + i, y - 8 + Math.sin(t * 2 + i), 4, 3, '#d9614c');
}

function camel(c, x, y, s, t) {
  const fur = '#c98f5a', dark = '#9a6640', q = (dx, dy, rx, ry, col = fur) => disc(c, x + dx * s, y + dy * s, rx * s, col, ry * s);
  const nod = Math.sin(t * 0.8) * 1.5, chew = Math.sin(t * 4) > 0.2 ? 1 : 0;
  disc(c, x, y + 1, 40 * s, 'rgba(50,22,40,.4)', 4 * s);
  q(0, -13, 29, 13); q(-3, -27, 12, 12); q(-25, -9, 8, 8, dark); q(17, -4, 14, 5, dark); q(-14, -3, 14, 4, dark);
  for (let i = 0; i < 11; i++) rect(c, x - 29 * s - i * 0.3 * s, y - (15 - i) * s, 2 * s, 2 * s, dark);
  // Saddle rug
  for (let i = -13; i < 11; i++) { const y0 = y - (27 + 11 * Math.sqrt(Math.max(0, 1 - ((i + 3) / 13) ** 2))) * s; rect(c, x + i * s, y0, s + 1, 27 * s, ['#b8453f', '#b8453f', '#f0c25e', '#3f7f86'][((i + 13) >> 1) % 4]); }
  for (let i = 0; i < 25; i++) { const k = i / 25; rect(c, x + (24 + k * 13 + Math.sin(k * 3.1) * 4) * s, y - (13 + i * 1.35) * s + nod * k, 8 * s, 3 * s, fur); }
  const hx = x + 43 * s, hy = y - 49 * s + nod;
  disc(c, hx, hy, 9 * s, fur, 6 * s); disc(c, hx + 8 * s, hy + 3 * s + chew, 6 * s, '#dba671', 4 * s); rect(c, hx - 6 * s, hy - 9 * s, 3 * s, 5 * s, dark);
  rect(c, hx + 1 * s, hy - 2 * s, 4 * s, 1, '#3a2230'); rect(c, hx + 11 * s, hy + 1 * s, 1, 1, '#3a2230'); rect(c, hx + 4 * s, hy - 5 * s, 2 * s, 13 * s, '#b8453f');
}

function sitter(c, x, y, t) {
  const nod = Math.sin(t * 3.9) > 0.4 ? 1 : 0;
  disc(c, x, y + 1, 22, 'rgba(50,22,40,.35)', 3);
  for (let i = 0; i < 27; i++) { const half = 7 + Math.sqrt(i) * 2.2; rect(c, x - half, y - 27 + i, half * 2, 1, i % 8 === 6 ? '#f0c25e' : '#3f7f86'); rect(c, x + half - 3, y - 27 + i, 3, 1, 'rgba(255,190,110,.45)'); }
  disc(c, x + 1, y - 33 + nod, 8, '#c78a62', 8); for (let i = 0; i < 11; i++) rect(c, x - 9, y - 41 + i + nod, i < 4 ? 18 : 10 - i * 0.4, 1, i === 4 ? '#2b1c30' : '#f3e2c2'); rect(c, x + 4, y - 33 + nod, 2, 1, '#2b1c30');
  line(c, x + 9, y - 14, x + 19, y - 13, '#c78a62', 3); rect(c, x + 19, y - 17, 6, 6, '#e8cfa4'); steam(c, x + 21, y - 18, 13, t, 0.4, 2);
}

function rug(c, x, y, t) {
  for (let i = 0; i < 9; i++) for (let k = -26; k < 26; k++) rect(c, x + k + i * 0.7, y - 5 + i, 1, 1, i === 0 || i === 8 ? '#f0c25e' : (Math.abs(k) + Math.abs(i - 4) * 2) % 12 < 4 ? '#f3d9a8' : '#a83e3e');
  disc(c, x - 3, y - 8, 7, '#d9a441', 6); rect(c, x - 6, y - 16, 7, 3, '#f5cf74'); rect(c, x - 3, y - 18, 1, 2, '#f5cf74'); line(c, x + 3, y - 7, x + 10, y - 13, '#d9a441', 2); line(c, x - 9, y - 12, x - 13, y - 6, '#d9a441', 2); rect(c, x - 7, y - 11, 2, 5, '#fff0b8');
  for (const dx of [14, 21]) { rect(c, x + dx, y - 6, 5, 6, '#c96a4a'); rect(c, x + dx, y - 6, 5, 1, '#fff0cc'); } steam(c, x + 11, y - 14, 15, t, 0.4, 2);
}

function fire(c, x, y, t, sparks, flick, big) {
  glow(c, x, y - 10, 46, '255,160,80', 0.07);
  for (let i = 0; i < 9; i++) disc(c, x - 20 + i * 5, y + 2 + Math.sin(i * 0.8) * 2, 3, i % 2 ? '#6b5560' : '#85696b', 2);
  line(c, x - 15, y, x + 10, y - 6, '#5a3630', 4); line(c, x + 14, y, x - 10, y - 6, '#6f443a', 4);
  for (const [half, tall, col] of [[12, 30 * big, '#e2562f'], [9, 23 * big, '#ff8f3c'], [5, 14 * big, '#ffd766']]) for (let i = 0; i < tall; i++) {
    const k = i / tall, wide = half * Math.sin(Math.PI * Math.min(1, (k * 0.72 + 0.28))) * (1 + 0.16 * Math.sin(i * 0.8 - t * 11));
    rect(c, x - wide + Math.sin(i * 0.32 - t * 7) * k * 4 + flick * k, y - 3 - i, wide * 2, 1, col);
  }
  for (const s of sparks) { const k = (t * s.v + s.p) % 1; rect(c, x + Math.sin(k * 7 + s.x) * (4 + k * 13), y - 18 - k * 58, 1, 1, `rgba(255,200,110,${1 - k})`); }
}
