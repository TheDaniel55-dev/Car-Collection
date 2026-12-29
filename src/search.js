// Search, fuzzy matching (OCR) and the "do I already own it?" verdict.
import { norm, castKey, codeKey, isCode, levenshtein } from '../shared/text.js';
import { brandOf } from '../shared/brands.js';
import { cat } from './catalogue.js';

/** Index of what the active profile owns. Rebuilt after every change. */
export const own = { list: [], byKey: new Map(), byVid: new Map(), byBase: new Map(), extra: new Map(), alias: new Map(), models: 0 };

/** The model a saved car is today. Differs from its own name only when the wiki renamed the model after it was saved. */
export function modelKey(o) {
  const k = o.snap.key;
  if (!o.vid || cat.castings.has(k)) return k;
  return cat.byId.get(o.vid)?.k || k;
}

export function indexOwned(list) {
  own.list = list; own.byKey = new Map(); own.byVid = new Map(); own.byBase = new Map(); own.extra = new Map(); own.alias = new Map();
  for (const o of list) {
    const k = o.snap.key; const now = modelKey(o);
    (own.byKey.get(k) || own.byKey.set(k, []).get(k)).push(o);
    // Renamed on the wiki: the car must be found under the new name too, or the shop check would say BUY.
    if (now !== k) { own.alias.set(k, now); (own.byKey.get(now) || own.byKey.set(now, []).get(now)).push(o); }
    if (o.vid) (own.byVid.get(o.vid) || own.byVid.set(o.vid, []).get(o.vid)).push(o);
    const b = codeKey(o.snap.base);
    // Several different cars can carry the same code, so each code keeps a SET of castings.
    const addBase = (code) => (own.byBase.get(code) || own.byBase.set(code, new Set()).get(code)).add(now);
    if (b) addBase(b);
    // A card/toy code typed by hand (e.g. a Premium car missing from the catalogue) must also find the car again.
    const tc = codeKey(o.snap.toy);
    if (tc.length >= 4) addBase(tc);
    if (!cat.castings.has(k) && !own.extra.has(k)) {
      own.extra.set(k, { key: k, name: o.snap.name, n: norm(o.snap.name), brand: brandOf(o.snap.name), count: 0, y0: 9999, y1: 0, bases: new Set(b ? [b] : []), from: 'own' });
    }
  }
  own.models = new Set(list.map((o) => o.snap.key)).size;
}

cat.onLoad = () => indexOwned(own.list); // names and links are read against the catalogue

const tokensOf = (q) => norm(q).split(' ').filter(Boolean);

function* allCastings() { yield* cat.castings.values(); yield* own.extra.values(); }

/** Which code the user reads: 'car' = under the car, 'box' = on the box, 'both'. Set from the profile (store.js). */
export const prefs = { codes: 'both' };

/** Castings for one code (base or toy code): catalogue, learned, or owned. */
export function castingsForCode(code) {
  const ck = codeKey(code);
  const keys = new Set();
  cat.byCode.get(ck)?.forEach((k) => keys.add(k));
  cat.learned.get(ck)?.forEach((k) => keys.add(own.alias.get(k) || k));
  own.byBase.get(ck)?.forEach((k) => keys.add(k));
  // Wiki list pages repeat the codes of real cars. They only count when nothing better carries the code, or when the user saved a car under that name.
  let all = [...keys];
  if (prefs.codes === 'car') {
    // Read from under a car: the model that carries it there wins over a model that only had it on a box. His own cars always stay.
    const under = all.filter((k) => castingByKey(k)?.bases.has(ck) || cat.learned.get(ck)?.includes(k) || own.byKey.has(k));
    if (under.some((k) => castingByKey(k)?.bases.has(ck))) all = under;
  }
  const real = all.filter((k) => castingByKey(k)?.kind !== 'list' || own.byKey.has(k));
  return real.length ? real : all;
}

export function castingByKey(key) { return cat.castings.get(key) || own.extra.get(key) || null; }

export function searchCastings(q, limit = 8) {
  const nq = norm(q);
  if (!nq) return [];
  const ck = codeKey(q);
  const out = new Map();
  const bump = (key, score) => { const c = castingByKey(key); if (c && (out.get(key)?.score ?? -1) < score) out.set(key, { ...c, score }); };

  if (ck.length >= 3) {
    for (const k of castingsForCode(ck)) bump(k, 100);
    if (/\d/.test(ck) && ck.length >= 3) {
      for (const code of cat.codeList) if (code.startsWith(ck) && code !== ck) for (const k of cat.byCode.get(code)) bump(k, 70);
      for (const [code, keys] of cat.learned) if (code.startsWith(ck) && code !== ck) for (const k of keys) bump(k, 70);
    }
  }
  const toks = tokensOf(q);
  for (const c of allCastings()) {
    let s = 0;
    if (toks.every((t) => c.n.includes(t))) {
      s = 50 + (c.n.startsWith(nq) ? 15 : 0) + (c.n.split(' ').some((w) => w === toks[0]) ? 5 : 0);
    } else if (toks.length === 1 && toks[0].length >= 4) {
      for (const w of c.n.split(' ')) { if (w.length >= 4 && levenshtein(w, toks[0], 1) <= 1) { s = 25; break; } }
    }
    if (s) bump(c.key, s + Math.min(5, c.count / 10));
  }
  // For equal hits: cars already owned first, wiki list pages last.
  const rank = (c) => (c.kind === 'list' ? 2 : own.byKey.has(c.key) ? 0 : 1);
  const listLast = (c) => (c.kind === 'list' && !own.byKey.has(c.key) ? 1 : 0);
  return [...out.values()].sort((a, b) => listLast(a) - listLast(b) || b.score - a.score || rank(a) - rank(b) || a.name.localeCompare(b.name)).slice(0, limit);
}

/** The cars to show for a query. The picked one is always in the list, whatever its place. */
export function findCars(q, pick = null) {
  const list = searchCastings(q, Math.max(5, Math.min(30, sharedCode(q))));
  if (pick && !list.some((c) => c.key === pick)) { const c = castingByKey(pick); if (c) list.unshift(c); }
  return list;
}

/* ---------------- codes typed or read with a mistake ---------------- */
// Pairs that are easy to confuse, on the car and in OCR. One such swap costs less than a real difference.
const LOOKS = new Set('O0 I1 L1 IL S5 B8 Z2 G6 O6 D0 OD OQ Q0 G0 XY VY Z7 T7 N4 HN HM MN PF EF CG C6 KX R8 PR UV A4 38 89 56'.split(' ').flatMap((x) => [x, x[1] + x[0]]));
function codeDistance(a, b, max = 2) {
  if (a.length !== b.length) return Math.abs(a.length - b.length) > 1 ? 9 : levenshtein(a, b, 1) + 0.3;
  let d = 0;
  for (let i = 0; i < a.length && d < max; i++) if (a[i] !== b[i]) d += LOOKS.has(a[i] + b[i]) ? 0.4 : 1;
  return d;
}
const MODERN = /^[A-Z]{3}\d{2}$|^[A-Z]\d{4}$/;

/** "Did you mean" for a complete code that nothing carries: known codes one easy confusion away. Never a verdict. */
export function nearCodes(q, limit = 5) {
  const ck = codeKey(q);
  if (/\s/.test(String(q).trim()) || ck.length !== 5 || !isCode(ck) || castingsForCode(ck).length) return [];
  const known = new Set([...cat.codeList, ...cat.learned.keys(), ...own.byBase.keys()]);
  const out = [];
  for (const code of known) {
    if (code.length !== 5) continue;
    const d = codeDistance(ck, code, 1.01);
    if (d <= 1) out.push({ code, d });
  }
  return out.sort((a, b) => a.d - b.d || a.code.localeCompare(b.code)).slice(0, limit)
    .map((x) => ({ ...x, cars: castingsForCode(x.code).map(castingByKey).filter(Boolean) })).filter((x) => x.cars.length);
}

/** How many different cars carry this exact code (0 = code unknown). */
export const sharedCode = (q) => castingsForCode(q).length;

export const variantsOf = (key) => cat.byKey.get(key) || [];
export const ownedOf = (key) => own.byKey.get(key) || [];
export const isVariantOwned = (vid) => own.byVid.get(vid)?.reduce((a, o) => a + o.qty, 0) || 0;

/* ---------------- OCR text -> candidates ---------------- */
const D2L = { 0: 'O', 1: 'I', 5: 'S', 8: 'B', 2: 'Z' };
const L2D = { O: '0', Q: '0', D: '0', I: '1', L: '1', S: '5', B: '8', Z: '2' };

/** Fix common OCR confusions in 5-char Hot Wheels codes (LLLDD). */
export function fixCode(tok) {
  if (tok.length !== 5) return tok;
  const a = [...tok];
  for (let i = 0; i < 3; i++) if (D2L[a[i]]) a[i] = D2L[a[i]];
  for (let i = 3; i < 5; i++) if (L2D[a[i]]) a[i] = L2D[a[i]];
  return a.join('');
}

/** Production batch stamped on the base: year letter (A = 2008, no I, O or Q) + week, sometimes with one more letter ("U48N"). */
export const isBatch = (t) => { const m = /^[A-HJ-NPR-Z](\d{2})[A-Z]?$/.exec(t); return !!m && +m[1] >= 1 && +m[1] <= 53; };
const isYear = (t) => /^(19[6-9]\d|20[0-4]\d)$/.test(t);

const LETTERS = 'ABCDEFGHJKLMNPRSTUVWXYZ'; // A = 2008; I, O and Q are not used
/** The year a car was made, from the code stamped on its base: "U26A" = week 26 of 2025. 0 when it is not such a code. */
export function batchYear(code) { const c = codeKey(code); return isBatch(c) ? 2008 + LETTERS.indexOf(c[0]) : 0; }

const COUNTRIES = ['Malaysia', 'Thailand', 'Indonesia', 'Vietnam', 'China', 'India', 'Mexico'];
/** What a base says about WHICH version it is: the country, and the batch when it can be true. */
export function baseClues(text) {
  const up = String(text || '').toUpperCase(); const toks = up.split(/[^A-Z0-9]+/);
  const made = COUNTRIES.find((c) => toks.some((x) => x === c.toUpperCase() || (c.length > 6 && Math.abs(x.length - c.length) <= 1 && levenshtein(x, c.toUpperCase(), 1) <= 1))) || '';
  const newest = Math.max(0, ...(up.match(/\b20[0-4]\d\b/g) || []).map(Number));
  // The base is read several times: a real batch comes back, a misread one does not.
  const batch = toks.find((x) => isBatch(x) && batchYear(x) >= newest && batchYear(x) <= new Date().getFullYear() && toks.filter((y) => y === x).length > 1) || '';
  return { made, batch: newest ? batch : '' }; // without a (c) year to check against, a misread batch would point to the wrong year
}

/** How well a version agrees with what is stamped under the car: > 0 likely, < 0 unlikely, 0 no information. */
export function versionFit(v, { prod = '', made = '' } = {}) {
  const y = batchYear(prod); let s = 0;
  if (y && v.y) s += v.y === y || v.y === y + 1 ? 2 : -2; // sold in the year it was made, or the next
  if (made && v.made) s += norm(v.made) === norm(made) ? 1 : -1;
  return s;
}

export function parseOcrText(text) {
  const up = String(text || '').toUpperCase();
  const raw = up.split(/[^A-Z0-9]+/).filter((t) => t.length >= 3 && t.length <= 6);
  const codes = new Set(); let batch = '';
  for (const t of raw) {
    if (isBatch(t)) { batch = batch || t; continue; }
    // The base always carries a copyright year and mould numbers ("(c) 2019", "1186 MJ,1,NL"): short numbers are also 1970s card codes, so they would name the wrong car.
    if (!/\d/.test(t) || t.length < 4 || isYear(t) || /^\d{4}$/.test(t)) continue;
    codes.add(t);
    if (t.length === 5) codes.add(fixCode(t));
  }
  const words = norm(text).split(' ').filter((w) => w.length >= 3 && !/^\d+$/.test(w));
  return { codes: [...codes], words, batch };
}

const ANCHORS = ['MATTEL', 'MALAYSIA', 'THAILAND', 'INDONESIA', 'VIETNAM', 'WHEELS', '1186'];
/** Does this text look like the underside of a car? Tells the right way up from noise. `codeOnly`: is there a known card or base code in it? */
export function baseScore(text, codeOnly = false) {
  const toks = [...new Set(String(text || '').toUpperCase().split(/[^A-Z0-9]+/))];
  const code = toks.some((x) => MODERN.test(x) && castingsForCode(x).length);
  if (codeOnly) return code;
  let s = code ? 4 : 0;
  for (const x of toks) {
    if (x.length >= 4 && ANCHORS.some((a) => Math.abs(a.length - x.length) <= 1 && levenshtein(a, x, a.length > 5 ? 2 : 0) <= (a.length > 5 ? 2 : 0))) s += 3;
    else if (isYear(x)) s += 1;
  }
  return s;
}

const NOISE = new Set('MATTEL HOT WHEELS PREMIUM CAR CULTURE MALAYSIA CHINA THAILAND INDONESIA VIETNAM SCALE DIECAST DIE CAST METAL REAL RIDERS HAMMER DROP TM INC EL SEGUNDO CA USA MADE IN ALL RIGHTS RESERVED AGES YEARS WARNING CHOKING HAZARD SMALL PARTS COLLECTOR COLLECTORS SERIES NEW MODEL THE AND FOR WITH OF'.split(' '));
const titleWord = (w) => (w.length <= 3 && !/[AEIOUY]/.test(w) ? w : w[0] + w.slice(1).toLowerCase());

/** Best guess of code and model name from card/base text. Heuristic: OCR on a blister is noisy, so the result is only a starting point. */
export function ocrGuess(text) {
  const { codes } = parseOcrText(text);
  const code = codes.find((c) => /^[A-Z]{3}\d{2}$/.test(c)) || codes.find((c) => /^[A-Z]{2,4}\d{1,3}[A-Z]?$/.test(c)) || '';
  const seen = new Set(); const cand = [];
  for (const line of String(text || '').split(/\r?\n/)) {
    const toks = line.toUpperCase().replace(/[^A-Z0-9'\- ]/g, ' ').split(/\s+/).filter(Boolean);
    const codeLike = (w) => w === code || /^\d{4,}$/.test(w) || (/\d/.test(w) && /[A-Z]/.test(w) && w.length >= 4);
    const words = toks.filter((w) => !codeLike(w));
    const keep = words.filter((w) => !NOISE.has(w));
    const letters = keep.join('').replace(/[^A-Z]/g, '').length;
    if (keep.length < 1 || keep.length > 6 || letters < 5 || keep.length < words.length * 0.6) continue;
    const name = keep.map(titleWord).join(' ');
    if (seen.has(name)) continue; seen.add(name); cand.push({ name, letters, words: keep.length });
  }
  cand.sort((a, b) => (b.words >= 2 && b.words <= 4) - (a.words >= 2 && a.words <= 4) || b.letters - a.letters);
  return { code, codes, names: cand.slice(0, 3).map((x) => x.name) };
}

/* Reading a base is noisy, so the name and the code are weighed together: either one alone is often misread. */
const NOT_NAME = new Set('hot wheels mattel made in malaysia thailand china indonesia vietnam hong kong inc tm the of and'.split(' '));
const nameWords = (s) => norm(s).split(' ').filter((w) => w.length >= 2 && !NOT_NAME.has(w));
let ocrIdx = null; let ocrFor = [null, null];
function ocrIndex() {
  if (ocrIdx && ocrFor[0] === cat.castings && ocrFor[1] === own.byKey) return ocrIdx;
  const df = new Map(); const list = [];
  for (const c of allCastings()) {
    if (c.kind === 'list' && !own.byKey.has(c.key)) continue;
    const words = [...new Set(nameWords(c.name))];
    words.forEach((w) => df.set(w, (df.get(w) || 0) + 1));
    list.push({ c, words, codes: [...c.bases].filter((x) => MODERN.test(x)) });
  }
  const n = Math.max(1, list.length);
  for (const e of list) { e.w = e.words.map((w) => Math.log(n / ((df.get(w) || 0) + 1)) + 0.5); e.sum = e.w.reduce((a, x) => a + Math.max(0.1, x), 0); }
  ocrIdx = list; ocrFor = [cat.castings, own.byKey];
  return list;
}

/**
 * Cars that fit the text read from a card or a base, best first.
 * `score` 100 = a code read exactly; `sure` = clearly ahead of the next car, safe to open without asking.
 */
export function matchOcr(text, limit = 6) {
  const { codes } = parseOcrText(text);
  const words = nameWords(text).filter((w) => !isYear(w));
  const exact = new Map(); // casting -> the code that names it
  for (const code of codes) {
    const keys = castingsForCode(code);
    for (const k of keys) if (!exact.has(k)) exact.set(k, { code, digits: /^\d+$/.test(code), alone: keys.length === 1 });
  }
  const near = codes.filter((c) => /[A-Z]/.test(c) && !castingsForCode(c).length);
  const simMemo = new Map();
  const sim = (w) => {
    let b = simMemo.get(w);
    if (b === undefined) {
      b = 0;
      for (const o of words) {
        if (o === w) { b = 1; break; }
        // "GTZ" read for "GT2": short words may only differ by letters that look alike
        if (w.length === 3 && o.length === 3 && /\d/.test(w)) { const d = codeDistance(o.toUpperCase(), w.toUpperCase()); if (d <= 0.4) b = Math.max(b, 0.85); }
        if (o.length === 2 && w.length === 3 && w.startsWith(o)) b = Math.max(b, 0.6);
        if (w.length < 4 || Math.abs(o.length - w.length) > 2) continue;
        const max = Math.floor(Math.max(o.length, w.length) * 0.4);
        const d = levenshtein(o, w, max);
        if (d <= max) b = Math.max(b, (1 - d / Math.max(o.length, w.length)) * 0.9);
      }
      simMemo.set(w, b);
    }
    return b;
  };
  // A lone "10" is in every noisy photo. As the model year of a name it stands right before the make: "'10 BMW".
  const flat = ` ${norm(text)} `;
  const read = (x, next) => (/^\d{1,2}$/.test(x) && next && !flat.includes(` ${x} ${next} `) ? sim(x) * 0.4 : sim(x));
  // The oldest (c) year is the year the model was made: it came out then or a year later.
  const made = Math.min(...(String(text).match(/\b(?:19[6-9]|20[0-4])\d\b/g) || []).map(Number));
  const out = [];
  for (const { c, words: ws, w, sum, codes: cc } of ocrIndex()) {
    let ns = 0; let letters = 0; ws.forEach((x, i) => { const q = read(x, ws[i + 1]); ns += q * Math.max(0.1, w[i]); if (q >= 0.6) letters += x.length * q; });
    // How much of the car's name was read. Two or three letters turn up by chance in any noisy photo.
    const name = sum ? (ns / sum) * Math.min(1, letters / 6) : 0;
    const ex = exact.get(c.key);
    let code = ex ? (ex.digits ? 0.5 : 1) : 0;            // a digits-only code needs the name to agree
    if (!code) for (const x of near) for (const k of cc) { const d = codeDistance(x, k); if (d < 2) code = Math.max(code, 1 - d / 2.2); }
    // Between names that fit equally well the longer one was read more completely ("BMW M3 GT2" over "BMW M3").
    const s = name * Math.min(1, sum / 6) * 0.9 + (name > 0.6 ? Math.min(20, letters) / 100 : 0) + (name > 0.3 && (c.y0 === made || c.y0 === made + 1) ? 0.2 : 0) - (Number.isFinite(made) && c.y0 < made - 1 ? 0.1 : 0) + code + (code && name > 0.3 ? 0.3 : 0);
    if (s > 0.45) out.push({ c, s, name, ex });
  }
  out.sort((a, b) => b.s - a.s || a.c.name.localeCompare(b.c.name));
  return out.slice(0, limit).map((x, i) => {
    const lead = i === 0 ? x.s - (out[1]?.s ?? 0) : 0;
    // Only a code read exactly together with the name, with nothing else in the text pointing to another car, may skip the question.
    const other = out.some((y) => y !== x && y.name >= 0.6 && y.name > x.name);
    const sure = i === 0 && lead >= 0.2 && !!x.ex && !x.ex.digits && x.ex.alone && x.name >= 0.4 && !other;
    return { ...x.c, score: x.ex && !x.ex.digits ? 100 : Math.min(95, Math.round(x.s * 60)), why: x.ex?.code || 'name', fit: x.name, lead, sure };
  });
}

/* ---------------- Duplicate verdict ---------------- */
const PLAIN = new Set(['m', 'mp', 'ex']);
const line = (ty) => (!ty || PLAIN.has(ty) ? 'plain' : ty);
/** Graphics of an owned car, when they are known (from the catalogue row it was added from). */
const decoOf = (o) => norm(o.snap.tp || cat.byId.get(o.vid)?.tp || '');
/** How many different graphics the catalogue knows for one car in one colour. */
const designs = (key, cf) => new Set((cat.byKey.get(key) || []).filter((v) => v.cf === cf && v.tp).map((v) => norm(v.tp))).size;

/**
 * Same car, same colour: is it really the same one? Red only when the graphics are the same (or nothing
 * says they could differ); amber when the graphics or the line (mainline / premium / TH ...) differ.
 */
function sameColour(o, key, opt) {
  const v = opt.vid ? cat.byId.get(opt.vid) : null;
  if (v && o.vid === v.id) return ['red', 'variant'];
  const mineTy = o.snap.ty || cat.byId.get(o.vid)?.ty;
  if (v && mineTy && line(v.ty) !== line(mineTy)) return ['amber', 'otherLine'];
  const deco = decoOf(o); const ser = norm(opt.ser || v?.ser); const mineSer = norm(o.snap.ser);
  if (v?.tp && deco) return norm(v.tp) === deco ? ['red', 'identical'] : ['amber', 'otherDeco'];
  if (ser && mineSer) return ser === mineSer ? ['red', 'identical'] : ['amber', 'otherSeries'];
  if (designs(key, opt.cf) > 1) return ['amber', v ? 'decoUnknown' : 'pickVersion'];
  return ['red', 'identical'];
}

/**
 * @param key   casting key
 * @param opt   { cf: colour family, ser: series name, prod: production code, vid: exact variant id, mode: 'exact'|'model' }
 * @returns { level: 'red'|'amber'|'green', reason, mine: owned[], sameProd: boolean, cols: string[] }
 */
export function verdict(key, opt = {}) {
  const mine = ownedOf(key);
  if (!mine.length) return { level: 'green', reason: 'none', mine, cols: [] };
  const cols = [...new Set(mine.map((o) => o.snap.cf).filter(Boolean))];
  const prod = codeKey(opt.prod);
  const sameProd = !!prod && mine.some((o) => codeKey(o.prod) === prod);
  const res = (level, reason) => ({ level, reason, mine, cols, sameProd });
  const same = opt.cf ? mine.filter((o) => o.snap.cf === opt.cf).map((o) => sameColour(o, key, opt)) : [];
  const worst = same.find((x) => x[1] === 'variant') || same.find((x) => x[0] === 'red') || same[0];
  if (worst) return worst[0] === 'amber' && opt.mode === 'model' ? res('red', 'otherSeries') : res(...worst);
  if (opt.mode === 'model') return res('red', 'model');
  return res('amber', opt.cf ? 'otherColour' : 'modelOwned');
}

/**
 * One code, several cars, none chosen yet: BUY may only be said when NONE of them is owned.
 * @returns null when the code names one car (use verdict), else { level, owned, total, cars }
 */
export function codeVerdict(q) {
  const keys = castingsForCode(q);
  if (keys.length < 2) return null;
  const cars = searchCastings(q, keys.length).filter((c) => keys.includes(c.key));
  const owned = keys.filter((k) => own.byKey.has(k)).length;
  return { level: owned ? 'amber' : 'green', owned, total: keys.length, cars };
}
