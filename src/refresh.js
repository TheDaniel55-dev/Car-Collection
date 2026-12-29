// Keeping the cars already saved up to date with the database, without ever taking the user's word away.
//
// Every linked car carries `src`: the catalogue values last written to it. That is what tells
// "untouched since the database filled it in" (may follow the database) from "the user typed this"
// (never overwritten). Cars saved before this existed have no `src`: only their empty fields are
// filled, and anything that differs is shown and asked about.
//
// The name, colour, quantity, batch, place, note, photo and status are the user's and are never touched here.
import { HEADING } from '../shared/series.js';
import { cat } from './catalogue.js';
import { own, variantsOf, modelKey, indexOwned } from './search.js';
import { S, makeSnap } from './store.js';
import * as db from './db.js';
import { norm, codeKey, splitCodes } from '../shared/text.js';
import { findAgain, sharesCode, colourFit } from './relink.js';

export const SYNCED = ['ser', 'num', 'y', 'cy', 'ty', 'toy', 'base', 'tp', 'wh', 'made'];
const LOOKS = new Set(['tp', 'wh', 'made']); // differ between colours, so they need the colour to agree

const same = (a, b) => norm(a || '') === norm(b || '');
/* The wiki rewrites the same fact in other words: "081" / "081/250", "Fright Cars 4/5" / "Fright Cars". */
const plain = { // the value without its decoration
  ser: (x) => norm(String(x || '').replace(/\s+\d+\s*\/\s*\d+\s*$/, '').replace(/\s+new (?:for|in) \d{4}\s*!*/i, '')),
  num: (x) => (/^no\b/i.test(x) || !/\d/.test(x) ? '' : norm(x).split(' ')[0].replace(/^0+/, '')),
  wh: (x) => norm(x).replace(/\bgrey\b/g, 'gray'),
};
const says = (f, x) => (f === 'num' && !/\d/.test(x || '') ? '' : f === 'ser' && /^list$/i.test(x || '') ? '' : x);
/** Is the database value the same thing, only written better? Then it may replace the old spelling. */
function rewording(f, from, to) {
  if (f === 'ty') return from === 'm' && (to === 'p' || to === 'mp' || to === 'ex'); // 'm' is only the default, nobody said it
  if (f === 'ser') return HEADING.test(from) || plain.ser(from) === plain.ser(to) || norm(to).endsWith(' ' + norm(from));
  if (f === 'num') return /^\d+$/.test(String(from).trim()) && plain.num(from) === plain.num(to);
  return f === 'wh' && plain.wh(from) === plain.wh(to);
}

const rowSnap = (v) => makeSnap({ ...v, alt: v.cn });

/** What a car added from a catalogue row should remember about it. */
export function srcOf(v) { const w = rowSnap(v); return Object.fromEntries(SYNCED.map((f) => [f, w[f]])); }

const optSig = (list) => list.map((v) => [codeKey(v.toy), norm(v.col), v.y, norm(v.ser)].join('~')).sort().join('|');

/**
 * What the current database means for one saved car. Pure: writes nothing.
 * @returns { set, src, vid, ask } - `set` may be applied without asking; `ask` needs the user:
 *   { kind: 'pick', options } which version is it, or { kind: 'diff', diffs } the database says something else.
 */
export function planCar(rec) {
  const s = rec.snap; const out = { set: {}, src: null, vid: null, ask: null };
  if (!rec.vid || rec.hold) return out; // hold = he undid the changes: left alone until he asks again
  let v = cat.byId.get(rec.vid);
  const pick = (options) => { const sig = optSig(options); if (rec.ask?.pick !== sig) out.ask = { kind: 'pick', options, sig }; };
  if (!v) {
    const g = findAgain(s);
    if (!g) return out;
    if (g.options) { pick(g.options); return out; }
    v = g.sure; out.vid = v.id;
  } else if (v.k !== s.key && cat.castings.has(s.key)) return out; // the user renamed it to another real model: the old link says nothing about it
  const fit = colourFit(s, v);
  if (fit === -1) {
    // Saved from a row whose colour was not known then. If the database has his colour by now, offer it.
    const better = variantsOf(v.k).filter((x) => x.id !== v.id && sharesCode(s, x) && colourFit(s, x) === 1);
    if (better.length) pick(better.slice(0, 12));
  }
  const want = rowSnap(v); const src = { ...(rec.src || {}) }; const diffs = [];
  for (const f of SYNCED) {
    const has = says(f, s[f]); const w = says(f, want[f]);
    if (LOOKS.has(f) && fit !== 1 && s.cf) continue;
    // The code under his car is a fact he can read; the database often has an older one. Fill it when empty, never argue about it.
    if (f === 'base' && has) { if (same(has, w)) src[f] = w; continue; }
    if (same(has, w) || (f === 'toy' && has && sharesCode(s, v)) || (f === 'ser' && has && / \d$/.test(norm(w)) && plain.ser(has) === norm(w).replace(/ \d$/, ''))) { src[f] = s[f]; continue; } // a card code inside a longer list of codes is his code; "Factory Fresh 1" is a leftover of "Factory Fresh 10/10"
    if (!w) continue;                                          // the database does not say: keep what is there
    const known = Object.hasOwn(src, f);
    if (!has ? !(known && src[f]) : known ? same(has, src[f]) : rewording(f, has, w)) { out.set[f] = w; src[f] = w; }
    else if (has && !known) diffs.push({ f, from: has, to: w });
  }
  // Same colour name, other colour family: saved while the app still read "Metalflake Blue" as silver.
  if (s.col && same(s.col, v.col) && s.cf && v.cf && s.cf !== v.cf && s.cf !== v.cf2) diffs.unshift({ f: 'cf', from: s.cf, to: v.cf });
  if (JSON.stringify(src) !== JSON.stringify(rec.src || {})) out.src = src;
  if (diffs.length && !out.ask) {
    const sig = diffs.map((d) => `${d.f}=${norm(d.to)}`).join('|');
    if (rec.ask?.diff !== sig) out.ask = { kind: 'diff', diffs, sig, row: v };
  }
  return out;
}

/** Cars that need an answer from the user. */
export function questions() {
  if (!cat.ready || !cat.list.length) return [];
  return own.list.map((rec) => ({ rec, ...(planCar(rec).ask || {}) })).filter((x) => x.kind);
}

/** Store edits and mirror them on the cars in memory (same objects, so an open screen stays valid). */
async function commit(ids, edit, metas) {
  const saved = await db.editOwned(ids, edit, metas);
  const byId = new Map(own.list.map((o) => [o.id, o]));
  for (const n of saved) { const o = byId.get(n.id); if (!o) continue; for (const k of Object.keys(o)) if (!(k in n)) delete o[k]; Object.assign(o, n); }
  indexOwned(own.list);
  return saved.length;
}

const undoKey = () => `refreshUndo:${S.profile.id}`;
const seenKey = () => `refreshSeen:${S.profile.id}`;
const knownKey = () => `known:${S.profile.id}`;
const RULES = 4; // raise it when the app itself learns to read the same data better, so the cars are looked at again
const stamp = () => `${cat.manifest?.version ?? 0}|${cat.manifest?.built ?? ''}|${RULES}`;

export const isDue = async () => !!cat.list.length && !cat.seed && (await db.getMeta(seenKey())) !== stamp();
/** After a restore the cars may carry links from another database. */
export const forgetSeen = () => db.setMeta(seenKey(), '');

/**
 * Link and fill in everything that needs no question. One transaction, with the values before it kept for undo.
 * `news: false` = a small pass after the user corrected the catalogue himself: nothing to announce or undo.
 * `retry` = he pressed the button himself: cars left alone after an undo are looked at again.
 * @returns { done: [{ rec, fields, relinked }], fresh: new versions of owned or wished models }
 */
export async function refreshCars({ news = true, retry = false } = {}) {
  if (retry) await commit(own.list.filter((o) => o.hold).map((o) => o.id), (r) => { const n = { ...r }; delete n.hold; return n; });
  const plans = new Map(); const done = []; const undo = [];
  for (const rec of own.list) {
    const p = planCar(rec);
    if (!p.vid && !p.src && !Object.keys(p.set).length) continue;
    plans.set(rec.id, { ...p, from: JSON.stringify([rec.vid, rec.snap]) });
    const fields = Object.keys(p.set);
    if (fields.length || p.vid) undo.push({ id: rec.id, vid: p.vid ? [rec.vid, p.vid] : null, set: Object.fromEntries(fields.map((f) => [f, [rec.snap[f] ?? '', p.set[f]]])) });
    if (fields.length) done.push({ rec, fields: p.set });
  }
  const fresh = news ? await freshVersions() : [];
  const metas = news ? [[seenKey(), stamp()], [knownKey(), knownNow()]] : [];
  if (news && undo.length) metas.push([undoKey(), { ts: Date.now(), items: undo }]);
  await commit([...plans.keys()], (r) => {
    const p = plans.get(r.id);
    if (JSON.stringify([r.vid, r.snap]) !== p.from) return null; // edited meanwhile: next time
    return { ...r, ...(p.vid ? { vid: p.vid } : {}), ...(p.src ? { src: p.src } : {}), snap: { ...r.snap, ...p.set } };
  }, metas);
  return { done, fresh };
}

export const lastRefresh = () => db.getMeta(undoKey());

/** Put back what the last refresh changed, except where the user edited the value since. */
export async function undoRefresh() {
  const u = await lastRefresh(); if (!u?.items?.length) return 0;
  const by = new Map(u.items.map((x) => [x.id, x]));
  return commit([...by.keys()], (r) => {
    const x = by.get(r.id); const snap = { ...r.snap }; const src = { ...(r.src || {}) };
    for (const [f, [before, after]] of Object.entries(x.set)) {
      if (!same(snap[f], after)) continue;
      snap[f] = before; delete src[f];
    }
    return { ...r, snap, src, hold: true, ...(x.vid && r.vid === x.vid[1] ? { vid: x.vid[0] } : {}) };
  }, [[undoKey(), null]]);
}
/** Answers can be undone together with the refresh they came from. */
async function withUndo(id, vid, set) {
  const u = (await lastRefresh()) || { ts: Date.now(), items: [] };
  const items = u.items.map((x) => ({ ...x, set: { ...x.set } }));
  let x = items.find((i) => i.id === id); if (!x) items.push(x = { id, vid: null, set: {} });
  if (vid) x.vid = [x.vid ? x.vid[0] : vid[0], vid[1]];
  for (const [f, [a, b]] of Object.entries(set)) x.set[f] = [x.set[f] ? x.set[f][0] : a, b];
  return [[undoKey(), { ts: u.ts, items }]];
}

/** "It is this one." Links the car and fills in what was empty; what differs is asked next. */
export async function pickVersion(rec, vid) {
  const linked = { ...rec, vid, hold: undefined, ask: undefined }; const p = planCar(linked);
  const set = Object.fromEntries(Object.entries(p.set).map(([f, to]) => [f, [rec.snap[f] ?? '', to]]));
  return commit([rec.id], (r) => { const n = { ...r, vid, src: p.src || r.src, snap: { ...r.snap, ...p.set } }; delete n.hold; delete n.ask; return n; }, await withUndo(rec.id, [rec.vid, vid], set));
}
/** He saved the wrong version: everything that comes from the database follows the new one. The name, quantity, batch, place, note and photo stay. */
export async function changeVersion(rec, v) {
  const w = rowSnap(v); const s = rec.snap;
  const next = { ...s, ...w, name: s.name, key: s.key, cf: w.cf || s.cf, base: s.base || w.base }; // the code under the car is the same for every version
  const set = Object.fromEntries(Object.keys(next).filter((f) => next[f] !== s[f]).map((f) => [f, [s[f] ?? '', next[f]]]));
  return commit([rec.id], (r) => { const n = { ...r, vid: v.id, src: srcOf(v), snap: next }; delete n.hold; delete n.ask; return n; }, await withUndo(rec.id, [rec.vid, v.id], set));
}
/** "Use what the database says" for the fields shown. */
export async function acceptDiff(q) {
  const src = srcOf(q.row);
  return commit([q.rec.id], (r) => {
    const snap = { ...r.snap }; const mine = { ...(r.src || {}) };
    for (const d of q.diffs) if (same(snap[d.f], d.from)) { snap[d.f] = d.to; if (d.f !== 'cf') mine[d.f] = src[d.f]; }
    return { ...r, snap, src: mine };
  }, await withUndo(q.rec.id, null, Object.fromEntries(q.diffs.map((d) => [d.f, [d.from, d.to]]))));
}
/** "Leave it as I have it." Asked again only if the database says something new. */
export async function keepMine(q) {
  return commit([q.rec.id], (r) => ({ ...r, ask: { ...(typeof r.ask === 'object' ? r.ask : {}), [q.kind]: q.sig } }));
}

/* ---------- new versions of models he owns or wants ---------- */
const relKey = (v) => `${v.y}|${norm(v.ser)}|${v.cf}`;
function watched() {
  const m = new Set(own.list.map(modelKey));
  for (const w of S.profile.wish || []) m.add(w.key);
  return [...m].filter((k) => cat.byKey.has(k));
}
const knownOf = (k) => { const c = new Set(); const r = new Set(); for (const v of variantsOf(k)) { splitCodes(v.toy).forEach((x) => c.add(x)); r.add(relKey(v)); } return { c: [...c], r: [...r] }; };
const knownNow = () => Object.fromEntries(watched().map((k) => [k, knownOf(k)]));

/** Run BEFORE a database update: remembers which versions existed, so the new ones can be told apart. */
export async function noteKnown() {
  if (!cat.list.length) return;
  const was = (await db.getMeta(knownKey())) || null; const now = knownNow();
  const next = was && (await isDue()) ? { ...now, ...was } : now; // an update still waiting to be shown keeps its older list
  if (JSON.stringify(next) !== JSON.stringify(was)) await db.setMeta(knownKey(), next);
}

export async function freshVersions() {
  const was = await db.getMeta(knownKey()); if (!was) return [];
  const out = [];
  for (const k of watched()) {
    const w = was[k]; if (!w) continue;
    const c = new Set(w.c); const r = new Set(w.r);
    for (const v of variantsOf(k)) {
      if (!v.toy && !v.col) continue;
      if (splitCodes(v.toy).some((x) => c.has(x)) || r.has(relKey(v))) continue;
      out.push(v);
    }
  }
  return out.sort((a, b) => b.y - a.y || a.name.localeCompare(b.name));
}
