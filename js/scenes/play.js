// What happens when someone clicks a scene. A scene returns
// `playable(spots, anywhere, draw)`; the stage finds what was hit and draws the effects.
import { R, disc, glow, letters, lettersWide, rect } from './pixel.js';

/** `at` is [x, y] or (t) => [x, y] for things that move; `act(fx, t, x, y)` reacts. */
export const spot = (at, rx, ry, act) => ({ at: typeof at === 'function' ? at : () => at, rx, ry, act });
export const playable = (spots, anywhere, draw) => Object.assign(draw, { spots, anywhere });

/** The topmost spot at a point. `slack` makes small things easier to hit. */
export function hit(spots, x, y, t, slack = 3) {
  return spots.findLast(({ at, rx, ry }) => {
    const [cx, cy] = at(t);
    return Math.abs(x - cx) <= rx + slack && Math.abs(y - cy) <= ry + slack;
  });
}

/** 1 just after `since`, easing down to 0 over `seconds`. */
export const fading = (t, since, seconds) => Math.max(0, 1 - Math.max(0, t - since) / seconds);

/** Darkness for when a lamp is switched off. */
export const dim = (c, w, h, alpha = 0.34) => rect(c, 0, 0, w, h, `rgba(8,12,26,${alpha})`);

const HEART = ['01010', '11111', '11111', '01110', '00100'];
const heart = (c, x, y, color) => HEART.forEach((row, j) => [...row].forEach((on, i) => on === '1' && rect(c, x - 2 + i, y - 2 + j, 1, 1, color)));
const MAX = 40;

export class Effects {
  #list = [];
  #now = 0;
  onTell = () => {};

  clear() {
    this.#list = [];
  }

  #add(life, paint, onTop = false) {
    this.#list.push({ born: this.#now, life, paint, onTop });
    if (this.#list.length > MAX) this.#list.shift();
  }

  draw(c, t) {
    this.#now = t;
    this.#list = this.#list.filter((e) => t - e.born < e.life);
    // Speech bubbles go last, so nothing covers the words
    for (const top of [false, true]) for (const e of this.#list) if (e.onTop === top) e.paint(c, (t - e.born) / e.life, t - e.born);
  }

  /** A caption under the clock, in normal text. */
  tell(text) {
    this.onTell(text);
  }

  hearts(x, y) {
    for (let i = 0; i < 4; i++) {
      const side = (i - 1.5) * 7;
      this.#add(1.5 + i * 0.15, (c, k) => heart(c, x + side + Math.sin(k * 7 + i) * 3, y - k * (26 + i * 3), k > 0.75 ? 'rgba(255,122,140,.5)' : ['#ff7a8c', '#ffb0bb'][i % 2]));
    }
  }

  notes(x, y, color = '#fff0cf') {
    for (let i = 0; i < 4; i++) this.#add(1.8, (c, k) => {
      const nx = x + (i - 1.5) * 9 + Math.sin(k * 6 + i) * 4, ny = y - k * (30 + i * 5);
      if (k > 0.9) return;
      disc(c, nx, ny, 2, color, 1); rect(c, nx + 2, ny - 7, 1, 7, color); rect(c, nx + 2, ny - 7, 3, 2, color);
    });
  }

  sparks(x, y, color = '#ffe6a0') {
    this.#add(0.7, (c, k) => {
      for (let i = 0; i < 10; i++) { const a = i * 0.628, d = 4 + k * 17; rect(c, x + Math.cos(a) * d, y + Math.sin(a) * d, k < 0.5 ? 2 : 1, k < 0.5 ? 2 : 1, color); }
    });
  }

  ripple(x, y, color = '225,244,246') {
    this.#add(1.5, (c, k) => {
      for (const lag of [0, 0.25]) {
        const p = k - lag;
        if (p <= 0) continue;
        for (let a = 0; a < 6.28; a += 0.12) rect(c, x + Math.cos(a) * p * 30, y + Math.sin(a) * p * 9, 2, 1, `rgba(${color},${0.8 * (1 - k)})`);
      }
      for (let i = 0; i < 6 && k < 0.4; i++) rect(c, x + (i - 2.5) * k * 16, y - Math.sin((k / 0.4) * 3.14) * (8 + (i % 3) * 5), 1, 2, `rgba(${color},.9)`);
    });
  }

  /** Little pieces that fly up and fall: petals, leaves, sand, snow. */
  bits(x, y, colors, n = 14) {
    this.#add(1.6, (c, k, s) => {
      for (let i = 0; i < n; i++) { const a = i * 2.4, v = 12 + ((i * 7) % 17); rect(c, x + Math.cos(a) * v * s * 1.1, y - (22 + ((i * 11) % 19)) * s + 26 * s * s, k > 0.7 ? 1 : 2, i % 2 ? 1 : 2, colors[i % colors.length]); }
    });
  }

  puff(x, y, rgb = '235,232,226') {
    this.#add(1.7, (c, k) => {
      for (let i = 0; i < 6; i++) disc(c, x + Math.sin(i * 2 + k * 3) * (3 + k * 9), y - k * 28 - i * 3, 2 + k * 5, `rgba(${rgb},${0.34 * (1 - k)})`);
    });
  }

  star(x, y) {
    this.#add(1, (c, k) => {
      const dir = x > c.canvas.width / 2 ? -1 : 1;
      for (let i = 0; i < 26; i++) rect(c, x + dir * (k * 110 - i * 2), y + k * 42 - i * 0.77, 2, 1, `rgba(255,250,228,${Math.max(0, 1 - i / 26) * (1 - k * k)})`);
    });
  }

  firework(x, y) {
    const color = ['#ff8a7a', '#ffd76e', '#8fe0d0', '#ffb0d0'][R(x + y) % 4];
    const from = y + 90;
    this.#add(2.4, (c, k, s) => {
      if (s < 0.6) { const p = s / 0.6; for (let i = 0; i < 5; i++) rect(c, x, from + (y - from) * p + i * 3, 1, 2, `rgba(255,236,190,${1 - i * 0.2})`); return; }
      const p = (s - 0.6) / 1.8, reach = 34 * (1 - (1 - p) ** 3);
      if (p < 0.25) glow(c, x, y, 26, '255,226,180', 0.06);
      for (let i = 0; i < 26; i++) { if (p > 0.6 && (i + R(s * 12)) % 2) continue; const a = i * 2.4, d = reach * (i % 2 ? 1 : 0.62); rect(c, x + Math.cos(a) * d, y + Math.sin(a) * d + p * p * 16, p < 0.5 ? 2 : 1, p < 0.5 ? 2 : 1, i % 3 ? color : '#fff3d0'); }
    });
  }

  fish(x, y) {
    this.ripple(x - 15, y);
    this.#add(1.1, (c, k) => {
      const px = x - 15 + k * 30, py = y - Math.sin(k * 3.14) * 24, tilt = Math.cos(k * 3.14) * -5;
      for (let i = -6; i <= 6; i++) { const half = 3 * Math.sqrt(1 - (i / 7) ** 2); rect(c, px + i, py + (i / 6) * tilt - half, 1, half * 2, i > 3 ? '#dff0ee' : '#9cc6cc'); }
      rect(c, px - 9, py - tilt - 3, 3, 6, '#9cc6cc'); rect(c, px + 4, py + tilt * 0.6 - 1, 1, 1, '#1d2f38');
    });
  }

  say(x, y, text) {
    const wide = lettersWide(text, 2) + 10;
    this.#add(1.7, (c, k) => {
      const left = Math.max(2, Math.min(c.canvas.width - wide - 2, R(x - wide / 2))), top = R(y - 20 - Math.min(1, k * 8) * 3);
      rect(c, left + 1, top - 1, wide - 2, 17, '#fff6e2'); rect(c, left, top, wide, 15, '#fff6e2');
      for (let i = 0; i < 4; i++) rect(c, x - 3 + i, top + 15 + i, 7 - i * 2, 1, '#fff6e2');
      letters(c, text, left + 5, top + 3, '#2b2330', 2);
    }, true);
  }
}
