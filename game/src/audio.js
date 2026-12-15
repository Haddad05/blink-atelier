// Procedural gallery audio: no files, no network — a few WebAudio voices for
// the chime of a find, the crack of a wrong touch, the soft shutter of a
// blink, and a small fanfare when a painting is restored.

let ctx = null;
let muted = false;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, delay = 0, slideTo = null) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noise(dur, gain = 0.16, delay = 0) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const filter = ac.createBiquadFilter(); filter.type = 'highpass'; filter.frequency.value = 900;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  unlock() { ensure(); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
  find(combo = 1) { tone(660 + combo * 60, 0.22, 'sine', 0.13); tone(990 + combo * 60, 0.3, 'sine', 0.09, 0.07); },
  crack() { noise(0.22, 0.2); tone(140, 0.28, 'triangle', 0.14, 0, 70); },
  blinkOn() { tone(1200, 0.09, 'sine', 0.05, 0, 500); },
  blinkOff() { tone(500, 0.09, 'sine', 0.04, 0, 1100); },
  hint() { tone(880, 0.16, 'sine', 0.08); tone(1320, 0.2, 'sine', 0.06, 0.09); },
  click() { tone(520, 0.07, 'triangle', 0.07); },
  complete() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 'sine', 0.12, i * 0.11)); },
  fail() { [392, 330, 262].forEach((f, i) => tone(f, 0.32, 'triangle', 0.11, i * 0.14)); },
  feat() { tone(1175, 0.24, 'sine', 0.09); tone(1568, 0.3, 'sine', 0.07, 0.08); },
};
