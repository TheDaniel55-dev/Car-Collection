// Logic tests: loaded through Vite's SSR loader so the same ES modules/JSON imports as the app work.
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import 'fake-indexeddb/auto';
import { webcrypto } from 'node:crypto';
if (!globalThis.crypto?.subtle) globalThis.crypto = webcrypto;
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const L = (p) => server.ssrLoadModule(p);
let n = 0; const ok = (name, fn) => Promise.resolve().then(fn).then(() => { n++; console.log('  ✓', name); }).catch((e) => { console.error('  ✗', name, '\n   ', e.message); process.exitCode = 1; });

const { castKey, codeKey, levenshtein } = await L('/shared/text.js');
const { colorFamily } = await L('/shared/colors.js');
const { brandOf } = await L('/shared/brands.js');
const cls = await L('/shared/classify.js');
const { classifyType } = cls;
const { rarityBreakdown, tierOf } = await L('/src/rarity.js');
const { encryptJSON, decryptJSON } = await L('/src/crypto.js');
const cat = (await L('/src/catalogue.js'));
const S = await L('/src/search.js');
const T = await L('/shared/text.js');
const St = await L('/src/store.js');

console.log('text / colours / types');
await ok('castKey ignores spaces/case/accents', () => assert.equal(castKey("'20 Toyota GR Supra"), castKey("'20  toyota gr SUPRA")));
await ok('codeKey normalises', () => assert.equal(codeKey('grx-20 '), 'GRX20'));
await ok('levenshtein', () => assert.equal(levenshtein('GRX20', 'GRX2O', 2), 1));
await ok('colour families', () => { assert.equal(colorFamily('Spectraflame Blue'), 'blue'); assert.equal(colorFamily('Matte Black'), 'black'); });
await ok('classifyType', () => { assert.equal(classifyType('Super Treasure Hunt'), 'sth'); assert.equal(classifyType('HW Exotics'), 'm'); assert.equal(classifyType('Treasure Hunts'), 'th'); });

console.log('rarity');
await ok('tiers monotonic', () => { const s = ['m', 'p', 'th', 'sth'].map((ty) => rarityBreakdown({ ty, y: 2024, key: 'x', cf: 'red' }).score); for (let i = 1; i < s.length; i++) assert.ok(s[i] > s[i - 1], s.join()); });
await ok('score within 1..100', () => { for (const ty of ['m', 'mp', 'ex', 'p', 'th', 'cv', 'rlc', 'sth']) { const r = rarityBreakdown({ ty, y: 1969, key: 'z', cf: 'red', ser: 'x' }); assert.ok(r.score >= 1 && r.score <= 100, ty + r.score); assert.ok(tierOf(r.score) >= 0 && tierOf(r.score) <= 4); } });

await ok('score = line + age; age starts after two years, an error has no score, a missing year is said', () => {
  const sc = (o) => rarityBreakdown(o, 2026).score;
  assert.equal(sc({ ty: 'm', y: 2026 }), 10); assert.equal(sc({ ty: 'm', y: 2024 }), 10); assert.equal(sc({ ty: 'm', y: 1968 }), 44); assert.equal(sc({ ty: 'sth', y: 2024 }), 80); assert.equal(sc({ ty: 'th', y: 2024 }), 46); assert.equal(sc({ ty: 'th', y: 2000 }), 46 + 12 + 14);
  for (let y = 2026; y > 1968; y--) assert.ok(sc({ ty: 'm', y: y - 1 }) >= sc({ ty: 'm', y }), 'older is never less rare ' + y);
  assert.equal(rarityBreakdown({ ty: 'er', y: 1990 }).none, true); assert.equal(rarityBreakdown({ ty: 'p', ser: 'x' }).conf, 'low'); assert.equal(rarityBreakdown({ ty: 'p', y: 2020, ser: 'x' }).conf, 'high');
});
await ok('rubber tyres at either end of the wheel code: premium, and a Treasure Hunt with them is the Super one', () => {
  const { isRubber, refineType } = cls;
  for (const w of ['RR5SP', 'Gray SRR', 'Dark Grey C4SPRR', 'CragarRR', 'RRSteelie', 'Real Riders']) assert.ok(isRubber(w), w); for (const w of ['10SP', 'PR5', 'Chrome mirror', 'MM5', '', 'CARRERA']) assert.ok(!isRubber(w), w);
  assert.equal(refineType('m', { ser: 'Fast & Furious', wh: 'Gray SRR', y: 2025 }), 'p'); assert.equal(refineType('m', { ser: 'Mainline', wh: 'GYRR', y: 1984 }), 'm');
  assert.equal(refineType('th', { wh: 'RR5SP', y: 2024 }), 'sth'); assert.equal(refineType('th', { wh: 'RR5SP', y: 1998 }), 'th'); assert.equal(refineType('m', { ser: 'Batman 5-Pack', y: 2026 }), 'mp'); assert.equal(refineType('p', { ser: 'Car Culture 2-Pack' }), 'p');
});
await ok('film, game or racing, from the series', async () => {
  const { themeOf } = await L('/shared/theme.js');
  assert.deepEqual(themeOf('Fast & Furious: Boost Mode'), { kind: 'film', name: 'Fast & Furious' }); assert.equal(themeOf('Need For Speed').kind, 'game'); assert.equal(themeOf('Formula One 5-Pack').kind, 'race'); assert.equal(themeOf('HW Dirt'), null); assert.equal(themeOf(''), null);
});

await ok('series cut in two by the wiki splitter are whole again; real names stay', async () => {
  const { repairSeries, GENERIC } = await L('/shared/series.js');
  assert.deepEqual(repairSeries('HW Exotics 1', '0/10'), { ser: 'HW Exotics', num: '10/10' }); assert.deepEqual(repairSeries('Ferrari Racer 2', '3/24'), { ser: 'Ferrari Racer', num: '23/24' });
  for (const [s, n] of [['Formula 1', '1/5'], ['Fast & Furious Series 1', '1/12'], ['Test 1', '6/12'], ['HW Exotics', '10/10'], ['Test 1', ''], ['', '0/10']]) assert.equal(repairSeries(s, n), null, s + n);
  for (const x of ['List', 'Vehicles', 'Multipack Exclusive', '5-Pack', '', 'Mainline']) assert.ok(GENERIC.test(x), x); for (const x of ['HW Exotics', 'Vehicles of War', 'Batman 5-Pack']) assert.ok(!GENERIC.test(x), x);
  assert.equal(cat.rowToVariant(['s1', 'Test Coupe', 'QQA01', 'Blue', 'HW Exotics 1', 2024, 'm', '0/10']).ser, 'HW Exotics');
});
await ok('a make is never invented from the first word', () => {
  for (const [n, b] of [["'20 Toyota GR Supra", 'Toyota'], ['Corvette C8.R', 'Chevrolet'], ["Custom '67 Mustang", 'Ford'], ["Toon'd '83 Chevy Silverado", 'Chevrolet'], ['Lamborghini Huracán', 'Lamborghini'], ['Alfa Romeo Giulia Sprint GTA', 'Alfa Romeo'], ['Batman', 'Other'], ['Twin Mill', 'Other'], ['Ram 1500', 'Ram'], ['Battering Ram Truck', 'Other'], ['Mini Cooper', 'Mini'], ['', 'Other']]) assert.equal(brandOf(n), b, n);
});

console.log('crypto');
await ok('AES-GCM roundtrip + wrong password fails', async () => {
  const env = await encryptJSON({ a: 1, s: 'ăâîșț' }, 'secret-pass', 1000);
  assert.deepEqual(await decryptJSON(env, 'secret-pass'), { a: 1, s: 'ăâîșț' });
  await assert.rejects(() => decryptJSON(env, 'wrong'));
  assert.ok(!JSON.stringify(env).includes('ăâîșț'));
});

console.log('catalogue + duplicate verdicts');
const rows = [
  ['1', "'20 Toyota GR Supra", 'HLA01', 'Red', 'HW Turbo', 2020, 'm', '1/250', 'GRX20', '', '', 2020],
  ['2', "'20 Toyota GR Supra", 'HLA02', 'Blue', 'HW Dream Garage', 2021, 'm', '2/250', 'GRX20', '', '', 2020],
  ['3', 'Porsche 934 Turbo RSR', 'HLH72', 'Black', 'Neon Speeders', 2022, 'm', '6/8', '', '', '', 1976],
].map(cat.rowToVariant);
cat.indexCatalogue(rows);
const mk = (v, over = {}) => ({ id: 'o' + Math.random(), vid: v?.id || null, qty: 1, prod: '', snap: { key: v.k, name: v.name, cf: v.cf, ser: v.ser, ...over } });
await ok('green when not owned', () => { S.indexOwned([]); assert.equal(S.verdict(rows[0].k).level, 'green'); });
S.indexOwned([mk(rows[0])]);
await ok('red for the exact variant in the same colour', () => assert.equal(S.verdict(rows[0].k, { vid: rows[0].id, cf: 'red' }).reason, 'variant'));
await ok('same catalogue variant in another colour is NOT a duplicate', () => { const v = S.verdict(rows[0].k, { vid: rows[0].id, cf: 'black' }); assert.equal(v.level, 'amber'); assert.equal(v.reason, 'otherColour'); });
await ok('catalogue variant without a chosen colour cannot be called identical', () => assert.equal(S.verdict(rows[0].k, { vid: rows[0].id }).level, 'amber'));
await ok('one catalogue row owned in 3 colours (black, maroon, blue)', () => {
  const ferrari = cat.rowToVariant(['9', 'Ferrari SF90 Stradale', 'HYW34', '', 'Factory Fresh', 2025, 'm', '191', '', '', '', 2025]);
  cat.indexCatalogue([...rows, ferrari]);
  S.indexOwned(['black', 'maroon', 'blue'].map((cf) => ({ id: 'f' + cf, vid: ferrari.id, qty: 1, prod: '', snap: { key: ferrari.k, name: ferrari.name, cf, ser: ferrari.ser } })));
  for (const cf of ['black', 'maroon', 'blue']) assert.equal(S.verdict(ferrari.k, { vid: ferrari.id, cf }).reason, 'variant', cf);
  const red = S.verdict(ferrari.k, { vid: ferrari.id, cf: 'red' });
  assert.equal(red.level, 'amber'); assert.equal(red.reason, 'otherColour');
  cat.indexCatalogue(rows); S.indexOwned([mk(rows[0])]);
});
await ok('amber for same model, other colour', () => { const v = S.verdict(rows[0].k, { cf: 'blue', ser: 'HW Dream Garage' }); assert.equal(v.level, 'amber'); assert.equal(v.reason, 'otherColour'); });
await ok('red for identical colour+series', () => assert.equal(S.verdict(rows[0].k, { cf: 'red', ser: 'HW Turbo' }).reason, 'identical'));
await ok('model mode makes other colours a duplicate', () => assert.equal(S.verdict(rows[0].k, { cf: 'blue', mode: 'model' }).level, 'red'));
await ok('code lookup (base code)', () => assert.ok(S.castingsForCode('grx20').length >= 1));
await ok('search by name', () => assert.ok(S.searchCastings('supra').some((c) => /Supra/.test(c.name))));
await ok('manual (offline) car is searchable and verdicts work', () => {
  const manual = { id: 'm1', vid: null, qty: 1, prod: '', snap: { key: castKey('Custom Casting X'), name: 'Custom Casting X', cf: 'green', ser: '', base: 'ZZZ99' } };
  S.indexOwned([manual]);
  assert.ok(S.searchCastings('custom casting').length === 1);
  assert.equal(S.castingsForCode('ZZZ99').length, 1);
  assert.equal(S.verdict(manual.snap.key, { cf: 'green' }).level, 'red');
});
await ok('hand-added car is found again by its card (toy) code, e.g. a Premium HNT17', () => {
  const manual = { id: 'm2', vid: null, qty: 1, prod: '', snap: { key: castKey('Bugatti Veyron'), name: 'Bugatti Veyron', cf: 'black', ser: '', base: '', toy: 'HNT17' } };
  S.indexOwned([manual]);
  assert.ok(S.castingsForCode('hnt-17').includes(manual.snap.key), 'toy code lookup');
  assert.ok(S.searchCastings('HNT17').some((c) => c.key === manual.snap.key), 'search by toy code');
  assert.equal(S.verdict(manual.snap.key, { cf: 'black' }).level, 'red');
  assert.equal(S.verdict(manual.snap.key, { cf: 'blue' }).level, 'amber');
});
await ok('OCR text parsing finds a base code', () => { const r = S.parseOcrText('MATTEL 2019 GRX2O MALAYSIA U48N'); assert.ok(JSON.stringify(r).toUpperCase().includes('GRX20'), JSON.stringify(r)); });

console.log('"(2nd Color)" is the same model');
await ok('splitAlt / castKey fold second paints into the base model', () => {
  const { splitAlt } = T;
  assert.deepEqual(splitAlt('Bugatti Veyron (2nd Color)'), { name: 'Bugatti Veyron', alt: '2nd Color' });
  assert.equal(splitAlt("'17 Pagani Huayra Roadster (2nd Color - Zamac)").name, "'17 Pagani Huayra Roadster");
  assert.equal(castKey('Bugatti Veyron (3rd color)'), castKey('Bugatti Veyron'));
  assert.equal(splitAlt('Nissan Skyline GT-R (R34)').alt, '', 'real model names in brackets stay');
  assert.notEqual(castKey('Nissan Skyline GT-R (R34)'), castKey('Nissan Skyline GT-R (R32)'));
});
await ok('catalogue rows with (2nd Color) become variants of one casting', () => {
  const a = cat.rowToVariant(['a1', 'Bugatti Veyron', 'K7685', '', 'Mystery Car', 2007, 'm', '170', '', '', '', '']);
  const b = cat.rowToVariant(['a2', 'Bugatti Veyron (2nd Color)', 'K7685', '', 'Mystery Car', 2007, 'm', '170', '', '', '', '']);
  assert.equal(a.k, b.k); assert.equal(b.name, 'Bugatti Veyron'); assert.equal(b.cn, '2nd Color');
  cat.indexCatalogue([a, b]);
  assert.equal(S.variantsOf(a.k).length, 2); assert.equal(cat.cat?.castings?.size ?? cat.cat.castings.size, 1);
  // a row stored by an older version (name still has the suffix, old key) is folded on load too
  cat.indexCatalogue([{ ...a }, { ...b, name: 'Bugatti Veyron (2nd Color)', k: 'bugattiveyron2ndcolor', cn: undefined }]);
  assert.equal(cat.cat.castings.size, 1);
  cat.indexCatalogue(rows);
});
await ok('migration folds saved cars and wishlist entries, and is a no-op the second time', async () => {
  const old = { id: 'o1', pid: 'p', vid: null, qty: 1, prod: '', snap: { name: 'Bugatti Veyron (2nd Color)', key: 'bugattiveyron2ndcolor', cf: 'blue', base: 'ZZV01' } };
  const keep = { id: 'o2', pid: 'p', vid: null, qty: 1, prod: '', snap: { name: 'Bugatti Veyron', key: castKey('Bugatti Veyron'), cf: 'black' } };
  const prof = { id: 'p', wish: [{ key: 'bugattiveyron2ndcolor', name: 'Bugatti Veyron (2nd Color)', cf: 'red' }] };
  const n1 = await St.migrateAlt([old, keep], prof);
  assert.ok(n1 >= 2, 'migrated ' + n1);
  assert.equal(old.snap.name, 'Bugatti Veyron'); assert.equal(old.snap.key, keep.snap.key); assert.equal(old.snap.alt, '2nd Color');
  assert.equal(prof.wish[0].key, keep.snap.key); assert.equal(prof.wish[0].name, 'Bugatti Veyron');
  assert.equal(await St.migrateAlt([old, keep], prof), 0);
  S.indexOwned([old, keep]);
  assert.equal(S.verdict(keep.snap.key, { cf: 'blue' }).level, 'red', 'blue Veyron is now recognised as owned');
  assert.equal(S.verdict(keep.snap.key, { cf: 'red' }).level, 'amber');
});

await ok('card text -> code and likely name (manual add after a scan)', () => {
  const g = S.ocrGuess('MATTEL  HOT WHEELS\nHNT17\nBUGATTI VEYRON\nREAL RIDERS\nHAMMER DROP\nMADE IN MALAYSIA U48N');
  assert.equal(g.code, 'HNT17'); assert.equal(g.names[0], 'Bugatti Veyron');
  const g2 = S.ocrGuess('HYWB4 FERRARI SF9O STRADALE\n1:64 SCALE DIECAST');
  assert.ok(g2.names[0] && /Ferrari/.test(g2.names[0]), JSON.stringify(g2));
  assert.equal(S.ocrGuess('').code, '');
});
console.log('one code shared by several cars (the F1 2024 case)');
await ok('catalogue: one toy code -> every casting that uses it', () => {
  const shared = [
    ['f1', 'Red Bull RB20', 'HRT22', 'Blue', 'HW F1 2024', 2024, 'm', '1/10', '', '', '', 2024],
    ['f2', 'Ferrari SF-24', 'HRT22', 'Red', 'HW F1 2024', 2024, 'm', '2/10', '', '', '', 2024],
    ['f3', 'McLaren MCL38', 'HRT22', 'Orange', 'HW F1 2024', 2024, 'm', '3/10', '', '', '', 2024],
  ].map(cat.rowToVariant);
  cat.indexCatalogue(shared);
  S.indexOwned([]);
  assert.equal(S.sharedCode('HRT22'), 3);
  assert.equal(S.searchCastings('HRT22', 30).length, 3);
});
await ok('manual cars: one base code -> every car he typed it on', () => {
  const car = (name, cf) => ({ id: 'o' + name, vid: null, qty: 1, prod: '', snap: { key: castKey(name), name, cf, ser: 'F1 2024', base: 'ZQ9001' } });
  cat.indexCatalogue([]);
  S.indexOwned([car('Red Bull RB20', 'blue'), car('Ferrari SF-24', 'red'), car('Alpine A524', 'pink')]);
  assert.equal(S.sharedCode('zq9001'), 3, 'all three must come back, not only the last one added');
  assert.deepEqual(S.searchCastings('ZQ9001', 30).map((c) => c.name).sort(), ['Alpine A524', 'Ferrari SF-24', 'Red Bull RB20']);
});
await ok('learnCode keeps every casting taught for one code', async () => {
  cat.indexCatalogue([
    cat.rowToVariant(['a1', 'Red Bull RB20', '', '', '', 2024, 'm', '', '', '', '', '']),
    cat.rowToVariant(['a2', 'Ferrari SF-24', '', '', '', 2024, 'm', '', '', '', '', '']),
  ]);
  S.indexOwned([]);
  await cat.learnCode('ZQ9002', castKey('Red Bull RB20'));
  await cat.learnCode('ZQ9002', castKey('Ferrari SF-24'));
  assert.equal(S.sharedCode('ZQ9002'), 2);
  await cat.forgetCode('ZQ9002', castKey('Ferrari SF-24'));
  assert.equal(S.sharedCode('ZQ9002'), 1);
});
await ok('brandOf reads F1 teams', () => {
  assert.equal(brandOf('Red Bull RB20'), 'Red Bull');
  assert.equal(brandOf('Ferrari SF-24'), 'Ferrari');
});
console.log('missing-from-database notes');
await ok('missing list records a search, counts repeats and exports as text', async () => {
  const M = await L('/src/missing.js');
  await M.loadMissing();
  await M.addMissing('ZZZ123', { where: 'check' });
  await M.addMissing('Ferrari SF-24');
  await M.addMissing('zzz123');
  const l = M.missingList();
  assert.equal(l.length, 2, 'the same query is not stored twice');
  assert.equal(l[0].q, 'zzz123'); assert.equal(l[0].n, 2, 'repeat counted');
  assert.ok(M.missingText().includes('Ferrari SF-24'));
  assert.equal(await M.addMissing('   '), false, 'blank is ignored');
  await M.clearMissing();
  assert.equal(M.missingList().length, 0);
});
console.log('matching hand-added cars to the catalogue');
await ok('proposes a match only when one catalogue entry fits, and fills only the gaps', async () => {
  const R = await L('/src/rematch.js');
  const { makeSnap } = await L('/src/store.js');
  cat.indexCatalogue([
    ['v1', 'Nissan Skyline GT-R (R34)', 'HKC80', 'Bayside Blue', 'Car Culture: Modern Classics', 2024, 'p', '1/5', 'HKC80', '', 'RRLW5', 1999, 'Malaysia'],
    ['v2', 'Nissan Skyline GT-R (R34)', 'HXY11', 'Black', 'HW Turbo', 2023, 'm', '7/10', 'HKC80', '', '10SP', 1999, 'Thailand'],
  ].map(cat.rowToVariant));
  cat.cat.ready = true;   // loadCatalogue sets this in the app; the tests index directly
  await R.loadRematch();
  // added by hand with the colour he saw and the code off the base, nothing else
  const byHand = { id: 'h1', vid: null, qty: 1, prod: '', snap: makeSnap({ name: 'Nissan Skyline GT-R (R34)', col: 'Bayside Blue', base: 'HKC80' }) };
  S.indexOwned([byHand]);
  const p = R.proposals();
  assert.equal(p.length, 1, 'colour narrows two catalogue rows down to one');
  assert.equal(p[0].variant.id, 'v1');
  assert.equal(p[0].adds.ser, 'Car Culture: Modern Classics');
  assert.equal(p[0].adds.ty, 'p', 'the line is corrected from the catalogue');
  assert.equal(p[0].adds.name, undefined, 'never rewrites the name');
  assert.equal(p[0].adds.col, undefined, 'never rewrites the colour he recorded');
  await R.applyProposal(p[0]);
  assert.equal(byHand.vid, 'v1');
  assert.equal(byHand.snap.ser, 'Car Culture: Modern Classics');
  assert.equal(R.proposals().length, 0, 'not offered twice');
});
await ok('stays quiet when the match is ambiguous', async () => {
  const R = await L('/src/rematch.js');
  const { makeSnap } = await L('/src/store.js');
  await R.loadRematch();
  // no colour recorded, so both catalogue rows remain possible
  S.indexOwned([{ id: 'h2', vid: null, qty: 1, prod: '', snap: makeSnap({ name: 'Nissan Skyline GT-R (R34)', base: 'HKC80' }) }]);
  assert.equal(R.proposals().length, 0, 'two candidates must not produce a guess');
});
await ok('Real Riders wheels mark a car as premium when the series name says nothing', () => {
  const { classifyType } = cls;
  assert.equal(classifyType('', 'RRLW5'), 'p');
  assert.equal(classifyType('', '10SP'), 'm');
  assert.ok(rarityBreakdown({ ty: classifyType('', 'RRLW5'), y: 2024 }).score > rarityBreakdown({ ty: classifyType('', '10SP'), y: 2024 }).score);
});
console.log('colours');
const { colorFamilies } = await L('/shared/colors.js');
await ok('finish words are not colours', () => {
  const want = { 'Metalflake Blue': 'blue', 'Metallic Green': 'green', 'Metalflake Dark Red': 'red', 'Pearl White': 'white', Pearl: 'white', 'Clear Red': 'red', 'Metalflake Silver': 'silver', ZAMAC: 'silver', Unpainted: 'silver', Gunmetal: 'grey', Titanium: '', 'Rosso Corsa': 'red', 'Spectraflame Antifreeze': 'lime', 'Light Blue': 'lightblue', 'Blue Chrome': 'blue', 'Lime Green': 'lime', 'Candy Apple': 'red', '': '' };
  for (const [c, f] of Object.entries(want)) assert.equal(colorFamily(c), f, c);
});
await ok('two-tone: the colour named first is the main one', () => {
  assert.deepEqual(colorFamilies('Red & White'), ['red', 'white']);
  assert.deepEqual(colorFamilies('White with blue stripes'), ['white', 'blue']);
  assert.deepEqual(colorFamilies('Dark Green and Light Green'), ['green']);
});
await ok('rows installed with the old colour rule are repainted on load', () => {
  const v = { ...cat.rowToVariant(['r1', 'Test Coupe', 'QQA01', 'Metalflake Blue', 'S', 2024, 'm']), cf: 'silver' };
  cat.indexCatalogue([v]); assert.equal(cat.cat.list[0].cf, 'blue');
});

console.log('codes');
await ok('words are not codes; several codes in one cell are split', () => {
  for (const x of ['CHINA', 'NONE', 'N/A', 'unknown', '']) assert.deepEqual(T.splitCodes(x), [], x);
  assert.deepEqual(T.splitCodes('FJV59 FKB14'), ['FJV59', 'FKB14']); assert.deepEqual(T.splitCodes('9505 / 14971'), ['9505', '14971']); assert.deepEqual(T.splitCodes('HKD43 (Pack #)'), ['HKD43']);
});
const R0 = (id, name, toy, col, ser, y, ty = 'm', tp = '', wh = '', base = '') => cat.rowToVariant([id, name, toy, col, ser, y, ty, '', base, tp, wh, '', 'Malaysia']);
const cars = [
  R0('c-a1', 'Test Coupe', 'QQA01', 'Metalflake Blue', 'Test Speed', 2024, 'm', 'White stripe', 'PR5', 'QQA00'),
  R0('c-a2', 'Test Coupe', 'QQA02', 'Blue', 'Test Night', 2025, 'm', 'Yellow flames', '10SP', 'QQA00'),
  R0('c-a3', 'Test Coupe', 'QQA03', 'Blue', 'Car Culture: Test', 2025, 'p', 'Race livery', 'RR5SP', 'QQA00'),
  R0('c-a4', 'Test Coupe', 'QQA04', 'Red & White', 'Test Night', 2025, 'm', '', 'PR5', 'QQA00'),
  R0('c-l1', '2025 Treasure Hunts Series', 'QQA02', 'Blue', 'Test Night', 2025, 'th'),
  R0('c-s1', 'Shared One', 'QQS01', 'Red', 'Test 5-Pack', 2025), R0('c-s2', 'Shared Two', 'QQS01', 'Blue', 'Test 5-Pack', 2025),
];
const ownOf = (v, over = {}, o = {}) => ({ id: 'w' + v.id, vid: v.id, qty: 1, prod: '', snap: St.makeSnap({ ...v, ...over }), ...o });
await ok('a wiki list page never hides the real car behind its code', () => {
  cat.indexCatalogue(cars); S.indexOwned([]);
  assert.equal(cat.cat.castings.get(castKey('2025 Treasure Hunts Series')).kind, 'list');
  assert.deepEqual(S.castingsForCode('QQA02'), [castKey('Test Coupe')]);
  S.indexOwned([{ id: 'z', vid: 'c-l1', qty: 1, prod: '', snap: St.makeSnap({ name: '2025 Treasure Hunts Series', cf: 'blue' }) }]);
  assert.equal(S.castingsForCode('QQA02').length, 2, 'a car once saved under the list name is still found');
});
await ok('shared code: no BUY while one of its cars is owned', () => {
  S.indexOwned([]); assert.equal(S.codeVerdict('QQS01').level, 'green'); assert.equal(S.codeVerdict('QQA01'), null, 'one car: the normal verdict');
  S.indexOwned([ownOf(cars[6])]);
  const g = S.codeVerdict('QQS01'); assert.equal(g.level, 'amber'); assert.equal(g.owned, 1); assert.equal(g.total, 2);
  assert.equal(g.cars[0].name, 'Shared Two', 'owned cars come first');
});
await ok('a picked car stays the picked one, whatever its place in the list', () => {
  const many = Array.from({ length: 9 }, (_, i) => R0('c-m' + i, 'Multi ' + i, 'QQM01', 'Red', 'Test 9-Pack', 2025));
  cat.indexCatalogue(many); S.indexOwned([]);
  const k = castKey('Multi 8'); assert.ok(S.findCars('QQM01', k).some((c) => c.key === k)); assert.ok(S.findCars('multi', k).some((c) => c.key === k));
  cat.indexCatalogue(cars);
});

console.log('same colour, other graphics');
await ok('same version red; other graphics or other line amber', () => {
  S.indexOwned([ownOf(cars[0])]); const k = cars[0].k;
  assert.equal(S.verdict(k, { vid: 'c-a1', cf: 'blue' }).reason, 'variant');
  let v = S.verdict(k, { vid: 'c-a2', cf: 'blue' }); assert.equal(v.level, 'amber'); assert.equal(v.reason, 'otherDeco');
  v = S.verdict(k, { vid: 'c-a3', cf: 'blue' }); assert.equal(v.level, 'amber'); assert.equal(v.reason, 'otherLine');
  v = S.verdict(k, { cf: 'blue' }); assert.equal(v.level, 'amber'); assert.equal(v.reason, 'pickVersion', 'colour alone cannot decide between three designs');
  assert.equal(S.verdict(k, { vid: 'c-a2', cf: 'blue', mode: 'model' }).level, 'red', 'the stricter option still wins');
});
await ok('same graphics sold in another series is a duplicate', () => {
  const twin = R0('c-a9', 'Test Coupe', 'QQA09', 'Blue', 'Test Reissue', 2026, 'm', 'White Stripe', 'PR5', 'QQA00');
  cat.indexCatalogue([...cars, twin]); S.indexOwned([ownOf(cars[0])]);
  assert.equal(S.verdict(cars[0].k, { vid: 'c-a9', cf: 'blue' }).level, 'red'); cat.indexCatalogue(cars);
});

console.log('photo of a base / mistyped codes');
await ok('copyright year, mould number and batch are not card codes', () => {
  const r = S.parseOcrText('© 2019 MATTEL\nQQA00\n1186 MJ,1,NL\nU48N'); assert.deepEqual(r.codes.filter((c) => /^\d+$/.test(c)), []); assert.equal(r.batch, 'U48N');
  assert.ok(S.isBatch('B30') && !S.isBatch('O12') && !S.isBatch('U77'));
});
await ok('name and code together find the car through reading errors; an unsure photo asks', () => {
  const old = R0('c-o1', 'Old Rescue', '2019', 'Red', 'Mainline', 1979); const hw = R0('c-o2', 'Hot Wheels id', 'QQH01', 'Red', 'X', 2019);
  cat.indexCatalogue([...cars, old, hw]); S.indexOwned([]);
  let h = S.matchOcr('TEST COUPE\n© 2019 MATTEL\nQQA00\nHOT WHEELS\nMADE IN MALAYSIA\n1186 MJ,1,NL'); assert.equal(h[0].name, 'Test Coupe'); assert.ok(h[0].sure);
  h = S.matchOcr('TESI COUPF\n© 2OI9 MATTEL\nQQAO0\nMADE IN MALAYSIA'); assert.equal(h[0].name, 'Test Coupe');
  h = S.matchOcr('QQS01'); assert.equal(h.length, 2); assert.ok(!h[0].sure, 'two cars carry the code');
  assert.equal(S.matchOcr('HOT WHEELS MADE IN MALAYSIA 2019').length, 0, 'text found on every base names no car');
});
await ok('what is stamped under the car: batch year, country, and a misread batch is dropped', () => {
  assert.equal(S.batchYear('U26A'), 2025); assert.equal(S.batchYear('T28'), 2024); assert.equal(S.batchYear('S21'), 2023); assert.equal(S.batchYear('A05'), 2008); assert.equal(S.batchYear('GRX89'), 0);
  assert.deepEqual(S.baseClues('Porsche\n(c) 1998, 2022 Mattel\nmade in Malaysia\nS21\nS21'), { made: 'Malaysia', batch: 'S21' });
  assert.equal(S.baseClues('(c) 2022 Mattel\nMade in THAILAN\nB26').batch, '', '2009 cannot be right for a base of 2022'); assert.equal(S.baseClues('THAILAN 2022').made, 'Thailand');
});
await ok('the batch and the country put the right version first, and hide nothing', async () => {
  const { versionsHTML } = await L('/src/versions.js');
  const m3 = [['m1', 'Red', 2021, 'QQG89', 'Malaysia'], ['m2', 'Neon orange', 2024, 'QQH78', 'Thailand'], ['m3', 'Black', 2026, 'QQJ27', 'Thailand']].map(([id, col, y, toy, made]) => cat.rowToVariant([id, 'Test Racer', toy, col, 'S' + y, y, 'm', '', 'QQV93', '', '', '', made]));
  cat.indexCatalogue(m3); S.indexOwned([]);
  const h = versionsHTML({ key: m3[0].k, q: 'QQG89', act: 'x', famAct: 'y', prod: 'T28', made: 'Thailand' }); const at = (id) => h.indexOf(`data-id="${id}"`);
  assert.ok(at('m2') > 0 && at('m2') < at('m3') && at('m3') < at('m1'), 'orange first, red last but still there');
  assert.equal(versionsHTML({ key: m3[0].k, q: 'QQG89', act: 'x', famAct: 'y' }).includes('ok">prob'), false); cat.indexCatalogue(cars);
});
await ok('a lone number in a noisy photo is not a model year', () => {
  const m = [['p1', "'10 Test Racer", 2011], ['p2', 'Test Racer', 2020], ['p3', 'Test Racer GT2', 2012]].map(([id, n, y]) => R0(id, n, 'QQP0' + y % 10, 'Red', 'S', y)); cat.indexCatalogue(m); S.indexOwned([]);
  assert.equal(S.matchOcr('Test Racer GTZ\n(c) 2011, 20 Mattel\n10 1 / ,')[0].name, 'Test Racer GT2'); cat.indexCatalogue(cars);
});
await ok('did you mean: only for unknown codes, never as a result', () => {
  assert.equal(S.nearCodes('QQAO1')[0].code, 'QQA01'); assert.equal(S.searchCastings('QQAO1').length, 0); assert.equal(S.nearCodes('QQA01').length, 0); assert.equal(S.nearCodes('Test Coupe').length, 0);
});

console.log('backup and restore (nothing may be lost)');
const db = await L('/src/db.js'); const Bk = await L('/src/backup.js'); const fs = await import('node:fs');
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {} };
const fx = () => JSON.parse(fs.readFileSync('scripts/fixtures/collection-v1.json', 'utf8'));
const inDb = (pid) => db.getAllBy('owned', 'pid', pid);
await ok('old backup restores every car, quantity, photo and note, plus wishlist into a profile already set up', async () => {
  await St.initStore(); St.S.profile.onboarded = true; St.S.profile.wish = [{ key: 'mine', name: 'Mine', cf: '' }]; St.S.profile.theme = 'show';
  const r = await Bk.restore(fx()); assert.equal(r.n, 3);
  const got = await inDb(St.S.profile.id); assert.equal(got.length, 3); assert.equal(got.reduce((a, o) => a + o.qty, 0), 4);
  for (const o of fx().owned) { const g = got.find((x) => x.id === o.id); for (const f of ['qty', 'prod', 'loc', 'st', 'note', 'photo', 'vid']) assert.equal(g[f], o[f], f); for (const f of ['name', 'cf', 'col', 'toy', 'base', 'ser', 'tp']) assert.equal(g.snap[f], o.snap[f], f); }
  assert.deepEqual(St.S.profile.wish.map((w) => w.key).sort(), ['mine', 'testroadster']); assert.equal(St.S.profile.theme, 'show', 'look is kept'); assert.equal(St.S.profile.opts.carded, true);
  await Bk.restore(fx()); assert.equal(St.S.profile.wish.length, 2, 'restoring twice adds nothing twice'); assert.equal((await inDb(St.S.profile.id)).length, 3);
});
await ok('the same backup in a second profile leaves the first one untouched', async () => {
  const first = St.S.profile.id; const p2 = await St.createProfile('second'); await St.switchProfile(p2.id);
  await Bk.restore(fx()); assert.equal((await inDb(p2.id)).length, 3); assert.equal((await inDb(first)).length, 3, 'first profile kept its cars');
  await St.switchProfile(first);
});
await ok('a failed or broken restore changes nothing', async () => {
  const pid = St.S.profile.id; const before = JSON.stringify(await inDb(pid));
  const bad = fx(); bad.owned[1].snap = {}; await assert.rejects(() => Bk.restore(bad)); assert.equal(JSON.stringify(await inDb(pid)), before);
  await assert.rejects(() => db.replaceOwned(pid, [{ id: 'ok', pid }, { id: 'x', pid, f: () => 0 }])); // cannot be stored: interrupted halfway
  assert.equal(JSON.stringify(await inDb(pid)), before, 'interrupted write rolled back');
});
await ok('new backup carries learned codes and notes, and loads back', async () => {
  await cat.learnCode('QQC00', 'testtruck'); const b = JSON.parse(JSON.stringify(Bk.buildBackup()));
  assert.ok(b.codes.some((c) => c.code === 'QQC00')); await cat.forgetCode('QQC00', 'testtruck'); await Bk.restore(b); assert.ok(cat.cat.learned.get('QQC00').includes('testtruck'));
});

console.log('saved cars after a database update (phase 2)');
const Rf = await L('/src/refresh.js'); const Rl = await L('/src/relink.js');
const upd = (rows, version) => { cat.indexCatalogue(rows); cat.cat.manifest = { version, built: 'b' + version }; cat.cat.ready = true; };
const put = async (list) => { await db.replaceOwned(St.S.profile.id, list.map((o) => ({ pid: St.S.profile.id, loc: '', st: 'loose', note: '', photo: '', added: 1, ...o }))); await St.reloadOwned(); };
const mine = (id) => S.own.list.find((o) => o.id === id);
const USER = ['id', 'qty', 'prod', 'loc', 'st', 'note', 'photo', 'added'];
const userPart = (l) => JSON.stringify(l.map((o) => [...USER.map((f) => o[f]), o.snap.name, o.snap.col, o.snap.cf]));
const T0 = R0('n1', 'Test Coupe', 'QQA01', 'Metalflake Blue', 'Test Speed', 2024, 'm', 'White stripe', 'PR5', 'QQA00');
await ok('a car whose row id changed is linked again and only its empty fields are filled', async () => {
  upd([T0, cars[1]], 11);
  await put([{ id: 'a', vid: 'gone', qty: 2, prod: 'U48N', note: 'mine', snap: St.makeSnap({ name: 'Test Coupe', toy: 'QQA01', col: '', cf: 'blue', y: 2024 }) }]);
  const before = userPart(S.own.list); const r = await Rf.refreshCars();
  assert.equal(mine('a').vid, 'n1'); assert.equal(mine('a').snap.ser, 'Test Speed'); assert.equal(mine('a').snap.tp, 'White stripe'); assert.equal(r.done.length, 1);
  assert.equal(userPart(S.own.list), before, 'name, colour, quantity, batch and note are never touched');
  assert.equal(JSON.stringify(await inDb(St.S.profile.id)), JSON.stringify(S.own.list), 'stored = shown');
});
await ok('a second run changes nothing; undo puts everything back and it stays back', async () => {
  const now = JSON.stringify(S.own.list); const r = await Rf.refreshCars(); assert.equal(r.done.length, 0); assert.equal(JSON.stringify(S.own.list), now);
  assert.equal(await Rf.undoRefresh(), 1); assert.equal(mine('a').vid, 'gone'); assert.equal(mine('a').snap.ser, ''); assert.equal(mine('a').snap.tp, '');
  assert.equal((await Rf.refreshCars()).done.length, 0); assert.equal(mine('a').snap.ser, '', 'not filled in again behind his back'); assert.equal(mine('a').vid, 'gone');
  assert.equal((await Rf.refreshCars({ retry: true })).done.length, 1, 'unless he asks'); assert.equal(mine('a').snap.ser, 'Test Speed');
});
await ok('a value the user typed is never overwritten; an untouched one follows the database', async () => {
  upd([T0], 12); const w = St.makeSnap(T0);
  await put([{ id: 'u', vid: 'n1', qty: 1, prod: '', src: Rf.srcOf(T0), snap: { ...w, ser: 'My own series' } }, { id: 'd', vid: 'n1', qty: 1, prod: '', src: Rf.srcOf(T0), snap: w }, { id: 'old', vid: 'n1', qty: 1, prod: '', snap: w }]);
  await Rf.refreshCars(); assert.equal(mine('u').snap.ser, 'My own series');
  upd([R0('n1', 'Test Coupe', 'QQA01', 'Metalflake Blue', 'Test Speed Two', 2024, 'm', 'White stripe', 'PR5', 'QQA00')], 13);
  delete mine('old').src; const r = await Rf.refreshCars();
  assert.equal(mine('u').snap.ser, 'My own series'); assert.equal(mine('d').snap.ser, 'Test Speed Two'); assert.equal(r.done.length, 1);
  assert.equal(mine('old').snap.ser, 'Test Speed', 'saved before this existed: asked, not changed');
  const q = Rf.questions(); assert.deepEqual(q.map((x) => [x.rec.id, x.kind]), [['old', 'diff']]);
  await Rf.keepMine(q[0]); assert.equal(Rf.questions().length, 0); assert.equal(mine('old').snap.ser, 'Test Speed');
  delete mine('old').ask; await Rf.acceptDiff(Rf.questions()[0]); assert.equal(mine('old').snap.ser, 'Test Speed Two'); assert.equal(Rf.questions().length, 0);
  await Rf.undoRefresh(); assert.equal(mine('old').snap.ser, 'Test Speed', 'an accepted answer can be undone too');
});
await ok('the same fact written better is not a question; a Treasure Hunt with the same code is', async () => {
  upd([R0('w1', 'Test Coupe', 'QQA01 QQA77', 'Blue', 'Fright Cars', 2024, 'm', '', 'Gray Y5')], 30); cat.cat.list[0].num = '081/250';
  await put([{ id: 'w', vid: 'gone', qty: 1, prod: '', snap: St.makeSnap({ name: 'Test Coupe', toy: 'QQA01', cf: 'blue', ser: 'Fright Cars 4/5', y: 2024, num: '081', wh: 'Grey Y5' }) }]);
  await Rf.refreshCars(); assert.equal(Rf.questions().length, 0); const s = mine('w').snap; assert.deepEqual([s.ser, s.num, s.wh, s.toy], ['Fright Cars', '081/250', 'Gray Y5', 'QQA01']);
  upd([R0('w2', 'Test Coupe', 'QQA01', 'Blue', '2024 Treasure Hunts', 2024, 'sth')], 31); const r = Rl.findAgain({ ...s, ty: 'm' }); assert.ok(r.options && !r.sure);
});
await ok('two rows fit, or the colour disagrees: ask, never guess', async () => {
  const red = R0('n5', 'Test Coupe', 'QQA05', 'Red', 'Test Night', 2025, 'm', 'Flames'); const red2 = R0('n6', 'Test Coupe', 'QQA05', 'Red', 'Test Day', 2025, 'm', 'Dots');
  upd([T0, red, red2], 14);
  await put([{ id: 'two', vid: 'gone', qty: 1, prod: '', snap: St.makeSnap({ name: 'Test Coupe', toy: 'QQA05', cf: 'red' }) }, { id: 'col', vid: 'gone2', qty: 1, prod: '', snap: St.makeSnap({ name: 'Test Coupe', toy: 'QQA01', cf: 'green', y: 2024 }) }]);
  const r = await Rf.refreshCars(); assert.equal(r.done.length, 0); assert.equal(mine('two').vid, 'gone'); assert.equal(mine('col').vid, 'gone2');
  let q = Rf.questions(); assert.equal(q.length, 2); const Q = (id) => q.find((x) => x.rec.id === id); assert.equal(Q('two').options.length, 2); assert.equal(Q('col').options.length, 1);
  await Rf.keepMine(Q('col')); await Rf.pickVersion(mine('two'), 'n6'); assert.equal(mine('two').vid, 'n6'); assert.equal(mine('two').snap.ser, 'Test Day'); assert.equal(Rf.questions().length, 0);
  assert.equal(mine('col').snap.cf, 'green');
});
await ok('his colour is another one than the linked row: graphics of that row are not copied', async () => {
  upd([T0], 15); await put([{ id: 'k', vid: 'n1', qty: 1, prod: '', snap: St.makeSnap({ name: 'Test Coupe', cf: 'black' }) }]);
  await Rf.refreshCars(); assert.equal(mine('k').snap.tp, ''); assert.equal(mine('k').snap.ser, 'Test Speed'); assert.equal(mine('k').snap.cf, 'black');
});
await ok('a model renamed on the wiki is still recognised as owned, by code and by the new name', async () => {
  const ren = R0('n9', 'Test Coupe Evo', 'QQA01', 'Metalflake Blue', 'Test Speed', 2024, 'm', 'White stripe', 'PR5', 'QQA00'); upd([ren], 16);
  await put([{ id: 'r', vid: 'gone', qty: 1, prod: '', snap: St.makeSnap({ ...T0 }) }]);
  await Rf.refreshCars(); assert.equal(mine('r').vid, 'n9'); assert.equal(mine('r').snap.name, 'Test Coupe', 'his name stays');
  assert.equal(S.verdict(ren.k, { vid: 'n9', cf: 'blue' }).level, 'red'); assert.deepEqual(S.castingsForCode('QQA01'), [ren.k]); assert.equal(S.own.models, 1);
});
await ok('new versions: only for models owned or wished, and only the really new ones', async () => {
  upd([T0], 17); await put([{ id: 'f', vid: 'n1', qty: 1, prod: '', src: Rf.srcOf(T0), snap: St.makeSnap(T0) }]); await Rf.refreshCars(); await Rf.noteKnown();
  upd([{ ...T0, id: 'other-id' }, R0('n20', 'Test Coupe', 'QQA20', 'Lime', 'Test Next', 2026), R0('n21', 'Not Mine', 'QQN01', 'Lime', 'Test Next', 2026)], 18);
  await Rf.noteKnown(); // app restarted before the news was shown
  assert.ok(await Rf.isDue()); const r = await Rf.refreshCars(); assert.deepEqual(r.fresh.map((v) => v.id), ['n20']); assert.ok(!(await Rf.isDue()));
  assert.equal((await Rf.refreshCars()).fresh.length, 0);
});
await ok('a correction survives a database update, goes into the backup and can be taken back', async () => {
  upd([{ ...T0 }], 19); await put([{ id: 'c', vid: 'n1', qty: 1, prod: '', src: Rf.srcOf(T0), snap: St.makeSnap(T0) }]); await Rf.refreshCars();
  await cat.saveFix(cat.cat.byId.get('n1'), { ser: 'Right Series', wh: '10SP' }); await Rf.refreshCars({ news: false });
  assert.equal(mine('c').snap.ser, 'Right Series', 'his own car follows');
  upd([{ ...T0, id: 'new-id' }], 20); assert.equal(cat.cat.byId.get('new-id').ser, 'Right Series'); await Rf.refreshCars(); assert.equal(mine('c').vid, 'new-id'); assert.equal(mine('c').snap.wh, '10SP');
  const b = JSON.parse(JSON.stringify(Bk.buildBackup())); assert.equal(b.fixes.length, 1);
  await cat.saveFix(cat.cat.byId.get('new-id'), {}); assert.equal(cat.cat.byId.get('new-id').ser, 'Test Speed'); assert.equal(cat.cat.fixes.length, 0);
  await Bk.restore(b); assert.equal(cat.cat.byId.get('new-id').ser, 'Right Series'); assert.ok(await Rf.isDue(), 'links are checked again after a restore');
  await cat.saveFix(cat.cat.byId.get('new-id'), {});
});
await ok('the wrong version was saved: change it and keep everything that is his; undo works', async () => {
  const right = R0('v2', 'Test Coupe', 'QQA44', 'Orange', 'Fast & Furious', 2025, 'm', 'Black stripe', 'Gray SRR', 'QQA00'); upd([T0, right], 40); assert.equal(cat.cat.byId.get('v2').ty, 'p', 'rubber tyres: premium');
  await put([{ id: 'x', vid: 'n1', qty: 3, prod: 'U03A', loc: 'Box', note: 'mine', photo: 'data:,', bm: 'metal', src: Rf.srcOf(T0), snap: St.makeSnap(T0) }]); const before = JSON.stringify(mine('x').snap);
  await Rf.changeVersion(mine('x'), cat.cat.byId.get('v2')); const o = mine('x');
  assert.deepEqual([o.vid, o.snap.col, o.snap.cf, o.snap.ser, o.snap.y, o.snap.ty, o.snap.toy], ['v2', 'Orange', 'orange', 'Fast & Furious', 2025, 'p', 'QQA44']); assert.deepEqual([o.qty, o.prod, o.loc, o.note, o.photo, o.bm], [3, 'U03A', 'Box', 'mine', 'data:,', 'metal']);
  assert.equal(S.verdict(T0.k, { vid: 'v2', cf: 'orange' }).level, 'red'); assert.equal((await Rf.refreshCars()).done.length, 0);
  await Rf.undoRefresh(); assert.equal(JSON.stringify(mine('x').snap), before); assert.equal(mine('x').vid, 'n1');
});
await ok('cars saved as mainline only by default follow the better line rule without a question', async () => {
  upd([R0('q1', 'Test Coupe', 'QQA01', 'Blue', 'Test 5-Pack', 2024)], 41); await put([{ id: 'l', vid: 'q1', qty: 1, prod: '', snap: { ...St.makeSnap(cat.cat.byId.get('q1')), ty: 'm' } }]);
  await Rf.refreshCars(); assert.equal(mine('l').snap.ty, 'mp'); assert.equal(Rf.questions().length, 0);
});
await ok('wishlist: many at once, nothing twice, nothing lost', async () => {
  const Mo = await L('/src/model.js'); St.S.profile.wish = [{ key: 'old', name: 'Old', cf: 'red', ts: 1 }];
  assert.equal(await Mo.addWishes([{ key: 'a', name: 'A', ser: 'S 2024' }, { key: 'a', name: 'A' }, { key: 'old', name: 'Old', cf: 'red' }, { key: 'old', name: 'Old' }]), 2); assert.equal(St.S.profile.wish.length, 3); assert.ok(St.S.profile.wish.some((w) => w.key === 'old' && w.cf === 'red'));
  assert.equal(await Mo.addWishes(Array.from({ length: 2000 }, (_, i) => ({ key: 'k' + i, name: 'K' + i }))), Mo.WISH_MAX - 3); assert.equal(St.S.profile.wish.at(-1).key, 'old', 'the old ones stay'); St.S.profile.wish = [];
});
await ok('an interrupted update changes nothing; a deleted car is not brought back', async () => {
  const pid = St.S.profile.id; const before = JSON.stringify(await inDb(pid)); const ids = S.own.list.map((o) => o.id);
  let k = 0; await assert.rejects(() => db.editOwned([...ids, ...ids], (r) => { if (k++ === ids.length) throw new Error('stop'); return { ...r, x: 1 }; }, [['probe', 1]])); assert.equal(await db.getMeta('probe'), undefined); assert.equal(JSON.stringify(await inDb(pid)), before);
  assert.equal((await db.editOwned(['never-there'], (r) => r)).length, 0);
});
await ok('the collection saved by the old app survives the pass whole', async () => {
  upd([R0('t9', 'Test Coupe', 'QQA01', 'Blue', 'Test Series', 2024, 'm', 'White stripe', 'PR5', 'QQA00'), R0('w9', 'Test Wagon', 'QQB01', 'Green', 'Old Series', 2020, 'm', 'Dots')], 21);
  await Bk.restore(fx()); const before = userPart(S.own.list); await Rf.refreshCars(); assert.equal(S.own.list.length, 3); assert.equal(userPart(S.own.list), before);
  assert.equal(mine('fx-linked').vid, 't9'); assert.equal(mine('fx-broken-vid').vid, 'w9'); assert.equal(mine('fx-broken-vid').snap.tp, 'Dots'); assert.equal(mine('fx-by-hand').vid, null);
});

console.log('the real catalogue');
await ok('own a car, type any of its codes: never BUY', () => {
  const man = JSON.parse(fs.readFileSync('data/manifest.json', 'utf8'));
  const all = man.shards.flatMap((x) => JSON.parse(fs.readFileSync('data/' + x.file, 'utf8')).rows).map(cat.rowToVariant); cat.indexCatalogue(all); S.indexOwned([]);
  let checked = 0; const seen = new Set();
  for (const v of all) {
    if (v.y < 2015 || !v.cf || cat.cat.castings.get(v.k).kind === 'list') continue;
    for (const c of T.splitCodes(v.toy)) {
      if (seen.has(c + v.k)) continue; seen.add(c + v.k); checked++;
      S.indexOwned([ownOf(v)]);
      const g = S.codeVerdict(c); const level = g ? g.level : S.verdict(S.castingsForCode(c)[0], { cf: v.cf }).level;
      assert.notEqual(level, 'green', `${c} ${v.name}`);
    }
  }
  assert.ok(checked > 5000, 'checked ' + checked); S.indexOwned([]);
});
console.log('two codes: under the car and on the box');
await ok('the code under the car names the model, never the version; a box code is recognised as one', async () => {
  const K = await L('/src/codes.js'); const { versionsHTML } = await L('/src/versions.js'); const Rm = await L('/src/rematch.js');
  const V = (id, col, y, toy, base) => cat.rowToVariant([id, 'Test Sprint', toy, col, 'S' + y, y, 'p', '', base, '', 'RR5SP', '', 'Thailand']);
  const a = [V('k1', 'Red', 2016, 'QQD51', 'QQD51'), V('k2', 'Orange', 2023, 'QQK29', 'QQD51'), V('k3', 'Orange', 2025, 'QQM04', 'QQD51')];
  const O = (id, col, y, toy) => cat.rowToVariant([id, 'Test Retool', toy, col, 'S' + y, y, 'm', '', 'V5293']); const b = [O('r1', 'Red', 2021, 'QQG89'), O('r2', 'Orange', 2024, 'QQH78')];
  upd([...a, ...b], 60); await put([]); const k = a[0].k; S.prefs.codes = 'car';
  assert.equal(K.codeKind('QQD51', k), 'car'); assert.equal(K.codeKind('QQK29', k), 'box'); assert.equal(K.typedCarCode('QQK29', k), ''); assert.equal(K.typedCarCode('test sprint', k), '');
  assert.equal(K.typedCarCode('QQG89', b[0].k, b[1]), 'QQG89', 'the database only has the old V5293'); assert.equal(K.typedCarCode('QQG89', b[0].k, b[0]), 'QQG89');
  const h = versionsHTML({ key: k, q: 'QQD51', act: 'x', famAct: 'y' }); for (const c of ['QQK29', 'QQM04', 'QQD51']) assert.ok(!h.includes(c), 'no box code in his way: ' + c);
  assert.ok(versionsHTML({ key: k, q: 'QQK29', act: 'x', famAct: 'y' }).includes('QQK29'), 'unless that is what he typed');
  S.prefs.codes = 'box'; assert.ok(versionsHTML({ key: k, act: 'x', famAct: 'y' }).includes('QQK29')); assert.equal(K.typedCarCode('QQD51', k), '');
  S.prefs.codes = 'car'; S.indexOwned([{ id: 'h', vid: null, qty: 1, prod: '', snap: St.makeSnap({ name: 'Test Retool', toy: 'QQG89' }) }]); assert.equal(Rm.proposals().length, 0, 'the code alone does not choose the red one');
  S.indexOwned([{ id: 'h2', vid: null, qty: 1, prod: '', snap: St.makeSnap({ name: 'My new car', base: 'QQZ11', toy: 'QQH78' }) }]);
  assert.equal(Rm.proposals()[0]?.variant.id, 'r2', 'the optional box code of a new car links it once the database has it');
  S.prefs.codes = 'both';
});
await ok('the code he reads under his car is never replaced by the database', async () => {
  const O = (id, col, y, toy) => cat.rowToVariant([id, 'Test Retool', toy, col, 'S' + y, y, 'm', '', 'V5293']); const b = [O('r1', 'Red', 2021, 'QQG89'), O('r2', 'Orange', 2024, 'QQH78')]; upd(b, 61);
  await put([{ id: 'm', vid: 'r1', qty: 1, prod: '', snap: { ...St.makeSnap(b[0]), base: 'QQG89' } }]);
  await Rf.refreshCars(); assert.equal(mine('m').snap.base, 'QQG89'); assert.equal(Rf.questions().length, 0, 'and not argued about');
  await Rf.changeVersion(mine('m'), cat.cat.byId.get('r2')); assert.equal(mine('m').snap.base, 'QQG89'); assert.equal(mine('m').snap.col, 'Orange');
});
await ok('no choice made yet: under the car; the choice travels with the profile', async () => {
  delete St.S.profile.opts.codes; await St.saveProfile(); assert.equal(S.prefs.codes, 'car'); St.S.profile.opts.codes = 'box'; await St.saveProfile(); assert.equal(S.prefs.codes, 'box'); delete St.S.profile.opts.codes; await St.saveProfile();
});
await ok('a version row says number, country, graphics, wheels, and marks what only it has', async () => {
  const X = await L('/src/vlines.js');
  const V = (id, y, num, tp, wh, made = 'Thailand') => cat.rowToVariant([id, 'Test Twin', 'QQ' + id, 'Orange', 'Film Set', y, 'p', num, 'QQD51', tp, wh, '', made]);
  const a = V('t1', 2023, '5/5', 'Detailed headlights and taillights, black stripe down body', 'RRSteelie'); const b = V('t2', 2025, '4/5', 'Detailed headlights, taillights, "GTA, Junior" on trunk', 'Gray SRR');
  const h = X.versionLines(b, { twins: X.twinsOf(b, [a, b]) });
  for (const w of ['2025', 'Film Set', '4/5', 'Thailand']) assert.ok(h.includes(w), w);
  assert.ok(h.includes('<mark>&quot;GTA, Junior&quot; on trunk</mark>'), h); assert.ok(h.includes('<mark>Gray SRR</mark>')); assert.ok(!h.includes('<mark>Detailed')); assert.ok(!h.includes('<mark>Thailand'));
  assert.ok(!X.versionLines(b).includes('<mark>'), 'nothing to compare with');
  const c = V('t3', 2024, '', '', '', ''); const e = X.versionLines(c, { twins: [a] }); assert.ok(!/<i>|undefined|null/.test(e), 'what is missing is left out: ' + e);
  assert.ok(!X.versionLines(b, { twins: [c] }).includes('<mark>'), 'unknown is not different');
  assert.ok(X.onlyHere('<b>x</b>', ['y']).includes('&lt;b&gt;'), 'wiki text stays text');
  assert.equal(X.twinsOf(a, [a, ...Array.from({ length: 7 }, (_, i) => V('u' + i, 2020, '', 'x', 'y'))]).length, 0);
});
console.log('small sets and treasure hunts');
const Hn = await L('/src/hunts.js'); const Sm = await L('/shared/smallset.js'); const Sr = await L('/shared/series.js');
await ok('a small set of its own scores above the yearly line, and stays an ordinary car for duplicates', () => {
  const V = (id, ser, num, y = 2025, ty = 'm') => cat.rowToVariant([id, 'Test ' + id, 'QQ' + id, 'Red', ser, y, ty, num, '', '', '5SP']);
  const l = [V('s1', 'Neon Test', '4/8'), V('s2', 'Metal Test', '3/10'), V('s3', 'Metal Test', '105/250'), V('s4', 'Old Test', '3/10', 2010), V('s5', 'Neon Test', '2/8', 2025, 'p')]; upd(l, 70);
  assert.deepEqual(l.map(Sm.isSmallSet), [true, false, false, false, false]);
  const sc = (v) => rarityBreakdown(v, 2026).score; assert.equal(sc(l[0]), 20); assert.equal(sc(l[2]), 10); assert.equal(l[0].ty, 'm');
  assert.equal(rarityBreakdown(l[0], 2026).parts[0].ty, 'sr');
});
await ok('a series called "Vehicles" gets the name of the page it came from; nothing else is renamed', () => {
  assert.equal(Sr.pageSeries('Vehicles', 'p-fast-furious-racing-course-series-2025-JBY43-1uiqnh4', 2025), 'Fast & Furious Racing Course'); assert.equal(Sr.pageSeries('Vehicles', 'p-bmw-series-2025-X-1', 2025), 'BMW');
  assert.equal(Sr.pageSeries('Forza', 'p-bmw-series-2025-X-1', 2025), ''); assert.equal(Sr.pageSeries('Vehicles', 'p-2014-multi-pack-exclusives-02rq2tg', 2014), ''); assert.equal(Sr.pageSeries('Vehicles', 'c-test-2025', 2025), '');
});
await ok('a car saved under "Vehicles" takes the real name by itself; a name he typed stays', async () => {
  const v = cat.rowToVariant(['p-fast-furious-test-series-2025-QQV43-1uiqnh4', 'Test Vey', 'QQV43', 'White', 'Vehicles', 2025, 'm', '5/5', '', '', 'MM5']); upd([v], 71);
  await put([{ id: 'v1', vid: v.id, qty: 2, prod: 'U26A', loc: 'Raft', snap: { ...St.makeSnap(v), ser: 'Vehicles' } }, { id: 'v2', vid: v.id, qty: 1, prod: '', snap: { ...St.makeSnap(v), ser: 'Seria mea' } }]);
  await Rf.refreshCars(); assert.equal(mine('v1').snap.ser, 'Fast & Furious Test'); assert.equal(mine('v1').qty, 2); assert.equal(mine('v1').loc, 'Raft'); assert.equal(mine('v2').snap.ser, 'Seria mea');
});
await ok('each hunt once, with its real series and number; owned and searched across years', () => {
  const V = (id, n, toy, col, ser, y, ty, num, wh) => cat.rowToVariant([id, n, toy, col, ser, y, ty, num, '', '', wh]);
  upd([V('h1', 'Test Impreza', 'QQM23', 'Spectraflame blue', 'HW Test', 2026, 'sth', '5/5', 'RR10SPM'), V('h2', 'Test Impreza WRX', 'QQM23', 'Spectraflame blue', '2026 Super Treasure Hunts', 2026, 'sth', '176/250', 'Gold RR10SPM'),
    V('h3', 'Test Creeper', 'QQC12', 'Black', 'Rod Test', 2019, 'sth', '203/250', 'RR5SP'), V('h4', 'Test Creeper', 'QQG06', 'Black', '2019 Super Treasure Hunts', 2019, 'sth', '203/250', 'RR5SP'),
    V('h5', 'Test Leaf', 'QQC27', 'Green', 'HW Test', 2026, 'th', '10/250', 'OH5'), V('h6', 'Test Plain', 'QQC28', 'Green', 'HW Test', 2026, 'm', '11/250', 'OH5')], 72);
  S.indexOwned([{ id: 'x', vid: 'h2', qty: 1, prod: '', snap: St.makeSnap(cat.cat.byId.get('h2')) }]);
  const all = Hn.huntsAll(); assert.equal(all.length, 3); const a = Hn.huntList({ ty: 'sth', y: 2026 }); assert.equal(a.length, 1);
  assert.equal(a[0].num, '176/250'); assert.equal(a[0].ser, 'HW Test'); assert.equal(Hn.huntQty(a[0]), 1);
  assert.equal(Hn.huntList({ ty: 'sth', y: 2026, q: 'creeper' }).length, 1, 'a search looks at all years'); assert.equal(Hn.huntList({ ty: 'sth', q: 'QQM23' }).length, 1); assert.equal(Hn.huntList({ ty: 'sth', f: 'miss' }).length, 1);
});
await server.close();
console.log(process.exitCode ? 'FAILED' : `all ${n} logic tests passed`);
