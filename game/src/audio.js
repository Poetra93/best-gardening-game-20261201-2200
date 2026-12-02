// audio.js — every sound is synthesized with WebAudio. No audio files, no network.
// A soft pentatonic pluck loop for music, and one-shot blips for each action.
let ctx = null;
let musicTimer = null;
let muted = false;
let musicOn = false;

function ensureCtx() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  const c = ensureCtx();
  if (!c || muted) return;
  const t = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noiseBurst(dur, vol, filterFreq) {
  const c = ensureCtx();
  if (!c || muted) return;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = filterFreq;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(c.destination);
  src.start();
}

export const sfx = {
  plant() { tone(180, 0.12, 'sine', 0.25, 0, 90); tone(520, 0.1, 'triangle', 0.12, 0.05); },
  water() { noiseBurst(0.35, 0.22, 1400); tone(660, 0.18, 'sine', 0.06, 0.05, 440); },
  harvest() { tone(523, 0.12, 'triangle', 0.2); tone(659, 0.12, 'triangle', 0.2, 0.08); tone(784, 0.2, 'triangle', 0.22, 0.16); },
  coin() { tone(988, 0.1, 'sine', 0.18); tone(1319, 0.22, 'sine', 0.18, 0.07); },
  till() { noiseBurst(0.14, 0.2, 500); },
  error() { tone(140, 0.18, 'sawtooth', 0.08, 0, 110); },
  pest() { tone(300, 0.1, 'square', 0.07, 0, 500); tone(300, 0.1, 'square', 0.07, 0.12, 500); },
  levelup() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.18, i * 0.09)); },
  day() { tone(392, 0.25, 'sine', 0.14); tone(523, 0.25, 'sine', 0.14, 0.18); tone(659, 0.4, 'sine', 0.12, 0.36); },
};

// Gentle pentatonic plucks, one note every ~0.45s, quiet enough to sit under play.
const SCALE = [262, 294, 330, 392, 440, 523, 587];
export function startMusic() {
  if (musicOn) return;
  musicOn = true;
  let step = 0;
  musicTimer = setInterval(() => {
    if (muted || document.hidden) return;
    const r = Math.random();
    if (r < 0.72) {
      const note = SCALE[Math.floor(Math.random() * SCALE.length)];
      tone(note, 0.9, 'triangle', 0.045);
      if (Math.random() < 0.25) tone(note / 2, 1.2, 'sine', 0.03, 0.02);
    }
    step += 1;
  }, 450);
}
export function stopMusic() {
  musicOn = false;
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
export function unlockAudio() { ensureCtx(); }
