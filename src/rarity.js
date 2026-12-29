// Rarity ESTIMATE. There are no official production numbers for most cars; this is a plain, explainable rule:
// the line it was sold in, plus how old it is. The points are ours, balanced on the whole catalogue.
import { classifyType } from '../shared/classify.js';
import { isSmallSet } from '../shared/smallset.js';

export const BASE_POINTS = { m: 10, mp: 14, sr: 20, ex: 22, p: 30, th: 46, cv: 60, rlc: 62, sth: 80, er: 0 };
export const TIERS = [20, 35, 55, 80]; // <20 common, <35 uncommon, <55 rare, <80 very rare, else grail
export const TIER_COLORS = ['#8a8a8a', '#2fb457', '#2f6bff', '#8a4dff', '#ff4a1c'];
export const NO_SCORE = '#6b6b6b';

const AGE = [[2, 0], [10, 6], [20, 11], [30, 16], [40, 23], [48, 30]];
/** Nothing for the first two years, then slowly; from 49 years on (the Redline era) 34. */
export function agePoints(years) {
  if (years >= 49) return 34;
  for (let i = 1; i < AGE.length; i++) { const [a, p] = AGE[i - 1], [b, q] = AGE[i]; if (years <= b) return years <= a ? p : p + ((years - a) / (b - a)) * (q - p); }
  return 30;
}

/**
 * @param s snapshot or catalogue variant: { ty, ser, y }
 * @returns { score, tier, parts, ty, none, conf } - `none`: a factory error, every one is different and no rule fits;
 *   `conf`: how much is known about the car: 'high' | 'mid' | 'low'
 */
export function rarityBreakdown(s, now = new Date().getFullYear()) {
  const ty = s.ty || classifyType(s.ser, s.wh);
  if (ty === 'er') return { score: 0, tier: 0, parts: [], ty, none: true, conf: 'low' };
  const y = s.y || 0; const cls = isSmallSet({ ...s, ty }) ? 'sr' : ty; // still an ordinary car, but not one of the yearly 250
  // A Treasure Hunt of 1995-2006 was the only kind there was, in smaller numbers than today's.
  const parts = [{ id: 'type', pts: (BASE_POINTS[cls] ?? BASE_POINTS.m) + (ty === 'th' && y >= 1995 && y <= 2006 ? 12 : 0), ty: cls }, { id: 'age', pts: y ? Math.round(agePoints(now - y)) : 0, y }];
  const score = Math.max(1, Math.min(100, parts.reduce((a, p) => a + p.pts, 0)));
  return { score, tier: tierOf(score), parts, ty, none: false, conf: !y ? 'low' : s.ser ? 'high' : 'mid' };
}

export const tierOf = (n) => (n < TIERS[0] ? 0 : n < TIERS[1] ? 1 : n < TIERS[2] ? 2 : n < TIERS[3] ? 3 : 4);
export const rarity = (s) => rarityBreakdown(s).score;
