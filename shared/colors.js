// Colour palette used for swatches, duplicate checks and statistics.
export const PALETTE = {
  yellow: '#f5c518', orange: '#f26a1b', red: '#d42a2a', maroon: '#7d1a2a', pink: '#e85a9c',
  purple: '#7d4cc9', blue: '#2a62d4', lightblue: '#7fb7e8', teal: '#1fb5b0', green: '#2e9e4a',
  lime: '#9ccf2a', white: '#f4f4f4', silver: '#b9bcc2', grey: '#6e7177', black: '#1b1b1d',
  brown: '#7a4b2a', gold: '#c9a23a',
};
export const FAMILIES = Object.keys(PALETTE);

// Finish words say how a paint looks, not which colour it is ("Metalflake Blue" is blue, not silver).
const FINISH = /metal\s?-?flakes?|metallic|spectraflame|spectrafrost|satin|matte?|flat|gloss(?:y)?|pearl(?:escent)?|enamel|candy(?! apple)|clear|transparent|translucent|anodized/g;

// At the same position in the text the earlier rule wins.
const RULES = [
  [/maroon|burgundy|\bwine\b|cherry|oxblood/, 'maroon'],
  [/(?:light|sky|baby|ice|powder|aqua) blue|cyan/, 'lightblue'],
  [/teal|turquoise|aqua|\bmint|seafoam/, 'teal'],
  [/\blime|neon green|chartreuse|yellow.?green|anti-?freeze/, 'lime'],
  [/\bgold\b|golden|champagne|bronze/, 'gold'],
  [/silver|chrome|zamac|alumin|unpainted|bare metal|raw metal|\bsteel\b|nickel|argento/, 'silver'],
  [/gr[ae]y|charcoal|gun ?metal|graphite|anthracite|grigio|\bslate\b|\bsmoke\b/, 'grey'],
  [/black|\bnero\b/, 'black'],
  [/white|cream|ivory|bianco/, 'white'],
  [/pink|magenta|\brose\b|fuchsia/, 'pink'],
  [/purple|violet|plum|lavender|mauve|lilac/, 'purple'],
  [/orange|copper|amber|salmon|arancio/, 'orange'],
  [/yellow|\bsand\b|\btan\b|beige|khaki|giallo|gelb|mustard/, 'yellow'],
  [/brown|chocolate|coffee|\brust\b|root ?beer/, 'brown'],
  [/green|olive|emerald|\barmy\b|\bverde\b/, 'green'],
  [/blue|navy|indigo|cobalt|sapphire|cerulean|\bblu\b/, 'blue'],
  [/\bred\b|crimson|scarlet|ruby|candy apple|rosso/, 'red'],
];
/** The colour named first wins ("Blue Chrome" is blue); at the same place the rule order decides ("light blue", "lime green"). */
const familyOf = (part) => {
  let at = Infinity; let best = '';
  for (const [re, fam] of RULES) { const m = re.exec(part); if (m && m.index < at) { at = m.index; best = fam; } }
  return best;
};

const memo = new Map(); // the same few thousand names repeat over tens of thousands of rows
/** Colour families named in a wiki colour, main colour first ("Red & White" -> red, white). At most two. */
export function colorFamilies(name) {
  const s = String(name ?? '').toLowerCase().trim();
  if (!s) return [];
  if (FAMILIES.includes(s)) return [s];
  let out = memo.get(s);
  if (out) return out;
  out = [];
  for (const src of [s.replace(FINISH, ' '), s]) {
    for (const part of src.split(/\s*(?:&|\/|,|\+|\bwith\b|\band\b|\bw\/)\s*/)) {
      const f = part && familyOf(part);
      if (f && !out.includes(f)) out.push(f);
    }
    if (out.length) break;
  }
  if (!out.length && /pearl/.test(s)) out.push('white');
  out = out.slice(0, 2);
  memo.set(s, out);
  return out;
}
export const colorFamily = (name) => colorFamilies(name)[0] || '';

// Romanian labels used by the old prototype backups.
export const RO_COLORS = {
  galben: 'yellow', portocaliu: 'orange', rosu: 'red', visiniu: 'maroon', roz: 'pink', mov: 'purple',
  albastru: 'blue', bleu: 'lightblue', turcoaz: 'teal', verde: 'green', 'verde lime': 'lime', alb: 'white',
  argintiu: 'silver', gri: 'grey', negru: 'black', maro: 'brown', auriu: 'gold',
};
