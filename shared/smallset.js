// Small numbered sets (3/5, 4/8) sold on their own: Fast & Furious, Forza, Neon Speeders ... They are not part of the yearly 250.
// The data has no field for it, so it is read from the numbers: nothing in that series that year is numbered like the yearly line.
import { norm } from './text.js';

const FROM = 2013; // before that a mainline car was often listed only by its place in the segment ("Heat Fleet 3/10")
const MAX = 15;
const total = (num) => Number(/^\s*\d+\s*\/\s*(\d+)\s*$/.exec(String(num ?? ''))?.[1]) || 0;
const inYearly = (num) => total(num) >= 100 || /^\s*\d{1,3}\s*$/.test(String(num ?? ''));
const id = (s) => `${norm(s.ser)}|${s.y}`;
let yearly = new Set();

/** Learn which series belong to the yearly line. Called whenever the catalogue is loaded. */
export function learnYearly(list) { yearly = new Set(list.filter((v) => v.ser && inYearly(v.num)).map(id)); }
export function isSmallSet(s) {
  if ((s.ty || 'm') !== 'm' || !s.ser || !(s.y >= FROM)) return false;
  const n = total(s.num);
  return n >= 3 && n <= MAX && !yearly.has(id(s));
}
