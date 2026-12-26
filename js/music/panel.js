// Everything in the Music panel: choosing a service, accounts and playlists,
// pasted links, and the player itself.
import { $, make } from '../dom.js';
import { ACCOUNTS, AccountError } from './accounts.js';
import { SERVICES, parseMusicLink } from './links.js';
import { createPlayer } from './players.js';

const say = (text) => ($('music-message').textContent = text);

/** Drops anything odd that storage may hold. */
export function cleanSaved(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((s) => typeof s?.name === 'string' && parseMusicLink(s.link).service === 'anghami' && parseMusicLink(s.link).ok)
    .map(({ name, link, inWindow }) => ({ name: name.slice(0, 60), link, inWindow: inWindow === true }));
}

export function createMusic({ settings, remember, isRunning, onChange }) {
  let player = null;
  let service = null; // The service that is playing, not the tab being looked at
  let link = '';
  let inWindow = false; // Playing in Anghami's own window instead of the panel
  let loading = false;
  let request = 0;

  /* ---------- Player ---------- */

  async function load(address, own = false) {
    const item = { ...parseMusicLink(address), inWindow: own };
    if (item.service && item.service !== settings.service) chooseService(item.service);
    if (!item.ok) {
      say(item.error);
      $('link').setAttribute('aria-invalid', 'true');
      return;
    }
    clearLinkError();
    remove(true);
    const mine = request;
    const isCurrent = () => mine === request;
    say(`Loading ${SERVICES[item.service].name}…`);
    try {
      if (item.service === 'youtube' && item.type === 'playlist') item.videos = await readOwnPlaylist(item);
      if (!isCurrent()) return;
      const made = await createPlayer($('player'), item, { isCurrent, onError: (text) => isCurrent() && say(text) });
      if (!isCurrent()) return made.destroy();
      player = made;
      service = item.service;
      link = item.service === 'anghami' ? `https://play.anghami.com/${item.type}/${item.id}` : address.trim();
      inWindow = own;
      if (own) settings.saved = settings.saved.map((s) => (s.link === link ? { ...s, inWindow } : s));
      settings.link = own ? '' : link; // Browsers block windows that open by themselves on the next visit.
      remember();
      say('');
      loading = false;
      paint();
      if (isRunning()) play();
    } catch (error) {
      if (!isCurrent()) return;
      loading = false;
      $('player').replaceChildren();
      paint();
      say(error.message);
    }
  }

  /** With an account connected, private playlists can be read and played too. */
  async function readOwnPlaylist({ id, personal }) {
    const account = ACCOUNTS.youtube;
    if (!account.session) {
      if (personal) throw new AccountError('Connect your YouTube account to play Liked videos.');
      return undefined;
    }
    try {
      const videos = await account.videos(id);
      if (videos.length) return videos;
      if (personal) throw new AccountError('You have no liked videos yet.');
    } catch (error) {
      if (personal) throw error; // Other lists may be public, so the player gets a try.
    }
    return undefined;
  }

  const play = () => settings.sync && player?.play();
  const pause = () => settings.sync && player?.pause();

  function end() {
    if (!settings.sync || !player) return;
    if (player.canControl) player.pause();
    else if (inWindow) remove(); // Closes the window
    else load(link); // Reloading the embedded Anghami player is the only way to silence it.
  }

  function remove(another = false) {
    request += 1;
    player?.destroy();
    player = null;
    service = null;
    link = '';
    inWindow = false;
    loading = another;
    $('player').replaceChildren();
    paint();
  }

  function paint() {
    $('music-now').textContent = service ? SERVICES[service].name : 'Connect';
    $('music-remove').hidden = !service;
    $('own-window').hidden = service !== 'anghami' || inWindow;
    $('save-form').hidden = service !== 'anghami' || settings.saved.some((s) => s.link === link);
    for (const b of $('lists').querySelectorAll('[data-link]')) b.setAttribute('aria-pressed', String(b.dataset.link === link));
    onChange();
  }

  /* ---------- Accounts and playlists ---------- */

  const known = new Map(); // Playlists already fetched, by service
  let look = 0;

  function paintAccount(text, button = '') {
    $('account-text').textContent = text;
    $('account-button').textContent = button;
    $('account-button').hidden = !button;
  }

  function paintLists(items, onForget) {
    $('lists').replaceChildren(...items.map((item) => {
      const pick = make('button', { type: 'button', className: 'btn small pick', onclick: () => load(item.link, item.inWindow) },
        make('span', { textContent: item.name }));
      if (Number.isFinite(item.count)) pick.append(make('span', { className: 'count', textContent: item.count }));
      pick.dataset.link = item.link;
      const row = make('li', {}, pick);
      if (onForget) {
        row.append(make('button', { type: 'button', className: 'btn small', textContent: 'Remove', ariaLabel: `Remove ${item.name}`, onclick: () => onForget(item) }));
      }
      return row;
    }));
    $('lists').hidden = !items.length;
    paint();
  }

  function forget(item) {
    settings.saved = settings.saved.filter((s) => s !== item);
    remember();
    showAccount();
  }

  async function showAccount() {
    const turn = ++look;
    const key = settings.service;
    const account = ACCOUNTS[key];
    if (!account) {
      paintAccount('Anghami doesn’t let other sites sign you in yet. You can save your playlists here instead.');
      paintLists(settings.saved, forget);
      return;
    }
    if (!account.session) {
      paintAccount('See and play your own playlists.', `Connect ${account.name}`);
      paintLists([]);
      return;
    }
    const greeting = `Signed in as ${account.session.who}`;
    if (!known.has(key)) {
      paintAccount(`${greeting}. Loading your playlists…`, 'Disconnect');
      paintLists([]);
      try {
        known.set(key, await account.playlists());
      } catch (error) {
        if (turn !== look) return;
        paintAccount(error.message, error.signedOut ? `Connect ${account.name}` : 'Try again');
        return;
      }
      if (turn !== look) return;
    }
    const items = known.get(key);
    paintAccount(items.length ? greeting : `${greeting}. You have no playlists yet.`, 'Disconnect');
    paintLists(items);
  }

  $('account-button').onclick = async (e) => {
    const key = settings.service;
    const account = ACCOUNTS[key];
    const action = e.currentTarget.textContent;
    if (action === 'Try again') return showAccount();
    known.delete(key);
    if (action === 'Disconnect') {
      account.disconnect();
      say('');
      return showAccount();
    }
    if (!account.ready) {
      say(`Sign-in isn’t switched on yet. It needs a free ${account.name === 'YouTube' ? 'Google' : 'Spotify'} app ID in js/config.js. The README has the steps.`);
      return undefined;
    }
    say(`Finish signing in to ${account.name} in the window that opened.`);
    try {
      await account.connect();
      say('');
    } catch (error) {
      if (!(error instanceof AccountError)) throw error;
      if (error.message) say(error.message);
    }
    return showAccount();
  };

  $('save-form').onsubmit = (e) => {
    e.preventDefault();
    const name = $('save-name').value.trim();
    if (!name) return $('save-name').focus();
    settings.saved = [...settings.saved, { name, link, inWindow }];
    $('save-name').value = '';
    remember();
    return showAccount();
  };

  /* ---------- Services and links ---------- */

  function clearLinkError() {
    $('link').removeAttribute('aria-invalid');
  }

  function chooseService(key) {
    const { name, placeholder, hint, starter, signIn } = SERVICES[key];
    settings.service = key;
    for (const b of $('services').children) b.setAttribute('aria-pressed', String(b.dataset.id === key));
    $('link-label').textContent = `Or paste ${name === 'Anghami' ? 'an' : 'a'} ${name} link`;
    $('link').placeholder = placeholder;
    $('hint').textContent = hint;
    $('starter').textContent = `Try the ${starter.label}`;
    $('sign-in').textContent = `Open ${name}`;
    $('sign-in').href = signIn;
    showAccount();
  }

  $('services').append(...Object.entries(SERVICES).map(([key, { name }]) => {
    const b = make('button', {
      type: 'button', className: 'btn small', textContent: name,
      onclick: () => {
        $('link').value = '';
        clearLinkError();
        say('');
        chooseService(key);
        remember();
      },
    });
    b.dataset.id = key;
    return b;
  }));
  $('link-form').onsubmit = (e) => {
    e.preventDefault();
    load($('link').value);
  };
  $('starter').onclick = () => load(SERVICES[settings.service].starter.url);
  $('open-window').onclick = () => load(link, true);
  $('music-remove').onclick = () => {
    remove();
    settings.link = '';
    $('link').value = '';
    remember();
    $('link').focus();
  };

  return {
    get service() {
      return service;
    },
    get busy() {
      return loading || service !== null;
    },
    start: () => {
      chooseService(settings.service);
      return settings.link ? load(settings.link) : undefined;
    },
    play,
    pause,
    end,
  };
}
