// WebAudio synth sounds (no external files needed for MVP)
let ctx = null;
const ac = () => (ctx = ctx || new (window.AudioContext || window.webkitAudioContext)());

function tone(freq, t0, dur, type = 'sine', gain = 0.16) {
  try {
    const c = ac();
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, c.currentTime + t0);
    g.gain.linearRampToValueAtTime(gain, c.currentTime + t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(c.currentTime + t0);
    o.stop(c.currentTime + t0 + dur + 0.05);
  } catch {}
}

export const Sound = {
  tick(muted) {
    if (muted) return;
    for (let i = 0; i < 4; i++) tone(420 + i * 30, i * 0.06, 0.06, 'square', 0.05);
  },
  pop(muted) {
    if (muted) return;
    tone(660, 0, 0.12, 'triangle', 0.18);
    tone(990, 0.02, 0.14, 'sine', 0.12);
  },
  fanfare(muted) {
    if (muted) return;
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.32, 'triangle', 0.16));
  },
  blip(muted) {
    if (muted) return;
    tone(520, 0, 0.1, 'sine', 0.1);
  },
};
