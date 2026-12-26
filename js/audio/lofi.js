// An endless, slightly random lofi loop: electric-piano chords, soft bass,
// swung drums and now and then a few notes of melody.
const BPM = 74;
const STEP = 60 / BPM / 4;
const SWING = STEP * 0.32;
const BARS = [
  { bass: 38, notes: [53, 57, 60, 64] }, // Dm9
  { bass: 43, notes: [53, 57, 59, 64] }, // G13
  { bass: 36, notes: [52, 55, 59, 62] }, // Cmaj9
  { bass: 45, notes: [55, 59, 60, 64] }, // Am9
];
const MELODY = [72, 74, 76, 79, 81];
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

export function makeLofi(ctx, out) {
  const tape = ctx.createBiquadFilter();
  tape.type = 'lowpass';
  tape.frequency.value = 3200;
  // A slowly moving delay bends the pitch a little, like a worn cassette.
  const wow = ctx.createDelay(0.05);
  wow.delayTime.value = 0.012;
  const drift = ctx.createOscillator();
  const depth = ctx.createGain();
  drift.frequency.value = 0.55;
  depth.gain.value = 0.0011;
  drift.connect(depth).connect(wow.delayTime);
  drift.start();
  const level = ctx.createGain();
  level.gain.value = 1.6;
  tape.connect(wow).connect(level).connect(out);

  const noise = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
  noise.getChannelData(0).forEach((_, i, data) => (data[i] = Math.random() * 2 - 1));

  function tone(type, freq, at, length, peak, attack = 0.01) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(peak, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0005, at + length);
    osc.connect(g).connect(tape);
    osc.start(at);
    osc.stop(at + length + 0.02);
    return osc;
  }

  function hit(at, length, peak, type, freq) {
    const src = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    src.buffer = noise;
    f.type = type;
    f.frequency.value = freq;
    g.gain.setValueAtTime(peak, at);
    g.gain.exponentialRampToValueAtTime(0.0005, at + length);
    src.connect(f).connect(g).connect(tape);
    src.start(at, 0, length);
  }

  function keys(notes, at, length, peak) {
    notes.forEach((n, i) => {
      const t = at + i * 0.014;
      tone('triangle', hz(n), t, length, peak);
      tone('sine', hz(n + 12), t, length * 0.5, peak * 0.3);
    });
  }

  function step(i, at) {
    const s = i % 16;
    const bar = BARS[Math.floor(i / 16) % BARS.length];
    const intro = i < 32;
    if (s === 0) keys(bar.notes, at, STEP * 15, 0.075);
    if (s === 10 && Math.random() < 0.55) keys(bar.notes.slice(1), at, STEP * 6, 0.04);
    if (s === 0 || s === 7 || (s === 11 && Math.random() < 0.4)) {
      tone('sine', hz(bar.bass + (s === 11 ? 7 : 0)), at, STEP * 5, 0.24, 0.02);
    }
    if (s % 4 === 2 && i >= 64 && Math.random() < 0.24) {
      const note = MELODY[Math.floor(Math.random() * MELODY.length)];
      tone('sine', hz(note), at, STEP * 7, 0.06, 0.02);
    }
    if (intro) return;
    if (s === 0 || s === 7 || s === 10) {
      const kick = tone('sine', 110, at, 0.24, 0.42, 0.003);
      kick.frequency.setValueAtTime(110, at);
      kick.frequency.exponentialRampToValueAtTime(44, at + 0.09);
    }
    if (s === 4 || s === 12) hit(at + 0.008, 0.17, 0.2, 'bandpass', 1500);
    if (s % 2 === 0) hit(at, 0.045, s % 4 === 0 ? 0.05 : 0.085, 'highpass', 6500);
  }

  let index = 0;
  let next = ctx.currentTime + 0.08;
  return {
    /** Queues every note up to `until`, in audio-clock seconds. */
    schedule(until) {
      // After a long sleep, carry on from now instead of rushing to catch up.
      if (next < ctx.currentTime) next = ctx.currentTime + 0.08;
      while (next < until) {
        step(index, next + (index % 2 ? SWING : 0));
        index += 1;
        next += STEP;
      }
    },
    stop() {
      drift.stop();
      level.disconnect();
    },
  };
}
