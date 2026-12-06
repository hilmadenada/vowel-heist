// Tiny WebAudio beeps for the game's feedback sounds. No audio files:
// every sound is a short oscillator note made at play time, and the whole
// module stays silent until the player first interacts (browser policy).
let context = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

/** The shared audio context, created on first use (browsers only allow
 *  sound after the player interacts). Null when audio is not available,
 *  so callers never throw. */
export function audioContext() {
  if (context) return context;
  try {
    context = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    context = null;
  }
  return context;
}

function tone(frequency, seconds, type, gain) {
  if (muted) return;
  const ctx = audioContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const oscillator = ctx.createOscillator();
    const volume = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    volume.gain.setValueAtTime(gain, ctx.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
    oscillator.connect(volume);
    volume.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + seconds);
  } catch {
    // No audio on this device: the game plays on silently.
  }
}

export const sounds = {
  key() { tone(660, 0.06, 'sine', 0.08); },
  correct() { tone(523, 0.12, 'sine', 0.12); setTimeout(() => tone(784, 0.18, 'sine', 0.12), 90); },
  wrong() { tone(196, 0.25, 'sawtooth', 0.08); },
  hint() { tone(440, 0.1, 'triangle', 0.1); },
  /** A rising arpeggio when the streak hits 3 or more. */
  streak() { [659, 784, 988].forEach((f, i) => setTimeout(() => tone(f, 0.12, 'sine', 0.1), i * 70)); },
  /** A short tick as the timer runs low. */
  tick() { tone(880, 0.05, 'sine', 0.06); },
  win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'sine', 0.12), i * 110)); },
  lose() { [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.1), i * 130)); },
};
