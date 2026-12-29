// Shared render helpers for views and sheets.
import { esc } from '../shared/text.js';
import { PALETTE, FAMILIES } from '../shared/colors.js';
import { t } from './i18n.js';
import { rarityBreakdown, TIER_COLORS, NO_SCORE } from './rarity.js';
import { isRubber } from '../shared/classify.js';
import { isSmallSet } from '../shared/smallset.js';
import { themeOf } from '../shared/theme.js';

export const cname = (cf) => (cf ? t(`col.${cf}`) : '—');

/** @param cf2 second colour of a two-tone car: the circle is split in two */
export function dot(cf, size = '', cf2 = '') {
  const one = cf && PALETTE[cf] ? PALETTE[cf] : 'transparent';
  const bg = cf && PALETTE[cf2] ? `linear-gradient(115deg,${one} 50%,${PALETTE[cf2]} 50%)` : one;
  return `<span class="dot ${size} ${cf ? '' : 'unk'}" style="background:${bg}" title="${esc([cname(cf), cf2 ? cname(cf2) : ''].filter(Boolean).join(' + '))}"></span>`;
}

export function thumb(o) {
  if (o.photo) return `<span class="thumb"><img src="${o.photo}" alt="" loading="lazy"></span>`;
  return `<span class="thumb">${dot(o.snap.cf, 'lg')}</span>`;
}

/** `val` replaces the number, e.g. a range. */
export function scorePill(r, val = r.score) {
  return r.none ? `<span class="chip pill" style="background:${NO_SCORE}">${esc(t('rarity.none'))}</span>` : `<span class="chip pill" style="background:${TIER_COLORS[r.tier]}">${val} · ${esc(t('tier.' + r.tier))}</span>`;
}
export const pill = (snap) => scorePill(rarityBreakdown(snap));

export const TYPES = ['m', 'mp', 'ex', 'p', 'th', 'sth', 'cv', 'rlc', 'er'];
export const typeOptions = (sel) => TYPES.map((k) => `<option value="${k}" ${sel === k ? 'selected' : ''}>${esc(t('type.' + k))}</option>`).join('');

const ICON = { film: '🎬', game: '🎮', race: '🏁' };
/** How it is built and what it is about: rubber tyres (known from the wheels), metal base (marked by the user), film / game / racing. */
export function traits(s, bm = '') {
  const th = themeOf(s.ser);
  return [bm ? `<span class="chip ${bm === 'metal' ? 'ok' : ''}">${esc(t('bm.' + bm))}</span>` : '', isRubber(s.wh) ? `<span class="chip ok">${esc(t('tr.rubber'))}</span>` : '',
    th ? `<span class="chip">${ICON[th.kind]} ${esc(th.name || t('th.kind.' + th.kind))}</span>` : ''].filter(Boolean).join('');
}

export function palettePicker(sel, act, label, named = false) {
  // named: every colour is a chip with its name (no guessing what a bare circle means).
  if (named) return `<div class="chips wrapc cpick" role="group" aria-label="${esc(label)}">${FAMILIES.map((f) => `<button type="button" class="pl cp ${sel === f ? 'on' : ''}" data-act="${act}" data-v="${f}" aria-pressed="${sel === f}">${dot(f)}<span>${esc(cname(f))}</span></button>`).join('')}</div>`;
  return `<div class="sw" role="group" aria-label="${esc(label)}">${FAMILIES.map((f) => `<button type="button" class="dot lg ${sel === f ? 'on' : ''}" style="background:${PALETTE[f]}" data-act="${act}" data-v="${f}" aria-label="${esc(cname(f))}" aria-pressed="${sel === f}"></button>`).join('')}</div>`;
}

export const field = (id, label, val = '', extra = '') => `<label class="field"><span>${esc(label)}</span><input id="${id}" value="${esc(val)}" ${extra}></label>`;

export const typeLabel = (ty) => t('type.' + (ty || 'm'));
/** The line of one car or version; a small set of its own is said, although it counts as an ordinary car. */
export const lineLabel = (s) => (isSmallSet(s) ? t('type.sr') : typeLabel(s.ty));
export const brandsOfOwned = (list, brandOf) => {
  const m = new Map();
  for (const o of list) { const b = brandOf(o.snap.name); m.set(b, (m.get(b) || 0) + o.qty); }
  return m;
};
