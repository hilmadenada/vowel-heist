// Screenshot scenes (?shot=start|play|end): each plays the real rules
// forward from a fresh game, so the frame is what a short game looks like.
import { PHASE_OVER, PHASE_PLAY, PHASE_TITLE } from './game.js';
import { isVowel } from './words.js';

// Vowel slots of a word, in word order.
function vsl(w) {
  const s = [];
  [...w].forEach((l, i) => { if (isVowel(l)) s.push(i); });
  return s;
}

// Solve forward until the given round.
function up(g, n) {
  while (g.state.round < n) {
    sw(g);
    g.advance();
  }
}

// Fill the word's first vowel.
function fv(g) {
  const [w] = g.currentWord();
  g.typeVowel([...w].find(isVowel));
}

// Fill two vowels (the second wakes the thief) and tick 6s off the ransom.
function th(g) {
  const [w] = g.currentWord();
  const v = [...w].filter(isVowel);
  g.typeVowel(v[0]);
  g.typeVowel(v[1]);
  for (let i = 0; i < 6; i++) g.tick();
}

// Fill every blank with the true vowels and submit; retypes a letter the
// thief steals mid-word, so the next vowel cannot misplace and block.
function sw(g) {
  const [w] = g.currentWord();
  const s = vsl(w);
  for (let k = 0; k < 12; k++) {
    const t = g.state.filled.findIndex((v) => v === '');
    if (t < 0) break;
    g.typeVowel(w[s[t]]);
  }
  return g.submit();
}

// Let the thief strike, tick 6s off the ransom, then type every stolen
// letter back by hand (two for a double steal: the thief's letter2).
function rr(g) {
  th(g);
  const t = g.state.thief;
  if (t?.double) { g.typeVowel(t.letter); g.typeVowel(t.letter2); }
  else g.typeVowel(t.letter);
}

// Drive to each listed round, rescuing the thief's steal there.
function ur(g, ...ns) {
  for (const n of ns) { up(g, n); rr(g); }
}

// Fill every blank with a wrong vowel and submit (thief-aware, like sw).
function fw(g) {
  const [w] = g.currentWord();
  const s = vsl(w);
  for (let k = 0; k < 12; k++) {
    const t = g.state.filled.findIndex((v) => v === '');
    if (t < 0) break;
    g.typeVowel(w[s[t]] === 'E' ? 'A' : 'E');
  }
  return g.submit();
}

// Stage the named scene (start, play or end; any other name is start)
// and return the screen to draw over it.
export function stageShot(name, g) {
  if (name === 'play') {
    g.start('medium');
    // Round 7 double trap in progress: first trap word half-filled, banner up.
    up(g, 7);
    fv(g);
  }else if (name === 'end') {
    g.start('medium');
    // Rounds 1–9 solved (chain, double trap, morph, all three goldens),
    // then fail the rest until the game ends.
    up(g, 10);
    while (g.state.phase === PHASE_PLAY) {
      fw(g);
      g.advance();
    }
    return { screen: PHASE_OVER };
  }else if (name === 'rocco') {
    g.start('medium');
    // Round 1 Rocco Chase (r64): PIRATE starts fully shown; tick 4s so
    // the I and the A are gone, the E still shown, 11s on the chase
    // clock — the reverse of the normal reveal, mid-race.
    for (let i = 0; i < 4; i++) g.tick();
  }else if (name === 'anagram') {
    g.start('medium', 'anagram');
    // Round 1 in progress (r66): the first two letters placed, the rest
    // still in the pool — the new 2-play frame, a second way to play.
    const [w] = g.currentWord();
    g.typeAnagram(w[0]);
    g.typeAnagram(w[1]);
  }else if (name === 'blitz') {
    g.start('medium', 'blitz');
    up(g, 3);
    // Third Blitz word in progress, clock still near full.
    fv(g);
  }else if (name === 'endless') {
    g.start('medium', 'endless');
    up(g, 3);
    // Third Endless word in progress, first vowel filled, Easy tier.
    fv(g);
  }else if (name === 'chain') {
    g.start('medium', 'endless');
    // Round 15 chain in progress: link 1 solved, link 2 half-filled, banner up.
    up(g, 15);
    sw(g);
    g.advance();
    fv(g);
  }else if (name === 'golden') {
    g.start('medium');
    // Round 9 golden in progress: goldens 4 and 6 solved, streak ×2, pays
    // +300 on a ×3 streak plus the +500 jackpot.
    up(g, 9);
    fv(g);
  }else if (name === 'thief') {
    g.start('medium');
    // Round 2 thief: the A of MAGNET stolen, E stays filled; 6s ticked, 4s left.
    up(g, 2);
    th(g);
  }else if (name === 'thief-again') {
    g.start('medium');
    // Round 10 double thief (r56): LEOPARD, E and O stolen, A blank; 6s
    // ticked, 4s left. Vault word already played (badge ×5, meter 0/5 · MEGA 5/8).
    up(g, 10);
    th(g);
  }else if (name === 'golden-thief') {
    g.start('medium');
    // Round 9 golden + thief: goldens 4 and 6 solved, streak ×2, pays +300;
    // 6s ticked, 4s left.
    up(g, 9);
    th(g);
  }else if (name === 'chain-rescue') {
    g.start('medium');
    // Round 5 chain + double thief (r57): LATTER's A and E stolen, both
    // typed back — rescue +25 each and +100 double bonus, CHAIN row green.
    ur(g, 5);
  }else if (name === 'streak-rescue') {
    g.start('medium');
    // Four rescues in a row (rounds 2, 5, 8; the round-5 double pays two):
    // the third pays the +50 streak bonus, panel shows PENYELAMAT ×4.
    ur(g, 2, 5, 8);
  }else if (name === 'vault') {
    g.start('medium');
    // Vault opens on the next advance (rescues at 2, 5, 8, 9; the round-5
    // double pays two, so the meter fills at 9, r57): vault word in play,
    // 20s, +200, badge ×5. Round 10 (the final double) still waits.
    ur(g, 2, 5, 8, 9);
    // Round 9 solved: the vault opens in its slot, first vowel filled.
    sw(g);
    g.advance();
    fv(g);
  }else if (name === 'mega') {
    g.start('medium', 'endless');
    // Mega Vault (Endless): eight rescues (2, 12, 15, 22, 30, 32, 40); the
    // fifth opens the vault at round 30, the eighth (the round-40 double)
    // opens the mega at 40, not 52.
    ur(g, 2, 12, 15, 22, 30, 32, 40);
    // Round 40 solved: the Mega Vault opens in its slot, first vowel filled.
    sw(g);
    g.advance();
    fv(g);
  }else if (name === 'double') {
    g.start('medium', 'endless');
    // Double thief at round 40 (Endless): six single rescues banked,
    // TRUMPET's two vowels stolen, 6s ticked, chip 4s, price −200;
    // badge ×6, meter 1/5 · MEGA 6/8.
    ur(g, 2, 12, 15, 22, 30, 32);
    up(g, 40);
    th(g);
  }else if (name === 'double-classic') {
    g.start('medium');
    // Double thief in Classic round 10 (r56–57): five rescues banked,
    // LEOPARD's two vowels stolen, 6s ticked, chip 4s, price −200; vault
    // word already played (badge ×5, meter 0/5 · MEGA 5/8).
    ur(g, 2, 5, 8, 9);
    up(g, 10);
    th(g);
  }else if (name === 'double-mid') {
    g.start('medium');
    // Double thief mid-game, round 5 (r57): one rescue banked (round 2),
    // LATTER's A and E stolen, 6s ticked, chip 4s, price −200; badge ×1,
    // meter 1/5. The chain is live too (link 1 of 3).
    ur(g, 2);
    up(g, 5);
    th(g);
  }else if (name === 'mega-blitz') {
    g.start('medium', 'blitz');
    // Mega Vault in Blitz (r57): six thief rounds, doubles at 6 and 12 —
    // eight rescues. Vault fills at round 10 (+200), mega at the round-12
    // double (+500); clock frozen during both vault words.
    ur(g, 2, 6, 8, 10, 11, 12);
    // Round 12 solved: the Mega Vault opens in its slot, first vowel filled.
    sw(g);
    g.advance();
    fv(g);
  }else if (name === 'double-rescue') {
    g.start('medium', 'endless');
    // The double steal rescued: same drive as 'double', both letters typed
    // back — +25 each, +100 double bonus; badge ×8, meter MEGA VAULT OPEN.
    ur(g, 2, 12, 15, 22, 30, 32, 40);
  }else if (name === 'morph-thief') {
    g.start('medium');
    // Round 8 morph + thief: ROCKET → POCKET → SOCKET, O stolen, E filled;
    // ladder freezes if he escapes. 6s ticked, 4s left.
    up(g, 8);
    th(g);
  }else if (name === 'chain-thief') {
    g.start('medium');
    // Round 5 chain + double thief (r57): LATTER → LITTER → LETTER, A and
    // E stolen; chain breaks if he escapes. 6s ticked, 4s left.
    up(g, 5);
    th(g);
  }else if (name === 'endless-golden') {
    g.start('medium', 'endless');
    // Round 40 golden (Endless): goldens 10 and 20 solved, streak ×2, pays
    // +300 plus the +500 jackpot.
    up(g, 40);
    fv(g);
  }else if (name === 'morph') {
    g.start('medium');
    // Round 8 morph in progress: step 1 solved, step 2 half-filled, banner up.
    up(g, 8);
    sw(g);
    g.advance();
    fv(g);
  }else return { screen: PHASE_TITLE };
  return { screen: PHASE_PLAY };
}
