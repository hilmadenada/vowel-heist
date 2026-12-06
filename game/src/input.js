// Keyboard and on-screen keys. The game plays with a keyboard (vowels,
// Backspace, Enter, H for hint, S to skip, 1/2/3 for difficulty, R to play
// again) and with a mouse (the on-screen vowel keys and buttons do the
// same). It reports plain actions; game.js decides what they do.
export const ACTION_NONE = 0;
export const ACTION_START = 1;
export const ACTION_SUBMIT = 2;
export const ACTION_BACKSPACE = 4;
export const ACTION_HINT = 8;
export const ACTION_SKIP = 16;
export const ACTION_RESTART = 32;
export const ACTION_MUTE = 64;
export const ACTION_PAUSE = 128;

export function createInput(onAction, onVowel, onDifficulty) {
  let actions = ACTION_NONE;
  // Anagram Rush (r66): every letter is an input there, not just vowels.
  let anagram = false;

  function push(action) { actions |= action; if (onAction) onAction(); }

  function keydown(event) {
    if (event.repeat) return;
    const key = event.key.toUpperCase();
    // One letter only: 'ENTER'/'BACKSPACE' pass the A–Z string range too (r66).
    if (key.length === 1 && key >= 'A' && key <= 'Z' && (anagram || 'AEIOU'.includes(key))) {
      onVowel(key);
      event.preventDefault();
      return;
    }
    if (key === 'ENTER') push(ACTION_SUBMIT);
    else if (key === 'BACKSPACE') { push(ACTION_BACKSPACE); event.preventDefault(); }
    else if (key === 'H') push(ACTION_HINT);
    else if (key === 'S') push(ACTION_SKIP);
    else if (key === 'R') push(ACTION_RESTART);
    else if (key === 'M') push(ACTION_MUTE);
    else if (key === 'P') push(ACTION_PAUSE);
    else if (key === '1' || key === '2' || key === '3') onDifficulty(key === '1' ? 'easy' : key === '2' ? 'medium' : 'hard');
    else if (key === ' ') push(ACTION_START);
  }

  window.addEventListener('keydown', keydown);

  return {
    takeActions() {
      const taken = actions;
      actions = ACTION_NONE;
      return taken;
    },
    /** Anagram Rush (r66). */
    setAnagramMode(value) { anagram = !!value; },
    /** Wire a button to an action (used by the renderer for mouse play). */
    bindButton(element, action) {
      element.addEventListener('click', () => push(action));
    },
    /** Wire an on-screen vowel key. */
    bindVowel(element, letter) {
      element.addEventListener('click', () => onVowel(letter));
    },
    destroy() { window.removeEventListener('keydown', keydown); },
  };
}
