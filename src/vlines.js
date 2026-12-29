// How one version reads in a list: year, series, number, line, country, then graphics and wheels under their own labels.
// Versions of the same colour are told apart by marking what only one of them has.
import { esc } from '../shared/text.js';
import { isRubber } from '../shared/classify.js';
import { t } from './i18n.js';
import { typeLabel } from './common.js';

const SMALL = new Set('a an and at in of on or the to with'.split(' '));
const words = (s) => String(s ?? '').toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter((w) => !SMALL.has(w)) || [];
/** "red stripe, "A, B" on doors" -> two parts; a comma inside quotes does not cut. */
const parts = (s) => String(s ?? '').match(/(?:"[^"]*"|[^,;])+[,;]?\s*/g) || [];
const MAX = 6; // with more versions of one colour nearly everything would be marked, which marks nothing

/** The other versions of this model in the same colour, when there are few enough to compare. */
export function twinsOf(v, all) {
  const same = v.cf ? all.filter((x) => x.cf === v.cf) : [];
  return same.length > 1 && same.length <= MAX ? same.filter((x) => x.id !== v.id) : [];
}
/** Text with the parts no twin has in <mark>. When a twin's text is missing nothing is marked: unknown is not different. */
export function onlyHere(text, others) {
  if (!text) return '';
  if (!others.length || others.some((o) => !String(o ?? '').trim())) return esc(text);
  const seen = new Set(others.flatMap(words));
  return parts(text).map((p) => {
    if (!words(p).some((w) => !seen.has(w))) return esc(p);
    const [, body, tail] = p.match(/^([\s\S]*?)([,;]?\s*)$/); return `<mark>${esc(body)}</mark>${esc(tail)}`;
  }).join('');
}
export const numText = (v) => (/\d/.test(v.num || '') && String(v.num).length <= 12 ? t('v.num', { n: v.num }) : '');

/**
 * @param o { year: show the year (off under year headings), first: something to put before it, twins }
 */
export function versionLines(v, { year = true, first = '', twins = [] } = {}) {
  const line = [first, year ? v.y || '' : '', v.ser, numText(v), typeLabel(v.ty)].filter(Boolean).join(' · ');
  const row = (k, html) => (html ? `<span class="mu deco"><i>${esc(t(k))}:</i> ${html}</span>` : '');
  const deco = onlyHere(v.tp, twins.map((x) => x.tp)); const wheels = onlyHere(v.wh, twins.map((x) => x.wh));
  return `<span class="mu vl">${esc(line)}</span>${v.made ? row('f.made', onlyHere(v.made, twins.map((x) => x.made))) : ''}${row('cmp.deco', [v.cn ? esc(v.cn) : '', deco].filter(Boolean).join(' · '))}${row('cmp.wheels', wheels && wheels + (isRubber(v.wh) ? ` · ${esc(t('v.rubber'))}` : ''))}`;
}
/** Explains the marks; only when there is one to explain. */
export const markNote = (html) => (html.includes('<mark>') ? `<p class="mu small">${t('v.marked')}</p>` : '');
