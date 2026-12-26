import { R, disc, fillRidge, glow, layer, line, mirror, rect, ridge, rng, sky, stars } from './pixel.js';
import { playable, spot } from './play.js';

export default {
  id: 'lanterns',
  name: 'Lantern river',
  tags: 'thailand river festival night boat temple chiang mai water sky',
  accent: '#ffb454',
  sounds: { crickets: 0.45, lofi: 0.5, waves: 0.2 },
  create(w, h) {
    const water = R(h * 0.7);
    const r = rng(7);
    const above = layer(w, water, (c) => {
      sky(c, 0, 0, w, water, ['#0c1a2f', '#12304a', '#1e5163', '#4b7a75', '#b9925f'], 14);
      fillRidge(c, ridge(w, 40, 12, 15), water, '#1c4350');
      fillRidge(c, ridge(w, 20, 6, 28), water, '#123038');
      temple(c, R(w * 0.79), water);
      for (let i = 0; i < w / 9; i++) {
        const x = r() * w;
        if (Math.abs(x - w * 0.79) > 46) disc(c, x, water - 3 - r() * 5, 5 + r() * 9, '#0c232b', 4 + r() * 7);
      }
      rect(c, 0, water - 3, w, 3, '#0c232b');
      for (let i = 0; i < w / 26; i++) rect(c, r() * w, water - 5 - r() * 3, 2, 2, '#ffcf7d');
    });
    const twinkle = stars(w, water * 0.6, R(w / 5), 9);
    const lanterns = Array.from({ length: R(24 + w / 14) }, () => {
      const z = r();
      return { x: r() * (w + 40) - 20, p: r(), size: z < 0.5 ? 1 : z < 0.84 ? 2 : 3, sway: r() * 6.283, flick: r() * 9 };
    }).sort((a, b) => a.size - b.size);
    const floats = Array.from({ length: R(5 + w / 60) }, () => ({ x: r() * w, y: 0.25 + r() * 0.6, p: r() * 6.283 }));

    const scene = document.createElement('canvas');
    scene.width = w; scene.height = water;
    const s = scene.getContext('2d');

    let released = []; // Lanterns let go by clicking
    const boatY = water + (h - water) * 0.36;
    const spots = [
      spot([w * 0.79 - 12, water - 28], 48, 34, (fx) => fx.sparks(w * 0.79, water - 84, '#ffcf7d')),
      spot([w * 0.24, boatY - 12], 58, 18, (fx) => fx.say(w * 0.24 + 26, boatY - 26, 'HI!')),
    ];
    const anywhere = (fx, t, x, y) => { if (y < water) released = [...released, { x, y, born: t }].slice(-30); else fx.ripple(x, y); };

    return playable(spots, anywhere, (c, t) => {
      s.drawImage(above, 0, 0);
      twinkle(s, t);
      for (const l of lanterns) {
        const k = (l.p + t * 0.0075 * (0.6 + l.size * 0.4)) % 1;
        const y = water - 6 - k * (water + 24);
        const x = l.x + Math.sin(t * 0.35 + l.sway) * 7 + k * 26;
        lantern(s, x, y, l.size, Math.sin(t * 6 + l.flick) > 0, Math.min(1, k * 9));
      }
      released = released.filter((l) => l.y - (t - l.born) * 11 > -20);
      for (const l of released) lantern(s, l.x + Math.sin((t - l.born) * 0.7) * 6, l.y - (t - l.born) * 11, 3, Math.sin(t * 6 + l.x) > 0, Math.min(1, (t - l.born) * 3));
      c.drawImage(scene, 0, 0);
      rect(c, 0, water, w, h - water, '#0b2030');
      mirror(c, scene, water, h - water, t, { ripple: 3, alpha: 0.5, squash: 1.7 });
      for (let i = 0; i < 34; i++) {
        const y = water + 3 + ((i * 37) % (h - water));
        const x = (((i * 71 + t * (3 + (i % 4))) % (w + 40)) + w + 40) % (w + 40) - 20;
        rect(c, x, y, 6 + (i % 5) * 4, 1, 'rgba(190,226,220,.13)');
      }
      for (const f of floats) krathong(c, f.x + Math.sin(t * 0.2 + f.p) * 9, water + f.y * (h - water - 30) + Math.sin(t + f.p), t + f.p);
      boat(c, w * 0.24, water + (h - water) * 0.36 + Math.sin(t * 0.9) * 1.3, t);
    });
  },
};

function lantern(c, x, y, size, bright, alpha) {
  c.globalAlpha = alpha;
  const a = [3, 6, 10][size - 1], b = [4, 8, 13][size - 1];
  glow(c, x, y, a * 2.3, '255,160,70', 0.045);
  for (let i = 0; i < b; i++) {
    const half = (a / 2) * (0.72 + 0.28 * Math.sin((i / b) * Math.PI));
    const k = i / b;
    rect(c, x - half, y - b / 2 + i, half * 2, 1, k > 0.75 ? (bright ? '#fff0b8' : '#ffdf92') : k > 0.4 ? '#ffb454' : '#e98442');
  }
  if (size > 1) rect(c, x - 1, y + b / 2, 2, 1, '#fff6d8');
  c.globalAlpha = 1;
}

function temple(c, x, ground) {
  const dark = '#0a1d25', edge = '#a8773f';
  // Bell-shaped chedi with a thin spire
  for (let i = 0; i < 86; i++) {
    const half = i < 40 ? 0.5 + i * 0.075 : i < 64 ? 4 + ((i - 40) / 24) ** 0.6 * 12 : 17 + Math.floor((i - 64) / 6) * 4;
    rect(c, x - half, ground - 86 + i, half * 2 + 1, 1, dark);
    rect(c, x + half - 1, ground - 86 + i, 1, 1, edge);
  }
  // Hall with stacked roofs
  const hx = x - 44;
  for (const [dy, half, tall] of [[42, 15, 14], [31, 23, 13]]) {
    for (let i = 0; i < tall; i++) rect(c, hx - half * ((i + 1) / tall) ** 0.8, ground - dy + i, half * 2 * ((i + 1) / tall) ** 0.8, 1, dark);
    line(c, hx - half, ground - dy + tall - 1, hx - half - 3, ground - dy + tall - 5, dark);
    line(c, hx + half, ground - dy + tall - 1, hx + half + 3, ground - dy + tall - 5, dark);
  }
  rect(c, hx - 18, ground - 19, 36, 19, dark);
  for (let i = -14; i < 16; i += 7) rect(c, hx + i, ground - 13, 3, 9, '#f0a34c');
}

function krathong(c, x, y, t) {
  glow(c, x, y - 4, 13, '255,180,90', 0.05);
  rect(c, x - 5, y, 11, 2, '#4f7d4d'); rect(c, x - 4, y + 2, 9, 1, '#2c4c38');
  rect(c, x - 6, y - 1, 3, 1, '#d97a8a'); rect(c, x + 4, y - 1, 3, 1, '#d97a8a'); rect(c, x - 2, y - 1, 5, 1, '#f0c25e');
  rect(c, x, y - 4, 1, 3, '#f3e6c8'); rect(c, x, y - 6 - (Math.sin(t * 7) > 0 ? 1 : 0), 1, 2, '#ffe08a');
  for (let i = 0; i < 4; i++) rect(c, x - 1 + Math.sin(t * 2 + i) * 2, y + 5 + i * 2, 3, 1, `rgba(255,190,100,${0.36 - i * 0.08})`);
}

function boat(c, x, y, t) {
  const wood = '#2a1a18';
  for (let i = -58; i <= 58; i++) {
    const lift = (Math.abs(i) / 58) ** 3 * 17;
    rect(c, x + i, y - lift, 1, 8 - Math.abs(i) * 0.09, wood);
    rect(c, x + i, y - lift, 1, 1, '#7c5038');
  }
  rect(c, x + 55, y - 15, 3, 9, '#d97a8a'); rect(c, x + 56, y - 7, 1, 5, '#f0c25e');
  // Curved canopy
  for (const px of [-20, 12]) rect(c, x + px, y - 23, 2, 23, wood);
  for (let i = -25; i < 20; i++) rect(c, x + i, y - 27 + ((i + 3) / 22) ** 2 * 4, 1, 3, '#7a3d34');
  // Passenger
  disc(c, x + 26, y - 8, 6, '#3f6b66', 8); disc(c, x + 26, y - 19, 4, '#d99f78', 4);
  for (let i = 0; i < 5; i++) rect(c, x + 26 - i * 1.7, y - 26 + i, i * 3.4 + 1, 1, '#d9b27a');
  const sway = Math.sin(t * 1.4);
  line(c, x - 4, y - 24, x - 4 + sway, y - 17, wood);
  glow(c, x - 4 + sway, y - 13, 24, '255,180,90', 0.06);
  rect(c, x - 7 + sway, y - 17, 6, 8, '#ffcf7d'); rect(c, x - 7 + sway, y - 17, 6, 1, '#a8483c'); rect(c, x - 7 + sway, y - 10, 6, 1, '#a8483c');
}
