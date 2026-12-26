import { R, cable, disc, glow, layer, letters, line, mirror, rain, rect, rng, sky, steam } from './pixel.js';

export default {
  id: 'soi',
  name: 'Noodle street',
  accent: '#ff8f6b',
  sounds: { rain: 0.65, thunder: 0.35, lofi: 0.45 },
  create(w, h) {
    const road = R(h * 0.75);
    const r = rng(31);
    const litWindows = [];
    const street = layer(w, road, (c) => {
      sky(c, 0, 0, w, road, ['#101a28', '#1a2f3c', '#345056'], 9);
      // Distant towers
      for (let x = 0; x < w; ) {
        const bw = 18 + R(r() * 22), bh = road * (0.55 + r() * 0.3);
        rect(c, x, road - bh, bw, bh, '#1b303b');
        for (let i = 0; i < 12; i++) if (r() < 0.45) rect(c, x + 3 + r() * (bw - 6), road - bh + 5 + r() * bh * 0.5, 1, 2, '#6b8a83');
        x += bw + R(r() * 14);
      }
      // Shophouses
      const walls = ['#3b4a48', '#54403a', '#2f4650', '#4d4a3c', '#403a42'];
      for (let x = -10, i = 0; x < w; i++) {
        const bw = 50 + R(r() * 14), bh = R(road * (0.44 + r() * 0.15)), top = road - bh;
        rect(c, x, top, bw, bh, walls[i % walls.length]);
        rect(c, x, top, bw, 3, 'rgba(255,240,215,.14)'); rect(c, x + bw - 1, top, 1, bh, 'rgba(0,0,0,.3)');
        for (let y = top + 9; y < road - 50; y += 21) {
          for (let k = 0; k < 3; k++) {
            const wx = x + 6 + k * ((bw - 8) / 3), lit = r() < 0.3;
            rect(c, wx, y, 10, 12, '#1a2226'); rect(c, wx + 1, y + 1, 8, 10, lit ? '#e0a45c' : '#25363c');
            rect(c, wx + 4, y + 1, 1, 10, '#1a2226');
            if (lit) litWindows.push([wx + 1, y + 1]);
          }
          rect(c, x + 3, y + 14, bw - 6, 1, 'rgba(0,0,0,.35)');
          if (r() < 0.5) { rect(c, x + bw - 17, y + 6, 9, 7, '#7c8a86'); rect(c, x + bw - 15, y + 8, 5, 3, '#4b5856'); }
        }
        // Shutter and awning at street level
        rect(c, x + 4, road - 29, bw - 8, 29, '#26302f');
        for (let y = road - 28; y < road; y += 3) rect(c, x + 4, y, bw - 8, 1, '#323e3c');
        for (let k = 0; k < bw; k++) rect(c, x + k, road - 37, 1, 8 + (k % 6 < 3 ? 1 : 0), k % 12 < 6 ? ['#8d3f38', '#3f6b66'][i % 2] : '#c9b48c');
        x += bw;
      }
      rect(c, 0, road - 3, w, 3, '#59625c');
    });
    const cart = R(w * 0.7), tuk = R(w * 0.2);
    const scene = document.createElement('canvas');
    scene.width = w; scene.height = road;
    const s = scene.getContext('2d');
    const far = rain([0, 0, w, road], R(w * 0.28), 4, { color: 'rgba(170,205,215,.2)', length: 6 });
    const near = rain([0, 0, w, h], R(w * 0.16), 8, { color: 'rgba(205,230,235,.32)', length: 11 });
    const splashes = Array.from({ length: R(w / 11) }, () => [r() * w, road + 4 + r() * (h - road - 6), r()]);

    return (c, t) => {
      s.drawImage(street, 0, 0);
      const buzz = Math.sin(t * 23) * Math.sin(t * 3.1) < 0.82;
      sign(s, w * 0.335, road - 74, buzz);
      bowlSign(s, cart + 2, road - 100, t);
      wires(s, w, road);
      far(s, t);
      stall(s, cart, road, t);
      tuktuk(s, tuk, road, t);
      c.drawImage(scene, 0, 0);

      rect(c, 0, road, w, h - road, '#141f26');
      mirror(c, scene, road, h - road, t, { ripple: 2, alpha: 0.42, squash: 1.5 });
      for (let i = 0; i < 9; i++) rect(c, (i * 97) % w, road + 8 + ((i * 23) % (h - road - 10)), 34 + (i % 3) * 16, 1, 'rgba(8,14,18,.35)');
      for (const [x, y, p] of splashes) {
        const k = (t * 1.6 + p * 7) % 1;
        if (k < 0.5) { rect(c, x - k * 7, y, 2, 1, `rgba(215,235,235,${0.5 - k})`); rect(c, x + k * 7, y, 2, 1, `rgba(215,235,235,${0.5 - k})`); }
      }
      near(c, t);
      const strike = t % 34;
      if (strike < 0.1 || (strike > 0.22 && strike < 0.32)) rect(c, 0, 0, w, road * 0.5, 'rgba(200,225,235,.09)');
    };
  },
};

function wires(c, w, road) {
  const top = road * 0.4;
  for (const x of [w * 0.06, w * 0.55]) {
    rect(c, x, top - 14, 4, road - top + 14, '#10181b'); rect(c, x - 9, top - 9, 22, 2, '#10181b'); rect(c, x - 7, top - 1, 18, 2, '#10181b');
    disc(c, x + 7, top + 9, 4, '#10181b', 5);
  }
  for (let i = 0; i < 7; i++) {
    cable(c, w * 0.06, top - 8 + i * 2, w * 0.55, top - 8 + i * 2, 8 + i * 2.4, '#10181b');
    cable(c, w * 0.55, top - 8 + i * 2, w * 1.05, top - 14 + i * 3, 7 + i * 2, '#10181b');
    cable(c, -w * 0.3, top - 12 + i * 2, w * 0.06, top - 8 + i * 2, 6 + i * 2, '#10181b');
  }
}

function sign(c, x, y, on) {
  rect(c, x, y, 38, 17, '#161e22');
  if (on) glow(c, x + 18, y + 8, 30, '90,220,200', 0.05);
  letters(c, 'OPEN', x + 3, y + 4, on ? '#86f0dc' : '#2f5c58', 2);
}

function bowlSign(c, x, y, t) {
  const on = Math.sin(t * 0.9) > -0.93;
  const pink = on ? '#ff8f6b' : '#6b3f38', gold = on ? '#ffd98c' : '#6b5a3c';
  rect(c, x - 21, y - 20, 42, 38, '#161e22');
  if (on) glow(c, x, y, 42, '255,130,95', 0.05);
  for (let i = 0; i < 9; i++) { const half = Math.sqrt(1 - (i / 9.5) ** 2) * 14; rect(c, x - half, y + 2 + i, 2, 1, pink); rect(c, x + half - 1, y + 2 + i, 2, 1, pink); }
  rect(c, x - 15, y + 1, 31, 2, pink); rect(c, x - 6, y + 11, 13, 2, pink);
  line(c, x + 3, y, x + 14, y - 14, gold); line(c, x + 7, y, x + 17, y - 11, gold);
  const phase = Math.floor(t * 2) % 3;
  for (let i = 0; i < 3; i++) for (let k = 0; k < 7; k++) rect(c, x - 10 + i * 5 + (k % 4 < 2 ? 0 : 1), y - 3 - k, 1, 1, i === phase ? '#fff0cf' : gold);
}

function stall(c, x, ground, t) {
  glow(c, x, ground - 34, 84, '255,190,105', 0.05);
  // Umbrella roof and frame
  for (const px of [-33, 31]) rect(c, x + px, ground - 58, 2, 50, '#6e7a74');
  for (let k = -41; k < 42; k++) rect(c, x + k, ground - 65 + Math.abs(k) * 0.1, 1, 9 + ((k + 42) % 8 < 4 ? 2 : 0), (k + 42) % 16 < 8 ? '#d9614c' : '#f3e2bd');
  // Vendor
  const stir = Math.sin(t * 2.4) * 3;
  disc(c, x + 12, ground - 27, 8, '#e9dcc3', 12); disc(c, x + 12, ground - 43, 5, '#d99f78', 6); disc(c, x + 12, ground - 48, 6, '#2b2023', 3);
  rect(c, x + 8, ground - 33, 9, 14, '#3f6b66'); line(c, x + 6, ground - 33, x - 6 + stir, ground - 29, '#d99f78', 3); line(c, x - 6 + stir, ground - 38, x - 8 + stir, ground - 25, '#c8ccc2');
  // Cart, pot and bowls
  rect(c, x - 34, ground - 25, 67, 19, '#a8b0a6'); rect(c, x - 34, ground - 25, 67, 2, '#e3e6da'); rect(c, x - 34, ground - 13, 67, 2, '#c4634a');
  rect(c, x - 30, ground - 21, 25, 6, '#d9614c'); rect(c, x - 16, ground - 33, 18, 9, '#8b948d'); rect(c, x - 17, ground - 34, 20, 2, '#d5dad0');
  for (let i = 0; i < 3; i++) rect(c, x + 20, ground - 28 - i * 3, 9 - i, 2, i % 2 ? '#e9dcc3' : '#7fb0a6');
  for (const px of [-22, 21]) { disc(c, x + px, ground - 5, 5, '#1d2324'); disc(c, x + px, ground - 5, 2, '#7c8a86'); }
  steam(c, x - 7, ground - 35, 38, t, 0.42, 6); steam(c, x - 11, ground - 35, 29, t + 4, 0.3, 5);
  // Bulbs
  [-24, 0, 24].forEach((px, i) => {
    const sway = Math.sin(t * 1.2 + i) * 1.3;
    line(c, x + px, ground - 57, x + px + sway, ground - 51, '#2b2023'); glow(c, x + px + sway, ground - 49, 13, '255,215,130', 0.07); disc(c, x + px + sway, ground - 49, 2, '#fff0b8');
  });
  // Customer on a plastic stool
  const eat = Math.sin(t * 1.7) > 0.4 ? 1 : 0;
  rect(c, x - 53, ground - 12, 12, 2, '#d9614c'); rect(c, x - 52, ground - 10, 2, 10, '#b84c3b'); rect(c, x - 43, ground - 10, 2, 10, '#b84c3b');
  disc(c, x - 47, ground - 21, 7, '#e0a45c', 10); disc(c, x - 45, ground - 36 + eat, 5, '#d99f78', 5); disc(c, x - 47, ground - 38 + eat, 6, '#2b2023', 5);
  line(c, x - 45, ground - 24, x - 35, ground - 27 - eat * 3, '#d99f78', 2); line(c, x - 45, ground - 12, x - 38, ground - 2, '#2f4650', 4);
}

function tuktuk(c, x, ground, t) {
  const y = ground + (Math.sin(t * 17) > 0.6 ? -1 : 0);
  rect(c, x - 32, y - 45, 58, 5, '#3f8587'); rect(c, x - 30, y - 47, 54, 2, '#6db3a8');
  for (const px of [-30, -6, 20]) rect(c, x + px, y - 41, 2, 24, '#c9b48c');
  rect(c, x - 32, y - 21, 58, 13, '#2c6a72'); rect(c, x - 32, y - 21, 58, 2, '#f0c25e'); rect(c, x - 27, y - 32, 19, 12, '#a8483c'); rect(c, x - 27, y - 32, 3, 12, '#c4634a');
  for (let i = 0; i < 12; i++) rect(c, x + 26 + i * 0.7, y - 21 + i, 6 - i * 0.3, 1, '#2c6a72');
  for (const px of [-21, 26]) { disc(c, x + px, ground - 6, 7, '#101719'); disc(c, x + px, ground - 6, 3, '#8b948d'); }
  disc(c, x + 32, y - 17, 3, '#fff0b8');
  for (let i = 0; i < 28; i++) rect(c, x + 35 + i, y - 17 - i * 0.16, 1, 2 + i * 0.6, `rgba(255,236,170,${0.24 - i * 0.008})`);
  rect(c, x - 34, y - 17, 2, 4, '#ff6b57');
  ['#ff8f6b', '#86f0dc', '#ffd98c', '#ff8f6b', '#86f0dc', '#ffd98c'].forEach((color, i) => { if (Math.floor(t * 2 + i) % 3) rect(c, x - 28 + i * 9, y - 40, 2, 2, color); });
}
