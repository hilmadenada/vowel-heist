// Hand-drawn-feel SVG art for Vowel Heist. Everything is inline SVG:
// no image files, no network, no fonts. The wobble is deliberate —
// slightly uneven strokes, round caps and a tilted hat make it look
// sketched rather than clip-arty. The mascot has three moods; the
// renderer picks one from the last feedback (good → happy, bad → sad).
//
// Rocco the raccoon thief: striped tail, striped shirt, black mask,
// beanie, and a sack of stolen vowels.

const INK = '#241a00';
const GOLD = '#f5c542';
const NAVY = '#2c2350';
const FUR = '#8a7fb0';
const FUR_DARK = '#5d5478';
const SACK = '#c9a86a';

function eyes(mood) {
  if (mood === 'happy') {
    return `<path d="M78 78 q7 -9 14 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M118 78 q7 -9 14 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
  }
  if (mood === 'sad') {
    return `<path d="M76 74 q8 5 15 1" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M119 75 q8 5 15 1" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="83" cy="84" r="2.6" fill="${INK}"/><circle cx="127" cy="85" r="2.6" fill="${INK}"/>`;
  }
  return `<circle cx="84" cy="79" r="4.5" fill="${INK}"/><circle cx="86" cy="77" r="1.5" fill="#fff"/>
    <circle cx="126" cy="79" r="4.5" fill="${INK}"/><circle cx="128" cy="77" r="1.5" fill="#fff"/>`;
}

function mouth(mood) {
  if (mood === 'happy') return `<path d="M92 102 q13 14 26 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
  if (mood === 'sad') return `<path d="M94 110 q11 -8 22 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
  return `<path d="M96 103 q9 7 18 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
}

function sack(mood) {
  if (mood === 'sad') {
    // Dropped on the ground, vowels spilling out.
    return `<g>
      <path d="M150 168 q-4 -16 8 -20 q14 -4 20 8 q5 12 -6 16 q-16 4 -22 -4z" fill="${SACK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <text x="161" y="162" font-size="11" font-weight="800" fill="${INK}" text-anchor="middle" font-family="sans-serif">A E</text>
      <circle cx="140" cy="176" r="4" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>
      <circle cx="182" cy="178" r="4" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>
    </g>`;
  }
  const lift = mood === 'happy' ? -14 : 0;
  return `<g transform="translate(0 ${lift})">
    <path d="M148 96 q-2 -14 12 -16 q4 -8 12 -4 q10 0 8 12 q10 6 4 18 q-6 12 -22 10 q-14 -2 -14 -20z" fill="${SACK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M160 82 q4 -6 10 -2" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
    <text x="166" y="108" font-size="12" font-weight="800" fill="${INK}" text-anchor="middle" font-family="sans-serif">AEIOU</text>
  </g>`;
}

/** Rocco the raccoon thief. `mood` is 'idle' | 'happy' | 'sad'. */
export function mascotSVG(mood = 'idle') {
  const bob = mood === 'happy' ? ' class="mascot-happy"' : mood === 'sad' ? ' class="mascot-sad"' : '';
  return `<svg viewBox="0 0 220 200" role="img" aria-label="Rocco the vowel thief" xmlns="http://www.w3.org/2000/svg">
  <g${bob} stroke-linecap="round" stroke-linejoin="round">
    <!-- striped tail -->
    <path d="M62 150 q-30 4 -34 -16 q-2 -18 16 -22 q16 -2 22 10" fill="none" stroke="${FUR_DARK}" stroke-width="13"/>
    <path d="M44 132 q6 4 12 2 M38 146 q6 4 12 2" fill="none" stroke="${GOLD}" stroke-width="4"/>
    <!-- body: striped shirt -->
    <path d="M66 118 q-6 34 8 52 q10 12 36 12 q26 0 36 -12 q14 -18 8 -52 q-6 -18 -44 -18 q-38 0 -44 18z" fill="${NAVY}" stroke="${INK}" stroke-width="3"/>
    <path d="M64 132 q44 10 92 0 M64 148 q44 10 92 0 M68 164 q40 10 84 0" fill="none" stroke="${GOLD}" stroke-width="5"/>
    <!-- arms -->
    <path d="M68 122 q-14 8 -12 26" fill="none" stroke="${NAVY}" stroke-width="11"/>
    <path d="M152 122 q14 8 12 26" fill="none" stroke="${NAVY}" stroke-width="11"/>
    <!-- head -->
    <circle cx="105" cy="66" r="44" fill="${FUR}" stroke="${INK}" stroke-width="3"/>
    <!-- ears -->
    <path d="M72 34 q-6 -16 8 -20 q12 2 10 16" fill="${FUR_DARK}" stroke="${INK}" stroke-width="3"/>
    <path d="M138 34 q6 -16 -8 -20 q-12 2 -10 16" fill="${FUR_DARK}" stroke="${INK}" stroke-width="3"/>
    <!-- beanie, tilted -->
    <path d="M64 44 q8 -30 42 -30 q34 0 40 30 q-4 8 -12 4 q-28 -8 -58 0 q-8 4 -12 -4z" fill="${INK}" stroke="${INK}" stroke-width="3"/>
    <path d="M64 44 q40 -10 82 0" fill="none" stroke="${GOLD}" stroke-width="4"/>
    <circle cx="104" cy="12" r="6" fill="${GOLD}" stroke="${INK}" stroke-width="2.5"/>
    <!-- mask -->
    <path d="M64 66 q40 -12 82 0 q4 12 -6 18 q-34 10 -70 0 q-10 -6 -6 -18z" fill="#14101d" stroke="${INK}" stroke-width="3"/>
    ${eyes(mood)}
    <!-- snout -->
    <ellipse cx="105" cy="98" rx="14" ry="9" fill="#e8ddc0" stroke="${INK}" stroke-width="2.5"/>
    <ellipse cx="105" cy="95" rx="4.5" ry="3.2" fill="${INK}"/>
    ${mouth(mood)}
    ${sack(mood)}
  </g>
</svg>`;
}

/** The vault door the vowels were stolen from: gold rim, rivets, spokes
 *  and a turning wheel. The wheel group spins slowly in CSS. */
export function vaultSVG() {
  const rivets = [];
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    rivets.push(`<circle cx="${(160 + 138 * Math.cos(a)).toFixed(1)}" cy="${(160 + 138 * Math.sin(a)).toFixed(1)}" r="7" fill="${GOLD}" stroke="${INK}" stroke-width="2.5"/>`);
  }
  const spokes = [];
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    spokes.push(`<line x1="160" y1="160" x2="${(160 + 96 * Math.cos(a)).toFixed(1)}" y2="${(160 + 96 * Math.sin(a)).toFixed(1)}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`);
  }
  return `<svg viewBox="0 0 320 320" role="img" aria-label="The vault door" xmlns="http://www.w3.org/2000/svg">
  <g stroke-linejoin="round">
    <circle cx="160" cy="160" r="152" fill="#3a2f10" stroke="${GOLD}" stroke-width="10"/>
    <circle cx="160" cy="160" r="128" fill="#241d38" stroke="${INK}" stroke-width="4"/>
    ${rivets.join('')}
    <circle cx="160" cy="160" r="104" fill="none" stroke="#4a3f66" stroke-width="3" stroke-dasharray="10 8"/>
    <g class="vault-wheel">${spokes.join('')}
      <circle cx="160" cy="160" r="30" fill="${GOLD}" stroke="${INK}" stroke-width="4"/>
      <circle cx="160" cy="160" r="12" fill="#241a00" stroke="${GOLD}" stroke-width="3"/>
    </g>
    <!-- keyhole -->
    <g transform="translate(160 238)">
      <circle r="10" fill="#14101d" stroke="${GOLD}" stroke-width="3"/>
      <path d="M-4 6 L4 6 L2 20 L-2 20 Z" fill="#14101d" stroke="${GOLD}" stroke-width="2"/>
    </g>
    <text x="160" y="96" font-size="15" font-weight="800" fill="${GOLD}" text-anchor="middle" font-family="sans-serif" letter-spacing="3">VOWEL VAULT</text>
  </g>
</svg>`;
}

/** The loot on the game-over screen: gold coins stamped with vowels,
 *  a sack, and sparkles. */
export function lootSVG() {
  const letters = ['A', 'E', 'I', 'O', 'U'];
  const coins = letters.map((letter, i) => {
    const x = 52 + i * 52;
    const y = 108 - (i % 2) * 16;
    return `<g transform="translate(${x} ${y}) rotate(${(i - 2) * 6})">
      <ellipse rx="24" ry="22" fill="${GOLD}" stroke="${INK}" stroke-width="3"/>
      <ellipse rx="17" ry="15" fill="none" stroke="#b8891a" stroke-width="2"/>
      <text y="7" font-size="20" font-weight="900" fill="${INK}" text-anchor="middle" font-family="sans-serif">${letter}</text>
    </g>`;
  }).join('');
  return `<svg viewBox="0 0 320 160" role="img" aria-label="The stolen vowels, recovered" xmlns="http://www.w3.org/2000/svg">
  <g stroke-linejoin="round">
    <path d="M30 148 q60 8 130 0 q70 8 130 0" fill="none" stroke="#4a3f66" stroke-width="4" stroke-linecap="round"/>
    ${coins}
    <path d="M252 118 q-2 -22 16 -26 q4 -12 16 -6 q12 0 10 16 q12 8 4 24 q-8 14 -26 12 q-16 -2 -20 -20z" fill="${SACK}" stroke="${INK}" stroke-width="3"/>
    <text x="274" y="116" font-size="11" font-weight="800" fill="${INK}" text-anchor="middle" font-family="sans-serif">AEIOU</text>
    <path d="M40 40 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/>
    <path d="M290 30 l2.5 7 7 2.5 -7 2.5 -2.5 7 -2.5 -7 -7 -2.5 7 -2.5z" fill="${GOLD}" stroke="${INK}" stroke-width="1.5"/>
    <path d="M160 22 l2.5 7 7 2.5 -7 2.5 -2.5 7 -2.5 -7 -7 -2.5 7 -2.5z" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
  </g>
</svg>`;
}
