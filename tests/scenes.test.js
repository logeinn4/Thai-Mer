import test from 'node:test';
import assert from 'node:assert/strict';
import { SOUNDS } from '../js/audio/sounds.js';

// Just enough of a canvas to run every scene and catch bad numbers.
const bad = [];
function fakeCanvas() {
  const canvas = { width: 300, height: 150 };
  const ctx = {
    canvas,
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
const { SCENES, findScenes } = await import('../js/scenes/index.js');
const { Effects, hit } = await import('../js/scenes/play.js');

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

for (const scene of SCENES) {
  test(`${scene.id} reacts to clicks`, () => {
    bad.length = 0;
    for (const [w, h] of [[188, 406], [480, 300]]) {
      const draw = scene.create(w, h);
      const ctx = fakeCanvas().getContext();
      ctx.canvas.width = w;
      const fx = new Effects();
      assert.ok(draw.spots.length >= 2);
      let t = 10;
      const tap = (act, x, y) => {
        act(fx, t, x, y);
        for (const later of [0, 0.3, 0.9, 2]) { draw(ctx, t + later); fx.draw(ctx, t + later); }
        t += 0.2;
      };
      for (const s of draw.spots) {
        const [x, y] = s.at(t);
        assert.ok(hit(draw.spots, x, y, t), 'a spot can be hit at its centre');
        tap(s.act, x, y); tap(s.act, x, y); // Twice, so switches go off and on
      }
      for (const [x, y] of [[5, 5], [w / 2, h / 2], [w - 5, h * 0.75], [w / 3, h - 5]]) tap(draw.anywhere, x, y);
    }
    assert.deepEqual(bad.slice(0, 3), []);
  });
}

test('every speech bubble is wide enough for its words', async () => {
  const { lettersWide } = await import('../js/scenes/pixel.js');
  assert.equal(lettersWide('MEOW', 2) > 4 * 8, true);
  assert.equal(lettersWide('!', 2), 2);
});

test('search finds scenes by name, tag and accent', () => {
  const ids = (text) => findScenes(text).map((s) => s.id);
  assert.deepEqual(ids('cafe'), ['catcafe']);
  assert.deepEqual(ids('  Beirut SEA '), ['balcony']);
  assert.ok(ids('cat').includes('rooftop'));
  assert.equal(ids('').length, SCENES.length);
  assert.deepEqual(ids('zzzz'), []);
});
