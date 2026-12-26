import { SOUNDS } from './sounds.js';

const FADE = 1.2;
const PREVIEW_MS = 7000;
const LOOKAHEAD = 2.5; // Background tabs may only wake once a second.

export class SoundEngine {
  #ctx = null;
  #master = null;
  #active = new Map();
  #session = false;
  #preview = 0;
  #sleep = 0;
  #pump = 0;
  mix = {};
  volume = 0.7;

  #open() {
    if (!this.#ctx) {
      this.#ctx = new AudioContext({ latencyHint: 'playback' });
      this.#master = this.#ctx.createGain();
      this.#master.gain.value = this.volume;
      const limiter = this.#ctx.createDynamicsCompressor();
      limiter.threshold.value = -10;
      limiter.ratio.value = 8;
      this.#master.connect(limiter).connect(this.#ctx.destination);
    }
    clearTimeout(this.#sleep);
    // Rejects only if the page closes; a blocked context resumes on the next click.
    if (this.#ctx.state !== 'running') this.#ctx.resume().catch(() => {});
    return this.#ctx;
  }

  get audible() {
    return this.#session || this.#preview !== 0;
  }

  start() {
    this.#session = true;
    this.#endPreview();
    this.#apply();
  }

  stop(fade = FADE) {
    this.#session = false;
    this.#endPreview();
    this.#apply(fade);
  }

  setMix(mix) {
    this.mix = mix;
    if (this.audible) this.#apply();
  }

  setVolume(value) {
    this.volume = value;
    this.#master?.gain.setTargetAtTime(value, this.#ctx.currentTime, 0.05);
  }

  /** Lets people hear the mix for a few seconds while the timer isn't running. */
  preview() {
    if (this.#session) return;
    clearTimeout(this.#preview);
    this.#preview = setTimeout(() => this.stop(), PREVIEW_MS);
    this.#apply();
  }

  #endPreview() {
    clearTimeout(this.#preview);
    this.#preview = 0;
  }

  #apply(fade = FADE) {
    const wanted = this.audible ? SOUNDS.filter((s) => this.mix[s.id]?.on && this.mix[s.id].vol > 0) : [];
    if (!wanted.length && !this.#active.size) return;
    const ctx = this.#open();

    for (const sound of wanted) {
      let voice = this.#active.get(sound.id);
      if (!voice) {
        const out = ctx.createGain();
        out.gain.value = 0;
        out.connect(this.#master);
        voice = { out, node: sound.make(ctx, out) };
        this.#active.set(sound.id, voice);
      }
      voice.out.gain.setTargetAtTime(this.mix[sound.id].vol ** 1.6, ctx.currentTime, 0.25);
    }

    for (const [id, voice] of this.#active) {
      if (wanted.some((s) => s.id === id)) continue;
      this.#active.delete(id);
      voice.out.gain.cancelScheduledValues(ctx.currentTime);
      voice.out.gain.setTargetAtTime(0, ctx.currentTime, fade / 4);
      setTimeout(() => {
        voice.node.stop();
        voice.out.disconnect();
      }, fade * 1000 + 200);
    }

    clearInterval(this.#pump);
    if (this.#active.size) {
      const pump = () => {
        for (const { node } of this.#active.values()) node.schedule?.(ctx.currentTime + LOOKAHEAD);
      };
      pump();
      this.#pump = setInterval(pump, 300);
    } else {
      this.#sleep = setTimeout(() => ctx.suspend(), fade * 1000 + 6000);
    }
  }

  /** Three soft bells for the end of a session. */
  chime() {
    const ctx = this.#open();
    [659.25, 783.99, 1046.5].forEach((f, i) => {
      for (const [mult, peak] of [[1, 0.22], [2.76, 0.05]]) {
        const at = ctx.currentTime + 0.05 + i * 0.42;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.frequency.value = f * mult;
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(peak, at + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0005, at + 2.6);
        osc.connect(g).connect(ctx.destination);
        osc.start(at);
        osc.stop(at + 2.7);
      }
    });
    if (!this.#active.size) {
      clearTimeout(this.#sleep);
      this.#sleep = setTimeout(() => ctx.suspend(), 8000);
    }
  }
}
