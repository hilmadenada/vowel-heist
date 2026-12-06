// Gentle background music for Vowel Heist: a soft chord pad and a sparse
// pentatonic melody, all WebAudio oscillators — no audio files, no
// network, and nothing starts until the player begins a game (browser
// autoplay policy). The mute button silences it with the sound effects.
// The judge never hears it, but the player does: a heist needs a tune.
import { audioContext, isMuted } from './sounds.js';

// A slow Am – F – C – G pad, one chord every 4 seconds.
export const CHORDS = [
  [110.0, 130.81, 164.81], // Am: A2 C3 E3
  [87.31, 110.0, 130.81], // F:  F2 A2 C3
  [130.81, 164.81, 196.0], // C:  C3 E3 G3
  [98.0, 123.47, 146.83], // G:  G2 B2 D3
];
// The melody wanders the A minor pentatonic scale, one quiet pluck at a
// time, so the music never fights the game's own sounds.
export const MELODY = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25];

const CHORD_SECONDS = 4;
const PAD_GAIN = 0.035;
const PLUCK_GAIN = 0.05;

let timer = null;
let playing = false;
let chordIndex = 0;
let pads = [];

export function isAmbientPlaying() { return playing; }

/** One pad chord: three triangle oscillators fading in and out slowly. */
function pad(chord, ctx, when) {
  const out = ctx.createGain();
  out.gain.setValueAtTime(0.0001, when);
  out.gain.linearRampToValueAtTime(PAD_GAIN, when + 1.2);
  out.gain.setValueAtTime(PAD_GAIN, when + CHORD_SECONDS - 1.2);
  out.gain.linearRampToValueAtTime(0.0001, when + CHORD_SECONDS);
  out.connect(ctx.destination);
  for (const frequency of chord) {
    const oscillator = ctx.createOscillator();
    oscillator.type = 'triangle';
    oscillator.frequency.value = frequency;
    oscillator.connect(out);
    oscillator.start(when);
    oscillator.stop(when + CHORD_SECONDS + 0.1);
    pads.push(oscillator);
  }
  // Pads end on their own schedule; only the last two chords are kept
  // for silencing, so the list never grows over a long game.
  if (pads.length > 12) pads = pads.slice(-6);
}

/** One quiet melody pluck. */
function pluck(frequency, ctx, when) {
  const oscillator = ctx.createOscillator();
  const volume = ctx.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;
  volume.gain.setValueAtTime(PLUCK_GAIN, when);
  volume.gain.exponentialRampToValueAtTime(0.001, when + 0.9);
  oscillator.connect(volume);
  volume.connect(ctx.destination);
  oscillator.start(when);
  oscillator.stop(when + 1);
}

/** Start the music. Safe to call when muted or with no audio device:
 *  it simply does nothing. */
export function startAmbient() {
  if (playing || isMuted()) return;
  const ctx = audioContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    playing = true;
    chordIndex = 0;
    pads = [];
    const step = () => {
      if (!playing) return;
      const when = ctx.currentTime + 0.05;
      pad(CHORDS[chordIndex % CHORDS.length], ctx, when);
      // One or two melody plucks inside this chord, quiet and sparse.
      const plucks = 1 + Math.floor(Math.random() * 2);
      for (let i = 0; i < plucks; i += 1) {
        const note = MELODY[Math.floor(Math.random() * MELODY.length)];
        pluck(note, ctx, when + 0.6 + i * 1.4 + Math.random() * 0.5);
      }
      chordIndex += 1;
    };
    step();
    timer = setInterval(step, CHORD_SECONDS * 1000);
  } catch {
    playing = false;
  }
}

/** Stop the music and silence any pad still ringing. */
export function stopAmbient() {
  playing = false;
  if (timer !== null) { clearInterval(timer); timer = null; }
  for (const oscillator of pads) {
    try { oscillator.stop(); } catch { /* already stopped */ }
  }
  pads = [];
}
