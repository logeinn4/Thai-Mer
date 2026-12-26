// Sign-in for Spotify, straight from the browser. It only asks to read
// playlists. Tokens stay in this browser's storage.
import { CONFIG } from '../config.js';

const KEY = 'thai-mer-accounts';
const WAIT = 5 * 60 * 1000;
const MAX_PLAYLISTS = 200;

/** An error whose message is written for the person using the site. */
export class AccountError extends Error {
  constructor(message, { signedOut = false } = {}) {
    super(message);
    this.signedOut = signedOut;
  }
}

/* ---------- Storage ---------- */

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}
const read = (id) => readAll()[id] ?? null;
function write(id, session) {
  const all = readAll();
  if (session) all[id] = session;
  else delete all[id];
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    throw new AccountError('This browser is blocking storage, so it can’t stay signed in.');
  }
}

/* ---------- The sign-in window ---------- */

const base64url = (bytes) =>
  btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
export const randomText = () => base64url(crypto.getRandomValues(new Uint8Array(48)));
export const challengeFor = async (verifier) =>
  base64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));

const redirectUri = () => new URL('callback.html', document.baseURI.split(/[?#]/)[0]).href;

let cancelWaiting = () => {};

/** Opens the service's own sign-in page and resolves with what it sends back. */
async function openSignIn(name, address, params) {
  cancelWaiting();
  // Opened before anything async happens, or the browser treats it as a pop-up ad.
  const popup = window.open('about:blank', 'thai-mer-sign-in', 'popup,width=480,height=720');
  if (!popup) throw new AccountError(`Your browser blocked the ${name} window. Allow pop-ups for this site, then try again.`);
  const state = randomText();
  const url = new URL(address);
  try {
    url.search = new URLSearchParams({ ...(await params), redirect_uri: redirectUri(), state });
  } catch {
    popup.close();
    throw new AccountError('Sign-in needs a secure address. Open this site over https.');
  }

  return new Promise((resolve, reject) => {
    const channel = new BroadcastChannel('thai-mer-sign-in');
    const finish = (settle, value) => {
      clearTimeout(timer);
      channel.close();
      cancelWaiting = () => {};
      settle(value);
    };
    const timer = setTimeout(() => finish(reject, new AccountError(`${name} sign-in timed out. Try again.`)), WAIT);
    cancelWaiting = () => finish(reject, new AccountError(''));
    channel.onmessage = ({ data }) => {
      const answer = new URLSearchParams(String(data?.search ?? ''));
      if (answer.get('state') !== state) return; // Not the answer to this request.
      const error = answer.get('error');
      if (error === 'access_denied') finish(reject, new AccountError(`${name} sign-in was cancelled.`));
      else if (error) finish(reject, new AccountError(`${name} refused the sign-in (${error}).`));
      else finish(resolve, answer);
    };
    popup.location.href = url.href;
  });
}

/* ---------- Requests ---------- */

async function request(name, url, options) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new AccountError(`Couldn’t reach ${name}. Check your connection and try again.`);
  }
  const body = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, body };
}

const signInAgain = (name) => new AccountError(`Your ${name} sign-in has expired. Connect again.`, { signedOut: true });
const expiry = (seconds) => Date.now() + (Number(seconds) - 60) * 1000;

/* ---------- Spotify ---------- */

const spotify = {
  name: 'Spotify',
  get ready() {
    return CONFIG.spotifyClientId !== '';
  },
  get session() {
    return read('spotify');
  },

  async connect() {
    const verifier = randomText();
    const answer = await openSignIn('Spotify', 'https://accounts.spotify.com/authorize', (async () => ({
      client_id: CONFIG.spotifyClientId,
      response_type: 'code',
      scope: 'playlist-read-private',
      code_challenge_method: 'S256',
      code_challenge: await challengeFor(verifier),
    }))());
    const { ok, body } = await this.token({
      grant_type: 'authorization_code',
      code: answer.get('code'),
      redirect_uri: redirectUri(),
      code_verifier: verifier,
    });
    if (!ok) throw new AccountError('Spotify didn’t accept the sign-in. Try again.');
    this.keep(body);
    try {
      const me = await this.get('me');
      write('spotify', { ...read('spotify'), who: me.display_name || 'your account' });
    } catch (error) {
      this.disconnect();
      throw error;
    }
  },

  token: (fields) =>
    request('Spotify', 'https://accounts.spotify.com/api/token', {
      method: 'POST',
      body: new URLSearchParams({ ...fields, client_id: CONFIG.spotifyClientId }),
    }),

  keep(body) {
    const old = read('spotify');
    write('spotify', {
      who: old?.who,
      access: body.access_token,
      refresh: body.refresh_token ?? old?.refresh,
      until: expiry(body.expires_in),
    });
  },

  refreshing: null,
  /** Several requests can need a new token at once; they share one refresh. */
  refresh() {
    this.refreshing ??= (async () => {
      const session = read('spotify');
      if (!session?.refresh) throw signInAgain('Spotify');
      const { ok, status, body } = await this.token({ grant_type: 'refresh_token', refresh_token: session.refresh });
      if (ok) return this.keep(body);
      if (status >= 500 || status === 429) throw new AccountError('Spotify is busy. Try again in a minute.');
      write('spotify', null);
      throw signInAgain('Spotify');
    })().finally(() => (this.refreshing = null));
    return this.refreshing;
  },

  async get(path) {
    if (!read('spotify')) throw signInAgain('Spotify');
    if (read('spotify').until < Date.now()) await this.refresh();
    const ask = () =>
      request('Spotify', `https://api.spotify.com/v1/${path}`, { headers: { Authorization: `Bearer ${read('spotify').access}` } });
    let result = await ask();
    if (result.status === 401) {
      await this.refresh();
      result = await ask();
    }
    if (result.ok) return result.body;
    if (result.status === 401) throw signInAgain('Spotify');
    if (result.status === 403) throw new AccountError('This Spotify account isn’t allowed yet. The site owner needs to add it to the app’s user list.');
    if (result.status === 429) throw new AccountError('Spotify is busy. Try again in a minute.');
    throw new AccountError('Spotify couldn’t load that. Try again.');
  },

  async playlists() {
    const found = [];
    for (let offset = 0; offset < MAX_PLAYLISTS; offset += 50) {
      const page = await this.get(`me/playlists?limit=50&offset=${offset}`);
      for (const p of page.items ?? []) {
        if (!p?.id) continue;
        found.push({ name: p.name || 'Untitled', count: p.items?.total ?? p.tracks?.total, link: `https://open.spotify.com/playlist/${p.id}` });
      }
      if (!page.next) break;
    }
    return found;
  },

  disconnect: () => write('spotify', null),
};

export const ACCOUNTS = { spotify };
