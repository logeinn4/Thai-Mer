// Every sound is synthesised here, so there are no audio files to load or license.
// Each `make(ctx, out)` starts a sound into `out` and returns { stop, schedule? }.
import { makeLofi } from './lofi.js';

const rand = (a, b) => a + Math.random() * (b - a);

const white = () => () => Math.random() * 2 - 1;
const brown = () => {
  let v = 0;
  return () => (v = (v + 0.02 * (Math.random() * 2 - 1)) / 1.02) * 3.5;
};
const pink = () => {
  let a = 0, b = 0, c = 0;
  return () => {
    const w = Math.random() * 2 - 1;
    a = 0.99765 * a + w * 0.099046;
    b = 0.963 * b + w * 0.2965164;
    c = 0.57 * c + w * 1.0526913;
    return (a + b + c + w * 0.1848) * 0.22;
  };
};

/** A noise loop whose end is blended into its start, so the join is silent. */
function noiseLoop(ctx, seconds, kind) {
  const rate = ctx.sampleRate;
  const n = Math.floor(seconds * rate);
  const fade = Math.floor(rate * 0.4);
  const next = kind();
  const raw = Float32Array.from({ length: n + fade }, next);
  const buffer = ctx.createBuffer(1, n, rate);
  const out = buffer.getChannelData(0);
  for (let i = 0; i < n; i++) {
    const k = i < fade ? i / fade : 1;
    out[i] = k === 1 ? raw[i] : raw[i] * Math.sqrt(k) + raw[n + i] * Math.sqrt(1 - k);
  }
  return buffer;
}

/** A loop made of separate events; each event wraps around the end. */
function eventLoop(ctx, seconds, paint) {
  const rate = ctx.sampleRate;
  const n = Math.floor(seconds * rate);
  const buffer = ctx.createBuffer(1, n, rate);
  const out = buffer.getChannelData(0);
  paint((at, length, sample) => {
    const start = Math.floor(at * rate);
    const count = Math.floor(length * rate);
    for (let i = 0; i < count; i++) out[(start + i) % n] += sample(i / rate);
  });
  return buffer;
}

const click = (amp, decay) => (t) => (Math.random() * 2 - 1) * amp * Math.exp(-t / decay);

function rig(ctx, out) {
  const sources = [];
  return {
    loop(buffer, gain, ...filters) {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const g = ctx.createGain();
      g.gain.value = gain;
      let node = src;
      const made = filters.map(([type, frequency, Q = 0.7]) => {
        const f = ctx.createBiquadFilter();
        f.type = type;
        f.frequency.value = frequency;
        f.Q.value = Q;
        node.connect(f);
        return (node = f);
      });
      node.connect(g).connect(out);
      src.start(0, Math.random() * buffer.duration);
      sources.push(src);
      return { gain: g.gain, filters: made };
    },
    lfo(param, frequency, depth) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.value = frequency;
      g.gain.value = depth;
      osc.connect(g).connect(param);
      osc.start();
      sources.push(osc);
    },
    stop() {
      for (const s of sources) s.stop();
    },
  };
}

const build = (fn) => (ctx, out) => {
  const r = rig(ctx, out);
  fn(r, ctx);
  return { stop: r.stop };
};

export const SOUNDS = [
  { id: 'lofi', name: 'Lofi beat', make: makeLofi },
  {
    id: 'rain',
    name: 'Rain',
    make: build((r, ctx) => {
      r.loop(noiseLoop(ctx, 7, pink), 0.5, ['highpass', 500], ['lowpass', 7000]);
      const drops = eventLoop(ctx, 9, (add) => {
        for (let i = 0; i < 420; i++) {
          const f = rand(900, 3200), amp = rand(0.02, 0.16);
          add(rand(0, 9), 0.03, (t) => Math.sin(6.283 * f * t * (1 + t * 6)) * amp * Math.exp(-t / 0.006));
        }
      });
      r.loop(drops, 0.7);
    }),
  },
  {
    id: 'thunder',
    name: 'Far thunder',
    make: build((r, ctx) => {
      const roll = eventLoop(ctx, 38, (add) => {
        for (const at of [1.5, 15, 27]) {
          const next = brown(), len = rand(5, 8), wobble = rand(1.2, 2.4);
          add(at + rand(0, 3), len, (t) =>
            next() * 2.2 * Math.min(1, t / 0.25) * Math.exp(-t / (len / 3.6)) * (0.65 + 0.35 * Math.sin(t * 6.283 * wobble)));
        }
      });
      const src = r.loop(roll, 1.3, ['lowpass', 260]);
      r.lfo(src.filters[0].frequency, 0.07, 70);
    }),
  },
  {
    id: 'waves',
    name: 'Ocean waves',
    make: build((r, ctx) => {
      const near = r.loop(noiseLoop(ctx, 8, pink), 0.38, ['lowpass', 1100]);
      r.lfo(near.gain, 0.09, 0.3);
      r.lfo(near.filters[0].frequency, 0.09, 650);
      const far = r.loop(noiseLoop(ctx, 6, brown), 0.3, ['lowpass', 420]);
      r.lfo(far.gain, 0.057, 0.14);
    }),
  },
  {
    id: 'fire',
    name: 'Fireplace',
    make: build((r, ctx) => {
      r.loop(noiseLoop(ctx, 6, brown), 0.55, ['lowpass', 380]);
      const crackle = eventLoop(ctx, 11, (add) => {
        for (let i = 0; i < 130; i++) add(rand(0, 11), 0.02, click(rand(0.05, 0.35), rand(0.0008, 0.004)));
        for (let i = 0; i < 14; i++) add(rand(0, 11), 0.08, click(rand(0.4, 0.8), rand(0.004, 0.012)));
      });
      r.loop(crackle, 0.6, ['bandpass', 1900, 0.5]);
    }),
  },
  {
    id: 'wind',
    name: 'Wind',
    make: build((r, ctx) => {
      const a = r.loop(noiseLoop(ctx, 8, pink), 1.1, ['bandpass', 420, 1.6]);
      r.lfo(a.filters[0].frequency, 0.06, 190);
      r.lfo(a.gain, 0.11, 0.5);
      const b = r.loop(noiseLoop(ctx, 5, pink), 0.35, ['bandpass', 900, 4]);
      r.lfo(b.filters[0].frequency, 0.083, 260);
    }),
  },
  {
    id: 'birds',
    name: 'Birdsong',
    make: build((r, ctx) => {
      const song = eventLoop(ctx, 19, (add) => {
        for (const [f, every, amp] of [[2600, 2.7, 0.2], [3500, 4.3, 0.13], [1900, 6.1, 0.12]]) {
          for (let at = rand(0, 1.5); at < 18; at += every * rand(0.7, 1.35)) {
            const notes = 2 + Math.floor(rand(0, 5)), bend = rand(-0.25, 0.35), pitch = f * rand(0.9, 1.12);
            for (let n = 0; n < notes; n++) {
              const len = rand(0.06, 0.13), p = pitch * rand(0.92, 1.1);
              add(at + n * 0.15, len, (t) =>
                Math.sin(6.283 * p * t * (1 + (bend * t) / len / 2)) * amp * Math.sin((Math.PI * t) / len) ** 2);
            }
          }
        }
      });
      r.loop(song, 0.85);
      r.loop(noiseLoop(ctx, 6, pink), 0.045, ['bandpass', 700, 0.5]);
    }),
  },
  {
    id: 'stream',
    name: 'Little stream',
    make: build((r, ctx) => {
      const flow = r.loop(noiseLoop(ctx, 7, pink), 0.42, ['bandpass', 1300, 0.6]);
      r.lfo(flow.filters[0].frequency, 0.17, 260);
      const plops = eventLoop(ctx, 12, (add) => {
        for (let i = 0; i < 210; i++) {
          const f = rand(380, 1300), amp = rand(0.03, 0.13), len = rand(0.03, 0.08);
          add(rand(0, 12), len, (t) => Math.sin(6.283 * f * t * (1 + t * 7)) * amp * Math.sin((Math.PI * t) / len));
        }
      });
      r.loop(plops, 0.9);
    }),
  },
  {
    id: 'crickets',
    name: 'Night crickets',
    make: build((r, ctx) => {
      const chirps = eventLoop(ctx, 10, (add) => {
        for (const [f, every, amp] of [[4300, 1.25, 0.16], [4750, 1.6667, 0.09], [3900, 2.5, 0.07]]) {
          for (let at = rand(0, 0.5); at < 10; at += every) {
            for (let p = 0; p < 4; p++) {
              add(at + p * 0.055, 0.04, (t) => Math.sin(6.283 * f * t) * amp * Math.sin((Math.PI * t) / 0.04));
            }
          }
        }
      });
      r.loop(chirps, 0.8);
      r.loop(noiseLoop(ctx, 5, pink), 0.05, ['lowpass', 900]);
    }),
  },
  {
    id: 'train',
    name: 'Train ride',
    make: build((r, ctx) => {
      const rumble = r.loop(noiseLoop(ctx, 6, brown), 0.75, ['lowpass', 240]);
      r.lfo(rumble.gain, 0.21, 0.12);
      const clack = eventLoop(ctx, 5.6, (add) => {
        for (let at = 0.1; at < 5.6; at += 1.4) {
          for (const [d, amp] of [[0, 0.8], [0.17, 0.6]]) {
            add(at + d, 0.14, (t) => (Math.sin(6.283 * 92 * t) + 0.5 * (Math.random() * 2 - 1)) * amp * Math.exp(-t / 0.028));
          }
        }
      });
      r.loop(clack, 0.5, ['lowpass', 900]);
      r.loop(noiseLoop(ctx, 7, white), 0.012, ['bandpass', 2400]);
    }),
  },
  {
    id: 'vinyl',
    name: 'Vinyl crackle',
    make: build((r, ctx) => {
      const dust = eventLoop(ctx, 10.8, (add) => {
        for (let i = 0; i < 240; i++) add(rand(0, 10.8), 0.006, click(rand(0.04, 0.3), 0.0006));
        for (let i = 0; i < 9; i++) add(rand(0, 10.8), 0.02, click(rand(0.3, 0.6), 0.0016));
      });
      r.loop(dust, 1.2, ['highpass', 700]);
      r.loop(noiseLoop(ctx, 5, pink), 0.11, ['bandpass', 1600, 0.4]);
    }),
  },
  {
    id: 'brown',
    name: 'Brown noise',
    make: build((r, ctx) => r.loop(noiseLoop(ctx, 9, brown), 0.8, ['lowpass', 700])),
  },
];
