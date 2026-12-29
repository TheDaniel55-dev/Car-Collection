// Brand detection from a casting name ("'20 Toyota GR Supra" -> "Toyota").
export const BRANDS = [
  'Alfa Romeo', 'Aston Martin', 'Land Rover', 'Rolls-Royce', 'Mercedes-Benz', 'Mercedes', 'Acura', 'Audi', 'Bentley',
  'BMW', 'Bugatti', 'Buick', 'Cadillac', 'Chevrolet', 'Chevy', 'Chrysler', 'Citroen', 'Datsun', 'DeLorean', 'DMC', 'Dodge', 'Ferrari',
  'Fiat', 'Ford', 'GMC', 'Honda', 'Hummer', 'Hyundai', 'Infiniti', 'Isuzu', 'Jaguar', 'Jeep', 'Koenigsegg', 'Lamborghini',
  'Lancia', 'Lexus', 'Lincoln', 'Lotus', 'Maserati', 'Mazda', 'McLaren', 'Mercury', 'MG', 'Mini', 'Mitsubishi',
  'Morris', 'Nissan', 'Oldsmobile', 'Opel', 'Pagani', 'Peugeot', 'Plymouth', 'Pontiac', 'Porsche', 'Ram', 'Renault',
  'Rimac', 'Saab', 'Scion', 'Shelby', 'Skoda', 'Subaru', 'Suzuki', 'Tesla', 'Toyota', 'Volkswagen', 'VW', 'Volvo', 'Tucker',
  'Red Bull', 'Racing Bulls', 'AlphaTauri', 'Alpine', 'Williams', 'Haas', 'Sauber', 'Brabham', 'Tyrrell', 'Lola',
  'AMC', 'Rivian', 'Polestar', 'Genesis', 'Kia', 'Mack', 'Kenworth', 'Peterbilt', 'Freightliner', 'Harley-Davidson', 'Ducati', 'Kawasaki', 'Yamaha',
];
const SORTED = [...BRANDS].sort((a, b) => b.length - a.length);
const ALIAS = { Chevy: 'Chevrolet', VW: 'Volkswagen', Mercedes: 'Mercedes-Benz', DMC: 'DeLorean' };

/** Cars the wiki names without their make ("Corvette C8.R"). */
const MODELS = [
  ['Chevrolet', 'corvette|camaro|chevelle|impala|nova|bel air|el camino|silverado|monte carlo|blazer'], ['Ford', 'mustang|f-?150|bronco|thunderbird|gt-?40|falcon|torino|fairlane|ranchero|escort'],
  ['Dodge', 'challenger|viper|dodge charger'], ['Plymouth', 'barracuda|hemi cuda|road runner|gtx'], ['Pontiac', 'firebird|gto|trans am'], ['Nissan', 'skyline|silvia|fairlady|180sx|r3[2-5]'], ['Toyota', 'supra|ae-?86|land cruiser|hilux'],
  ['Volkswagen', 'beetle|kafer|karmann ghia|drag bus|golf gti'], ['Lamborghini', 'countach|gallardo|huracan|aventador|murcielago|diablo|miura|sesto elemento'], ['Mazda', 'rx-?[378]|miata'], ['Honda', 'civic|s2000|nsx'], ['Shelby', 'cobra'], ['Subaru', 'wrx|impreza'], ['Mitsubishi', 'lancer evo\\w*|pajero'],
].map(([b, re]) => [b, new RegExp(`(?:^| )(?:${re})(?: |$)`)]);
/** Makes that are also ordinary words: they only count at the start of the name. */
const WORDS = new Set(['Ram', 'MG', 'Mini', 'Mack', 'Mercury', 'Genesis', 'Alpine', 'Williams', 'Lola', 'Tucker', 'Haas', 'Kia', 'DMC', 'Fiat', 'Shelby', 'Lotus', 'Lincoln', 'Red Bull', 'Scion', 'Morris']);

/** The make of a car, or 'Other' - never a make invented from the first word of a fantasy car's name. */
export function brandOf(name) {
  const s = String(name ?? '').replace(/^['’]?\d{2,4}\s+/, '').replace(/^custom\s+|^toon'?d\s+|^lb[\s-]?(works|super silhouette)?\s*/i, '').replace(/^['’]?\d{2,4}\s+/, '');
  const low = ` ${s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')} `;
  for (const b of SORTED) { const bl = b.toLowerCase(); if (low.startsWith(` ${bl} `) || low.startsWith(` ${bl}-`)) return ALIAS[b] || b; }
  for (const b of SORTED) if (!WORDS.has(b) && low.includes(` ${b.toLowerCase()} `)) return ALIAS[b] || b;
  for (const [b, re] of MODELS) if (re.test(low)) return b;
  return 'Other';
}

// Categories used in onboarding to personalise suggestions.
export const CATEGORIES = {
  jdm: { brands: ['Toyota', 'Nissan', 'Honda', 'Mazda', 'Subaru', 'Mitsubishi', 'Datsun', 'Lexus', 'Suzuki', 'Acura', 'Infiniti', 'Isuzu'], kw: ['skyline', 'supra', 'civic', 'rx-7', 'rx7', 'jdm', 'silvia', 'gt-r'] },
  european: { brands: ['Audi', 'BMW', 'Porsche', 'Mercedes-Benz', 'Volkswagen', 'Volvo', 'Fiat', 'Alfa Romeo', 'Renault', 'Peugeot', 'Citroen', 'Opel', 'Jaguar', 'Mini', 'Saab', 'Skoda', 'Lancia'], kw: [] },
  muscle: { brands: ['Ford', 'Chevrolet', 'Dodge', 'Plymouth', 'Pontiac', 'Buick', 'Oldsmobile', 'AMC', 'Mercury', 'Shelby'], kw: ['mustang', 'camaro', 'charger', 'challenger', 'chevelle', 'barracuda', 'gto', 'corvette'] },
  exotics: { brands: ['Lamborghini', 'Ferrari', 'McLaren', 'Bugatti', 'Koenigsegg', 'Pagani', 'Aston Martin', 'Lotus', 'Maserati', 'Rimac', 'Bentley', 'Rolls-Royce'], kw: ['hw exotics'] },
  f1: { brands: ['Red Bull', 'Racing Bulls', 'AlphaTauri', 'Alpine', 'Williams', 'Haas', 'Sauber', 'Ferrari', 'McLaren', 'Mercedes-Benz', 'Aston Martin'], kw: ['formula 1', 'formula one', 'grand prix', 'f1 team'] },
  trucks: { brands: ['Jeep', 'Land Rover', 'Ram', 'GMC', 'Hummer', 'Mack', 'Kenworth', 'Peterbilt', 'Freightliner'], kw: ['truck', 'pickup', 'bronco', 'raptor', 'baja', 'off-road', '4x4', 'cruiser', 'hilux', 'silverado', 'f-150', 'monster'] },
  racing: { brands: [], kw: ['race', 'racing', 'livery', 'le mans', 'rally', 'nascar', 'drift', 'speed machines', 'gt3', 'gt40', 'imsa', 'hw race'] },
  fantasy: { brands: [], kw: ['twin mill', 'bone shaker', 'rodger dodger', 'sharkruiser', 'fantasy', 'whip creamer', 'deora', 'rip rod', 'gotta go'] },
  classics: { brands: ['Datsun', 'Morris', 'Tucker'], kw: ['hot rod', "'32", "'34", "'40", "'48", "'55", "'57", "'59", "'63", "'64", "'65", "'66", "'67", "'68", "'69", "'70", 'vintage', 'classic', 'redline'] },
  movie: { brands: ['DeLorean'], kw: ['batmobile', 'back to the future', 'fast & furious', 'star wars', 'ghostbusters', 'batman', 'marvel', 'jurassic', 'knight rider', 'ecto', 'dmc', 'bttf', 'hw screen time'] },
};
