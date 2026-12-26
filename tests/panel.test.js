import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanSaved } from '../js/music/panel.js';

const link = 'https://play.anghami.com/playlist/5890887';

test('saved playlists keep how they play, and older ones still load', () => {
  assert.deepEqual(cleanSaved([{ name: 'Mine', link, here: true }, { name: 'Old', link, inWindow: false }]), [
    { name: 'Mine', link, here: true },
    { name: 'Old', link, here: false },
  ]);
});

test('anything else in storage is dropped', () => {
  assert.deepEqual(cleanSaved('nope'), []);
  assert.deepEqual(cleanSaved([null, { name: 'x' }, { name: 'x', link: 'javascript:alert(1)' }, { name: 'x', link: 'https://evil.example/playlist/1' }]), []);
});
