// What a series is about: a film, a game, a TV show or real racing. Only a label - it never changes the line or the score,
// because the same theme is sold both as cheap mainline and as premium.
const THEMES = [
  ['film', 'Fast & Furious', /fast (?:&|and) (?:the )?furious/i], ['film', 'Star Wars', /star wars/i], ['film', 'Batman', /batman|batmobile/i],
  ['film', 'Marvel', /marvel|avengers|spider-?man/i], ['film', 'DC', /\bdc (?:comics|universe)|justice league|superman/i], ['film', 'Back to the Future', /back to the future/i],
  ['film', 'James Bond', /james bond|\b007\b/i], ['film', 'Jurassic', /jurassic/i], ['film', 'Disney / Pixar', /disney|pixar|toy story/i], ['film', 'Transformers', /transformers/i], ['film', 'Barbie', /barbie/i],
  ['game', 'Forza', /\bforza\b/i], ['game', 'Gran Turismo', /gran turismo/i], ['game', 'Need for Speed', /need for speed/i], ['game', 'Mario Kart', /mario ?kart/i], ['game', 'Minecraft', /minecraft/i],
  ['game', 'Halo', /\bhalo\b/i], ['game', 'Sonic', /\bsonic\b/i], ['game', 'Street Fighter', /street fighter/i], ['game', 'Overwatch', /overwatch/i],
  ['race', 'Formula 1', /\bformula (?:1|one)\b/i], ['race', 'NASCAR', /nascar|pro racing/i], ['race', 'IndyCar', /indy ?car/i],
  ['film', '', /screen time|entertainment|pop culture/i], ['game', '', /\bgaming\b|video ?games?/i],
];
/** @returns { kind: 'film'|'game'|'race', name } or null */
export function themeOf(ser) {
  const s = String(ser ?? ''); if (!s) return null;
  for (const [kind, name, re] of THEMES) if (re.test(s)) return { kind, name };
  return null;
}
