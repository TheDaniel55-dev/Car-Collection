// One model, all its versions: what exists, what he has, what is missing. Plus the wishlist as its own screen.
import { esc, norm } from '../shared/text.js';
import { boxCode } from './codes.js';
import { t } from './i18n.js';
import { S, saveProfile } from './store.js';
import { cat } from './catalogue.js';
import { own, castingByKey, variantsOf } from './search.js';
import { openSheet, setSheet, closeAllSheets, toast } from './ui.js';
import { acts, hooks } from './registry.js';
import { dot, cname, typeLabel } from './common.js';
import { versionDetailHTML } from './versions.js';

const STEP = 60;
const qty = (vid) => (own.byVid.get(vid) || []).reduce((a, o) => a + o.qty, 0);
const isTH = (v) => v.ty === 'th' || v.ty === 'sth';
export const wished = (key, cf) => (S.profile.wish || []).some((w) => w.key === key && (!w.cf || !cf || w.cf === cf));

/* ---------- all versions of a model ---------- */
let M = null;
const FILTER = { all: () => true, mine: (v) => qty(v.id) > 0, miss: (v) => !qty(v.id), th: isTH };

function modelHTML() {
  const c = castingByKey(M.key); const all = variantsOf(M.key).slice().sort((a, b) => (b.y || 0) - (a.y || 0) || norm(a.ser).localeCompare(norm(b.ser)));
  const list = all.filter(FILTER[M.f]); const shown = list.slice(0, M.n);
  const chips = Object.keys(FILTER).map((k) => [k, all.filter(FILTER[k]).length]).filter(([k, n]) => n || k === 'all' || k === M.f);
  let year = null; const rows = shown.map((v) => {
    const n = qty(v.id); const head = v.y !== year ? `<h3 class="yr">${esc(v.y || t('mod.noYear'))}</h3>` : ''; year = v.y;
    return `${head}<button type="button" class="card row it vrow ${n ? 'mine' : ''}" data-act="model-ver" data-id="${esc(v.id)}">${dot(v.cf, 'lg', v.cf2)}<span class="g"><b>${esc(v.col || t('add.colourUnknown'))}</b><span class="mu">${esc([v.ser, typeLabel(v.ty)].filter(Boolean).join(' · '))}</span>${v.tp || v.wh ? `<span class="mu deco">${esc([v.tp, v.wh].filter(Boolean).join(' · '))}</span>` : ''}</span><span class="right">${boxCode(v) ? `<span class="chip mono">${esc(boxCode(v))}</span>` : ''}${n ? `<span class="chip ok">✓ ×${n}</span>` : ''}</span></button>`;
  }).join('');
  const have = all.filter(FILTER.mine).length;
  return `<h2>${esc(c?.name || '')}</h2><p class="mu">${esc([c?.brand && c.brand !== 'Other' ? c.brand : '', t('mod.have', { m: have, n: all.length })].filter(Boolean).join(' · '))}</p>
  <div class="chips wrapc">${chips.map(([k, n]) => `<button type="button" class="pl ${M.f === k ? 'on' : ''}" data-act="model-f" data-v="${k}" aria-pressed="${M.f === k}">${esc(t('mod.f.' + k))} ${n}</button>`).join('')}</div>
  <div class="stack">${rows || `<p class="empty">${esc(t('mod.none'))}</p>`}</div>
  ${list.length > M.n ? `<button type="button" class="btn s" data-act="model-more">${esc(t('mod.more', { n: Math.min(STEP, list.length - M.n) }))}</button>` : ''}
  <button type="button" class="btn s" data-act="sheet-close">${esc(t('close'))}</button>`;
}
export function openModel(key) { if (!variantsOf(key).length) return; M = { key, f: 'all', n: STEP }; openSheet(modelHTML()); }
acts['model-open'] = (el) => openModel(el.dataset.key);
acts['model-f'] = (el) => { M.f = el.dataset.v; M.n = STEP; setSheet(modelHTML()); };
acts['model-more'] = () => { M.n += STEP; setSheet(modelHTML()); };
acts['model-ver'] = (el) => {
  const v = cat.byId.get(el.dataset.id); if (!v) return; const on = wished(v.k, v.cf);
  openSheet(`${versionDetailHTML(v)}<div class="row wrap"><button type="button" class="btn primary" data-act="model-check" data-id="${esc(v.id)}">${esc(t('mod.check'))}</button>
  <button type="button" class="btn s" data-act="wish-add" data-key="${esc(v.k)}" data-name="${esc(v.name)}" data-cf="${esc(v.cf || '')}">${on ? '♥ ' + esc(t('wish.in')) : '♡ ' + esc(t('wish.add'))}</button></div>`);
};
/** To the Check tab with exactly this version: verdict, details and "Add" are there. */
acts['model-check'] = (el) => {
  const v = cat.byId.get(el.dataset.id); if (!v) return;
  closeAllSheets();
  Object.assign(S.chk, { q: v.name, pick: v.k, vid: v.id, cf: v.cf || '', ser: v.ser, prod: '', made: '', opts: null });
  S.tab = 'chk'; S.chkView = ''; hooks.refresh(); window.scrollTo(0, 0);
};

/* ---------- wishlist ---------- */
export const WISH_MAX = 1000;
const wkey = (w) => `${w.key}|${w.cf || ''}`;
/** Adds what is not on the list yet; newest first. Returns how many were added. */
export async function addWishes(items) {
  const cur = S.profile.wish || []; const have = new Set(cur.map(wkey)); const add = [];
  for (const w of items) if (!have.has(wkey(w))) { have.add(wkey(w)); add.push({ cf: '', ts: Date.now(), ...w }); }
  const room = Math.max(0, WISH_MAX - cur.length); const take = add.slice(0, room);
  if (take.length) { S.profile.wish = [...take, ...cur]; await saveProfile(); }
  return take.length;
}
let W = { ser: '' };
function wishSheet() {
  const all = S.profile.wish || []; const sers = [...new Set(all.map((w) => w.ser).filter(Boolean))];
  if (W.ser && !sers.includes(W.ser)) W.ser = '';
  const list = all.filter((w) => !W.ser || w.ser === W.ser);
  return `<h2>${esc(t('wish.title'))} <span class="mu">${all.length}</span></h2>
  ${sers.length ? `<label class="field"><span>${esc(t('f.series'))}</span><select data-ch="wish-ser"><option value="">${esc(t('all'))}</option>${sers.map((s) => `<option ${s === W.ser ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></label>` : ''}
  <div class="stack">${list.map((w) => `<div class="card row"><button type="button" class="linkbtn g row" data-act="wish-go" data-key="${esc(w.key)}" data-name="${esc(w.name)}" data-cf="${esc(w.cf || '')}">${dot(w.cf, 'lg')}<span class="g"><b class="nm">${esc(w.name)}</b><span class="mu">${esc([w.cf ? cname(w.cf) : t('wish.any'), w.ser].filter(Boolean).join(' · '))}</span></span></button><button type="button" class="pl" data-act="wish-drop" data-k="${esc(wkey(w))}" aria-label="${esc(t('wish.remove'))}">✕</button></div>`).join('') || `<p class="empty">${esc(t('wish.empty'))}</p>`}</div>
  ${W.ser ? `<button type="button" class="btn danger" data-act="wish-dropser">${esc(t('wish.dropSer', { n: list.length }))}</button>` : ''}
  <button type="button" class="btn s" data-act="sheet-close">${esc(t('close'))}</button>`;
}
acts['wish-open'] = () => { W = { ser: '' }; openSheet(wishSheet()); };
export const onWishSeries = (el) => { W.ser = el.value; setSheet(wishSheet()); };
acts['wish-go'] = (el) => { closeAllSheets(); Object.assign(S.chk, { q: el.dataset.name, pick: el.dataset.key, cf: el.dataset.cf, vid: null, ser: '', prod: '', made: '', opts: null }); S.tab = 'chk'; S.chkView = ''; hooks.refresh(); window.scrollTo(0, 0); };
const drop = async (keep) => { S.profile.wish = (S.profile.wish || []).filter(keep); await saveProfile(); hooks.refresh(); setSheet(wishSheet()); toast(t('removed')); };
acts['wish-drop'] = (el) => drop((w) => wkey(w) !== el.dataset.k);
let arm = 0;
acts['wish-dropser'] = (el) => { if (Date.now() - arm > 4000) { arm = Date.now(); el.textContent = t('confirmTap'); return; } arm = 0; return drop((w) => w.ser !== W.ser); };
