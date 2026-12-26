# Thai-Mer

A lofi focus timer. Pick a length, a pixel-art scene and some sounds, or bring your own music from Spotify, Anghami or YouTube Music.

## Run it

You need [Node.js](https://nodejs.org) 20 or newer. There is nothing to install.

```
npm run dev
```

Then open <http://localhost:5173>. Opening `index.html` as a file won't work, because browsers block modules and YouTube there.

`npm test` runs the tests.

## What's inside

- **Timer:** 15, 25, 45 or 60 minutes, or any length up to 12 hours. It stays accurate in a background tab.
- **Scenes:** Rainy desk, Night train, Lantern river, Island sunset, Noodle street, Snow cabin. All are drawn in code, with no image files.
- **Sounds:** a lofi beat, rain, thunder, waves, fireplace, wind, crickets, train, vinyl and brown noise. All are generated in the browser, with no audio files.
- **Keys:** `Space` starts and pauses, `F` is full screen, `Esc` closes a panel.

## Music services

Paste a link and that service's official player loads. No API keys are needed, and the site never sees your account.

| Service | Starts and pauses with the timer | Good to know |
| --- | --- | --- |
| Spotify | Yes | Full songs need you to be signed in to Spotify in the same browser. Otherwise it plays previews. |
| YouTube Music | Yes | Some labels block playing outside YouTube. Personal mixes and private playlists don't work. |
| Anghami | No, press play yourself | Its player has no remote control. It stops when time is up, but not when you pause. |

## Put it online

It's a static site, so any static host works. On GitHub: push this folder to a repository, then go to **Settings → Pages**, choose **Deploy from a branch**, and pick `main` and `/ (root)`.

## Security note

`index.html` limits which sites can run scripts or appear in frames. `'unsafe-eval'` is allowed only because Spotify's player script needs it.

## Add a scene

Copy a file in `js/scenes/`, give it an `id`, `name`, `accent` colour and default `sounds`, and add it to the list in `js/scenes/index.js`. `create(w, h)` prepares the still parts and returns a `draw(ctx, seconds)` function.
