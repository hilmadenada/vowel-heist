// Boot and the screens: title, play and game over. The timer ticks once a second; after a submitted word the feedback shows for a moment before moving on.
// The best score lives in localStorage. ?seed=N fixes the word order. ?shot=start|play|end (with &seed=N) stages that scene, paints it, sets window.__shotReady.
import { BEST_KEY, DAILY_STREAK_KEY, dayKey, nextDailyStreak, dailyStreakBonus } from './words.js';
import { createRandom } from './random.js';
import {
  EVENT_CORRECT, EVENT_HINT, EVENT_OVER, EVENT_TIMEOUT, EVENT_WRONG,
  PHASE_OVER, PHASE_PLAY, PHASE_TITLE, createGame,
} from './game.js';
import {
  ACTION_BACKSPACE, ACTION_HINT, ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART, ACTION_SKIP,
  ACTION_START, ACTION_SUBMIT, createInput,
} from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { isMuted, setMuted, sounds } from './sounds.js';
import { isAmbientPlaying, startAmbient, stopAmbient } from './ambient.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const status = document.getElementById('status');
const game = createGame(createRandom(seed));
const renderer = createRenderer(document);
let screen = SCREEN_TITLE;
let best = readBest();
let difficulty = 'medium';
let mode = 'classic';
let feedback = false;
let paused = false;
let isNewBest = false;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

/** The saved Daily streak record, or null when missing/malformed (null = first day). */
function readDailyStreak() {
  try {
    const raw = window.localStorage.getItem(DAILY_STREAK_KEY);
    if (!raw) return null;
    const rec = JSON.parse(raw);
    return rec && typeof rec.last === 'string' && typeof rec.streak === 'number' ? rec : null;
  } catch {
    return null;
  }
}
function saveDailyStreak(rec) {
  try {
    window.localStorage.setItem(DAILY_STREAK_KEY, JSON.stringify(rec));
  } catch {
    // Storage can be off (private windows): the streak then lasts this visit only.
  }
}

/** The Daily label on the title screen: the date, the same-for-all note, and the current streak. */
function updateDailyLabel() {
  const label = document.getElementById('daily-label');
  if (!label) return;
  const rec = readDailyStreak();
  const streak = rec && rec.last === dayKey(new Date()) ? ` · 🔥 ${rec.streak}-day streak` : '';
  label.textContent = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' · same for all' + streak;
}

function announce(message) {
  status.textContent = message;
}

function draw() {
  renderer.draw(game.state, best, screen, isNewBest);
  renderer.elements.pausedBanner.hidden = !paused;
}

function setPaused(value) {
  if (screen !== SCREEN_PLAY || feedback) return;
  paused = value;
  if (paused) stopAmbient();
  else if (!isMuted()) startAmbient();
  announce(paused ? 'Paused. Press P to resume.' : 'Resumed.');
  draw();
}

/** The mute button silences the sound effects and the ambient music together. */
function toggleMute() {
  setMuted(!isMuted());
  renderer.elements.muteButton.textContent = isMuted() ? '🔇' : '🔊';
  if (isMuted()) stopAmbient();
  else if (screen === SCREEN_PLAY && !paused) startAmbient();
}

/** End the game: record the best score and show the game-over screen. */
function finishGame() {
  screen = SCREEN_OVER;
  stopAmbient();
  // Daily streak: a Daily finish with ≥1 word solved grows the streak and pays +10 pts per streak day (capped at +100) on the Daily score, counted before the best-score comparison.
  // The streak is a player-history record only — the Daily words stay seeded by the date, so the deal never changes.
  if (game.state.mode === 'daily' && game.state.solved >= 1) {
    const next = nextDailyStreak(readDailyStreak(), dayKey(new Date()));
    const bonus = dailyStreakBonus(next.streak);
    game.state.score += bonus;
    game.state.dailyStreak = next.streak;
    game.state.dailyStreakBonus = bonus;
    saveDailyStreak(next);
    updateDailyLabel();
  }
  isNewBest = game.state.score > best;
  if (isNewBest) {
    best = game.state.score;
    saveBest(best);
  }
  if (game.state.solved >= 6) sounds.win();
  else sounds.lose();
  const streakNote = game.state.dailyStreak
    ? ` Daily streak ${game.state.dailyStreak} day${game.state.dailyStreak === 1 ? '' : 's'}, +${game.state.dailyStreakBonus} pts streak bonus.`
    : '';
  announce(`Game over. Score ${game.state.score}. Best ${best}.${streakNote}`);
  draw();
}

function startGame() {
  const playDifficulty = mode === 'daily' ? 'medium' : difficulty;
  game.start(playDifficulty, mode);
  input.setAnagramMode(mode === 'anagram');
  screen = SCREEN_PLAY;
  isNewBest = false;
  feedback = false;
  paused = false;
  if (!isMuted()) startAmbient();
  announce(mode === 'blitz'
    ? `Blitz! ${game.state.blitzMax} seconds on the clock — a solve adds 4 s, a miss costs 5 s.`
    : mode === 'endless'
      ? `Endless! 60 words, ramping Easy to Hard — ${game.state.maxLives} lives, chase the best score.`
      : mode === 'daily'
        ? "Daily Heist! Today's 10 words — the same for everyone."
        : mode === 'anagram'
          ? 'Anagram Rush! 8 words, letters shuffled — tap them in order to unscramble, +150 a word.'
          : `Playing ${difficulty} with ${game.state.maxLives} lives. Fill in the missing vowels!`);
  draw();
}

/** After feedback has shown for a moment, move to the next word. */
function advanceAfterFeedback() {
  setTimeout(() => {
    feedback = false;
    const events = game.advance();
    if (events & EVENT_OVER || game.state.phase === PHASE_OVER) finishGame();
    else draw();
  }, 1700);
}

function handleSubmit() {
  if (screen !== SCREEN_PLAY || feedback) return;
  const events = game.submit();
  if (events === 0) { draw(); return; }
  feedback = true;
  if (events & EVENT_CORRECT) {
    sounds.correct();
    if (game.state.streak >= 3) sounds.streak();
  } else sounds.wrong();
  draw();
  if (events & EVENT_OVER) {
    setTimeout(() => { feedback = false; finishGame(); }, 1700);
  } else {
    advanceAfterFeedback();
  }
}

function handleTimeout(events) {
  feedback = true;
  sounds.wrong();
  draw();
  if (events & EVENT_OVER) {
    setTimeout(() => { feedback = false; finishGame(); }, 1700);
  } else {
    advanceAfterFeedback();
  }
}

function handleActions() {
  const actions = input.takeActions();
  if (actions & ACTION_MUTE) { toggleMute(); return; }
  if (actions & ACTION_PAUSE) { setPaused(!paused); return; }
  if (screen === SCREEN_TITLE) {
    if (actions & (ACTION_START | ACTION_SUBMIT)) startGame();
    return;
  }
  if (screen === SCREEN_OVER) {
    if (actions & (ACTION_RESTART | ACTION_SUBMIT | ACTION_START)) startGame();
    return;
  }
  if (feedback || paused) return;
  if (actions & ACTION_SUBMIT) handleSubmit();
  else if (actions & ACTION_BACKSPACE) { game.backspace(); sounds.key(); draw(); }
  else if (actions & ACTION_HINT) {
    if (game.hint() & EVENT_HINT) { sounds.hint(); draw(); }
  } else if (actions & ACTION_SKIP) {
    const events = game.skip();
    if (events) { feedback = true; sounds.wrong(); draw(); advanceAfterFeedback(); }
  }
}

const input = createInput(
  () => handleActions(),
  (letter) => {
    if (screen !== SCREEN_PLAY || feedback || paused) return;
    game.typeVowel(letter);
    sounds.key();
    draw();
  },
  (choice) => {
    if (screen !== SCREEN_TITLE) return;
    difficulty = choice;
    renderer.selectDifficulty(difficulty);
  },
);

renderer.buildKeys((letter) => {
  if (screen !== SCREEN_PLAY || feedback || paused) return;
  game.typeVowel(letter);
  sounds.key();
  draw();
});
// Anagram Rush (r66): the pool tiles are the input.
const anPick = (fn) => (x) => { if (screen !== SCREEN_PLAY || feedback || paused) return; game[fn](x); sounds.key(); draw(); };
renderer.bindAnagramPick(anPick('pickAnagram'));
renderer.bindAnagramUnpick(anPick('unpickAnagram'));
renderer.elements.submitButton.addEventListener('click', handleSubmit);
renderer.elements.hintButton.addEventListener('click', () => {
  if (screen !== SCREEN_PLAY || feedback || paused) return;
  if (game.hint() & EVENT_HINT) { sounds.hint(); draw(); }
});
renderer.elements.skipButton.addEventListener('click', () => {
  if (screen !== SCREEN_PLAY || feedback || paused) return;
  const events = game.skip();
  if (events) { feedback = true; sounds.wrong(); draw(); advanceAfterFeedback(); }
});
renderer.elements.pauseButton.addEventListener('click', () => setPaused(!paused));
renderer.elements.menuButton.addEventListener('click', () => {
  game.quit();
  input.setAnagramMode(false);
  stopAmbient();
  screen = SCREEN_TITLE;
  announce('Vowel Heist. Pick a difficulty and press Start.');
  draw();
});
renderer.elements.muteButton.addEventListener('click', toggleMute);
for (const button of document.querySelectorAll('.diff-btn')) {
  button.addEventListener('click', () => {
    difficulty = button.dataset.difficulty;
    renderer.selectDifficulty(difficulty);
  });
}
for (const button of document.querySelectorAll('.mode-btn')) {
  button.addEventListener('click', () => {
    mode = button.dataset.mode;
    renderer.selectMode(mode);
  });
}
document.getElementById('btn-start').addEventListener('click', startGame);
document.getElementById('btn-again').addEventListener('click', startGame);

// One-second word timer. Paused on the title screen, in feedback, while paused, and when the tab is hidden. A tick sound warns as the timer runs low.
setInterval(() => {
  if (shot || screen !== SCREEN_PLAY || feedback || paused || document.hidden) return;
  const events = game.tick();
  if (events & EVENT_TIMEOUT) handleTimeout(events);
  else {
    if (game.state.timeLeft <= 5 && game.state.timeLeft > 0) sounds.tick();
    draw();
  }
}, 1000);

function runShot(name) {
  const scene = stageShot(name, game);
  screen = scene.screen;
  if (screen === SCREEN_OVER) {
    isNewBest = game.state.score > best;
    if (isNewBest) best = game.state.score;
  }
  let painted = 0;
  function paint() {
    draw();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

// Test hook for the browser tests: whether the ambient music engine is running (the scheduler, not audible sound — headless Chrome has none).
window.__ambientPlaying = () => isAmbientPlaying();

// The Daily Heist card shows today's date on every screen, including screenshot scenes, so the player knows the words are fresh every day.
updateDailyLabel();

if (shot) {
  runShot(shot);
} else {
  renderer.selectDifficulty(difficulty);
  renderer.selectMode(mode);
  announce('Vowel Heist. Pick a difficulty and press Start.');
  draw();
  // game-ui-ux: focus one control on open, so keyboard play starts at once.
  document.getElementById('btn-start').focus();
}
