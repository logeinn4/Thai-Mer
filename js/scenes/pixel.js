// Drawing helpers. Everything snaps to whole pixels on a small canvas that is
// scaled up with hard edges, which is what gives the scenes their look.
export const R = Math.round;

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function layer(w, h, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, R(w));
  canvas.height = Math.max(1, R(h));
  paint(canvas.getContext('2d'), canvas.width, canvas.height);
  return canvas;
}

export function rect(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(R(x), R(y), R(w), R(h));
}

export function disc(c, cx, cy, rx, color, ry = rx) {
  c.fillStyle = color;
  const x = R(cx), y = R(cy);
  ry = Math.max(1, R(ry));
  for (let i = -ry; i <= ry; i++) {
    const half = R(rx * Math.sqrt(1 - (i / (ry + 0.5)) ** 2));
    c.fillRect(x - half, y + i, half * 2 + 1, 1);
  }
}

export function line(c, x0, y0, x1, y1, color, size = 1) {
  c.fillStyle = color;
  const n = Math.max(1, Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0)));
  for (let i = 0; i <= n; i++) c.fillRect(R(x0 + ((x1 - x0) * i) / n), R(y0 + ((y1 - y0) * i) / n), size, size);
}

/** A hanging cable: a parabola that dips `sag` pixels below its ends. */
export function cable(c, x0, y0, x1, y1, sag, color) {
  c.fillStyle = color;
  let last = R(y0);
  for (let x = R(x0); x <= x1; x++) {
    const k = (x - x0) / (x1 - x0);
    const y = R(y0 + (y1 - y0) * k + sag * 4 * k * (1 - k));
    c.fillRect(x, Math.min(last, y), 1, Math.max(1, Math.abs(y - last)));
    last = y;
  }
}

/** Soft light built from a few flat rings. `rgb` is "r,g,b". */
export function glow(c, x, y, radius, rgb, alpha = 0.08) {
  const rings = radius > 28 ? 12 : 4;
  for (let i = rings; i > 0; i--) disc(c, x, y, R((radius * i) / rings), `rgba(${rgb},${(alpha * 4) / rings})`);
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** A vertical gradient drawn with few colours and an ordered dither. */
export function sky(c, x, y, w, h, stops, bands = 12) {
  x = R(x); y = R(y); w = R(w); h = R(h);
  const rgb = stops.map(channels);
  const palette = Array.from({ length: bands }, (_, i) => {
    const p = (i / (bands - 1)) * (rgb.length - 1);
    const k = Math.min(rgb.length - 2, Math.floor(p));
    return rgb[k].map((v, j) => R(v + (rgb[k + 1][j] - v) * (p - k)));
  });
  const image = c.createImageData(w, h);
  for (let j = 0; j < h; j++) {
    const p = (j / h) * (bands - 1);
    for (let i = 0; i < w; i++) {
      const color = palette[Math.min(bands - 1, Math.floor(p + BAYER[(j % 4) * 4 + (i % 4)]))];
      image.data.set([...color, 255], (j * w + i) * 4);
    }
  }
  c.putImageData(image, x, y);
}

/** Heights for a mountain line that joins up with itself after `n` pixels. */
export function ridge(n, base, amp, seed, detail = 5) {
  const r = rng(seed);
  const parts = Array.from({ length: detail }, (_, i) => [i + 1 + Math.floor(r() * 2), r() * 6.283, 1 / (i + 1.4)]);
  return Array.from({ length: n }, (_, x) =>
    base + amp * parts.reduce((sum, [f, p, a]) => sum + a * Math.sin((x / n) * 6.283 * f + p), 0));
}

export function fillRidge(c, heights, bottom, color, top = 0) {
  c.fillStyle = color;
  heights.forEach((height, x) => c.fillRect(x, R(bottom - height) + top, 1, R(height)));
}

export function pine(c, x, ground, height, color, snow) {
  for (let i = 0; i < height; i++) {
    const half = R(((i % 7) / 7 + i / height) * height * 0.19);
    rect(c, x - half, ground - height + i, half * 2 + 1, 1, color);
    if (snow && i % 7 === 6) rect(c, x - half, ground - height + i, R(half * 1.1), 1, snow);
  }
  rect(c, x - 1, ground, 2, 3, color);
}

export function stars(w, h, count, seed) {
  const r = rng(seed);
  const list = Array.from({ length: count }, () => ({ x: r() * w, y: r() ** 1.4 * h, p: r() * 6.283, s: 0.4 + r() }));
  return (c, t, color = '255,244,220') => {
    for (const s of list) rect(c, s.x, s.y, 1, 1, `rgba(${color},${0.3 + 0.3 * Math.sin(t * s.s + s.p) + 0.15})`);
  };
}

/** Falling rain; `box` limits it to part of the picture. */
export function rain(box, count, seed, { slant = 0.18, color = 'rgba(190,220,235,.32)', length = 7 } = {}) {
  const r = rng(seed);
  const list = Array.from({ length: count }, () => ({ x: r(), y: r(), v: 0.8 + r() * 0.5, l: length * (0.6 + r() * 0.7) }));
  const [bx, by, bw, bh] = box;
  return (c, t) => {
    c.save();
    c.beginPath();
    c.rect(R(bx), R(by), R(bw), R(bh));
    c.clip();
    for (const d of list) {
      const y = ((d.y * bh + t * 190 * d.v) % (bh + 20)) - 10;
      const x = (((d.x * bw - y * slant) % bw) + bw) % bw;
      line(c, bx + x, by + y, bx + x - d.l * slant, by + y + d.l, color);
    }
    c.restore();
  };
}

export function steam(c, x, y, height, t, alpha = 0.35, spread = 3) {
  for (let i = 0; i < height; i++) {
    const k = i / height;
    const a = alpha * (1 - k) * (0.6 + 0.4 * Math.sin(i * 0.7 - t * 3));
    if (a <= 0) continue;
    for (const p of [0, 2.4]) {
      rect(c, x + Math.sin(i * 0.28 - t * 1.6 + p) * spread * (0.3 + k), y - i, 1 + R(k), 1, `rgba(255,244,228,${a})`);
    }
  }
}

/** Repaints the picture above `y` upside down below it, with ripples. */
export function mirror(c, source, y, height, t, { ripple = 1.6, alpha = 0.45, squash = 1 } = {}) {
  c.save();
  c.globalAlpha = alpha;
  for (let i = 0; i < height; i++) {
    const from = R(y - 1 - i * squash);
    if (from < 0) break;
    const shift = R(Math.sin(i * 0.55 + t * 2.1) * ripple * (0.35 + i / height));
    c.drawImage(source, 0, from, source.width, 1, shift - 6, R(y + i), source.width + 12, 1);
  }
  c.restore();
}

const FONT = {
  O: ['111', '101', '101', '101', '111'], P: ['111', '101', '111', '100', '100'],
  E: ['111', '100', '110', '100', '111'], N: ['1001', '1101', '1011', '1001', '1001'],
  A: ['111', '101', '111', '101', '101'], D: ['110', '101', '101', '101', '110'],
  C: ['111', '100', '100', '100', '111'], F: ['111', '100', '110', '100', '100'],
  H: ['101', '101', '111', '101', '101'], I: ['1', '1', '1', '1', '1'],
  J: ['001', '001', '001', '101', '111'], M: ['10001', '11011', '10101', '10001', '10001'],
  R: ['110', '101', '110', '101', '101'], S: ['111', '100', '111', '001', '111'],
  T: ['111', '010', '010', '010', '010'], U: ['101', '101', '101', '101', '111'],
  G: ['111', '100', '101', '101', '111'], L: ['100', '100', '100', '100', '111'],
  W: ['10001', '10001', '10101', '11011', '10001'], Z: ['111', '001', '010', '100', '111'], '!': ['1', '1', '1', '0', '1'],
  V: ['101', '101', '101', '101', '010'], Y: ['101', '101', '010', '010', '010'],
};
/** How many pixels wide `letters` draws a text. */
export const lettersWide = (text, size = 1) => [...text].reduce((sum, ch) => sum + (FONT[ch][0].length + 1) * size, -size);

export function letters(c, text, x, y, color, size = 1) {
  for (const ch of text) {
    FONT[ch].forEach((row, j) => [...row].forEach((on, k) => {
      if (on === '1') rect(c, x + k * size, y + j * size, size, size, color);
    }));
    x += (FONT[ch][0].length + 1) * size;
  }
}
