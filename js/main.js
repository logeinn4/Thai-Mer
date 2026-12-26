import { SOUNDS } from './audio/sounds.js';
import { SoundEngine } from './audio/engine.js';
import { drawTime } from './digits.js';
import { SERVICES, parseMusicLink } from './music/links.js';
import { createPlayer } from './music/players.js';
import { SCENES, Stage, thumbnail } from './scenes/index.js';
import { load, save } from './store.js';
import { MAX_SECONDS, Timer, formatTime } from './timer.js';

const $ = (id) => document.getElementById(id);
const body = document.body;
const TITLE = document.title;

function make(tag, props = {}, ...children) {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children);
  return el;
}

/* ---------- Settings, with anything odd in storage ignored ---------- */

const saved = load();
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const flag = (value, fallback) => (typeof value === 'boolean' ? value : fallback);
const level = (value, fallback) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : fallback);
const mixFor = (levels) =>
  Object.fromEntries(SOUNDS.map(({ id }) => [id, { on: id in levels, vol: levels[id] ?? 0.5 }]));

const settings = {
  seconds: Number.isFinite(saved.seconds) ? saved.seconds : 1500,
  scene: SCENES.some((s) => s.id === saved.scene) ? saved.scene : SCENES[0].id,
  match: flag(saved.match, true),
  moving: flag(saved.moving, !calm),
  volume: level(saved.volume, 0.7),
  chime: flag(saved.chime, true),
  notify: flag(saved.notify, false),
  sync: flag(saved.sync, true),
  service: Object.hasOwn(SERVICES, saved.service ?? '') ? saved.service : 'spotify',
  link: typeof saved.link === 'string' ? saved.link : '',
};
const sceneNow = () => SCENES.find((s) => s.id === settings.scene);
settings.mix = mixFor(sceneNow().sounds);
for (const { id } of SOUNDS) {
  const old = saved.mix?.[id];
  if (old) settings.mix[id] = { on: flag(old.on, false), vol: level(old.vol, 0.5) };
}
const remember = () => save(settings);

/* ---------- Timer ---------- */

const timer = new Timer(settings.seconds);
const engine = new SoundEngine();
engine.volume = settings.volume;

const clockTime = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
let shownTime = '';

function paintTime() {
  const text = formatTime(timer.leftMs);
  if (text !== shownTime) {
    shownTime = text;
    const { path, width } = drawTime(text);
    const svg = $('time').firstElementChild;
    svg.setAttribute('viewBox', `0 0 ${width} 9`);
    svg.firstElementChild.setAttribute('d', path);
    $('time').style.setProperty('--units', width);
    $('time-text').textContent = text;
    document.title = timer.state === 'idle' ? TITLE : `${text} · ${TITLE}`;
  }
  $('fill').style.transform = `scaleX(${timer.progress})`;
}

function paintState() {
  const { state } = timer;
  body.dataset.state = state;
  $('toggle').textContent = { idle: 'Start', running: 'Pause', paused: 'Resume', done: 'Start again' }[state];
  $('reset').hidden = state === 'idle';
  $('reset').textContent = state === 'done' ? 'New timer' : 'Reset';
  $('extend').hidden = state !== 'done';
  $('note').textContent = {
    idle: '',
    running: `Ends at ${clockTime.format(timer.endsAt)}`,
    paused: 'Paused',
    done: 'Time’s up',
  }[state];
  for (const b of document.querySelectorAll('[data-minutes]')) {
    b.setAttribute('aria-pressed', String(b.dataset.minutes * 60 === timer.duration));
  }
  shownTime = '';
  paintTime();
}

const announce = (text) => ($('announce').textContent = text);

function run() {
  engine.start();
  music.play();
  paintState();
  announce(`Timer running. ${$('note').textContent}.`);
}

function toggle() {
  if (timer.state === 'running') {
    timer.pause();
    engine.stop();
    music.pause();
    paintState();
    announce('Timer paused.');
  } else {
    timer.start();
    run();
  }
}

function reset() {
  // After "5 more minutes" the length goes back to the one that was chosen.
  timer.setDuration(settings.seconds);
  engine.stop();
  music.pause();
  paintState();
  announce('Timer reset.');
}

function finish() {
  engine.stop(3);
  music.end();
  if (settings.chime) engine.chime();
  if (settings.notify && globalThis.Notification?.permission === 'granted') {
    try {
      new Notification('Time’s up', { body: 'Your session is over.', icon: 'favicon.svg' });
    } catch {
      // Some phones only allow notifications from installed apps.
    }
  }
  paintState();
  announce('Time’s up.');
}

function setDuration(seconds) {
  settings.seconds = seconds;
  timer.setDuration(seconds);
  remember();
  paintState();
}

function tick() {
  if (timer.state !== 'running') return;
  if (timer.tick()) finish();
  else paintTime();
}
new Worker(new URL('./tick-worker.js', import.meta.url)).onmessage = tick;

$('toggle').onclick = toggle;
$('reset').onclick = () => {
  reset();
  $('toggle').focus({ preventScroll: true }); // Reset hides itself, so keep focus somewhere useful.
};
$('extend').onclick = () => {
  timer.extend(300);
  run();
  $('toggle').focus({ preventScroll: true });
};
for (const b of document.querySelectorAll('[data-minutes]')) {
  b.onclick = () => {
    showCustom(false);
    setDuration(b.dataset.minutes * 60);
  };
}

const custom = $('custom');
function showCustom(open) {
  custom.hidden = !open;
  $('custom-open').setAttribute('aria-expanded', String(open));
}
$('custom-open').onclick = () => {
  showCustom(custom.hidden);
  if (custom.hidden) return;
  const { h, m, s } = custom.elements;
  h.value = Math.floor(timer.duration / 3600);
  m.value = Math.floor((timer.duration % 3600) / 60);
  s.value = timer.duration % 60;
  m.select();
};
custom.onsubmit = (e) => {
  e.preventDefault();
  const { h, m, s } = custom.elements;
  const total = h.value * 3600 + m.value * 60 + Number(s.value);
  m.setCustomValidity(total < 1 ? 'Set at least one second.' : total > MAX_SECONDS ? 'The longest timer is 12 hours.' : '');
  if (!custom.reportValidity()) return;
  setDuration(total);
  showCustom(false);
  $('toggle').focus({ preventScroll: true });
};
custom.oninput = () => custom.elements.m.setCustomValidity('');

/* ---------- Scenes ---------- */

const stage = new Stage($('stage'));
stage.moving = settings.moving;

function paintScene() {
  const scene = sceneNow();
  document.documentElement.style.setProperty('--accent', scene.accent);
  $('scene-now').textContent = scene.name;
  for (const b of $('scene-list').children) b.setAttribute('aria-pressed', String(b.dataset.id === scene.id));
}

let swap = 0;
function chooseScene(id) {
  if (id === settings.scene) return;
  settings.scene = id;
  if (settings.match) {
    settings.mix = mixFor(sceneNow().sounds);
    applyMix();
    paintSounds();
  }
  remember();
  paintScene();
  $('curtain').classList.add('shut');
  clearTimeout(swap);
  swap = setTimeout(() => {
    stage.show(sceneNow());
    $('curtain').classList.remove('shut');
  }, calm ? 0 : 190);
}

function buildScenes() {
  $('scene-list').append(...SCENES.map((scene) => {
    const canvas = make('canvas');
    const button = make('button', { type: 'button', className: 'scene', onclick: () => chooseScene(scene.id) }, canvas, scene.name);
    button.dataset.id = scene.id;
    thumbnail(scene, canvas);
    return button;
  }));
  paintScene();
}

/* ---------- Sounds ---------- */

// Two songs at once is just noise, so the built-in beat steps aside for a player.
const muted = (id) => id === 'lofi' && (music.loading || music.service !== null);
const isOn = (id) => settings.mix[id].on && !muted(id);
const applyMix = () =>
  engine.setMix(Object.fromEntries(SOUNDS.map(({ id }) => [id, { on: isOn(id), vol: settings.mix[id].vol }])));

const fillRange = (input) => input.style.setProperty('--at', `${input.value}%`);
const rows = new Map();

function changeSound(id, change) {
  Object.assign(settings.mix[id], change);
  applyMix();
  engine.preview();
  remember();
  paintSounds();
}

for (const { id, name } of SOUNDS) {
  const button = make('button', {
    type: 'button', className: 'btn', textContent: name,
    onclick: () => changeSound(id, { on: !settings.mix[id].on }),
  });
  const range = make('input', {
    type: 'range', min: 0, max: 100, ariaLabel: `${name} volume`,
    oninput: () => changeSound(id, { vol: range.value / 100, on: range.value > 0 }),
  });
  const row = make('div', { className: 'sound' }, button, range);
  rows.set(id, { row, button, range });
  $('sound-list').append(row);
}

function paintSounds() {
  for (const [id, { row, button, range }] of rows) {
    const { vol } = settings.mix[id];
    const on = isOn(id);
    button.disabled = range.disabled = muted(id);
    button.setAttribute('aria-pressed', String(on));
    row.classList.toggle('off', !on);
    range.value = Math.round(vol * 100);
    fillRange(range);
  }
  const names = SOUNDS.filter((s) => isOn(s.id)).map((s) => s.name);
  $('beat-note').hidden = !muted('lofi');
  $('sounds-now').textContent = names.length ? (names.length === 1 ? names[0] : `${names.length} on`) : 'Off';
}

$('volume').value = settings.volume * 100;
fillRange($('volume'));
$('volume').oninput = (e) => {
  settings.volume = e.target.value / 100;
  fillRange(e.target);
  engine.setVolume(settings.volume);
  engine.preview();
  remember();
};

/* ---------- Music ---------- */

const music = {
  player: null,
  service: null,
  loading: false,
  request: 0,

  async load(link) {
    const item = parseMusicLink(link);
    if (item.service && item.service !== settings.service) chooseService(item.service);
    if (!item.ok) {
      say(item.error);
      $('link').setAttribute('aria-invalid', 'true');
      return;
    }
    $('link').removeAttribute('aria-invalid');
    $('link').value = link.trim();
    this.loading = true;
    this.remove();
    const request = this.request;
    const current = () => request === this.request;
    say(`Loading ${SERVICES[item.service].name}…`);
    try {
      const player = await createPlayer($('player'), item, {
        isCurrent: current,
        onError: (text) => current() && say(text),
      });
      if (!current()) return player.destroy();
      this.loading = false;
      this.player = player;
      this.service = item.service;
      this.link = link.trim();
      settings.link = this.link;
      remember();
      say('');
      paintMusic();
      if (timer.state === 'running') this.play();
    } catch (error) {
      if (!current()) return;
      this.loading = false;
      $('player').replaceChildren();
      paintMusic();
      say(error.message);
    }
  },

  play() {
    if (settings.sync) this.player?.play();
  },
  pause() {
    if (settings.sync) this.player?.pause();
  },
  end() {
    if (!settings.sync || !this.player) return;
    this.player.pause();
    if (!this.player.canControl) {
      // Reloading the Anghami player is the only way to silence it.
      this.load(this.link);
    }
  },
  remove() {
    this.request += 1;
    this.player?.destroy();
    this.player = null;
    this.service = null;
    $('player').replaceChildren();
    paintMusic();
  },
};

const say = (text) => ($('music-message').textContent = text);

function paintMusic() {
  $('music-now').textContent = music.service ? SERVICES[music.service].name : 'Connect';
  $('music-remove').hidden = !music.service;
  applyMix();
  paintSounds();
}

function chooseService(key) {
  const service = SERVICES[key];
  settings.service = key;
  for (const b of $('services').children) b.setAttribute('aria-pressed', String(b.dataset.id === key));
  $('link-label').textContent = `Paste a ${service.name} link`.replace('a Anghami', 'an Anghami');
  $('link').placeholder = service.placeholder;
  $('hint').textContent = service.hint;
  $('starter').textContent = `Try the ${service.starter.label}`;
  $('sign-in').textContent = `Open ${service.name}`;
  $('sign-in').href = service.signIn;
}

$('services').append(...Object.entries(SERVICES).map(([key, { name }]) => {
  const b = make('button', {
    type: 'button', className: 'btn small', textContent: name,
    onclick: () => {
      chooseService(key);
      $('link').value = '';
      $('link').removeAttribute('aria-invalid');
      say('');
      remember();
    },
  });
  b.dataset.id = key;
  return b;
}));
$('link-form').onsubmit = (e) => {
  e.preventDefault();
  music.load($('link').value);
};
$('starter').onclick = () => music.load(SERVICES[settings.service].starter.url);
$('music-remove').onclick = () => {
  music.remove();
  settings.link = '';
  $('link').value = '';
  remember();
  $('link').focus();
};
$('music-expand').onclick = () => openPanel('music');

/* ---------- Panels ---------- */

const PANELS = ['scenes', 'sounds', 'music'];
let openNow = null;

function openPanel(name) {
  openNow = name;
  for (const id of PANELS) {
    const isOpen = id === name;
    // A loaded player stays on screen, folded down, so the music keeps going.
    const mini = id === 'music' && !isOpen && music.player !== null;
    $(id).classList.toggle('mini', mini);
    $(id).hidden = !isOpen && !mini;
    document.querySelector(`[data-panel='${id}']`).setAttribute('aria-expanded', String(isOpen));
  }
  $('music-title').textContent = name !== 'music' && music.service ? SERVICES[music.service].name : 'Music';
  document.querySelector('#music .close').hidden = name !== 'music';
  if (name) $(`${name}-title`).focus({ preventScroll: true });
}

function closePanel() {
  const was = openNow;
  openPanel(null);
  if (was) document.querySelector(`[data-panel='${was}']`).focus({ preventScroll: true });
}

for (const b of document.querySelectorAll('[data-panel]')) {
  b.onclick = () => (openNow === b.dataset.panel ? closePanel() : openPanel(b.dataset.panel));
}
for (const b of document.querySelectorAll('.close')) b.onclick = closePanel;
$('stage').onclick = () => openNow && openPanel(null);

/* ---------- Checkboxes ---------- */

for (const key of ['match', 'moving', 'chime', 'sync', 'notify']) {
  $(key).checked = settings[key];
  $(key).onchange = (e) => {
    settings[key] = e.target.checked;
    remember();
  };
}
$('moving').addEventListener('change', () => (stage.moving = settings.moving));
$('notify').addEventListener('change', async () => {
  $('notify-message').textContent = '';
  if (!settings.notify) return;
  const answer = 'Notification' in window ? await Notification.requestPermission() : 'denied';
  if (answer === 'granted') return;
  settings.notify = $('notify').checked = false;
  remember();
  $('notify-message').textContent = 'Notifications are blocked. Allow them for this site in your browser settings.';
});

/* ---------- Full screen, keyboard, quiet mode ---------- */

function fullscreen() {
  const change = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  change.catch(() => announce('Full screen isn’t available here.'));
}
$('fullscreen').hidden = !document.fullscreenEnabled;
$('fullscreen').onclick = fullscreen;
document.onfullscreenchange = () => {
  $('fullscreen').ariaLabel = document.fullscreenElement ? 'Leave full screen' : 'Full screen';
};

addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && openNow) return closePanel();
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest?.('input, button, a')) return;
  if (e.key === ' ') {
    e.preventDefault();
    toggle();
  } else if (e.key.toLowerCase() === 'f' && document.fullscreenEnabled) fullscreen();
});

let rest = 0;
function wake() {
  body.classList.remove('quiet');
  clearTimeout(rest);
  rest = setTimeout(() => {
    if (timer.state === 'running' && !openNow && !document.querySelector('.chrome :focus-visible, .actions :focus-visible')) {
      body.classList.add('quiet');
    }
  }, 5000);
}
for (const type of ['pointermove', 'pointerdown', 'keydown', 'focusin']) addEventListener(type, wake, { passive: true });

/* ---------- Go ---------- */

chooseService(settings.service);
paintMusic();
paintState();
stage.show(sceneNow());
buildScenes();
wake();
if (settings.link) music.load(settings.link).then(() => openNow === null && openPanel(null));
