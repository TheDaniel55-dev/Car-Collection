// Export / import: encrypted JSON, plain JSON, CSV, and the old prototype format.
import * as db from './db.js';
import { castKey, codeKey } from '../shared/text.js';
import { colorFamily, RO_COLORS } from '../shared/colors.js';
import { norm } from '../shared/text.js';
import { S, uid, makeSnap, reloadOwned, saveProfile } from './store.js';
import { own } from './search.js';
import { encryptJSON, decryptJSON } from './crypto.js';
import { rarity } from './rarity.js';
import { forgetSeen } from './refresh.js';
import { learnCode, mergeFixes, cat } from './catalogue.js';
import { missingList, mergeMissing } from './missing.js';
import { skippedIds, mergeSkipped } from './rematch.js';

export function buildBackup() {
  const { pin, ...profile } = S.profile; // the PIN hash never leaves the device
  // codes / missing / rematchSkip / fixes are optional additions: older backups without them still load.
  const codes = [...cat.learned].map(([code, keys]) => ({ code, keys }));
  return { app: 'car-collection', v: 1, kind: 'backup', created: new Date().toISOString(), profile, owned: own.list, codes, missing: missingList(), rematchSkip: skippedIds(), fixes: cat.fixes };
}

export async function exportEncrypted(password) { return encryptJSON(buildBackup(), password); }

export function toCSV() {
  const head = ['name', 'base_code', 'card_code', 'colour', 'series', 'year', 'casting_year', 'qty', 'status', 'production_code', 'location', 'note', 'rarity_estimate', 'base_material'];
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = own.list.map((o) => [o.snap.name, o.snap.base, o.snap.toy, o.snap.col, o.snap.ser, o.snap.y || '', o.snap.cy || '', o.qty, o.st, o.prod, o.loc, o.note, rarity(o.snap) || '', o.bm || ''].map(q).join(','));
  return '﻿' + [head.join(','), ...rows].join('\n');
}

/** Save a file: iOS share sheet when possible, otherwise a normal download. */
export async function saveFile(name, text, mime = 'application/json') {
  const file = new File([text], name, { type: mime });
  try {
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: name }); return 'shared'; }
  } catch (e) { if (e?.name === 'AbortError') return 'cancelled'; }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}

const isEnvelope = (o) => o && o.app === 'car-collection' && o.enc === 'aes-gcm';

/** Parses text/JSON into a backup object (decrypting if needed). */
export async function parseBackup(text, password) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('format'); }
  if (isEnvelope(data)) {
    if (!password) throw new Error('password');
    try { data = await decryptJSON(data, password); } catch { throw new Error('wrong-password'); }
  }
  return data;
}

function fromPrototype(arr) {
  const out = []; let skipped = 0;
  for (const c of arr) {
    if (c.ex) { skipped++; continue; }
    const col = c.color || '';
    const cf = RO_COLORS[norm(col)] || colorFamily(col);
    const snap = makeSnap({ name: c.name || c.code, col, cf, ser: c.series, y: 0, cy: c.year, toy: c.card, base: c.code, made: c.made });
    out.push({ id: uid(), pid: S.profile.id, vid: null, snap, qty: 1, prod: codeKey(c.prod), loc: '', st: c.status === 'card' ? 'carded' : 'loose', note: c.note || '', photo: c.photo || '', added: Number(c.added) || Date.now() });
  }
  return { owned: out, skipped };
}

const wishKey = (w) => `${w.key}|${w.cf || ''}`;

/** Settings that travel with a backup. The active profile keeps its own id, PIN, name, look and language. */
async function restoreProfile(p) {
  const cur = S.profile;
  const wish = [...(cur.wish || [])]; const have = new Set(wish.map(wishKey));
  for (const w of Array.isArray(p.wish) ? p.wish : []) if (w?.key && !have.has(wishKey(w))) { have.add(wishKey(w)); wish.push(w); }
  if (!cur.onboarded) {
    const keep = { id: cur.id, pin: cur.pin, created: cur.created };
    S.profile = { ...cur, ...p, wish, ...keep };
    S.profiles = S.profiles.map((x) => (x.id === cur.id ? S.profile : x));
  } else {
    cur.wish = wish;
    cur.prefs = { ...cur.prefs, ...(p.prefs || {}) };
    cur.opts = { ...cur.opts, ...(p.opts || {}) };
    if (!cur.recent?.length && Array.isArray(p.recent)) cur.recent = p.recent;
  }
  await saveProfile();
}

/** Restore into the ACTIVE profile (replaces its collection). Returns a summary. */
export async function restore(data) {
  let owned; let skipped = 0;
  const full = !Array.isArray(data) && data?.app === 'car-collection' && Array.isArray(data.owned);
  if (Array.isArray(data)) ({ owned, skipped } = fromPrototype(data));
  else if (full) {
    if (data.owned.some((o) => !o || typeof o !== 'object' || !String(o.snap?.name || '').trim())) throw new Error('format');
    // The same backup can be restored into a second profile. A car id is unique in the whole store,
    // so an id that already belongs to ANOTHER profile gets a new one - otherwise that profile would lose the car.
    const taken = new Set((await db.getAll('owned')).filter((o) => o.pid !== S.profile.id).map((o) => o.id));
    const seen = new Set();
    owned = data.owned.map((o) => {
      const id = o.id && !taken.has(o.id) && !seen.has(o.id) ? o.id : uid();
      seen.add(id);
      return { ...o, id, pid: S.profile.id, qty: Math.max(1, Number(o.qty) || 1), snap: makeSnap({ ...o.snap, ty: o.snap?.ty }) };
    });
  } else throw new Error('format');
  await db.replaceOwned(S.profile.id, owned);
  if (full) {
    if (data.profile) await restoreProfile(data.profile);
    for (const c of Array.isArray(data.codes) ? data.codes : []) for (const k of c?.keys || []) await learnCode(c.code, k);
    if (Array.isArray(data.missing)) await mergeMissing(data.missing);
    if (Array.isArray(data.rematchSkip)) await mergeSkipped(data.rematchSkip);
    if (Array.isArray(data.fixes)) await mergeFixes(data.fixes);
  }
  for (const o of owned) if (o.snap.base) await learnCode(o.snap.base, o.snap.key);
  await reloadOwned();
  await forgetSeen(); // the links may come from another database
  return { n: owned.length, skipped };
}
