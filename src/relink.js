// Finding a saved car again in a newer database. Wiki rows change (a corrected series, a new
// colour name), and with them the id a car was linked to. Nothing here writes anything.
import { cat } from './catalogue.js';
import { variantsOf } from './search.js';
import { norm, codeKey, splitCodes } from '../shared/text.js';
import { colorFamilies } from '../shared/colors.js';

/** Saved cards keep "JKG08 JGF58" as one joined code, so a long code may hold several. */
export const sharesCode = (s, v) => {
  const mine = codeKey(s.toy);
  return !!mine && (codeKey(v.toy) === mine || splitCodes(v.toy).some((c) => c === mine || (c.length >= 5 && mine.length > c.length && mine.includes(c))));
};

/** 1 = same colour, 0 = one side does not say, -1 = a different colour. */
export function colourFit(s, v) {
  if (s.col && v.col && norm(s.col) === norm(v.col)) return 1;
  if (!v.cf || (!s.cf && !s.col)) return 0;
  const mine = [s.cf, ...colorFamilies(s.col)].filter(Boolean);
  if (!mine.length) return 0;
  return mine.includes(v.cf) || (v.cf2 && mine.includes(v.cf2)) ? 1 : -1;
}

const SPECIAL = new Set(['th', 'sth', 'rlc', 'cv']);
const isList = (v) => cat.castings.get(v.k)?.kind === 'list';
const look = (v) => [v.k, codeKey(v.toy), norm(v.col), v.y, norm(v.ser), norm(v.tp), norm(v.wh)].join('|');
const filled = (v) => ['col', 'ser', 'y', 'num', 'tp', 'wh', 'base', 'made'].reduce((n, f) => n + (v[f] ? 1 : 0), 0);

/**
 * Which row is this car now?
 * @returns { sure: row } when one row fits and nothing contradicts it, { options: rows } when the user has to say, or null.
 */
export function findAgain(s) {
  const code = codeKey(s.toy);
  let pool = variantsOf(s.key).filter((v) => !code || sharesCode(s, v));
  let strong = !!code && pool.length > 0;
  if (!pool.length && code && !cat.byKey.has(s.key)) {
    // The model was renamed on the wiki: only its card code can still point to it.
    pool = (cat.byCode.get(code) ? [...cat.byCode.get(code)] : []).flatMap(variantsOf).filter((v) => !isList(v) && sharesCode(s, v));
    if (new Set(pool.map((v) => v.k)).size > 1) return { options: pool.slice(0, 12) };
    strong = false;
  }
  if (!pool.length) {
    // No row carries the code (or none was saved): another year is another release, not this car.
    pool = variantsOf(s.key).filter((v) => !s.y || !v.y || v.y === s.y); strong = false;
  }
  if (!pool.length) return null;
  const narrow = (f) => { const n = pool.filter(f); if (n.length) pool = n; };
  if (s.col) narrow((v) => norm(v.col) === norm(s.col));
  narrow((v) => colourFit(s, v) === 1);
  if (s.y) narrow((v) => v.y === s.y);
  if (s.ser) narrow((v) => norm(v.ser) === norm(s.ser));
  if (s.wh) narrow((v) => norm(v.wh) === norm(s.wh));
  if (s.tp) narrow((v) => norm(v.tp) === norm(s.tp));
  if (s.num) narrow((v) => norm(v.num) === norm(s.num));
  // The same release written twice on the wiki is one answer: keep the fuller row.
  const one = new Map();
  for (const v of pool) { const k = look(v); if (!one.has(k) || filled(v) > filled(one.get(k))) one.set(k, v); }
  pool = [...one.values()];
  if (pool.length > 1) return { options: pool.slice(0, 12) };
  const v = pool[0];
  const fit = colourFit(s, v);
  const place = !!s.y && v.y === s.y && !!s.ser && norm(v.ser) === norm(s.ser);
  // A Treasure Hunt or a club car can share the card code of the ordinary one. That is for him to say.
  if (SPECIAL.has(v.ty) && s.ty && s.ty !== v.ty) return { options: [v] };
  if (fit === -1) return strong || place ? { options: [v] } : null;
  const twin = !!(s.tp || s.wh) && s.y === v.y && fit === 1 && norm(v.tp) === norm(s.tp) && norm(v.wh) === norm(s.wh);
  if (strong || (place && (fit === 1 || !code)) || (!code && twin)) return { sure: v };
  return place || fit === 1 ? { options: [v] } : null;
}
