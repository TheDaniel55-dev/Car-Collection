// Treasure Hunts and Super Treasure Hunts by year: what exists, what he has, what to look for in the shop.
import { esc, norm, codeKey, splitCodes } from '../shared/text.js';
import { GENERIC } from '../shared/series.js';
import { t } from './i18n.js';
import { S, saveProfile } from './store.js';
import { cat } from './catalogue.js';
import { own } from './search.js';
import { $, openSheet, setSheet, toast } from './ui.js';
import { acts, hooks } from './registry.js';
import { dot, cname } from './common.js';
import { numText } from './vlines.js';
import { addWishes, wished } from './model.js';

const STEP = 60;
const yearly = (v) => /\/\s*\d{3}\s*$/.test(v.num || '');
const vague = (v) => !v.ser || GENERIC.test(v.ser) || /treasure hunt/i.test(v.ser);

let memo = { list: null, all: [] };
/**
 * Every hunt once. The database lists most of them twice (the year's page and the model's page, sometimes under two names),
 * so rows of one year and kind with the same card code or the same model are one car.
 */
export function huntsAll() {
  if (memo.list === cat.list) return memo.all;
  const groups = []; const at = new Map();
  for (const v of cat.list) {
    if ((v.ty !== 'th' && v.ty !== 'sth') || !v.y || cat.castings.get(v.k)?.kind === 'list') continue;
    const codes = splitCodes(v.toy).map((c) => `${v.y}|${v.ty}|c|${c}`); const model = `${v.y}|${v.ty}|m|${v.k}`;
    // Two cars of one model in one year stay two when each has its own code and its own colour.
    const g = codes.map((k) => at.get(k)).find(Boolean) || [at.get(model)].find((x) => x && (!codes.length || !x.rows[0].toy || x.rows.some((r) => r.cf === v.cf)));
    const it = g || { y: v.y, ty: v.ty, rows: [] }; if (!g) groups.push(it);
    it.rows.push(v); for (const k of [...codes, model]) if (!at.has(k)) at.set(k, it);
  }
  memo = { list: cat.list, all: groups.map((g) => {
    const best = g.rows.slice().sort((a, b) => vague(a) - vague(b) || (b.col ? 1 : 0) - (a.col ? 1 : 0))[0];
    const from = (f, ok = (x) => x[f]) => (ok(best) ? best : g.rows.find(ok) || best)[f] || '';
    return { y: g.y, ty: g.ty, v: best, ids: g.rows.map((r) => r.id), names: [...new Set(g.rows.map((r) => r.name))], col: from('col'), cf: from('cf'), cf2: from('cf2'), toy: splitCodes(from('toy'))[0] || '', wh: from('wh'), num: from('num', yearly), ser: vague(best) ? '' : best.ser };
  }).sort((a, b) => b.y - a.y || String(a.num || '999').localeCompare(String(b.num || '999'), 'en', { numeric: true }) || a.v.name.localeCompare(b.v.name)) };
  return memo.all;
}
export const huntQty = (h) => h.ids.reduce((a, id) => a + (own.byVid.get(id) || []).reduce((n, o) => n + o.qty, 0), 0);
const isWished = (h) => wished(h.v.k, h.cf);

const FILTER = { all: () => true, mine: (h) => huntQty(h) > 0, miss: (h) => !huntQty(h) };
let H = null;
/** Typing looks through all years; otherwise the chosen one. */
export function huntList({ ty = 'sth', y = 0, f = 'all', q = '' } = {}) {
  const n = norm(q); const c = codeKey(q);
  return huntsAll().filter((h) => h.ty === ty && (n ? norm([...h.names, h.col, cname(h.cf), h.ser].join(' ')).includes(n) || (c.length >= 3 && codeKey(h.toy).startsWith(c)) : !y || h.y === y) && FILTER[f](h));
}

function listHTML() {
  const list = huntList(H); let year = null;
  const rows = list.slice(0, H.n).map((h) => {
    const n = huntQty(h); const on = isWished(h); const head = h.y !== year ? `<h3 class="yr">${h.y}</h3>` : ''; year = h.y;
    return `${head}<div class="card row vrow ${n ? 'mine' : ''}"><button type="button" class="linkbtn g row" data-act="model-ver" data-id="${esc(h.v.id)}">${dot(h.cf, 'lg', h.cf2)}<span class="g"><b class="nm">${esc(h.v.name)}</b><span class="mu vl">${esc(h.col || t('add.colourUnknown'))}</span><span class="mu vl">${esc([numText(h), h.ser].filter(Boolean).join(' · '))}</span>${h.wh ? `<span class="mu deco"><i>${esc(t('cmp.wheels'))}:</i> ${esc(h.wh)}</span>` : ''}</span></button>
    <span class="right">${h.toy ? `<span class="chip mono">${esc(h.toy)}</span>` : ''}${n ? `<span class="chip ok">✓ ×${n}</span>` : `<button type="button" class="pl" data-act="hunt-wish" data-id="${esc(h.v.id)}" aria-pressed="${on}" aria-label="${esc(t(on ? 'wish.in' : 'wish.add'))}">${on ? '♥' : '♡'}</button>`}</span></div>`;
  }).join('');
  return `<div class="stack">${rows || `<p class="empty">${esc(t('hunt.none'))}</p>`}</div>${list.length > H.n ? `<button type="button" class="btn s" data-act="hunt-more">${esc(t('mod.more', { n: Math.min(STEP, list.length - H.n) }))}</button>` : ''}`;
}
function sheetHTML() {
  const kind = huntsAll().filter((h) => h.ty === H.ty); const years = new Map(); for (const h of kind) years.set(h.y, (years.get(h.y) || 0) + 1);
  const scope = kind.filter((h) => !H.y || h.y === H.y); const have = scope.filter(FILTER.mine).length;
  const pick = (act, items, cur) => `<div class="chips wrapc">${items.map(([v, l]) => `<button type="button" class="pl ${cur === v ? 'on' : ''}" data-act="${act}" data-v="${v}" aria-pressed="${cur === v}">${esc(l)}</button>`).join('')}</div>`;
  return `<h2>${esc(t('hunt.title'))}</h2>
  ${pick('hunt-ty', [['sth', 'Super Treasure Hunt'], ['th', 'Treasure Hunt']], H.ty)}
  <p class="mu small">${esc(t('hunt.about.' + H.ty))}</p>
  <label class="field"><span>${esc(t('f.year'))}</span><select data-ch="hunt-y"><option value="0">${esc(t('hunt.years', { n: kind.length }))}</option>${[...years].map(([y, n]) => `<option value="${y}" ${y === H.y ? 'selected' : ''}>${y} · ${n}</option>`).join('')}</select></label>
  <input class="search" data-in="hunt-q" value="${esc(H.q)}" placeholder="${esc(t('hunt.search'))}" aria-label="${esc(t('hunt.search'))}" autocomplete="off">
  ${pick('hunt-f', Object.keys(FILTER).map((k) => [k, t('mod.f.' + k)]), H.f)}
  <p class="small">${esc(t('hunt.have', { m: have, n: scope.length }))}</p>
  <div id="hunt-list" class="stack">${listHTML()}</div>
  <button type="button" class="btn s" data-act="th-guide">${esc(t('th.btn'))}</button><button type="button" class="btn s" data-act="sheet-close">${esc(t('close'))}</button>`;
}
const relist = () => { H.n = STEP; const b = $('#hunt-list'); if (b) b.innerHTML = listHTML(); };
acts['hunt-open'] = () => {
  const now = new Date().getFullYear(); const ys = huntsAll().filter((h) => h.ty === 'sth').map((h) => h.y);
  H = { ty: 'sth', y: ys.includes(now) ? now : Math.max(0, ...ys), f: 'all', q: '', n: STEP }; openSheet(sheetHTML());
};
acts['hunt-ty'] = (el) => { H.ty = el.dataset.v; H.n = STEP; if (H.y && !huntsAll().some((h) => h.ty === H.ty && h.y === H.y)) H.y = 0; setSheet(sheetHTML()); };
acts['hunt-f'] = (el) => { H.f = el.dataset.v; H.n = STEP; setSheet(sheetHTML()); };
acts['hunt-more'] = () => { H.n += STEP; const b = $('#hunt-list'); if (b) b.innerHTML = listHTML(); };
export const onHuntYear = (el) => { H.y = Number(el.value) || 0; H.n = STEP; setSheet(sheetHTML()); };
export const onHuntSearch = (el) => { H.q = el.value; relist(); };
acts['hunt-wish'] = async (el) => {
  const h = huntsAll().find((x) => x.ids.includes(el.dataset.id)); if (!h) return;
  const cur = S.profile.wish || []; const mine = (w) => w.key === h.v.k && w.cf === (h.cf || '');
  if (cur.some(mine)) { S.profile.wish = cur.filter((w) => !mine(w)); await saveProfile(); toast(t('removed')); }
  else if (isWished(h)) { toast(t('wish.in')); return; }
  else toast(t(await addWishes([{ key: h.v.k, name: h.v.name, cf: h.cf || '', ser: `${h.ty === 'sth' ? 'Super Treasure Hunt' : 'Treasure Hunt'} ${h.y}` }]) ? 'wish.added' : 'wish.full'));
  const b = $('#hunt-list'); if (b) b.innerHTML = listHTML(); hooks.refresh();
};
