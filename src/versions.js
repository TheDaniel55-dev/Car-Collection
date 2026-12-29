// Picking the exact version of a car: colours that really exist for it (with their full names),
// then what tells the versions of one colour apart - graphics, wheels, series, year.
import { esc, codeKey, splitCodes } from '../shared/text.js';
import { FAMILIES } from '../shared/colors.js';
import { t } from './i18n.js';
import { own, variantsOf, nearCodes, versionFit, batchYear } from './search.js';
import { rarityBreakdown } from './rarity.js';
import { dot, cname, typeLabel, scorePill, traits } from './common.js';
import { showBox, showCar, boxCode, codeKind } from './codes.js';

const LIMIT = 40;
const qtyOf = (vid) => (own.byVid.get(vid) || []).reduce((a, o) => a + o.qty, 0);

/** Colour families the catalogue knows for a car, biggest group first. */
export function familiesOf(key) {
  const m = new Map();
  for (const v of variantsOf(key)) if (v.cf) m.set(v.cf, (m.get(v.cf) || 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1] || FAMILIES.indexOf(a[0]) - FAMILIES.indexOf(b[0]));
}

/**
 * What is stamped under the car (batch = year made, country) puts the likely versions first; it never hides the others.
 * @param o { prod, made, key, cf: chosen family, vid: chosen version, q: typed code, act: data-act of a version row, famAct: data-act of a colour chip }
 */
export function versionsHTML({ key, cf = '', vid = null, q = '', act, famAct, prod = '', made = '' }) {
  const all = variantsOf(key);
  if (!all.length) return '';
  const code = codeKey(q);
  // The code under the car is shared by every version, so it cannot point at one of them; a card code can.
  const isBase = all.some((v) => codeKey(v.base) === code);
  // Without boxes the mark is still useful when what he typed can only be a box code (a new car, still in its box).
  const onCard = (v) => (showBox() || codeKind(q, key) === 'box') && !isBase && code.length >= 4 && splitCodes(v.toy).includes(code);
  const year = batchYear(prod);
  const fits = new Map(all.map((v) => [v.id, versionFit(v, { prod, made })])); const fit = (v) => fits.get(v.id);
  const top = Math.max(0, ...fits.values()); const likely = (v) => top > 0 && fit(v) === top && all.some((x) => fit(x) < top);
  const clue = [year ? t('vp.batch', { b: codeKey(prod), y: year }) : '', made ? t('vp.made', { c: made }) : ''].filter(Boolean).join(' ');
  const fams = familiesOf(key);
  const known = fams.some(([f]) => f === cf);
  const chips = fams.length > 1 ? `<div class="chips wrapc cpick" role="group" aria-label="${esc(t('vp.colours'))}">${fams.map(([f, n]) => `<button type="button" class="pl cp ${cf === f ? 'on' : ''}" data-act="${famAct}" data-v="${f}" aria-pressed="${cf === f}">${dot(f)}<span>${esc(cname(f))} · ${n}</span></button>`).join('')}</div>` : '';
  let list = all.filter((v) => !known || v.cf === cf || v.id === vid);
  list = list.slice().sort((a, b) => fit(b) - fit(a) || (onCard(b) ? 1 : 0) - (onCard(a) ? 1 : 0) || (b.y || 0) - (a.y || 0));
  const rows = list.slice(0, LIMIT).map((v) => {
    const n = qtyOf(v.id); const on = v.id === vid;
    return `<button type="button" class="card row it vrow ${on ? 'sel' : ''} ${onCard(v) ? 'hl' : ''}" data-act="${act}" data-id="${esc(v.id)}" aria-pressed="${on}">${dot(v.cf, 'lg', v.cf2)}<span class="g"><b>${esc(v.col || t('add.colourUnknown'))}</b><span class="mu">${esc([v.y || '', v.ser, typeLabel(v.ty)].filter(Boolean).join(' · '))}</span>${v.tp || v.wh || v.cn ? `<span class="mu deco">${esc([v.cn, v.tp, v.wh].filter(Boolean).join(' · '))}</span>` : ''}</span><span class="right">${boxCode(v) || onCard(v) ? `<span class="chip mono">${esc(boxCode(v) || code)}</span>` : ''}${onCard(v) ? `<span class="chip">${esc(t('add.onCard'))}</span>` : ''}${likely(v) ? `<span class="chip ok">${esc(t('vp.likely'))}</span>` : ''}${n ? `<span class="chip ok">✓ ×${n}</span>` : ''}</span></button>`;
  }).join('');
  return `${clue ? `<p class="small">${esc(clue)}</p>` : ''}${chips}<p class="mu">${esc(known ? t('vp.inColour', { n: list.length, c: cname(cf) }) : t('vp.all', { n: all.length }))}</p><div class="stack">${rows}</div>${list.length > LIMIT ? `<p class="mu">${esc(t('vp.more', { n: list.length - LIMIT }))}</p>` : ''}`;
}

/** Everything known about one version. What the database lacks is said, not hidden. */
export function versionDetailHTML(v) {
  const r = rarityBreakdown({ ...v, key: v.k });
  const n = qtyOf(v.id);
  const rows = [['f.colourName', v.col], ['f.series', v.ser], ['f.num', v.num], ['f.year', v.y || ''], ['type', typeLabel(v.ty)], ['cmp.deco', v.tp], ['cmp.wheels', v.wh], ['f.made', v.made], ...(showBox() ? [['f.toy', v.toy]] : []), ...(showCar() ? [['f.base', v.base]] : [])];
  return `<div class="card vdetail"><div class="row">${dot(v.cf, 'lg', v.cf2)}<b class="g">${esc(v.name)}</b>${scorePill(r)}</div>${traits(v) ? `<div class="row wrap">${traits(v)}</div>` : ''}
  <dl class="kv">${rows.map(([k, x]) => `<dt>${esc(t(k))}</dt><dd class="${x ? '' : 'mu'}">${esc(x || t('vp.unknown'))}</dd>`).join('')}</dl>${n ? `<p class="small">✓ ${esc(t('chk.youHave'))} ×${n}</p>` : ''}
  <div class="row wrap">${v.was ? `<span class="chip">✎ ${esc(t('fix.mine'))}</span>` : ''}<button type="button" class="link" data-act="fix-open" data-id="${esc(v.id)}">${esc(t('fix.open'))}</button></div></div>`;
}

/** "Did you mean GRX20?" - offered only when the typed code is nowhere in the database. */
export function nearHTML(q, act) {
  const near = nearCodes(q);
  if (!near.length) return '';
  return `<div class="card nf"><b>${esc(t('near.title'))}</b><p class="mu">${esc(t('near.help'))}</p>${near.map((x) => `<button type="button" class="card row it" data-act="${act}" data-code="${esc(x.code)}"><span class="chip mono">${esc(x.code)}</span><span class="g"><b>${esc(x.cars[0].name)}</b>${x.cars.length > 1 ? `<span class="mu">+${x.cars.length - 1}</span>` : ''}</span></button>`).join('')}</div>`;
}
