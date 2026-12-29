// On-device OCR (Tesseract.js, self-hosted under ./ocr). Loaded lazily; cached by the service worker.
import { baseScore, matchOcr } from './search.js';
import { sums, view, relief, picture } from './pixels.js';

/** Enough was read: a car is certain, or its whole name was read and nothing else comes close. */
const isClear = (text) => { const h = matchOcr(text, 2)[0]; return !!h && (h.sure || (h.fit >= 0.9 && (h.lead >= 0.12 || (h.why !== 'name' && h.lead > 0)))); };

let workerP;

const abs = (p) => new URL(p, document.baseURI).href;

function loadScript(src) {
  return new Promise((res, rej) => {
    if (window.Tesseract) return res();
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = () => rej(new Error('ocr-missing'));
    document.head.appendChild(s);
  });
}

async function getWorker() {
  if (!workerP) {
    workerP = (async () => {
      await loadScript(abs('ocr/tesseract.min.js'));
      const w = await window.Tesseract.createWorker('eng', 1, {
        workerPath: abs('ocr/worker.min.js'),
        corePath: abs('ocr/core/'),
        langPath: abs('ocr/lang'),
        workerBlobURL: false,
        cacheMethod: 'none',
      });
      return w;
    })().catch((e) => { workerP = null; throw e; });
  }
  return workerP;
}

let run = 0;
const PART = 0.6; // the text plate sits in the middle; without the wheels and the table there is far less to misread

/**
 * Text of a car base or a card. The photo may be sideways or upside down: the middle is read in all four
 * directions first, and the ones that look like a base are read again, larger and in other ways.
 * @param src canvas; @param onStep(done 0..1)
 */
export async function recognize(src, onStep) {
  const w = await getWorker();
  const my = ++run; let mode = '';
  const read = async (v, m = '11') => { // 11 = words scattered around, 6 = one block of text
    if (my !== run) throw new Error('stale'); // another photo was taken meanwhile: only the last one counts
    if (mode !== m) { await w.setParameters({ tessedit_pageseg_mode: m }); mode = m; }
    return `${(await w.recognize(picture(v))).data.text || ''}\n`;
  };
  const im = sums(src);
  let n = 0; const step = () => onStep?.(Math.min(0.98, ++n / 11));
  const turns = [];
  for (const deg of [0, 270, 90, 180]) {
    const text = await read(relief(view(im, 1200, deg, 1, PART))); step();
    turns.push({ deg, text, s: baseScore(text) });
  }
  turns.sort((a, b) => b.s - a.s);
  // Nothing in the middle looks like a base (a card, or a car photographed from afar): look at the whole photo.
  if (turns[0].s < 3) {
    for (const x of turns) { const more = await read(relief(view(im, 1200, x.deg, 1))); step(); x.text += more; x.s = Math.max(x.s, baseScore(more)); }
    turns.sort((a, b) => b.s - a.s);
  }
  const best = turns.filter((x, i) => i === 0 || (turns[0].s && x.s >= turns[0].s * 0.75)).slice(0, 2);
  let out = '';
  for (const x of best) {
    out += x.text;
    out += await read(relief(view(im, 1500, x.deg, 2, PART)), '6'); step();
    if (isClear(out)) break;
    out += await read(relief(view(im, 1500, x.deg, 1, PART))); step();
    out += await read(view(im, 1200, x.deg, 0)); step();
    if (isClear(out)) break;
    out += await read(relief(view(im, 1900, x.deg, 2, PART)), '6'); step();
    out += await read(relief(view(im, 1350, x.deg, 1, PART), 81), '6'); step();
    if (isClear(out)) break;
  }
  // The code is sometimes stamped across the other lines (BMW M3 GT2): look for it sideways too.
  if (!isClear(out) && !baseScore(out, true)) for (const d of [270, 90]) {
    const text = await read(relief(view(im, 1500, (best[0].deg + d) % 360, 1, PART))); step();
    if (baseScore(text, true)) { out += text; break; }
  }
  onStep?.(1);
  return out;
}
