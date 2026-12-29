// What a database update meant for the user's cars: filled in, to choose, new versions.
import { esc } from '../shared/text.js';
import { boxCode, showBox } from './codes.js';
import { t } from './i18n.js';
import { S } from './store.js';
import { cat } from './catalogue.js';
import { openSheet, setSheet, closeSheet, closeAllSheets, sheetOpen, toast } from './ui.js';
import { acts, hooks } from './registry.js';
import { dot, cname, typeLabel } from './common.js';
import { proposals, applyProposal, skipProposal } from './rematch.js';
import { isDue, refreshCars, questions, pickVersion, acceptDiff, keepMine, lastRefresh, undoRefresh } from './refresh.js';

const LABEL = { cf: 'f.colour', ser: 'f.series', num: 'f.num', tp: 'cmp.deco', wh: 'cmp.wheels', made: 'f.made', toy: 'f.toy', base: 'f.base', y: 'f.year', cy: 'f.castYear', ty: 'type', alt: 'f.colourName' };
const MAX = 30;
let R = { done: [], fresh: [], q: [], hand: [], undo: false };

const show = (f, x) => (f === 'ty' ? typeLabel(x) : f === 'cf' ? cname(x) : String(x || '—'));
const what = (set) => Object.entries(set).filter(([f]) => f !== 'toy' || showBox()).map(([f, x]) => `${t(LABEL[f] || f)}: ${show(f, x)}`).join(' · ');
const about = (s) => [s.col || (s.cf ? cname(s.cf) : ''), s.ser, s.y || ''].filter(Boolean).join(' · ');
const row = (v, act, extra = '') => `<button type="button" class="card row it vrow" data-act="${act}" data-id="${esc(v.id)}" ${extra}>${dot(v.cf, 'lg', v.cf2)}<span class="g"><b>${esc(act === 'rf-open' ? v.name : v.col || t('add.colourUnknown'))}</b><span class="mu">${esc([act === 'rf-open' ? v.col : '', v.y || '', v.ser, typeLabel(v.ty)].filter(Boolean).join(' · '))}</span>${v.tp || v.wh ? `<span class="mu deco">${esc([v.tp, v.wh].filter(Boolean).join(' · '))}</span>` : ''}</span>${boxCode(v) ? `<span class="chip mono">${esc(boxCode(v))}</span>` : ''}</button>`;

function questionHTML(q, i) {
  const s = q.rec.snap;
  const head = `<div class="row">${dot(s.cf, 'lg')}<div class="g"><b>${esc(s.name)}</b><div class="mu">${esc(about(s))}</div></div></div>`;
  if (q.kind === 'pick') return `<div class="card">${head}<p>${esc(t('rf.which'))}</p><div class="stack">${q.options.map((v) => row(v, 'rf-pick', `data-i="${i}"`)).join('')}</div><button type="button" class="btn s" data-act="rf-keep" data-i="${i}">${esc(t('rf.noneOf'))}</button></div>`;
  return `<div class="card">${head}<dl class="kv">${q.diffs.map((d) => `<dt>${esc(t(LABEL[d.f]))}</dt><dd><span class="mu">${esc(show(d.f, d.from))}</span> → <b>${esc(show(d.f, d.to))}</b></dd>`).join('')}</dl>
    <div class="row wrap"><button type="button" class="btn s" data-act="rf-use" data-i="${i}">${esc(t('rf.use'))}</button><button type="button" class="btn s" data-act="rf-keep" data-i="${i}">${esc(t('rf.keep'))}</button></div></div>`;
}

function html() {
  const { done, fresh, q, hand } = R; const diffs = q.filter((x) => x.kind === 'diff').length;
  const parts = [`<h2>${esc(t('rf.title'))}</h2>`];
  if (done.length) parts.push(`<details class="more"><summary>✓ ${esc(t('rf.done', { n: done.length }))}</summary><div class="stack">${done.map((d) => `<div><b>${esc(d.rec.snap.name)}</b><div class="mu">${esc(what(d.fields))}</div></div>`).join('')}</div></details>`);
  if (q.length || hand.length) {
    parts.push(`<h3>${esc(t('rf.ask', { n: q.length + hand.length }))}</h3><p class="mu">${esc(t('rf.askHelp'))}</p>`);
    if (diffs + hand.length > 1) parts.push(`<button type="button" class="btn s" data-act="rf-all">${esc(t('rf.all', { n: diffs + hand.length }))}</button>`);
    parts.push(`<div class="stack">${q.slice(0, MAX).map(questionHTML).join('')}${hand.slice(0, MAX).map((p, i) => `<div class="card"><b>${esc(p.rec.snap.name)}</b><p class="small">${esc(t('rf.hand'))}</p><p class="mu">${esc(what(p.adds))}</p>
      <div class="row wrap"><button type="button" class="btn s" data-act="rm-one" data-i="${i}">${esc(t('rm.apply'))}</button><button type="button" class="btn s" data-act="rm-skip" data-i="${i}">${esc(t('rm.skip'))}</button></div></div>`).join('')}</div>`);
  }
  if (fresh.length) parts.push(`<h3>${esc(t('rf.fresh', { n: fresh.length }))}</h3><p class="mu">${esc(t('rf.freshHelp'))}</p><div class="stack">${fresh.slice(0, MAX).map((v) => row(v, 'rf-open')).join('')}</div>${fresh.length > MAX ? `<p class="mu">${esc(t('vp.more', { n: fresh.length - MAX }))}</p>` : ''}`);
  if (!done.length && !q.length && !hand.length && !fresh.length) parts.push(`<p class="mu">${esc(t('rm.none'))}</p>`);
  parts.push(`<div class="row wrap">${R.undo ? `<button type="button" class="btn s" data-act="rf-undo">${esc(t('rf.undo'))}</button>` : ''}<button type="button" class="btn s" data-act="sheet-close">${esc(t('close'))}</button></div>`);
  return parts.join('');
}

async function load(more = {}) { R = { ...R, ...more, q: questions(), hand: proposals(), undo: !!(await lastRefresh())?.items?.length }; }
async function redraw() { await load(); hooks.refresh(); setSheet(html()); }

/** Never during a shop check and never on top of something the user is doing: it waits for the collection screen. */
let waiting = null; let running = false;
export async function autoRefresh() {
  clearTimeout(waiting); waiting = null;
  try {
    if (running || !(await isDue())) return;
    if (S.locked || sheetOpen() || S.tab !== 'col' || document.visibilityState === 'hidden') { waiting = setTimeout(autoRefresh, 4000); return; }
    running = true;
    const r = await refreshCars(); await load(r); hooks.refresh();
    if ((R.done.length || R.fresh.length || R.q.length || R.hand.length) && !sheetOpen()) openSheet(html());
  } catch { /* never block the app over this; nothing was half-written */ } finally { running = false; }
}

acts['rematch-run'] = async () => {
  await load(await refreshCars({ retry: true })); hooks.refresh();
  if (!R.done.length && !R.fresh.length && !R.q.length && !R.hand.length && !R.undo) toast(t('rm.none'));
  else openSheet(html());
};
const one = (fn) => async (el) => { if (el.disabled) return; el.disabled = true; await fn(el); await redraw(); };
acts['rf-pick'] = one(async (el) => { const q = R.q[Number(el.dataset.i)]; if (q) await pickVersion(q.rec, el.dataset.id); });
acts['rf-use'] = one(async (el) => { const q = R.q[Number(el.dataset.i)]; if (q) await acceptDiff(q); });
acts['rf-keep'] = one(async (el) => { const q = R.q[Number(el.dataset.i)]; if (q) await keepMine(q); });
acts['rm-one'] = one(async (el) => { const p = R.hand[Number(el.dataset.i)]; if (p) await applyProposal(p); });
acts['rm-skip'] = one(async (el) => { const p = R.hand[Number(el.dataset.i)]; if (p) await skipProposal(p.rec.id); });
acts['rf-all'] = one(async () => {
  for (const q of R.q.filter((x) => x.kind === 'diff')) await acceptDiff(q);
  for (const p of R.hand) await applyProposal(p);
});
acts['rf-undo'] = async (el) => {
  el.disabled = true;
  const n = await undoRefresh(); R.done = []; hooks.refresh(); closeSheet(); toast(t('rf.undone', { n }), 5000);
};
acts['rf-open'] = (el) => {
  const v = cat.byId.get(el.dataset.id); if (!v) return;
  closeAllSheets();
  Object.assign(S.chk, { q: boxCode(v) || v.name, pick: v.k, vid: v.id, cf: v.cf || '', ser: v.ser, opts: null });
  S.tab = 'chk'; hooks.refresh(); window.scrollTo(0, 0);
};
