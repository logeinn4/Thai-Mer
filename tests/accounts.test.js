import test, { beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { CONFIG } from '../js/config.js';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) };
globalThis.document = { baseURI: 'http://127.0.0.1:5173/?x=1#y' };
globalThis.window = { open: () => null };
const { ACCOUNTS } = await import('../js/music/accounts.js');
const { spotify, youtube } = ACCOUNTS;
const saved = () => JSON.parse(store.get('thai-mer-accounts') ?? '{}');

const back = new BroadcastChannel('thai-mer-sign-in');
after(() => back.close());

let calls;
let replies; // [match, handler]
beforeEach(() => {
  store.clear();
  calls = [];
  replies = [];
  CONFIG.spotifyClientId = 'sp-id';
  CONFIG.googleClientId = 'goog-id';
});
globalThis.fetch = async (url, options = {}) => {
  const call = { url: String(url), auth: options.headers?.Authorization, body: options.body };
  calls.push(call);
  const [, reply] = replies.find(([match]) => call.url.includes(match)) ?? [];
  if (!reply) throw new Error(`unexpected request ${url}`);
  const { status = 200, ...body } = await reply(call);
  return new Response(JSON.stringify(body), { status });
};

/** A stand-in sign-in window: `answer` turns the address it was sent to into a reply. */
function popup(answer) {
  const seen = {};
  window.open = () => ({
    close() {},
    location: { set href(value) { seen.url = new URL(value); answer(seen.url.searchParams); } },
  });
  return seen;
}
const reply = (message) => setTimeout(() => back.postMessage(message), 5);
const session = (id, more) => store.set('thai-mer-accounts', JSON.stringify({ [id]: { who: 'Mina', access: 'old', until: Date.now() + 1e6, ...more } }));

test('Spotify sign-in uses PKCE and reads the account name', async () => {
  const seen = popup((q) => reply({ search: `?code=abc&state=${encodeURIComponent(q.get('state'))}`, hash: '' }));
  replies = [
    ['api/token', () => ({ access_token: 'A1', refresh_token: 'R1', expires_in: 3600 })],
    ['v1/me', () => ({ display_name: 'Mina' })],
  ];
  await spotify.connect();
  const q = seen.url.searchParams;
  const sent = calls[0].body;
  assert.equal(seen.url.origin + seen.url.pathname, 'https://accounts.spotify.com/authorize');
  assert.equal(q.get('redirect_uri'), 'http://127.0.0.1:5173/callback.html');
  assert.equal(q.get('scope'), 'playlist-read-private');
  assert.equal(q.get('code_challenge'), createHash('sha256').update(sent.get('code_verifier')).digest('base64url'));
  assert.match(sent.get('code_verifier'), /^[\w-]{43,128}$/);
  assert.equal(sent.get('redirect_uri'), q.get('redirect_uri'));
  assert.equal(sent.has('client_secret'), false);
  assert.equal(calls[1].auth, 'Bearer A1');
  assert.equal(saved().spotify.who, 'Mina');
  assert.equal(saved().spotify.refresh, 'R1');
});

test('an answer with the wrong state is ignored', async () => {
  popup((q) => {
    reply({ search: '?code=evil&state=nope', hash: '' });
    setTimeout(() => reply({ search: `?error=access_denied&state=${encodeURIComponent(q.get('state'))}`, hash: '' }), 20);
  });
  await assert.rejects(spotify.connect(), /cancelled/);
  assert.equal(calls.length, 0);
});

test('a blocked window says how to fix it', async () => {
  window.open = () => null;
  await assert.rejects(spotify.connect(), /pop-ups/);
});

test('an account the app may not use is signed out again with a reason', async () => {
  popup((q) => reply({ search: `?code=abc&state=${encodeURIComponent(q.get('state'))}`, hash: '' }));
  replies = [['api/token', () => ({ access_token: 'A', refresh_token: 'R', expires_in: 3600 })], ['v1/me', () => ({ status: 403 })]];
  await assert.rejects(spotify.connect(), /user list/);
  assert.equal(spotify.session, null);
});

test('requests share one refresh and keep the newest refresh token', async () => {
  session('spotify', { refresh: 'R1', until: 0 });
  replies = [['api/token', () => ({ access_token: 'A2', refresh_token: 'R2', expires_in: 3600 })], ['v1/me', () => ({ items: [], next: null })]];
  await Promise.all([spotify.playlists(), spotify.playlists()]);
  assert.equal(calls.filter((c) => c.url.includes('api/token')).length, 1);
  assert.equal(saved().spotify.refresh, 'R2');
  assert.equal(saved().spotify.who, 'Mina');
});

test('a refused refresh signs out, but a busy server does not', async () => {
  session('spotify', { refresh: 'R1', until: 0 });
  replies = [['api/token', () => ({ status: 503 })]];
  await assert.rejects(spotify.playlists(), /busy/);
  assert.ok(spotify.session);
  replies = [['api/token', () => ({ status: 400, error: 'invalid_grant' })]];
  await assert.rejects(spotify.playlists(), (e) => e.signedOut && /expired/.test(e.message));
  assert.equal(spotify.session, null);
});

test('Spotify playlists are paged, and empty entries skipped', async () => {
  session('spotify', { refresh: 'R' });
  replies = [
    ['offset=0', () => ({ items: [{ id: 'a'.repeat(22), name: 'One', items: { total: 3 } }, null], next: 'more' })],
    ['offset=50', () => ({ items: [{ id: 'b'.repeat(22), name: '', tracks: { total: 9 } }], next: null })],
  ];
  const lists = await spotify.playlists();
  assert.deepEqual(lists.map((l) => [l.name, l.count]), [['One', 3], ['Untitled', 9]]);
});

test('Google sign-in needs the YouTube permission to be ticked', async () => {
  const answer = (scope) => (q) =>
    reply({ search: '', hash: `#${new URLSearchParams({ access_token: 'G1', expires_in: 3599, scope, state: q.get('state') })}` });
  popup(answer('openid'));
  await assert.rejects(youtube.connect(), /tick that box/);
  popup(answer('openid https://www.googleapis.com/auth/youtube.readonly'));
  replies = [['channels', () => ({ items: [{ snippet: { title: 'Mina M' } }] })]];
  await youtube.connect();
  assert.equal(saved().youtube.who, 'Mina M');
});

test('YouTube playlists and videos follow page tokens', async () => {
  session('youtube');
  replies = [
    ['pageToken=p2', () => ({ items: [{ contentDetails: { videoId: 'bbbbbbbbbbb' } }] })],
    ['playlistItems', () => ({ items: [{ contentDetails: { videoId: 'aaaaaaaaaaa' } }, { contentDetails: {} }], nextPageToken: 'p2' })],
    ['playlists', () => ({ items: [{ id: 'PL123', snippet: { title: 'Study' }, contentDetails: { itemCount: 2 } }] })],
  ];
  assert.deepEqual(await youtube.videos('PL123'), ['aaaaaaaaaaa', 'bbbbbbbbbbb']);
  assert.deepEqual((await youtube.playlists()).map((l) => l.name), ['Liked videos', 'Study']);
});

test('an expired YouTube sign-in asks to connect again without calling Google', async () => {
  session('youtube', { until: 0 });
  await assert.rejects(youtube.playlists(), (e) => e.signedOut);
  assert.equal(calls.length, 0);
});
