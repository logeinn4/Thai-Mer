import test from 'node:test';
import assert from 'node:assert/strict';
import { SOUNDS } from '../js/audio/sounds.js';

// Just enough of a canvas to run every scene and catch bad numbers.
const bad = [];
function fakeCanvas() {
  const canvas = { width: 300, height: 150 };
  const ctx = {
    fillStyle: '', globalAlpha: 1,
    fillRect: (...n) => n.every(Number.isFinite) || bad.push(`fillRect ${n}`),
    drawImage: (image, ...n) => (image && n.every(Number.isFinite)) || bad.push(`drawImage ${n}`),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData() {}, clearRect() {}, save() {}, restore() {}, beginPath() {}, rect() {}, clip() {},
  };
  canvas.getContext = () => ctx;
  return canvas;
}
globalThis.document = { createElement: fakeCanvas };
const { SCENES } = await import('../js/scenes/index.js');

test('scene ids are unique and their sounds exist', () => {
  assert.equal(new Set(SCENES.map((s) => s.id)).size, SCENES.length);
  const known = new Set(SOUNDS.map((s) => s.id));
  for (const s of SCENES) for (const id of Object.keys(s.sounds)) assert.ok(known.has(id), `${s.id}: ${id}`);
});

for (const scene of SCENES) {
  test(`${scene.id} draws at every size and time`, () => {
    bad.length = 0;
    for (const [w, h] of [[188, 406], [480, 300], [422, 195], [640, 270]]) {
      const draw = scene.create(w, h);
      const ctx = fakeCanvas().getContext();
      for (const t of [0, 0.05, 8, 33.9, 7200.3]) draw(ctx, t);
    }
    assert.deepEqual(bad.slice(0, 3), []);
  });
}
