import study from './study.js';
import train from './train.js';
import lanterns from './lanterns.js';
import beach from './beach.js';
import cabin from './cabin.js';
import space from './space.js';
import sunflowers from './sunflowers.js';
import panda from './panda.js';
import reef from './reef.js';
import balcony from './balcony.js';
import catcafe from './catcafe.js';
import desert from './desert.js';
import sakura from './sakura.js';
import rooftop from './rooftop.js';
import solar from './solar.js';

export const SCENES = [
  study, train, lanterns, beach, balcony, cabin, solar, space,
  catcafe, desert, sakura, rooftop, sunflowers, panda, reef,
];

const FRAME = 1000 / 12; // Low on purpose: it reads as hand-drawn.
const STILL_AT = 8; // The moment shown when motion is off.

/** Paints the chosen scene across the whole window. */
export class Stage {
  #canvas;
  #ctx;
  #scene = SCENES[0];
  #draw = null;
  #last = 0;
  #time = STILL_AT;
  #moving = true;

  constructor(canvas) {
    this.#canvas = canvas;
    this.#ctx = canvas.getContext('2d', { alpha: false });
    let pending = 0;
    addEventListener('resize', () => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => this.#fit());
    });
    requestAnimationFrame((now) => this.#loop(now));
  }

  show(scene) {
    this.#scene = scene;
    this.#fit();
  }

  set moving(value) {
    this.#moving = value;
  }

  #fit() {
    // Big, whole-number pixels: about 480 x 270 on a desktop screen.
    const size = Math.max(2, Math.floor(Math.min(innerWidth / 400, innerHeight / 236)));
    const w = Math.max(160, Math.ceil(innerWidth / size));
    const h = Math.max(160, Math.ceil(innerHeight / size));
    this.#canvas.width = w;
    this.#canvas.height = h;
    this.#canvas.style.width = `${w * size}px`;
    this.#canvas.style.height = `${h * size}px`;
    this.#draw = this.#scene.create(w, h);
    this.#draw(this.#ctx, this.#time);
  }

  #loop(now) {
    requestAnimationFrame((next) => this.#loop(next));
    const passed = now - this.#last;
    if (passed < FRAME - 4) return;
    this.#last = now;
    if (!this.#moving || !this.#draw) return;
    this.#time += Math.min(passed, 250) / 1000;
    this.#draw(this.#ctx, this.#time);
  }
}

/** A small still of a scene for the picker. */
export function thumbnail(scene, canvas) {
  const full = document.createElement('canvas');
  full.width = 384;
  full.height = 240;
  scene.create(full.width, full.height)(full.getContext('2d'), STILL_AT);
  canvas.width = 192;
  canvas.height = 120;
  canvas.getContext('2d').drawImage(full, 0, 0, 192, 120);
}
