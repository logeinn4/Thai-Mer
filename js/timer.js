// Countdown logic. It works from a wall-clock deadline rather than counting
// ticks, so it stays right when the browser slows down a background tab.
export const MAX_SECONDS = 12 * 3600;

export class Timer {
  #now;
  #deadline = 0;
  #left;

  constructor(seconds = 1500, now = () => Date.now()) {
    this.#now = now;
    this.duration = clampSeconds(seconds);
    this.#left = this.duration * 1000;
    this.state = 'idle'; // idle | running | paused | done
  }

  get leftMs() {
    return this.state === 'running' ? Math.max(0, this.#deadline - this.#now()) : this.#left;
  }

  get progress() {
    return 1 - this.leftMs / (this.duration * 1000);
  }

  get endsAt() {
    return new Date(this.#now() + this.leftMs);
  }

  setDuration(seconds) {
    this.duration = clampSeconds(seconds);
    this.reset();
  }

  start() {
    if (this.state === 'running') return;
    if (this.state === 'done') this.reset();
    this.#deadline = this.#now() + this.#left;
    this.state = 'running';
  }

  pause() {
    if (this.state !== 'running') return;
    this.#left = this.leftMs;
    this.state = 'paused';
  }

  reset() {
    this.#left = this.duration * 1000;
    this.state = 'idle';
  }

  /** Adds time to a finished timer and carries on. */
  extend(seconds) {
    this.duration = clampSeconds(seconds);
    this.reset();
    this.start();
  }

  /** Returns true exactly once, when the countdown reaches zero. */
  tick() {
    if (this.state !== 'running' || this.leftMs > 0) return false;
    this.#left = 0;
    this.state = 'done';
    return true;
  }
}

export function clampSeconds(value) {
  const seconds = Math.round(Number(value));
  if (!Number.isFinite(seconds)) return 60;
  return Math.min(MAX_SECONDS, Math.max(1, seconds));
}

export function formatTime(ms) {
  const total = Math.ceil(ms / 1000);
  const h = Math.floor(total / 3600);
  const pad = (n) => String(n).padStart(2, '0');
  const rest = `${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
  return h ? `${h}:${rest}` : rest;
}
