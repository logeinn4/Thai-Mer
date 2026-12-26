import { R, disc, fillRidge, glow, layer, line, pine, rect, ridge, rng, sky, stars } from './pixel.js';
import { playable, spot } from './play.js';

export default {
  id: 'cabin',
  name: 'Snow cabin',
  tags: 'winter snow christmas aurora northern lights fox fireplace mountain',
  accent: '#8fe0c0',
  sounds: { fire: 0.6, wind: 0.4, lofi: 0.4 },
  create(w, h) {
    const ground = R(h * 0.74);
    const r = rng(23);
    const hut = R(w * 0.7);
    const heavens = layer(w, ground, (c) => sky(c, 0, 0, w, ground, ['#0a1626', '#10293c', '#1d4a58', '#5b8388'], 13));
    const land = layer(w, h, (c) => {
      const peaks = ridge(w, 70, 21, 4, 7);
      fillRidge(c, peaks, ground, '#2c5160');
      peaks.forEach((p, x) => { if (p > 66) rect(c, x, ground - p, 1, (p - 63) * (0.55 + 0.25 * Math.sin(x * 0.23) + 0.2 * Math.sin(x * 0.71)), '#a9c9cb'); });
      fillRidge(c, ridge(w, 34, 7, 14), ground, '#1c3d49');
      for (let i = 0; i < w / 7; i++) pine(c, r() * w, ground + 2, 22 + R(r() * 18), '#15313b');
      const drift = ridge(w, h - ground + 5, 4, 40, 3);
      fillRidge(c, drift, h, '#a9c7cc');
      drift.forEach((d, x) => { rect(c, x, h - d, 1, 3, '#e4f0ec'); rect(c, x, h - d + 24 + 5 * Math.sin(x * 0.02), 1, h, '#8fb3bc'); });
      for (let i = 0; i < w / 5; i++) rect(c, r() * w, ground + 6 + r() * (h - ground), 2 + r() * 5, 1, 'rgba(240,250,248,.4)');
      for (const [k, tall] of [[0.04, 84], [0.13, 62], [0.94, 92], [0.87, 58], [0.36, 40]]) pine(c, R(w * k), ground + 12 + tall * 0.1, tall, '#12313a', '#cfe3e2');
      house(c, hut, ground + 14);
    });
    const twinkle = stars(w, ground * 0.7, R(w / 4), 66);
    const flakes = Array.from({ length: R((w * h) / 620) }, () => {
      const z = r();
      return { x: r() * w, y: r() * h, z, p: r() * 6.283 };
    });

    let lit = true;
    const spots = [
      spot([hut, ground - 10], 38, 26, () => (lit = !lit)),
      spot([hut + 23, ground - 48], 9, 10, (fx) => fx.puff(hut + 23, ground - 56)),
      spot([w * 0.27 - 4, ground + 9], 20, 17, (fx) => { fx.say(w * 0.27 + 5, ground - 8, 'YIP!'); fx.hearts(w * 0.27 + 5, ground - 4); }),
    ];
    const anywhere = (fx, t, x, y) => { if (y < ground) fx.star(x, y); else fx.bits(x, y, ['#ffffff', '#e4f0ec', '#cfe3e2'], 20); };

    return playable(spots, anywhere, (c, t) => {
      c.drawImage(heavens, 0, 0);
      twinkle(c, t);
      // Aurora: thin curtains that brighten and drift
      for (let x = 0; x < w; x += 2) {
        for (const [base, freq, speed, rgb, p] of [[0.3, 0.013, 0.17, '110,235,180', 0], [0.2, 0.019, -0.12, '110,200,215', 2]]) {
          const y = ground * base + Math.sin(x * freq + t * speed + p) * 15 + Math.sin(x * freq * 2.7 - t * speed) * 6;
          const a = 0.2 * (0.55 + 0.45 * Math.sin(x * 0.045 + t * 0.6 + p)) * (0.7 + 0.3 * Math.sin(x * 0.4 + t));
          for (let i = 0; i < 4; i++) rect(c, x, y - i * 9, 2, 9, `rgba(${rgb},${a * (1 - i * 0.23)})`);
        }
      }
      c.drawImage(land, 0, 0);

      const y = ground + 14;
      const fire = 0.5 + 0.3 * Math.sin(t * 7) * Math.sin(t * 3.3) + 0.2 * Math.sin(t * 13);
      if (lit) glow(c, hut - 9, y - 14, 52, '255,180,90', 0.045 + fire * 0.015);
      for (const wx of [-26, 15]) {
        rect(c, hut + wx, y - 22, 13, 12, !lit ? '#2a3d49' : fire > 0.5 ? '#ffd07a' : '#ffc267');
        rect(c, hut + wx + 6, y - 22, 1, 12, '#4a2d27'); rect(c, hut + wx, y - 17, 13, 1, '#4a2d27');
        if (lit) for (let i = 0; i < 12; i++) rect(c, hut + wx - 2 - i * 0.7, y + 3 + i, 17 + i * 1.4, 1, `rgba(255,200,115,${0.36 - i * 0.028})`);
      }
      for (let i = 0; i < 16; i++) {
        const k = (i / 16 + t * 0.07) % 1;
        disc(c, hut + 23 + k * 26 + Math.sin(k * 9 + t * 0.5) * 4, y - 68 - k * 54, 2 + k * 6, `rgba(205,222,222,${0.2 * (1 - k)})`);
      }
      fox(c, R(w * 0.27), ground + 21, t);

      for (const f of flakes) {
        const fy = (f.y + t * (9 + f.z * 22)) % h;
        const fx = (((f.x + Math.sin(t * 0.6 + f.p) * 8 - t * (3 + f.z * 7)) % w) + w) % w;
        const size = f.z > 0.9 ? 2 : 1;
        rect(c, fx, fy, size, size, `rgba(244,252,250,${0.35 + f.z * 0.5})`);
      }
    });
  },
};

function house(c, x, y) {
  rect(c, x - 36, y - 32, 72, 34, '#6d4433');
  for (let i = 0; i < 34; i += 5) { rect(c, x - 36, y - 32 + i, 72, 1, '#8a5940'); rect(c, x - 36, y - 28 + i, 72, 1, '#54332a'); }
  rect(c, x + 19, y - 66, 9, 22, '#7c6a62'); rect(c, x + 18, y - 68, 11, 4, '#e4f0ec');
  for (let i = 0; i < 28; i++) { rect(c, x - 14 - i * 1.15, y - 58 + i, 28 + i * 2.3, 1, i > 25 ? '#a9c7cc' : '#e4f0ec'); }
  for (const i of [-38, -25, -9, 6, 20, 36]) rect(c, x + i, y - 30, 2, 3 + Math.abs(i % 4), '#d5ebeb');
  rect(c, x - 7, y - 23, 15, 25, '#3f6b66'); rect(c, x + 4, y - 11, 2, 2, '#f0c25e'); disc(c, x, y - 17, 3, '#4f7d4d'); rect(c, x, y - 15, 1, 2, '#d9614c');
  rect(c, x - 11, y + 1, 23, 3, '#cfe3e2');
}

function fox(c, x, y, t) {
  disc(c, x + 2, y + 1, 17, 'rgba(60,96,108,.35)', 2);
  const flick = Math.sin(t * 1.2) * 2;
  for (let i = 0; i < 17; i++) disc(c, x - 8 - i * 0.8, y - 3 - Math.sin(i * 0.16) * 8 - (i / 17) * flick, 3.2 - Math.abs(i - 10) * 0.12, i > 12 ? '#f7ecd8' : '#cf6f3c', 3);
  disc(c, x, y - 8, 8, '#d97d45', 8); disc(c, x + 4, y - 6, 4, '#f7ecd8', 6);
  disc(c, x + 5, y - 20, 7, '#d97d45', 5); disc(c, x + 9, y - 18, 4, '#f7ecd8', 2); rect(c, x + 13, y - 19, 2, 2, '#2b2023');
  const ear = t % 4.1 < 0.2 ? 1 : 0;
  for (const [ex, d] of [[-1, 0], [6, ear]]) for (let i = 0; i < 5; i++) rect(c, x + ex + i * 0.5, y - 25 - i + d, 5 - i, 1, '#7a3b28');
  if (t % 3.7 > 0.16) rect(c, x + 6, y - 21, 1, 2, '#2b2023'); else rect(c, x + 5, y - 20, 3, 1, '#2b2023');
  rect(c, x - 3, y - 1, 3, 2, '#5a3226'); rect(c, x + 5, y - 1, 3, 2, '#5a3226');
}
