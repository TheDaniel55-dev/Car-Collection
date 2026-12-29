// "What's new": shown once after an update, and any time from Settings. Newest entry first.
import { esc } from '../shared/text.js';
import { t, getLang } from './i18n.js';
import { openSheet } from './ui.js';
import { acts } from './registry.js';

export const NEWS = [
  { id: '2026-12-30-a', date: '30.12.2026',
    ro: ['Nou în Serii: toate Treasure Hunt și Super Treasure Hunt, pe ani. Cauți după nume, culoare sau cod, vezi ce ai și pui la dorințe ce îți lipsește. Merge offline.', 'Seriile mici, vândute separat (Fast & Furious, Forza, Neon Speeders), au acum 20 de puncte la raritate, nu ca o mașină obișnuită. Mașinile mainline trec de la 8 la 10.', 'Seriile care apăreau ca „Vehicles” își arată numele adevărat.'],
    en: ['New in Series: every Treasure Hunt and Super Treasure Hunt by year. Search by name, colour or code, see which ones you have and wish for the rest. Works offline.', 'Small sets sold on their own (Fast & Furious, Forza, Neon Speeders) now get 20 rarity points instead of counting as ordinary cars. Mainline cars go from 8 to 10.', 'Series that showed as "Vehicles" now show their real name.'] },
  { id: '2026-12-29-f', date: '29.12.2026',
    ro: ['Fiecare versiune din listă arată și numărul în serie (ex. 4/5) și țara, iar desenul și roțile au eticheta lor.', 'La versiunile de aceeași culoare e marcat ce are doar una dintre ele, ca să o recunoști pe a ta.', 'Anul de lângă © (ex. 2016) e al matriței. Anul mașinii îl spune lotul: U03A = 2025.'],
    en: ['Every version in the list also shows its number in the series (e.g. 4/5) and the country, and graphics and wheels have their own label.', 'Among versions of the same colour, what only one of them has is marked, so you can spot yours.', 'The year next to © (e.g. 2016) belongs to the mould. The batch tells the year of the car: U03A = 2025.'] },
  { id: '2026-12-29-e', date: '29.12.2026',
    ro: ['Alegi ce cod folosești: cel de sub mașină sau cel de pe cutie. Pornește pe „Sub mașină”, iar codurile de pe cutii nu mai apar. Se schimbă din Setări.', 'Codul de sub mașină spune modelul. Versiunea o alegi după culoare, desen și lot, iar lotul (ex. U03A) o pune prima pe cea probabilă.', 'Codul citit de tine de sub mașină are prioritate față de baza de date. Îl corectezi direct în pagina mașinii.', 'Codul de pe cutie rămâne opțional, pentru mașinile noi care nu se găsesc încă după codul de sub ele.'],
    en: ['Choose which code you use: the one under the car or the one on the box. It starts with "Under the car", and box codes no longer show. Change it in Settings.', 'The code under the car names the model. Pick the version by colour, graphics and batch; the batch (e.g. U03A) puts the likely one first.', 'The code you read under your car wins over the database. Correct it right on the page of the car.', 'The box code stays optional, for new cars not yet found by the code under them.'] },
  { id: '2026-12-29-d', date: '29.12.2026',
    ro: ['Aplicația stă fixă pe ecran: fără zoom și fără mutări stânga-dreapta, pe nicio pagină.', 'Mod magazin: verdictul și culorile împreună, iar „Adaugă” și „Dorințe” mereu jos, sub deget.', '„Toate versiunile” unui model, pe ani: ce ai, ce lipsește, Treasure Hunt.', 'Dorințele au ecranul lor, iar lipsurile unei serii se adaugă dintr-o apăsare.', 'Seriile cu 10 sau mai multe mașini nu mai sunt rupte în două și se pot completa.', 'Mărcile sunt doar mărci reale; restul mașinilor sunt la „Altele”.'],
    en: ['The app stays put: no zoom and no sideways movement on any page.', 'Shop mode: the verdict and the colours together, with "Add" and "Wishlist" always under your thumb.', '"All versions" of a model, by year: what you have, what is missing, Treasure Hunt.', 'The wishlist has its own screen, and the missing cars of a series are added in one tap.', 'Series with 10 or more cars are no longer split in two and can be completed.', 'Makes are real makes only; the other cars are under "Other".'] },
  { id: '2026-12-29-c', date: '29.12.2026',
    ro: ['Poza bazei este citită și când textul e pe lateral sau invers, cu mult mai bine decât înainte. Pe bazele lucioase, scrie codul.', 'Codul de sub mașină e același la toate versiunile, așa că aplicația nu mai alege singură culoarea. Scrie lotul (ex. U03A) și versiunea probabilă apare prima.', '„Schimbă versiunea” la o mașină salvată greșit: cantitatea, nota și poza rămân.', 'Mașinile cu roți din cauciuc sunt trecute corect la Premium, iar pachetele au categoria lor.', 'Scor de raritate nou: linia în care s-a vândut plus vechimea, cu explicație și certitudine.', 'Poți marca baza metalică și filtra colecția după premium, bază metalică, cauciucuri, filme, jocuri sau curse.'],
    en: ['The photo of the base is read sideways or upside down too, and far better than before. On glossy bases, type the code.', 'The code under the car is the same for every version, so the app no longer picks the colour by itself. Type the batch (e.g. U03A) and the likely version comes first.', '"Change version" for a car saved wrong: quantity, note and photo stay.', 'Cars with rubber tyres are now correctly Premium, and multipacks have their own line.', 'New rarity score: the line it was sold in plus its age, explained, with how certain it is.', 'Mark a metal base, and filter the collection by premium, metal base, rubber tyres, films, games or racing.'] },
  { id: '2026-12-29-b', date: '29.12.2026',
    ro: ['După o actualizare a bazei de date, mașinile tale primesc singure detaliile care lipseau: serie, număr, desen, roți, cod de bază. Ce ai scris tu nu se schimbă.', 'Unde aplicația nu e sigură, te întreabă. Totul se poate anula cu un buton.', 'Vezi ce versiuni noi au apărut la modelele pe care le ai sau le dorești.', 'Poți corecta o greșeală din baza de date direct pe telefon. Corectura rămâne și după actualizări și intră în copia de siguranță.', 'Un model redenumit pe wiki este recunoscut în continuare ca fiind al tău.'],
    en: ['After a database update your cars get the details they were missing: series, number, graphics, wheels, base code. What you typed is not changed.', 'Where the app is not sure, it asks. One button undoes everything.', 'See which new versions appeared for the models you own or want.', 'You can correct a mistake in the database on your phone. It stays after updates and goes into your backup.', 'A model renamed on the wiki is still recognised as yours.'] },
  { id: '2026-12-29-a', date: '29.12.2026',
    ro: ['Un cod care aparține mai multor mașini nu mai spune „CUMPĂR” dacă ai deja una dintre ele: vezi lista și o alegi pe cea din mână.', 'După cod alegi versiunea exactă: culorile care există, cu numele lor, desenele, roțile, seria și anul. Vezi apoi toate detaliile.', 'Aceeași culoare cu alt desen sau din altă linie apare ca „VERIFICĂ”, nu ca dublură.', 'Poza bazei folosește și numele, și codul. Dacă nu e sigură, te întreabă. Un cod scris cu o greșeală mică primește sugestii.', 'Culorile de tip „Metalflake Blue” nu mai apar ca argintiu.', 'Restaurarea unei copii aduce și lista de dorințe și nu mai poate lua mașinile altui profil.'],
    en: ['A code shared by several cars no longer says "BUY" when you own one of them: you see the list and pick the one in your hand.', 'After the code you pick the exact version: the colours that exist, with their names, graphics, wheels, series and year. Then you see every detail.', 'The same colour with other graphics, or from another line, shows "CHECK", not a duplicate.', 'The photo of the base uses both the name and the code, and asks when it is not sure. A code typed with a small mistake gets suggestions.', 'Colours such as "Metalflake Blue" no longer show as silver.', 'Restoring a backup also brings the wishlist back, and can no longer take cars from another profile.'] },
  { id: '2026-11-11-e', date: '11.11.2026',
    ro: ['Scanezi cardul și, dacă mașina nu e în bază, formularul manual se completează singur cu codul și un nume probabil (le poți corecta).', 'Ecranul „Ce e nou" apare o dată după fiecare actualizare și poate fi deschis din Setări.'],
    en: ['Scan a card and, if the car is not in the database, the manual form is filled with the code and a likely name (you can correct them).', '"What\'s new" appears once after each update and can be opened from Settings.'] },
  { id: '2026-11-11-d', date: '11.11.2026',
    ro: ['„(2nd Color)" și „(3rd Color)" sunt acum variante ale aceluiași model: de la 4.536 la 2.470 de modele.', 'Mașinile și dorințele tale salvate au fost mutate automat pe modelul de bază.'],
    en: ['"(2nd Color)" and "(3rd Color)" rows are now versions of the same model: 4,536 models became 2,470.', 'Your saved cars and wishlist were moved to the base model automatically.'] },
  { id: '2026-11-11-c', date: '11.11.2026',
    ro: ['Număr de versiune real în Setări, plus „Verifică actualizări" și „Reîncărcare curată" (îți păstrează mașinile).', 'Aplicația caută singură o versiune nouă de fiecare dată când o redeschizi.'],
    en: ['A real version number in Settings, plus "Check for updates" and "Clean reload" (keeps your cars).', 'The app looks for a new version by itself every time you come back to it.'] },
  { id: '2026-11-11-b', date: '11.11.2026',
    ro: ['Adăugare mai clară: pași, culori cu nume, detalii opționale pliate, buton de salvare mereu vizibil.', 'La comparare, versiunile sunt rânduri cu an, serie, culoare și cod, nu cercuri goale.', 'Mașinile care nu sunt în bază se adaugă manual cu codul tău (ex. HNT17), iar aplicația le regăsește după cod. Lista lor e în Statistici, cu export CSV.'],
    en: ['Clearer adding: steps, named colours, optional details folded away, a save button that stays in view.', 'In Compare, versions are rows with year, series, colour and code instead of bare circles.', 'Cars missing from the database are added by hand with your code (e.g. HNT17) and found again by that code. The list is in Stats, with a CSV export.'] },
];

const KEY = 'cc.news';
const get = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const set = (v) => { try { localStorage.setItem(KEY, v); } catch { /* private mode */ } };

export const markNewsSeen = () => set(NEWS[0].id);

function html(list) {
  const l = getLang() === 'ro' ? 'ro' : 'en';
  return `<h2>${esc(t('news.title'))}</h2>${list.map((n) => `<div class="card"><p class="mu small">${esc(n.date)}</p><ul class="news">${n[l].map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}
  <button type="button" class="btn primary" data-act="sheet-close">${esc(t('news.ok'))}</button>`;
}

/** all = from Settings (last entries); otherwise only what is new since the last time it was shown. */
export function openNews(all = false) {
  const seen = get(); const i = NEWS.findIndex((n) => n.id === seen);
  const list = all ? NEWS.slice(0, 5) : NEWS.slice(0, i < 0 ? 4 : i).slice(0, 4);
  if (!list.length) return false;
  openSheet(html(list)); markNewsSeen(); return true;
}

/** Called once after start for an already-set-up app (a brand-new install records the latest entry during onboarding instead). */
export function maybeShowNews() { if (get() !== NEWS[0].id) openNews(false); }

acts['news-open'] = () => openNews(true);
