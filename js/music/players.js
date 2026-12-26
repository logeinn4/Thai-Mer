// One small wrapper per service, all with the same shape:
// { canControl, play(), pause(), destroy() }
const LOAD_TIMEOUT = 15000;
const scripts = new Map();

/** Loads a service's player script once; a failed load can be tried again. */
function loadApi(src, callbackName) {
  if (!scripts.has(src)) {
    const promise = new Promise((resolve, reject) => {
      const tag = document.createElement('script');
      const fail = () => {
        clearTimeout(timer);
        scripts.delete(src);
        tag.remove();
        reject(new Error('The player didn’t load. Check your connection or ad blocker, then try again.'));
      };
      const timer = setTimeout(fail, LOAD_TIMEOUT);
      window[callbackName] = (api) => {
        clearTimeout(timer);
        resolve(api);
      };
      tag.src = src;
      tag.async = true;
      tag.onerror = fail;
      document.head.append(tag);
    });
    scripts.set(src, promise);
  }
  return scripts.get(src);
}

function mountPoint(slot) {
  const el = document.createElement('div');
  slot.replaceChildren(el);
  return el;
}

async function spotify(slot, item, { isCurrent }) {
  const api = await loadApi('https://open.spotify.com/embed/iframe-api/v1', 'onSpotifyIframeApiReady');
  if (!isCurrent()) throw new Error('Replaced by a newer link.');
  const uri = `spotify:${item.type}:${item.id}`;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Spotify took too long to answer. Try again.')), LOAD_TIMEOUT);
    api.createController(mountPoint(slot), { uri, width: '100%', height: 152 }, (controller) => {
      let begun = false;
      controller.addListener('playback_update', (e) => {
        if (!e.data.isPaused) begun = true;
      });
      controller.addListener('ready', () => {
        clearTimeout(timer);
        resolve({
          canControl: true,
          play: () => (begun ? controller.resume() : controller.play()),
          pause: () => controller.pause(),
          destroy: () => controller.destroy(),
        });
      });
    });
  });
}

const BLOCKED = 'YouTube won’t play this one here. It may be blocked on other sites or no longer available.';
const YOUTUBE_ERRORS = {
  2: 'YouTube doesn’t recognise that link.',
  5: 'YouTube couldn’t play that here.',
  100: 'That video is private or has been removed.',
  101: BLOCKED,
  150: BLOCKED,
  153: 'YouTube couldn’t identify this site. Open it from a web address, not as a file.',
};

async function youtube(slot, item, { isCurrent, onError }) {
  await loadApi('https://www.youtube.com/iframe_api', 'onYouTubeIframeAPIReady');
  if (!isCurrent()) throw new Error('Replaced by a newer link.');
  const { YT } = window;
  const [first, ...rest] = item.videos ?? [];
  const list = first ? null : item.type === 'playlist' ? item.id : item.list;
  const videoId = first ?? (item.type === 'video' ? item.id : null);
  let playing = false;
  let stuck = false; // The current song can't play, so the next play should skip it
  let skips = 0;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('YouTube took too long to answer. Try again.')), LOAD_TIMEOUT);
    const player = new YT.Player(mountPoint(slot), {
      width: '100%',
      height: 200,
      ...(videoId && { videoId }),
      playerVars: { playsinline: 1, rel: 0, origin: location.origin, ...(list && { listType: 'playlist', list }), ...(rest.length && { playlist: rest.join(',') }) },
      events: {
        onReady: () => {
          clearTimeout(timer);
          resolve({
            canControl: true,
            play: () => {
              playing = true;
              if (stuck) player.nextVideo();
              else player.playVideo();
              stuck = false;
            },
            pause: () => {
              playing = false;
              player.pauseVideo();
            },
            destroy: () => player.destroy(),
          });
        },
        onError: (e) => {
          // One blocked song shouldn't stop a whole playlist.
          if (skips < rest.length) {
            skips += 1;
            if (playing) player.nextVideo();
            else stuck = true;
            return;
          }
          onError(YOUTUBE_ERRORS[e.data] ?? 'YouTube couldn’t play that. Try another link.');
        },
      },
    });
  });
}

// Anghami's embedded player never gets the listener's sign-in, so it can't read
// private playlists. Anghami's own site can, in a window of its own.
function anghamiWindow(slot, item) {
  const popup = window.open('about:blank', '_blank', 'popup,width=1100,height=760');
  if (!popup) throw new Error('Your browser blocked the Anghami window. Allow pop-ups for this site, then try again.');
  // Leave popup.opener alone: a window cut off from this page can't be closed by it.
  popup.location.href = `https://play.anghami.com/${item.type}/${item.id}`;
  const note = document.createElement('p');
  note.textContent = 'Your playlist is open in the Anghami window. Press play there. It closes when the timer ends.';
  slot.replaceChildren(note);
  return { canControl: false, play() {}, pause() {}, destroy: () => popup.close() };
}

async function anghami(slot, item, { onError }) {
  if (!item.here) return anghamiWindow(slot, item);
  const frame = document.createElement('iframe');
  frame.src = `https://widget.anghami.com/${item.type}/${item.id}?theme=fulldark&layout=wide`;
  frame.title = 'Anghami player';
  frame.allow = 'autoplay; encrypted-media';
  frame.height = item.type === 'song' ? 152 : 300;
  slot.replaceChildren(frame);
  // For some playlists the widget moves to a page that can't be shown inside
  // another site. The browser then draws a grey "blocked" box, so replace it.
  const blocked = (e) => {
    if (e.effectiveDirective !== 'frame-src' || !frame.isConnected) return;
    frame.remove();
    onError('Anghami doesn’t let this playlist play inside other sites. Open it in the Anghami window instead.', true);
  };
  document.addEventListener('securitypolicyviolation', blocked);
  // Anghami's widget can't be controlled from outside, so removing it is the
  // only way to stop it.
  return { canControl: false, play() {}, pause() {}, destroy() {
    document.removeEventListener('securitypolicyviolation', blocked);
    frame.remove();
  } };
}

const makers = { spotify, youtube, anghami };

export const createPlayer = (slot, item, events) => makers[item.service](slot, item, events);
