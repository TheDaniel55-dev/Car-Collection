// Two codes, two jobs. The one stamped UNDER THE CAR names the model and is the same on every version of it.
// The one on the BOX names a single version, and is gone with the box. The user says which one he has; the other stays out of his way.
import { t } from './i18n.js';
import { prefs, castingsForCode, castingByKey, variantsOf } from './search.js';
import { codeKey, isCode, splitCodes } from '../shared/text.js';
import { cat } from './catalogue.js';

export const MODES = ['car', 'box', 'both'];
export const mode = () => prefs.codes;
export const showCar = () => prefs.codes !== 'box';
export const showBox = () => prefs.codes !== 'car';
/** A text that depends on which code he uses. */
export const tc = (id, vars) => t(`code.${id}.${prefs.codes}`, vars);

/** The box code of a version, or nothing when he does not use box codes. */
export const boxCode = (v) => (showBox() ? splitCodes(v.toy)[0] || v.toy || '' : '');

/** The code to show for one of his cars in a list: any code is better than none. */
export function carCode(o) {
  const s = o.snap;
  return showCar() ? s.base || (o.vid ? '' : s.toy) : s.toy || s.base;
}
/** Is the code under the car only the database's word? (For a third of the models the database has an older one, or none.) */
export const unconfirmed = (o) => !!o.vid && !!o.snap.base && codeKey(cat.byId.get(o.vid)?.base) === o.snap.base;

const MODERN = /^[A-Z]{3}\d{2}$/;
const inBox = (v, c) => splitCodes(v.toy).includes(c);

/**
 * What a typed or photographed code is, for one model: 'car', 'box' or '' (not a code of this model).
 * The code under a car is the box code of the model's FIRST release, so the same five letters can be both.
 */
export function codeKind(q, key, v = null) {
  const c = codeKey(q);
  if (/\s/.test(String(q ?? '').trim()) || !isCode(c) || !castingsForCode(c).includes(key)) return '';
  const rows = variantsOf(key); const bases = [...(castingByKey(key)?.bases || [])];
  if (bases.includes(c)) return 'car';
  if (!rows.some((r) => inBox(r, c))) return 'car';                   // known only from cars he has read himself
  if (cat.learned.get(c)?.includes(key) && prefs.codes === 'car') return 'car';
  if (bases.some((b) => MODERN.test(b))) return 'box';                 // the code under this model is known, and it is another one
  if (prefs.codes === 'box') return 'box';
  if (prefs.codes === 'both' && v && inBox(v, c)) return 'box';
  return 'car'; // he said he reads under the car, and nothing contradicts him
}
/** The typed code, when it is the one under the car; '' otherwise. */
export const typedCarCode = (q, key, v = null) => (showCar() && codeKind(q, key, v) === 'car' ? codeKey(q) : '');
