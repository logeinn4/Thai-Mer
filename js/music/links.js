// Turns a pasted link into something a player can load. Only IDs that match a
// strict pattern get through, because they end up in iframe addresses.
export const SERVICES = {
  spotify: {
    name: 'Spotify',
    placeholder: 'https://open.spotify.com/playlist/…',
    hint: 'You hear full songs when you’re signed in to Spotify in this browser, and short previews when you’re not.',
    signIn: 'https://accounts.spotify.com/login',
    starter: { label: 'Lofi Girl playlist', url: 'https://open.spotify.com/playlist/0vvXsWCC9xrXsKd4FyS8kM' },
  },
  anghami: {
    name: 'Anghami',
    placeholder: 'https://play.anghami.com/playlist/…',
    hint: 'Press play in the Anghami player yourself. It can’t pause with the timer, but it stops when time is up.',
    signIn: 'https://play.anghami.com/',
    starter: { label: 'Top Arabic playlist', url: 'https://play.anghami.com/playlist/5890887' },
  },
  youtube: {
    name: 'YouTube Music',
    placeholder: 'https://music.youtube.com/watch?v=…',
    hint: 'Songs, videos and playlists work. Some labels block playing outside YouTube.',
    signIn: 'https://music.youtube.com/',
    starter: { label: 'Lofi Girl mix', url: 'https://www.youtube.com/watch?v=n61ULEU7CO0' },
  },
};

const bad = (error, service) => ({ ok: false, error, service });
const good = (service, type, id, extra = {}) => ({ ok: true, service, type, id, ...extra });

export function parseMusicLink(input) {
  const text = String(input ?? '').trim();
  if (!text) return bad('Paste a link first.');

  const uri = text.match(/^spotify:(track|album|playlist|artist|episode|show):([A-Za-z0-9]{22})$/);
  if (uri) return good('spotify', uri[1], uri[2]);

  let url;
  try {
    url = new URL(/^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`);
  } catch {
    return bad('That doesn’t look like a link.');
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return bad('That doesn’t look like a link.');

  const host = url.hostname.toLowerCase();
  if (host === 'open.spotify.com') return spotify(url);
  if (host === 'spotify.link' || host === 'spotify.app.link') {
    return bad('That’s a short link. Open it, then copy the full open.spotify.com address.', 'spotify');
  }
  if (host === 'anghami.com' || host.endsWith('.anghami.com')) return anghami(url, host);
  if (host === 'youtu.be' || host === 'youtube.com' || host.endsWith('.youtube.com')) return youtube(url, host);
  return bad('Use a link from Spotify, Anghami or YouTube Music.');
}

function spotify(url) {
  const m = url.pathname.match(
    /^\/(?:intl-[a-z-]+\/)?(?:embed\/)?(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]{22})\/?$/i,
  );
  return m
    ? good('spotify', m[1].toLowerCase(), m[2])
    : bad('Use a link to a Spotify song, album, playlist, artist or podcast.', 'spotify');
}

function anghami(url, host) {
  const m = url.pathname.match(/^\/(song|album|playlist|artist)\/(\d{1,20})(?:\/|$)/i);
  if (m) return good('anghami', m[1].toLowerCase(), m[2]);
  if (host === 'open.anghami.com') {
    return bad('That’s a short link. Open it, then copy the full play.anghami.com address.', 'anghami');
  }
  return bad('Use a link to an Anghami song, album, playlist or artist.', 'anghami');
}

function youtube(url, host) {
  const list = url.searchParams.get('list') ?? '';
  const path = url.pathname.match(/^\/(?:live|shorts|embed)\/([\w-]{11})\/?$/)?.[1];
  const video = host === 'youtu.be' ? url.pathname.slice(1) : (url.searchParams.get('v') ?? path ?? '');
  const hasVideo = /^[\w-]{11}$/.test(video);
  // "RD…" lists are personal radio mixes and "LM"/"WL" are private, so none of
  // them play when embedded. "LL" (liked videos) works for a connected account.
  const hasList = /^[\w-]{10,64}$/.test(list) && !list.startsWith('RD');
  if (hasVideo) return good('youtube', 'video', video, hasList ? { list } : {});
  if (hasList) return good('youtube', 'playlist', list);
  if (list === 'LL') return good('youtube', 'playlist', list, { personal: true });
  if (list) return bad('That list is personal to your account. Use a public playlist or a single song.', 'youtube');
  return bad('Use a link to a song, video or playlist. For an album, press Share and copy that link.', 'youtube');
}
