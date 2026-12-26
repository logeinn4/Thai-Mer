import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMusicLink, SERVICES } from '../js/music/links.js';

const ID = '0vvXsWCC9xrXsKd4FyS8kM';
const accepted = [
  [`https://open.spotify.com/playlist/${ID}?si=abc`, 'spotify', 'playlist', ID],
  [`https://open.spotify.com/intl-ar/track/${ID}`, 'spotify', 'track', ID],
  [`spotify:album:${ID}`, 'spotify', 'album', ID],
  ['https://play.anghami.com/song/12345', 'anghami', 'song', '12345'],
  ['play.anghami.com/playlist/5890887?refer=x', 'anghami', 'playlist', '5890887'],
  ['https://music.youtube.com/watch?v=jfKfPfyJRdk&si=x', 'youtube', 'video', 'jfKfPfyJRdk'],
  ['https://youtu.be/jfKfPfyJRdk?t=3', 'youtube', 'video', 'jfKfPfyJRdk'],
  ['https://www.youtube.com/live/jfKfPfyJRdk', 'youtube', 'video', 'jfKfPfyJRdk'],
  ['https://music.youtube.com/playlist?list=OLAK5uy_abcdefghijk', 'youtube', 'playlist', 'OLAK5uy_abcdefghijk'],
];
for (const [link, service, type, id] of accepted) {
  test(`accepts ${link}`, () => {
    const r = parseMusicLink(link);
    assert.deepEqual([r.ok, r.service, r.type, r.id], [true, service, type, id]);
  });
}

const rejected = [
  '', '   ', 'hello world', 'javascript:alert(1)', 'https://example.com/playlist/1',
  'https://open.spotify.com.evil.com/playlist/' + ID, 'https://notanghami.com/song/1',
  'https://open.spotify.com/playlist/"><script>', 'https://spotify.link/abc',
  'https://open.anghami.com/AbCdEf', 'https://play.anghami.com/song/abc',
  'https://music.youtube.com/browse/MPREb_123', 'https://music.youtube.com/playlist?list=RDTMAK5uy_abcdefg',
  'https://music.youtube.com/playlist?list=LM',
];
for (const link of rejected) {
  test(`rejects ${JSON.stringify(link)} with a reason`, () => {
    const r = parseMusicLink(link);
    assert.equal(r.ok, false);
    assert.ok(r.error.length > 5);
  });
}

test('a song opened from a radio mix still plays the song', () => {
  const r = parseMusicLink('https://music.youtube.com/watch?v=jfKfPfyJRdk&list=RDAMVMjfKfPfyJRdk');
  assert.equal(r.ok, true);
  assert.equal(r.list, undefined);
});

test('private lists such as liked videos are refused with a reason', () => {
  assert.match(parseMusicLink('https://music.youtube.com/playlist?list=LL').error, /personal/);
});

test('every starter link is valid', () => {
  for (const [key, s] of Object.entries(SERVICES)) {
    assert.equal(parseMusicLink(s.starter.url).service, key);
  }
});
