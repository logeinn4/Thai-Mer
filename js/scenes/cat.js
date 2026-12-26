// Cats shared by a few scenes. `coat` is { fur, dark, light }; `s` is the head radius.
import { R, disc, rect } from './pixel.js';

export const COATS = {
  ginger: { fur: '#e39a56', dark: '#b8693a', light: '#fbe6c4' },
  grey: { fur: '#8d95a3', dark: '#646c7c', light: '#dfe3e6' },
  black: { fur: '#342f3b', dark: '#1f1b26', light: '#5a5366' },
  cream: { fur: '#f3e2c2', dark: '#c79c78', light: '#fffaf0' },
};

export function catHead(c, x, y, s, coat, t, awake = true, look = 0) {
  for (const k of [-1, 1]) for (let i = 0; i < s * 0.8; i++) {
    const half = (s * 0.8 - i) * 0.45;
    rect(c, x + k * s * 0.62 - half, y - s * 0.55 - i, half * 2 + 1, 1, i < s * 0.25 ? coat.fur : coat.dark);
  }
  disc(c, x, y, s, coat.fur, s * 0.82);
  for (const k of [-0.3, 0, 0.3]) rect(c, x + k * s, y - s * 0.78, 1, s * 0.3, coat.dark);
  disc(c, x + look, y + s * 0.34, s * 0.48, coat.light, s * 0.3);
  const eye = Math.max(1, R(s * 0.22));
  for (const k of [-1, 1]) {
    const ex = x + k * s * 0.44 + look;
    if (awake && t % 4.3 > 0.2) { rect(c, ex - eye / 2, y - s * 0.12, eye, eye + 1, '#20181f'); rect(c, ex - eye / 2, y - s * 0.12, 1, 1, '#fff'); }
    else rect(c, ex - eye, y + s * 0.08, eye * 2, 1, coat.dark);
  }
  rect(c, x + look - s * 0.08, y + s * 0.16, Math.max(1, s * 0.2), 1, '#c96a6a');
}

/** Curled up asleep; `y` is the surface it lies on. */
export function sleepingCat(c, x, y, s, coat, t) {
  const breath = Math.sin(t * 1.5 + x) > 0 ? 1 : 0;
  disc(c, x, y - s * 0.75, s * 2, coat.fur, s * 0.82 + breath);
  for (let i = 0; i < 4; i++) rect(c, x - s * 0.1 + i * s * 0.45, y - s * 1.45 - breath, Math.max(1, s * 0.18), s * 0.5, coat.dark);
  for (let i = 0; i < s * 2.8; i++) rect(c, x + s * 1.75 - i, y - s * 0.3 + Math.sin((i / (s * 2.8)) * 3.14) * s * 0.18, 2, Math.max(2, s * 0.3), i > s * 2.2 ? coat.light : coat.dark);
  catHead(c, x - s * 1.25, y - s * 0.72, s * 0.86, coat, t, false);
}

/** Sitting up; `y` is the floor. */
export function sittingCat(c, x, y, s, coat, t, look = 0) {
  for (let i = 0; i < s * 2.2; i++) { const k = i / (s * 2.2); rect(c, x + s * 0.8 + i * 0.75, y - 2 - Math.sin(k * 2.2) * s * 0.9 + Math.sin(t * 1.8 + k * 3) * k * 3, 2, 2, k > 0.8 ? coat.light : coat.fur); }
  disc(c, x, y - s * 0.8, s * 1.12, coat.fur, s * 0.85);
  disc(c, x, y - s * 1.5, s * 0.82, coat.fur, s * 0.95);
  disc(c, x, y - s * 1.2, s * 0.46, coat.light, s * 0.7);
  for (const k of [-1, 1]) rect(c, x + k * s * 0.42 - s * 0.2, y - s * 0.9, s * 0.42, s * 0.9 + 1, coat.fur);
  rect(c, x - 0.5, y - s * 0.7, 1, s * 0.7, coat.dark);
  catHead(c, x, y - s * 2.55, s, coat, t, true, look);
}
