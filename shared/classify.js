// Heuristic release-type classifier (series name -> type). Used by pipeline and app.
//  m=mainline p=premium th=treasure hunt sth=super treasure hunt rlc=Red Line Club
//  cv=convention/event ex=store exclusive er=factory error mp=multipack
const RULES = [
  [/super treasure hunt|\bsth\b|\$th\b|\$uper/i, 'sth'],
  [/treasure hunt|\bth\b/i, 'th'],
  [/red ?line club|\brlc\b/i, 'rlc'],
  [/convention|nationals|toy fair|\bhw ?fest|collectors? event/i, 'cv'],
  [/\berror\b|misprint/i, 'er'],
  [/car culture|boulevard|premium|pop culture|team transport|formula one collection|elite 64|silver series|vintage racing|retro entertainment|hw rewards|speed machines|replica entertainment|id cars|fast & furious premium/i, 'p'],
  [/exclusive|walmart|target|kroger|dollar general|mattel creations/i, 'ex'],
];
/** Rubber tyres ("Real Riders"). Wheel codes carry RR at either end: RR5SP, SRR, C4SPRR, CragarRR. */
export const isRubber = (wheels) => { const w = String(wheels ?? ''); return /real ?riders?/i.test(w) || w.split(/[^A-Za-z0-9]+/).some((x) => /RR/.test(x) && !/MIRROR|CARRERA|FERRARI/.test(x)); };

/**
 * The line, corrected by what the row itself says. The wiki's yearly pages call a Super Treasure Hunt a Treasure Hunt,
 * and a premium car in a series without a telling name ends up as mainline.
 */
export function refineType(ty, { ser = '', wh = '', y = 0 } = {}) {
  if (ty === 'th') return isRubber(wh) && y >= 2007 ? 'sth' : 'th'; // since 2007 only the Super one has rubber tyres
  if (ty && ty !== 'm') return ty;
  if (isRubber(wh) && !(y && y < 1995)) return 'p'; // in the 1980s ordinary cars had them too
  if (/\b\d+-?(?:car )?pack\b|multi-?pack/i.test(String(ser))) return 'mp';
  return 'm';
}

/**
 * @param text  series name, casting name, notes - whatever names the line
 * @param wheels wheel type, when known. Real Riders (rubber) wheels are fitted to premium cars
 *   and almost never to mainline ones, so they catch the expensive lines whose series name is
 *   not in the list above - otherwise those score as mainline.
 */
export function classifyType(text, wheels = '') {
  const s = String(text ?? '');
  for (const [re, t] of RULES) if (re.test(s)) return t;
  return isRubber(wheels) ? 'p' : 'm';
}
export const TYPE_ORDER = ['m', 'mp', 'ex', 'p', 'th', 'cv', 'rlc', 'sth', 'er'];
