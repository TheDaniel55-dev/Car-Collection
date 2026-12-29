// In-memory catalogue (loaded from IndexedDB) + sync with the published dataset.
import { norm, castKey, codeKey, splitAlt, splitCodes } from '../shared/text.js';
import { brandOf } from '../shared/brands.js';
import { colorFamilies } from '../shared/colors.js';
import * as db from './db.js';

// Compact row layout used inside data shards (see docs/DATA-FORMAT.md)
// 'made' (country) is appended, so older shards that stop at 'cy' still load.
export const FIELDS = ['id', 'name', 'toy', 'col', 'ser', 'y', 'ty', 'num', 'base', 'tp', 'wh', 'cy', 'made'];

export const cat = {
  ready: false, list: [], byId: new Map(), byKey: new Map(), byCode: new Map(),
  castings: new Map(), codeList: [], learned: new Map(), manifest: null, seed: false,
};

/** Colour family (and the second one of a two-tone car). Worked out again on every load, so a better colour rule also fixes rows installed earlier. */
function paint(v) { const f = colorFamilies(v.col); v.cf = f[0] || ''; v.cf2 = f[1] || ''; }

/** Wiki list pages ("2024 Treasure Hunts Series", "Hot Wheels Classics") were stored as if they were cars. */
const LISTY = /(?<!black )\bseries(?: \d+)?$|\b(\d+-packs?|collection|convention|nationals|character cars|pull-?backs|mystery models|multipack|1:\d+|assortment)\b/i;

export function rowToVariant(r) {
  const v = {};
  FIELDS.forEach((f, i) => { v[f] = r[i] ?? ''; });
  v.y = Number(v.y) || 0;
  v.cy = Number(v.cy) || 0;
  const sp = splitAlt(v.name); if (sp.alt) { v.name = sp.name; v.cn = sp.alt; } // "(2nd Color)" is the same model
  v.k = castKey(v.name);
  paint(v);
  return v;
}

export function indexCatalogue(list) {
  cat.list = list;
  cat.byId = new Map(); cat.byKey = new Map(); cat.byCode = new Map(); cat.castings = new Map();
  const codes = new Set(); const series = new Set();
  for (const v of list) {
    // Rows saved by an older version still carry "(2nd Color)" in the name: fold them into the base model on every load.
    if (!v.cn) { const sp = splitAlt(v.name); if (sp.alt) { v.name = sp.name; v.cn = sp.alt; } }
    v.k = castKey(v.name);
    paint(v);
    cat.byId.set(v.id, v);
    (cat.byKey.get(v.k) || cat.byKey.set(v.k, []).get(v.k)).push(v);
    for (const raw of [v.toy, v.base]) {
      for (const c of splitCodes(raw)) {
        codes.add(c);
        const a = cat.byCode.get(c) || cat.byCode.set(c, new Set()).get(c);
        a.add(v.k);
      }
    }
    if (v.ser) series.add(norm(v.ser));
    let c = cat.castings.get(v.k);
    if (!c) { c = { key: v.k, name: v.name, n: norm(v.name), brand: brandOf(v.name), count: 0, y0: 9999, y1: 0, bases: new Set(), from: 'cat', kind: 'car', onlyPages: true }; cat.castings.set(v.k, c); }
    c.count++;
    if (!String(v.id).startsWith('c-')) c.onlyPages = false;
    if (v.y) { c.y0 = Math.min(c.y0, v.y); c.y1 = Math.max(c.y1, v.y); }
    for (const b of splitCodes(v.base)) c.bases.add(b);
  }
  // Only marked, never removed: a car already saved under such a name must still be found.
  for (const c of cat.castings.values()) if (c.onlyPages && (LISTY.test(c.name) || series.has(c.n))) c.kind = 'list';
  cat.codeList = [...codes];
}

export async function loadCatalogue() {
  const rows = await db.getAll('variants');
  indexCatalogue(rows);
  const codes = await db.getAll('codes');
  // One code can belong to SEVERAL castings (a 2024 F1 series shares one base code across
  // every team). Old records held a single key - keep reading them.
  cat.learned = new Map(codes.map((c) => [c.code, c.keys || (c.key ? [c.key] : [])]));
  const man = await db.getMeta('manifest');
  cat.manifest = man || null;
  cat.seed = !!man?.seed;
  cat.ready = true;
  return cat.list.length;
}

export async function learnCode(base, key) {
  const code = codeKey(base);
  if (code.length < 3 || !key) return;
  const keys = cat.learned.get(code) || [];
  if (keys.includes(key)) return;
  keys.push(key);
  cat.learned.set(code, keys);
  await db.put('codes', { code, keys });
}

/** Drop one casting from a learned code. */
export async function forgetCode(base, key) {
  const code = codeKey(base);
  const keys = (cat.learned.get(code) || []).filter((k) => k !== key);
  if (keys.length) { cat.learned.set(code, keys); await db.put('codes', { code, keys }); }
  else { cat.learned.delete(code); await db.del('codes', code); }
}

async function fetchJSON(url, opts) {
  const r = await fetch(url, opts);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
}

/** Old database files stay in the browser cache under their old hash; drop the ones the new manifest no longer names. */
async function pruneDataCache(man) {
  try {
    if (typeof caches === 'undefined') return;
    const keep = new Set(man.shards.map((s) => new URL(`data/${s.file}?h=${s.hash}`, document.baseURI).href));
    const c = await caches.open('cc-data');
    for (const r of await c.keys()) if (r.url.includes('?h=') && !keep.has(r.url)) await c.delete(r);
  } catch { /* the cache is only a convenience */ }
}

/**
 * Compare the local dataset with the published one and download only changed shards.
 * onProgress({done, total, bytes, totalBytes, pct, etaSec, shard})
 */
export async function syncCatalogue({ onProgress } = {}) {
  let man;
  try { man = await fetchJSON('data/manifest.json', { cache: 'no-store' }); }
  catch { return { status: 'offline' }; }
  const installed = (await db.getMeta('installed')) || {};
  const todo = man.shards.filter((s) => installed[s.y] !== s.hash);
  const gone = Object.keys(installed).filter((y) => !man.shards.some((s) => String(s.y) === y));
  if (!todo.length && !gone.length) {
    await db.setMeta('manifest', man); await db.setMeta('checked', Date.now());
    return { status: 'current', manifest: man };
  }
  const before = cat.list.length;
  const totalBytes = todo.reduce((a, s) => a + (s.size || 0), 0) || 1;
  let bytes = 0; const t0 = Date.now(); let i = 0;
  for (const s of todo) {
    const data = await fetchJSON(`data/${s.file}?h=${s.hash}`);
    const rows = data.rows.map(rowToVariant);
    await db.replaceYear(s.y, rows);
    installed[s.y] = s.hash; await db.setMeta('installed', installed);
    bytes += s.size || 0; i++;
    const el = (Date.now() - t0) / 1000;
    onProgress?.({ done: i, total: todo.length, bytes, totalBytes, pct: Math.min(100, Math.round((bytes / totalBytes) * 100)), etaSec: bytes ? Math.max(0, (el / bytes) * (totalBytes - bytes)) : null, shard: s.y });
    await new Promise((r) => setTimeout(r, 0));
  }
  for (const y of gone) { await db.replaceYear(Number(y), []); delete installed[y]; }
  await db.setMeta('installed', installed);
  await db.setMeta('manifest', man);
  await db.setMeta('checked', Date.now());
  await pruneDataCache(man);
  await loadCatalogue();
  return { status: 'updated', manifest: man, added: Math.max(0, cat.list.length - before), first: before === 0 };
}
