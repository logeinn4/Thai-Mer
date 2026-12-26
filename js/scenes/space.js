import { R, disc, glow, layer, line, rect, rng, sky, stars } from './pixel.js';
import { playable, spot } from './play.js';

export default {
  id: 'space',
  name: 'Moon camp',
  tags: 'moon astronaut cat planet stars rocket night galaxy',
  accent: '#9fd8ea',
  sounds: { lofi: 0.5, brown: 0.4 },
  create(w, h) {
    const r = rng(88);
    const ground = R(h * 0.76);
    const horizon = (x) => ground + ((x - w / 2) / w) ** 2 * 44;
    const back = layer(w, h, (c) => {
      sky(c, 0, 0, w, h, ['#080d18', '#0d1b2b', '#15323f', '#1d4650'], 12);
      dust(c, w, h);
      for (let i = 0; i < w * 0.9; i++) rect(c, r() * w, r() * h * 0.8, 1, 1, `rgba(255,244,224,${0.15 + r() * 0.35})`);
      planet(c, R(w * 0.83), R(h * 0.3), R(Math.min(30, w * 0.085)));
    });
    const moon = layer(w, h, (c) => {
      for (let x = 0; x < w; x++) {
        const y = R(horizon(x) + Math.sin(x * 0.07) * 1.5);
        rect(c, x, y, 1, h, '#8b9695'); rect(c, x, y, 1, 2, '#dbe0d2'); rect(c, x, y + 2, 1, 3, '#aab4ae');
        rect(c, x, y + 28 + Math.sin(x * 0.05) * 4, 1, h, '#78848a');
      }
      for (let i = 0; i < w / 17; i++) {
        const y = 14 + r() * (h - ground - 22), x = r() * w, s = 3 + (y / (h - ground)) * 12 * (0.5 + r());
        disc(c, x, horizon(x) + y, s, '#66737a', s * 0.32); disc(c, x + 1, horizon(x) + y + 1, s - 2, '#535f69', s * 0.22);
        rect(c, x - s * 0.7, horizon(x) + y + s * 0.34, s * 1.4, 1, '#c5ccc3');
      }
      for (let i = 0; i < w; i++) { const x = r() * w; rect(c, x, horizon(x) + 6 + r() * 70, 1, 1, r() < 0.5 ? '#a9b3ad' : '#65727a'); }
      base(c, R(w * 0.77), R(horizon(w * 0.77)) + 9);
      flag(c, R(w * 0.5), R(horizon(w * 0.5)) + 10);
    });
    const twinkle = stars(w, h * 0.7, R(w / 6), 12);
    let lit = true;
    const camp = [R(w * 0.25), R(horizon(w * 0.25)) + 20];
    const spots = [
      spot([w * 0.83, h * 0.3], Math.min(30, w * 0.085) * 1.6, Math.min(30, w * 0.085), (fx, t, x, y) => fx.sparks(x, y, '#f0c48a')),
      spot([w * 0.77, horizon(w * 0.77) - 5], 38, 17, () => (lit = !lit)),
      spot([w * 0.5 + 10, horizon(w * 0.5) - 8], 12, 18, (fx, t, x, y) => fx.sparks(x, y, '#9fd8ea')),
      spot([camp[0], camp[1] - 16], 26, 30, (fx) => fx.say(camp[0] - 3, camp[1] - 48, 'HELLO')),
      spot([camp[0] + 45, camp[1]], 12, 14, (fx) => fx.notes(camp[0] + 45, camp[1] - 12)),
      spot((t) => [camp[0] + 64 + Math.sin(t * 0.4) * 7, camp[1] - 50 + Math.sin(t * 0.7) * 6], 20, 18, (fx, t, x, y) => { fx.say(x, y - 10, 'MEOW'); fx.hearts(x, y - 8); }),
    ];
    const anywhere = (fx, t, x, y) => { if (y < horizon(x)) fx.star(x, y); else fx.bits(x, y, ['#dbe0d2', '#aab4ae', '#8b9695']); };

    return playable(spots, anywhere, (c, t) => {
      c.drawImage(back, 0, 0);
      twinkle(c, t);
      const shoot = t % 9;
      if (shoot < 0.8) for (let i = 0; i < 16; i++) rect(c, w * 0.15 + shoot * w * 0.5 - i * 2, h * 0.09 + shoot * h * 0.2 - i * 0.8, 2, 1, `rgba(255,250,230,${0.9 - i * 0.055})`);
      satellite(c, ((t * 5) % (w + 80)) - 40, h * 0.17 + Math.sin(t * 0.2) * 6, t);
      c.drawImage(moon, 0, 0);
      const bx = R(w * 0.77), by = R(horizon(w * 0.77)) + 9;
      if (lit) glow(c, bx - 10, by - 14, 40, '255,205,130', 0.05);
      for (const [dx, k] of [[-25, 0], [-9, 2], [7, 4]]) rect(c, bx + dx, by - 17, 8, 7, !lit ? '#3a4d5a' : Math.sin(t * 0.7 + k) > -0.8 ? '#ffd58a' : '#c9975a');
      if (t % 2 < 1) { glow(c, bx + 24, by - 52, 8, '255,110,90', 0.1); rect(c, bx + 23, by - 53, 3, 3, '#ff7a62'); }
      const ax = R(w * 0.25), ay = R(horizon(w * 0.25)) + 20;
      camper(c, ax, ay, t);
      spaceCat(c, ax + 62 + Math.sin(t * 0.4) * 7, ay - 50 + Math.sin(t * 0.7) * 6, ax + 21, ay - 12, t);
    });
  },
};

// A warm band of dust across the sky, dithered like everything else.
function dust(c, w, h) {
  for (let y = 0; y < h * 0.8; y += 2) for (let x = 0; x < w; x += 2) {
    const d = y - h * 0.44 + (x / w - 0.5) * h * 0.42 + Math.sin(x * 0.03) * 11 + Math.sin(x * 0.071 + y * 0.05) * 8;
    const v = Math.exp(-((d / (h * 0.13)) ** 2)) * (0.7 + 0.3 * Math.sin(x * 0.05 + 2) * Math.sin(y * 0.08));
    const step = ((x / 2) % 2) * 0.12 + ((y / 2) % 2) * 0.06;
    if (v > 0.3 + step) rect(c, x, y, 2, 2, v > 0.72 + step ? 'rgba(236,160,124,.24)' : 'rgba(196,112,112,.14)');
  }
}

function planet(c, x, y, s) {
  glow(c, x, y, s * 1.9, '240,180,120', 0.04);
  const ring = (front) => {
    for (let a = 0; a < Math.PI; a += 0.012) for (let k = 0; k < 3; k++) {
      const px = Math.cos(a) * s * (1.55 + k * 0.17), py = Math.sin(a) * s * (0.36 + k * 0.05) * (front ? 1 : -1);
      rect(c, x + px, y + py + px * -0.22, 2, 1, ['#e9cf9c', '#b98a63', '#f3e3bd'][k]);
    }
  };
  ring(false);
  for (let i = -s; i <= s; i++) {
    const half = R(Math.sqrt(1 - (i / (s + 0.5)) ** 2) * s);
    const band = ['#e8a86d', '#d98a57', '#f0c48a', '#c87650'][Math.abs(Math.floor((i + Math.sin(i) * 1.5) / 5)) % 4];
    rect(c, x - half, y + i, half * 2 + 1, 1, band);
    rect(c, x + half * 0.35, y + i, half * 0.65 + 1, 1, 'rgba(40,24,40,.3)');
  }
  ring(true);
}

function base(c, x, y) {
  disc(c, x, y + 3, 48, 'rgba(50,60,70,.4)', 4);
  for (let i = 0; i < 29; i++) { const half = Math.sqrt(1 - ((29 - i) / 29.5) ** 2) * 36; rect(c, x - half, y - 28 + i, half * 2, 1, i % 9 === 8 ? '#a9aea2' : '#e9e6d6'); rect(c, x + half * 0.4, y - 28 + i, half * 0.6, 1, 'rgba(60,70,85,.22)'); }
  rect(c, x - 36, y - 5, 72, 6, '#c9694e'); rect(c, x + 19, y - 15, 13, 16, '#4d6470'); rect(c, x + 21, y - 13, 9, 14, '#2e414d');
  line(c, x + 24, y - 22, x + 24, y - 51, '#c5ccc3'); line(c, x + 18, y - 40, x + 30, y - 44, '#c5ccc3');
  rect(c, x - 62, y - 3, 2, 4, '#66737a'); for (let i = 0; i < 9; i++) rect(c, x - 74 + i, y - 12 + i, 17, 1, i % 3 ? '#35627c' : '#6fa3b8');
}

function flag(c, x, y) {
  rect(c, x, y - 32, 1, 33, '#e9e6d6'); rect(c, x + 1, y - 32, 19, 12, '#3f7f86'); disc(c, x + 10, y - 26, 4, '#f3e3bd'); disc(c, x + 12, y - 27, 3, '#3f7f86');
}

function satellite(c, x, y, t) {
  rect(c, x - 3, y - 3, 7, 7, '#d8d5c5'); rect(c, x - 14, y - 2, 10, 5, '#4a7f9c'); rect(c, x + 5, y - 2, 10, 5, '#4a7f9c');
  rect(c, x - 10, y - 2, 1, 5, '#23465c'); rect(c, x + 9, y - 2, 1, 5, '#23465c'); if (t % 1.5 < 0.3) rect(c, x, y - 5, 1, 1, '#ff7a62');
}

function camper(c, x, y, t) {
  const nod = Math.sin(t * 3.9) > 0.35 ? 1 : 0, white = '#ece9da', shade = '#b8beb6';
  disc(c, x + 8, y + 13, 42, 'rgba(50,60,70,.4)', 4);
  // Folding chair
  line(c, x - 19, y - 24, x - 10, y + 2, '#c9694e', 4); line(c, x - 10, y + 2, x + 15, y + 1, '#c9694e', 4);
  line(c, x - 14, y + 13, x + 10, y + 3, '#4d6470', 2); line(c, x + 12, y + 13, x - 9, y + 4, '#4d6470', 2);
  // Suit
  rect(c, x - 23, y - 22, 8, 21, shade); disc(c, x - 7, y - 9, 12, white, 12); rect(c, x - 11, y - 11, 10, 7, '#7d9aa0'); rect(c, x - 9, y - 9, 2, 2, '#ff7a62'); rect(c, x - 5, y - 9, 2, 2, '#f0c25e');
  line(c, x - 4, y, x + 18, y - 2, white, 8); line(c, x + 20, y - 1, x + 23, y + 9, white, 7); rect(c, x + 19, y + 8, 14, 5, shade);
  line(c, x - 2, y - 12, x + 12, y - 9, white, 6); disc(c, x + 15, y - 9, 4, '#c9694e', 3);
  // Helmet with headphones over it
  disc(c, x - 5, y - 31 + nod, 14, white, 13); disc(c, x - 1, y - 31 + nod, 10, '#1b3343', 9); rect(c, x - 5, y - 37 + nod, 7, 2, '#9fd8ea'); rect(c, x - 7, y - 34 + nod, 2, 3, '#9fd8ea');
  for (let a = Math.PI; a < Math.PI * 2; a += 0.06) rect(c, x - 5 + Math.cos(a) * 15, y - 32 + nod + Math.sin(a) * 15, 2, 2, '#c9694e');
  rect(c, x - 21, y - 36 + nod, 5, 11, '#e28a68');
  // Radio on a crate
  rect(c, x + 34, y + 2, 20, 11, '#8a6a4c'); rect(c, x + 34, y + 2, 20, 1, '#b89468'); rect(c, x + 35, y - 7, 18, 9, '#3f7f86'); disc(c, x + 40, y - 3, 3, '#1b3343'); rect(c, x + 46, y - 5, 5, 2, t % 1.6 < 0.8 ? '#ffd58a' : '#a97b4b'); line(c, x + 51, y - 7, x + 56, y - 18, '#c5ccc3');
  const n = (t * 0.45) % 1; rect(c, x + 40 + n * 7, y - 12 - n * 17, 2, 2, `rgba(255,240,205,${1 - n})`); rect(c, x + 41 + n * 7, y - 16 - n * 17, 1, 5, `rgba(255,240,205,${1 - n})`);
}

function spaceCat(c, x, y, tx, ty, t) {
  for (let i = 0; i <= 26; i++) { const k = i / 26; rect(c, tx + (x - tx) * k, ty + (y - ty) * k + Math.sin(k * 3.14) * 13 + Math.sin(k * 7 + t) * 2, 2, 1, '#e8c98f'); }
  const kick = Math.sin(t * 2) * 1.5, fur = '#e39a56';
  for (let i = 0; i < 11; i++) rect(c, x - 10 - i, y + 4 + Math.sin(i * 0.45 + t * 2) * 2, 2, 2, fur);
  disc(c, x, y + 4, 11, '#ece9da', 7); rect(c, x - 5, y - 2, 6, 3, '#c9694e');
  rect(c, x - 8, y + 9 + kick, 4, 5, '#ece9da'); rect(c, x + 5, y + 9 - kick, 4, 5, '#ece9da');
  for (const ex of [6, 14]) for (let i = 0; i < 4; i++) rect(c, x + ex + i * 0.5, y - 11 - i, 4 - i, 1, fur);
  disc(c, x + 11, y - 5, 7, fur, 6); disc(c, x + 13, y - 3, 3, '#fbe6c4', 2);
  if (t % 4 > 0.2) { rect(c, x + 9, y - 7, 1, 2, '#2b2023'); rect(c, x + 14, y - 7, 1, 2, '#2b2023'); } else { rect(c, x + 8, y - 6, 3, 1, '#2b2023'); rect(c, x + 13, y - 6, 3, 1, '#2b2023'); }
  disc(c, x + 11, y - 6, 11, 'rgba(170,220,235,.2)', 11); rect(c, x + 5, y - 14, 5, 1, 'rgba(255,255,255,.8)'); rect(c, x + 3, y - 12, 1, 3, 'rgba(255,255,255,.8)');
}
