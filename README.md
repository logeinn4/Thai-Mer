# Thai-Mer

A lofi focus timer. Pick a length, a pixel-art scene and some sounds, or bring your own music from Spotify, Anghami or YouTube Music.

## Run it

You need [Node.js](https://nodejs.org) 20 or newer. There is nothing to install.

```
npm run dev
```

Then open <http://127.0.0.1:5173>. Opening `index.html` as a file won't work, because browsers block modules and YouTube there.

`npm test` runs the tests.

## What's inside

- **Timer:** 15, 25, 45 or 60 minutes, or any length up to 12 hours. It stays accurate in a background tab.
- **Scenes:** Rainy desk, Night train, Lantern river, Island sunset, Beirut balcony, Snow cabin, Solar system, Moon camp, Cat café, Desert camp, Blossom garden, Rooftop night, Sunflower field, Panda zoo. All are drawn in code, with no image files. Search them by name or by what's in them, such as "cat", "rain" or "sea".
- **Things to click:** every scene reacts. Pet the animals, switch lamps on and off, let go of lanterns, start fireworks, or click a planet to read a fact about it.
- **Sounds:** a lofi beat, rain, thunder, waves, fireplace, wind, birdsong, a stream, wind chimes, café chatter, a purring cat, the city at night, deep space, crickets, train, vinyl and brown noise. All are generated in the browser, with no audio files.
- **Keys:** `Space` starts and pauses, `F` is full screen, `Esc` closes a panel.

## Music services

Paste a link and that service's official player loads. This works without any setup.

| Service | Starts and pauses with the timer | Good to know |
| --- | --- | --- |
| Spotify | Yes | Full songs need you to be signed in to Spotify in the same browser. Otherwise it plays previews. |
| YouTube Music | Yes | Some labels block playing outside YouTube. Private playlists need a connected account. Personal mixes don't work. |
| Anghami | No, press play yourself | Playlists open in Anghami's own window, using your sign-in there. The window closes when time is up, but doesn't stop when you pause. |

## Connect accounts

Connecting shows your own playlists in the Music panel. The site only asks to read playlists. Sign-in happens on Spotify's or Google's own page, and the resulting token stays in your browser.

Spotify and Google each need a free app ID first. App IDs are public, so they are safe to commit. Never put a client *secret* in this project; it doesn't use one.

### Spotify

1. Sign in at [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) and create an app. Tick **Web API**.
2. Add this redirect URI: `http://127.0.0.1:5173/callback.html`
3. Copy the **Client ID** into `spotifyClientId` in `js/config.js`.
4. To let someone else connect, add them under **User Management**.

New Spotify apps are on the Personal tier: the owner needs Spotify Premium, and only the owner and up to five people they add can connect. Opening it to everyone needs a registered business and Spotify's approval.

### YouTube Music

1. In [Google Cloud Console](https://console.cloud.google.com), create a project and turn on **YouTube Data API v3**.
2. Set up the OAuth consent screen, and add yourself as a test user.
3. Create an **OAuth client ID** of type **Web application** with this redirect URI: `http://127.0.0.1:5173/callback.html`
4. Copy the client ID into `googleClientId` in `js/config.js`.

Google sign-ins last one hour, then you connect again. Music that is already loaded keeps playing. Until Google verifies the app, only test users can connect, and they see an "unverified app" warning.

### Anghami

Not possible yet. Anghami has [published how sign-in will work](https://docs.sdk.anghami.com/usage-auth), but its developer portal isn't open and its server doesn't accept requests from websites. Instead, load an Anghami link and save it with a name, and it stays in your list.

Playlists open on Anghami's own site in a separate window, because Anghami's embedded player never receives your sign-in and fails for private playlists. If your browser blocks the window, allow pop-ups for this site. The timer can't pause that window, but closes it when time is up. For a public playlist, **Play here** uses the embedded player inside the page instead.

### After you put the site online

Add the online address too, such as `https://logeinn4.github.io/Thai-Mer/callback.html`, as a redirect URI in both places.

To remove access completely, use [Spotify's app list](https://www.spotify.com/account/apps/) or [Google's](https://myaccount.google.com/connections).

## Put it online

It's a static site, so any static host works. On GitHub: push this folder to a repository, then go to **Settings → Pages**, choose **Deploy from a branch**, and pick `main` and `/ (root)`.

## Security note

`index.html` limits which sites can run scripts or appear in frames. `'unsafe-eval'` is allowed only because Spotify's player script needs it.

## Add a scene

Copy a file in `js/scenes/`, give it an `id`, `name`, `accent` colour and default `sounds`, and add it to the list in `js/scenes/index.js`. Add `tags`, the extra words that search should find.

`create(w, h)` prepares the still parts and returns `playable(spots, anywhere, draw)` from `js/scenes/play.js`:

- `spots` lists what can be clicked: `spot([x, y], halfWidth, halfHeight, (fx, t, x, y) => …)`. Use `(t) => [x, y]` for something that moves.
- `anywhere` runs for a click that misses every spot.
- `draw(ctx, seconds)` paints a frame. `fx` has ready-made effects such as `hearts`, `say`, `ripple`, `puff` and `firework`.
