// Series names as they should have been.

/**
 * The wiki writes the position into the series name ("HW Exotics 10/10"). The splitter keeps one digit too few when the
 * position has two, which leaves "HW Exotics 1" + "0/10": a series of its own that can never be completed.
 */
export function repairSeries(ser, num) {
  const s = /^(.*\S)\s([1-9])$/.exec(String(ser ?? '')); const n = /^(\d)\/(\d{2,3})$/.exec(String(num ?? '').trim());
  if (!s || !n) return null;
  const pos = Number(s[2] + n[1]); if (pos > Number(n[2])) return null;                     // "Series 1" + "6/12": 16 of 12 cannot be
  if (n[1] !== '0' && /\b(?:series|set|mix|wave|vol(?:ume)?|part|case|bundle)$/i.test(s[1])) return null; // "Series 1" + "1/12" can be meant that way
  return { ser: s[1], num: `${pos}/${n[2]}` };
}

/** Table headings that ended up as series names. */
export const HEADING = /^(?:vehicles?|cars?|models?)$/i;
const CAPS = { bmw: 'BMW', hw: 'HW', dc: 'DC' };
/**
 * On some wiki pages the only heading above the table is "Vehicles". The row id still names the page it came from:
 * "p-fast-furious-racing-course-series-2025-..." is the "Fast & Furious Racing Course" series.
 */
export function pageSeries(ser, id, y) {
  if (!HEADING.test(String(ser ?? '').trim())) return '';
  const m = /^p-([a-z][a-z0-9-]*)-series-(\d{4})-/.exec(String(id ?? '')); if (!m || Number(m[2]) !== y) return '';
  return m[1].split('-').map((w) => CAPS[w] || w[0].toUpperCase() + w.slice(1)).join(' ').replace(/\bFast Furious\b/, 'Fast & Furious').replace(/\bX Men\b/, 'X-Men').replace(/\bSpider Man\b/, 'Spider-Man');
}

/** Names that are a shelf, not a series one could complete. */
export const GENERIC = /^(?:mainline|other|unknown|various|n\/a|none|-+|list|vehicles?|cars?|models?|(?:multipack |store |retailer )?exclusives?|multi-?packs?|hot wheels|basic cars|singles|tbd|\d+(?: car)? ?-?packs?)?$/i;
