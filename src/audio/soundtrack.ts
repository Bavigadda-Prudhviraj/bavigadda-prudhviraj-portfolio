/**
 * The one sound of the site: an original "ta… DUM" studio sting, played once when the visitor
 * presses PLAY on the opening titles. Synthesised live with the Web Audio API — no audio files,
 * no licensing. Browsers only allow sound after a click, which PLAY is.
 */

let ctx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (ctx) return ctx;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  ctx = new Ctor();
  return ctx;
}

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

/** One deep, round hit: a pitched-down sine thump plus a soft body tone. */
function hit(c: AudioContext, out: AudioNode, t: number, root: number, level: number, length: number) {
  const thump = c.createOscillator();
  thump.type = 'sine';
  thump.frequency.setValueAtTime(hz(root + 12), t);
  thump.frequency.exponentialRampToValueAtTime(hz(root), t + 0.12);
  const tg = c.createGain();
  tg.gain.setValueAtTime(0, t);
  tg.gain.linearRampToValueAtTime(level, t + 0.008);
  tg.gain.exponentialRampToValueAtTime(0.001, t + length);
  thump.connect(tg).connect(out);
  thump.start(t);
  thump.stop(t + length + 0.05);

  [0, 7, 12].forEach((interval, i) => {
    const o = c.createOscillator();
    o.type = 'triangle';
    o.frequency.value = hz(root + 12 + interval);
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level * (0.22 - i * 0.05), t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + length * 0.8);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + length);
  });
}

/** Play the intro sting once. */
export function playIntroSting() {
  const c = getContext();
  if (!c) return;
  void c.resume();
  const t = c.currentTime + 0.05;

  const out = c.createGain();
  out.gain.value = 0.85;
  out.connect(c.destination);

  // Generated hall reverb for size.
  const len = Math.floor(c.sampleRate * 2.6);
  const ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  const verb = c.createConvolver();
  verb.buffer = ir;
  const verbGain = c.createGain();
  verbGain.gain.value = 0.35;
  out.connect(verb).connect(verbGain).connect(c.destination);

  // "ta" — a short, lighter hit
  hit(c, out, t, 33, 0.45, 0.5);
  // "DUM" — the big one, lower and longer
  hit(c, out, t + 0.32, 26, 0.75, 2.2);

  // Swelling chord that blooms out of the DUM (D minor add9)
  [50, 57, 62, 64, 69, 74].forEach((n, i) => {
    const s = t + 0.38 + i * 0.03;
    [-6, 6].forEach((cents) => {
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = hz(n);
      o.detune.value = cents;
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(400, s);
      f.frequency.exponentialRampToValueAtTime(2400, s + 1.2);
      const g = c.createGain();
      g.gain.setValueAtTime(0, s);
      g.gain.linearRampToValueAtTime(0.022, s + 0.9);
      g.gain.exponentialRampToValueAtTime(0.0005, s + 3.4);
      o.connect(f).connect(g).connect(out);
      o.start(s);
      o.stop(s + 3.5);
    });
  });
}
