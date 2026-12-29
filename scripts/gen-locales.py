import json
# (key, en, ro)
K=[]
def a(k,e,r): K.append((k,e,r))
a('app.name','Car collection','Car collection')
for k,e,r in [('tab.col','Cars','Mașini'),('tab.chk','Check','Verifică'),('tab.ser','Series','Serii'),('tab.sta','Stats','Statistici'),('tab.set','Settings','Setări')]: a(k,e,r)
for k,e,r in [('all','All','Toate'),('back','Back','Înapoi'),('cancel','Cancel','Anulează'),('close','Close','Închide'),('next','Next','Mai departe'),('skip','Skip','Sari peste'),('save','Save','Salvează'),('saved','Saved','Salvat'),('delete','Delete','Șterge'),('edit','Edit','Editează'),('removed','Removed','Șters'),('unknown','Unknown','Necunoscut'),('unlock','Unlock','Deblochează'),('confirmTap','Tap again to confirm','Apasă încă o dată pentru confirmare'),('language','Language','Limbă'),('layout','Layout','Aspect'),('mode','Mode','Mod'),('theme','Theme','Temă'),('type','Type','Tip'),('sort','Sort','Sortare'),('carded','Carded','În blister'),('loose','Loose','Scoasă din blister'),('wipe','Delete my collection','Șterge colecția mea'),('wipe.confirm','This deletes every car in this profile on this device. Back up first. Tap again to confirm.','Se șterg toate mașinile din acest profil de pe acest telefon. Fă mai întâi o copie de siguranță. Apasă încă o dată pentru confirmare.'),('wipe.done','Collection deleted','Colecția a fost ștearsă')]: a(k,e,r)
a('sort.opts','Newest added|Name|Base code|Year|Colour|Rarity','Adăugate recent|Nume|Cod bază|An|Culoare|Raritate')
for k,e,r in [('mode.light','Light','Luminos'),('mode.dark','Dark','Întunecat'),('mode.sys','System','Sistem'),('theme.track','Track Orange','Track Orange'),('theme.purple','Midnight Purple','Midnight Purple'),('theme.show','Showroom','Showroom'),('theme.neon','Neon','Neon')]: a(k,e,r)
cols=[('yellow','Yellow','Galben'),('orange','Orange','Portocaliu'),('red','Red','Roșu'),('maroon','Maroon','Vișiniu'),('pink','Pink','Roz'),('purple','Purple','Violet'),('blue','Blue','Albastru'),('lightblue','Light blue','Albastru deschis'),('teal','Teal','Turcoaz'),('green','Green','Verde'),('lime','Lime','Verde lime'),('white','White','Alb'),('silver','Silver','Argintiu'),('grey','Grey','Gri'),('black','Black','Negru'),('brown','Brown','Maro'),('gold','Gold','Auriu')]
for k,e,r in cols: a('col.'+k,e,r)
a('col.count','{n} cars · {m} models','{n} mașini · {m} modele'); a('col.hi','Hi, {n}','Salut, {n}')
a('col.empty','Your garage is empty. Tap + to add your first car.','Garajul e gol. Apasă + ca să adaugi prima mașină.')
a('col.nomatch','Nothing matches your search.','Nimic nu se potrivește căutării.'); a('col.search','Search your cars…','Caută în colecție…'); a('col.suggest','Suggested for you','Sugestii pentru tine')
for i,(e,r) in enumerate([('Common','Comună'),('Uncommon','Mai rară'),('Rare','Rară'),('Very rare','Foarte rară'),('Grail','Grail')]): a('tier.%d'%i,e,r)
T=[('m','Mainline','Mainline'),('ex','Exclusive / store','Exclusivă / magazin'),('p','Premium','Premium'),('th','Treasure Hunt','Treasure Hunt'),('cv','Convention','Convenție'),('rlc','Red Line Club','Red Line Club'),('sth','Super Treasure Hunt','Super Treasure Hunt'),('er','Factory error','Eroare de fabricație'),('mp','Multipack','Pachet de mai multe')]
for k,e,r in T: a('type.'+k,e,r)
for k,e,r in [('jdm','JDM','JDM'),('european','European','Europene'),('muscle','Muscle & American','Muscle & americane'),('exotics','Exotics','Exotice'),('trucks','Trucks & 4x4','Camioane & 4x4'),('racing','Racing','Curse'),('fantasy','Fantasy','Fantezie'),('classics','Classics','Clasice'),('movie','Movie & TV','Film & TV'),('f1','Formula 1','Formula 1')]: a('cat.'+k,e,r)
for k,e,r in [('pre80','Before 1980','Înainte de 1980'),('80s','1980s','Anii 80'),('90s','1990s','Anii 90'),('00s','2000s','Anii 2000'),('new','2010 → today','2010 → azi')]: a('era.'+k,e,r)
for k,e,r in [('carded','Carded (in blister)','În blister'),('loose','Loose','Scoase din blister'),('both','Both','Ambele')]: a('how.'+k,e,r)
for k,e,r in [('series','Complete series','Serii complete'),('models','One of every model','Câte una din fiecare model'),('th','Hunt Treasure Hunts','Vânez Treasure Hunt'),('fun','Just for fun','Doar de plăcere')]: a('goal.'+k,e,r)
for k,e,r in [('super','Supermarkets','Supermarketuri'),('toy','Toy shops','Magazine de jucării'),('online','Online','Online'),('fairs','Fairs & swaps','Târguri & schimburi')]: a('buy.'+k,e,r)
for k,e,r in [('m','Mainline','Mainline'),('p','Premium','Premium'),('th','Treasure Hunts','Treasure Hunts'),('rlc','RLC / collectors','RLC / colecționari')]: a('line.'+k,e,r)
for k,e,r in [('exact','Same version only','Doar aceeași versiune'),('model','Same model counts as duplicate','Același model = dublură')]: a('dup.'+k,e,r)
for k,e,r in [('red','ALREADY HAVE','O AI DEJA'),('amber','CHECK','VERIFICĂ'),('green','BUY IT','CUMPĂR')]: a('v.title.'+k,e,r)
V=[('red.variant','You own this exact variant.','Ai deja exact această variantă.'),('red.identical','You own an identical car.','Ai deja o mașină identică.'),('red.model','You already own this model.','Ai deja acest model.'),('red.otherSeries','You own this model (other series) – counts as duplicate by your rule.','Ai acest model (altă serie) – dublură după regula ta.'),('amber.otherSeries','You own this model, but from a different series.','Ai modelul, dar dintr-o altă serie.'),('amber.otherColour','You own this model in another colour.','Ai modelul într-o altă culoare.'),('amber.modelOwned','You own this model; this version differs.','Ai modelul; versiunea asta e diferită.'),('green.none','Not in your collection yet.','Încă nu e în colecția ta.')]
for k,e,r in V: a('v.'+k,e,r)
a('v.sameProd','Same production batch.','Același lot de producție.')
a('add.fab','Add','Adaugă'); a('add.title','Add a car','Adaugă o mașină')
a('add.carPhoto','Photo of the car','Poza mașinii'); a('add.manual','Add manually','Adaugă manual')
a('add.notListed','Not listed? Add it manually','Nu e în listă? Adaug-o manual')
a('add.none','No match in the database.','Nicio potrivire în baza de date.')
a('add.details','Details','Detalii'); a('add.yours','added by you','adăugat de tine')
a('add.nvar','{n} variants','{n} variante'); a('add.pickVariant','Pick the variant ({n})','Alege varianta ({n})'); a('add.more','+{n} more – refine the search','+{n} în plus – restrânge căutarea')
for k,e,r in [('miss.report','Report it as missing','Raportează că lipsește'),
 ('miss.thanks','Noted on this device','Notat pe telefon'),
 ('miss.title','Missing from the database','Lipsesc din baza de date'),
 ('miss.help','{n} searches found nothing. Copy the list and send it, so the sources can be extended.','{n} căutări nu au găsit nimic. Copiază lista și trimite-o, ca să completăm sursele.'),
 ('miss.copy','Copy the list','Copiază lista'),
 ('miss.copied','Copied','Copiat'),
 ('miss.clear','Clear the list','Golește lista'),
 ('miss.selectAll','Select the text and copy it.','Selectează textul și copiază-l.')]: a(k,e,r)
for k,e,r in [
 ('add.fromCatalogue','Filled in from the database. Edit the car after adding if something is wrong.','Completate din baza de date. Dacă e ceva greșit, editezi mașina după ce o adaugi.'),
 ('rm.title','Match cars to the database','Potrivește mașinile cu baza de date'),
 ('rm.settingsHelp','Checks your cars against the database, fills in what is missing and asks where it is not sure. What you typed is never overwritten without asking.','Verifică mașinile tale cu baza de date, completează ce lipsește și te întreabă unde nu e sigură. Ce ai scris tu nu se schimbă fără să te întrebe.'),
 ('rm.run','Update cars','Actualizează mașinile'),
 ('rm.apply','Update','Actualizează'),
 ('rm.skip','Leave this one','Las-o așa'),
 ('rm.none','Nothing to update.','Nu e nimic de actualizat.'),]: a(k,e,r)
for k,e,r in [
 ('rf.title','Your cars and the database','Mașinile tale și baza de date'),
 ('rf.done','{n} cars filled in','{n} mașini completate'),
 ('rf.ask','{n} to choose','{n} de ales'),
 ('rf.askHelp','Nothing changes until you choose. You can come back later from Settings.','Nu se schimbă nimic până nu alegi. Poți reveni mai târziu din Setări.'),
 ('rf.which','Which of these is your car?','Care dintre acestea este mașina ta?'),
 ('rf.noneOf','None of these, leave it as it is','Niciuna, las-o așa'),
 ('rf.use','Use the database','Folosește baza de date'),
 ('rf.keep','Keep mine','Păstrez ce am'),
 ('rf.all','Use the database for all {n}','Folosește baza de date la toate ({n})'),
 ('rf.hand','Added by hand, now in the database. This would be filled in:','Adăugată manual, acum există în baza de date. S-ar completa:'),
 ('rf.fresh','{n} new versions of your models','{n} versiuni noi la modelele tale'),
 ('rf.freshHelp','New in the database for models you own or want. Tap one to see it.','Noi în baza de date, la modele pe care le ai sau le dorești. Apasă ca să vezi detaliile.'),
 ('rf.undo','Undo the last changes','Anulează ultimele modificări'),
 ('rf.undone','{n} cars put back as they were. They stay so until you press “Update cars” in Settings.','{n} mașini readuse cum erau. Rămân așa până apeși „Actualizează mașinile” din Setări.'),
 ('fix.open','Something wrong? Correct it','Ceva e greșit? Corectează'),
 ('fix.title','Correct the database','Corectează baza de date'),
 ('fix.help','Saved only on this phone and kept after database updates. It also goes into your backup.','Se salvează doar pe telefonul tău și rămâne după actualizările bazei de date. Intră și în copia de siguranță.'),
 ('fix.reset','Back to the original','Revino la original'),
 ('fix.mine','corrected by you','corectat de tine')]: a(k,e,r)
for k,e,r in [
 ('rarity.none','no score','fără scor'),
 ('rarity.noneWhy','Every factory error is different, so no rule can estimate it.','Fiecare eroare de fabricație e diferită, deci nicio regulă nu o poate estima.'),
 ('rarity.conf.high','Certainty: good, the line, series and year are known.','Certitudine: bună, se știu linia, seria și anul.'),
 ('rarity.conf.mid','Certainty: medium, the series is missing.','Certitudine: medie, lipsește seria.'),
 ('rarity.conf.low','Certainty: low, the release year is missing, so its age is not counted.','Certitudine: mică, lipsește anul lansării, deci vechimea nu se adună.'),
 ('bm.label','Base material','Materialul bazei'),
 ('bm.unknown','Unknown','Necunoscut'),
 ('bm.metal','Metal base','Bază metalică'),
 ('bm.plastic','Plastic base','Bază din plastic'),
 ('bm.help','The database does not have it yet. A metal base feels cold and makes the car clearly heavier.','Baza de date nu o are încă. Baza metalică e rece la atingere și mașina e vizibil mai grea.'),
 ('tr.rubber','Rubber tyres','Cauciucuri'),
 ('th.kind.film','Film','Film'),('th.kind.game','Game','Joc'),('th.kind.race','Racing','Curse'),
 ('kind.label','All kinds','Toate tipurile'),('kind.premium','Premium','Premium'),('kind.metal','Metal base','Bază metalică'),('kind.rubber','Rubber tyres','Cauciucuri'),('kind.film','Films','Filme'),('kind.game','Games','Jocuri'),('kind.race','Racing','Curse'),
 ('car.ver','Change version','Schimbă versiunea'),
 ('car.verHelp','Pick the version you really have. Quantity, batch, place, note and photo stay.','Alege versiunea pe care o ai de fapt. Cantitatea, lotul, locația, nota și poza rămân.')]: a(k,e,r)
for k,e,r in [
 ('mod.open','All versions','Toate versiunile'),
 ('mod.have','you have {m} of {n} versions','ai {m} din {n} versiuni'),
 ('mod.f.all','All','Toate'),('mod.f.mine','Mine','Ale mele'),('mod.f.miss','Missing','Lipsă'),('mod.f.th','Treasure Hunt','Treasure Hunt'),
 ('mod.none','Nothing here.','Nimic aici.'),
 ('mod.more','Show {n} more','Arată încă {n}'),
 ('mod.noYear','Year unknown','An necunoscut'),
 ('mod.check','Check / add','Verifică / adaugă'),
 ('wish.all','See all','Vezi toate'),
 ('wish.any','any colour','orice culoare'),
 ('wish.empty','Your wishlist is empty.','Lista de dorințe e goală.'),
 ('wish.full','The wishlist is full (1000).','Lista de dorințe e plină (1000).'),
 ('wish.dropSer','Remove all {n} of this series','Scoate toate cele {n} din seria asta'),
 ('chk.wished','On your wishlist','E pe lista ta de dorințe'),
 ('series.vers','versions {a}/{b}','versiuni {a}/{b}'),
 ('series.wish','Add the missing ones to the wishlist ({n})','Adaugă lipsurile la dorințe ({n})'),
 ('series.wished','{n} cars added to the wishlist','{n} mașini adăugate la dorințe'),
 ('brand.other','Other','Altele'),
 ('col.less','Fewer','Mai puține')]: a(k,e,r)
for k,e,r in [
 ('code.title','Which code do you use?','Ce cod folosești?'),
 ('code.explain','Under the car: names the model, the same on all its versions. On the box: names one version. No box? Choose “Under the car”.','Sub mașină: spune modelul, același la toate versiunile. Pe cutie: spune versiunea. Nu mai ai cutia? Alege „Sub mașină”.'),
 ('code.mode.car','Under the car','Sub mașină'),('code.mode.box','On the box','Pe cutie'),('code.mode.both','Both','Ambele'),
 ('code.sub.car','Type or scan the code under the car.','Scrie sau scanează codul de sub mașină.'),('code.sub.box','Type or scan the code on the box.','Scrie sau scanează codul de pe cutie.'),('code.sub.both','Type or scan the code under the car or on the box.','Scrie sau scanează codul de sub mașină sau de pe cutie.'),
 ('code.ph.car','Code under the car, or name','Codul de sub mașină sau numele'),('code.ph.box','Code on the box, or name','Codul de pe cutie sau numele'),('code.ph.both','Code or name','Cod sau nume'),
 ('code.scan.car','Scan under the car','Scanează sub mașină'),('code.scan.box','Scan the box','Scanează cutia'),('code.scan.both','Scan car / box','Scanează mașina / cutia'),
 ('code.hint.car','The code is under the car, three letters and two digits (e.g. DJF51). Works offline.','Codul e sub mașină, trei litere și două cifre (ex. DJF51). Merge și fără internet.'),('code.hint.box','The code is on the back of the box (e.g. HKD29). Works offline.','Codul e pe spatele cutiei (ex. HKD29). Merge și fără internet.'),('code.hint.both','The code is under the car or on the box. Works offline.','Codul e sub mașină sau pe cutie. Merge și fără internet.'),
 ('code.help.car','Type the code you see under the car. The app remembers it for this model.','Scrie codul pe care îl vezi sub mașină. Aplicația îl ține minte pentru modelul ăsta.'),('code.help.box','Type the code on the box. The app remembers it, so you find the car next time.','Scrie codul de pe cutie. Aplicația îl ține minte, ca să găsești mașina data viitoare.'),('code.help.both','One of the two is enough; the app remembers it.','Ajunge unul dintre ele; aplicația îl ține minte.'),
 ('code.fromDb','From the database. If something else is written under your car, correct it here.','Din baza de date. Dacă sub mașina ta scrie altceva, corectează aici.'),
 ('type.sr','Small series','Serie mică'),
 ('hunt.title','Treasure Hunts','Treasure Hunt'),('hunt.open','Treasure Hunts and Supers by year','Treasure Hunt și Super, pe ani'),
 ('hunt.about.sth','About 15 a year, hidden among ordinary cars: Spectraflame paint, rubber tyres, “TH” on the car.','Cam 15 pe an, ascunse printre mașinile obișnuite: vopsea Spectraflame, cauciucuri, „TH” pe mașină.'),
 ('hunt.about.th','About 15 a year: a small flame in a circle on the car. Since 2007 with ordinary paint and plastic wheels.','Cam 15 pe an: o flacără mică într-un cerc pe mașină. Din 2007, cu vopsea obișnuită și roți de plastic.'),
 ('hunt.years','All years · {n}','Toți anii · {n}'),('hunt.search','Name, colour or code, any year','Nume, culoare sau cod, orice an'),('hunt.have','You have {m} of {n}.','Ai {m} din {n}.'),('hunt.none','Nothing here. Try another year or filter.','Nimic aici. Încearcă alt an sau alt filtru.'),
 ('code.boxOpt','Code on the box (optional)','Cod pe cutie (opțional)'),
 ('code.tryBox','A new car may not be known by the code under it yet. If you still have the box, type the code on it.','O mașină nouă poate să nu fie cunoscută încă după codul de sub ea. Dacă mai ai cutia, scrie codul de pe cutie.'),
 ('code.isBox','{c} is a code from the box. It belongs to the version marked below.','{c} e un cod de pe cutie. E al versiunii marcate mai jos.'),
 ('v.num','no. {n}','nr. {n}'),('v.rubber','rubber tyres','cauciuc'),
 ('v.marked','<mark>Marked</mark>: only this version has it, among those of the same colour.','<mark>Marcat</mark>: are doar versiunea asta, dintre cele de aceeași culoare.'),
 ('code.batchHelp','A letter and two digits, stamped near the code (e.g. U03A). It tells the year, and the likely version comes first. The year next to © belongs to the mould, not to your car.','O literă și două cifre, ștanțate lângă cod (ex. U03A). Spune anul, iar versiunea probabilă apare prima. Anul de lângă © e al matriței, nu al mașinii.')]: a(k,e,r)
a('add.onCard','on the box','de pe cutie')
a('add.whyPick','{c} is under all {n} versions of this model, so it does not tell them apart. Pick yours by colour, graphics and batch.','{c} e scris sub toate cele {n} versiuni ale modelului, deci nu le deosebește. Alege-o pe a ta după culoare, desen și lot.')
a('add.sharedCode','{n} cars carry this code — pick yours','{n} mașini au acest cod — alege-o pe a ta')
a('chk.sharedCode','{n} cars carry this code. ✓ = already in your collection.','{n} mașini au acest cod. ✓ = o ai deja în colecție.')
a('add.filterColour','Filter by colour','Filtrează după culoare'); a('add.colourDetected','Detected colour: {c}','Culoare detectată: {c}')
a('add.added','Added: {n}','Adăugat: {n}'); a('add.merged','Quantity increased','Cantitate crescută')
for k,e,r in [('f.add','Add to collection','Adaugă în colecție'),('f.base','Code under the car','Cod sub mașină'),('f.castYear','Casting year','Anul modelului'),('f.colour','Colour','Culoare'),('f.colourName','Colour name','Numele culorii'),('f.loc','Storage location','Locația'),('f.made','Made in','Fabricată în'),('f.name','Model name','Numele modelului'),('f.needName','Enter a name','Scrie un nume'),('f.note','Note','Notă'),('f.num','Number in series','Număr în serie'),('f.photo','Photo','Poză'),('f.prod','Production batch / variant ID','Lot / ID variantă'),('f.qty','Quantity','Cantitate'),('f.series','Series','Serie'),('f.status','Status','Stare'),('f.toy','Code on the box','Cod pe cutie'),('f.year','Release year','Anul lansării')]: a(k,e,r)
for k,e,r in [('edit.title','Edit car','Editează mașina'),('car.dupWarn','Quantity above 1 – duplicates','Cantitate peste 1 – dubluri'),('car.otherOwned','Other versions you own','Alte versiuni pe care le ai'),('car.remove','Remove from collection','Scoate din colecție'),('car.variants','{n} known variants · you own {m}','{n} variante cunoscute · ai {m}')]: a(k,e,r)
for k,e,r in [('chk.title','Check before you buy','Verifică înainte să cumperi'),('chk.hint','Shop mode shows a big answer.','Modul magazin arată un răspuns mare.'),('chk.colour','Colour on the card','Culoarea de pe card'),('chk.prod','Batch under the car','Lotul de sub mașină'),('chk.nf','Not in the database','Nu e în baza de date'),('chk.nfText','Probably new or not yet synced. You can still add it manually.','Probabil nouă sau încă nesincronizată. O poți adăuga manual.'),('chk.addAnyway','Add it anyway','Adaug-o oricum'),('chk.variants','{n} variants · you own {m}','{n} variante · ai {m}'),('chk.youHave','You have','Ai deja')]: a(k,e,r)
a('shop.title','Shop mode','Mod magazin'); a('shop.exit','Exit shop mode','Ieși din modul magazin')
for k,e,r in [('ocr.loading','Loading text reader…','Se încarcă cititorul de text…'),('ocr.reading','Reading… {p}%','Citesc… {p}%'),('ocr.done','Done','Gata'),('ocr.found','Found a match','Am găsit o potrivire'),('ocr.nomatch','Could not read it. Get closer, straight from above, with light from the side, or type the code.','Nu am putut citi. Fă poza mai de aproape, drept de sus, cu lumină din lateral, sau scrie codul.'),('ocr.unavailable','Text reader unavailable offline. Type the code.','Cititorul de text nu e disponibil. Scrie codul.'),('err.photo','Could not read the photo','Nu am putut citi poza'),('err.storage','Not enough storage on this device','Nu mai e loc pe dispozitiv')]: a(k,e,r)
for k,e,r in [('series.title','Series','Serii'),('series.sub','How close you are to finishing each series','Cât de aproape ești de finalul fiecărei serii'),('series.search','Search series…','Caută serii…'),('series.none','No series yet. Add cars from the catalogue.','Încă nicio serie. Adaugă mașini din catalog.'),('series.noData','Series need the catalogue. Update the database in Settings.','Seriile au nevoie de catalog. Actualizează baza de date din Setări.'),('series.missing','{n} missing','{n} lipsă'),('series.more','+{n} more','+{n} în plus'),('series.own','Owned','Le ai'),('series.miss','Missing','Lipsesc'),('series.completed','Series completed! 🎉','Serie completă! 🎉'),('series.tab.close','Closest','Aproape gata'),('series.tab.recent','Recent','Recente'),('series.tab.done','Complete','Complete'),('series.tab.all','All','Toate')]: a(k,e,r)
for k,e,r in [('stats.title','Stats','Statistici'),('stats.cars','Cars','Mașini'),('stats.models','Models','Modele'),('stats.brands','Brands','Mărci'),('stats.rarity','Average rarity','Raritate medie'),('stats.rarest','Rarest','Cele mai rare'),('stats.byBrand','By brand','După marcă'),('stats.byColour','By colour','După culoare'),('stats.byCountry','By country made','După țara de fabricație'),('stats.byDecade','By decade','După deceniu'),('stats.byTier','By rarity tier','După nivel de raritate'),('stats.dupes','{n} duplicates','{n} dubluri'),('stats.nodata','Add cars to see stats.','Adaugă mașini ca să vezi statistici.')]: a(k,e,r)
a('rarity.how','How is rarity calculated?','Cum se calculează raritatea?'); a('rarity.est','estimate','estimare'); a('rarity.estimate','This is an estimate from public data, not an official figure.','E o estimare din date publice, nu o cifră oficială.')
a('rarity.formula','Score 1–100 = the line it was sold in + its age. Mainline {m}, multipack {mp}, small series {sr}, store exclusive {ex}, premium {p}, Treasure Hunt {th} (+12 for 1995–2006), convention {cv}, Red Line Club {rlc}, Super Treasure Hunt {sth}. Age adds nothing for two years, then up to 30, and 34 from 49 years on. The points are ours, not official.','Scor 1–100 = linia în care s-a vândut + vechimea. Mainline {m}, pachet {mp}, serie mică {sr}, exclusivitate de magazin {ex}, premium {p}, Treasure Hunt {th} (+12 pentru 1995–2006), convenție {cv}, Red Line Club {rlc}, Super Treasure Hunt {sth}. Vechimea nu adaugă nimic în primii doi ani, apoi până la 30, iar de la 49 de ani 34. Punctele sunt ale noastre, nu oficiale.')
a('rarity.tiers','Tiers: below {a} common, below {b} uncommon, below {c} rare, below {d} very rare, above that grail.','Niveluri: sub {a} comună, sub {b} mai rară, sub {c} rară, sub {d} foarte rară, peste – grail.')
for k,e,r in [('type','Line','Linie'),('age','Age','Vechime')]: a('rarity.p.'+k,e,r)
for k,e,r in [('set.title','Settings','Setări'),('set.profile','Profile','Profil'),('set.options','Options','Opțiuni'),('set.db','Database','Baza de date'),('set.backup','Backup','Copie de siguranță'),('set.pin','PIN lock','Blocare cu PIN'),('set.danger','Danger zone','Zonă periculoasă'),('set.redo','Redo setup questions','Repetă întrebările de configurare')]: a(k,e,r)
for k,e,r in [('opt.auto','Detect colour from photo','Detectează culoarea din poză'),('opt.autoHelp','Done on your phone, nothing is uploaded.','Se face pe telefon, nu se trimite nimic.'),('opt.carded','Cars are carded by default','Mașinile sunt implicit în blister'),('opt.cardedHelp','Pre-selects the carded status when adding.','Preselectează starea „în blister” la adăugare.'),('opt.photo','Photo quality','Calitatea pozelor'),('opt.prod','Ask for batch / variant ID','Cere lot / ID variantă'),('opt.prodHelp','Shows the production batch field when adding.','Arată câmpul pentru lotul de producție la adăugare.'),('photo.low','Low (smallest)','Mică (ocupă puțin)'),('photo.medium','Medium','Medie'),('photo.high','High','Mare')]: a(k,e,r)
for k,e,r in [('db.check','Check for updates','Caută actualizări'),('db.checking','Checking…','Verific…'),('db.current','Database is up to date','Baza de date e la zi'),('db.none','No database installed yet.','Nicio bază de date instalată.'),('db.offline','Offline – using the data on your device.','Offline – folosesc datele de pe telefon.'),('db.seed','Starter data only. Real data arrives after the first data refresh.','Doar date de pornire. Datele reale vin după prima actualizare.'),('db.updated','Database updated: +{n} new releases','Baza de date actualizată: +{n} lansări noi'),('db.info','Version {v} · {d} · {a} · {n} releases · {c} models','Versiunea {v} · {d} · {a} · {n} lansări · {c} modele'),('db.progress','Downloading {p}% · {mb}/{tot} MB · ~{eta}s','Descarc {p}% · {mb}/{tot} MB · ~{eta}s'),('boot.installing','Installing the database…','Instalez baza de date…'),('boot.offline','Offline. You can still use the app and add cars manually.','Offline. Poți folosi aplicația și adăuga mașini manual.')]: a(k,e,r)
for k,e,r in [('bk.help','Back up regularly. Data lives only on this device.','Fă copii de siguranță regulat. Datele sunt doar pe acest telefon.'),('bk.storage','Storage: {s}','Spațiu: {s}'),('bk.export','Encrypted backup','Copie criptată'),('bk.encHelp','Protected by a password (AES-GCM). If you forget it, it cannot be recovered.','Protejată cu parolă (AES-GCM). Dacă o uiți, nu se poate recupera.'),('bk.plain','Export CSV','Exportă CSV'),('bk.password','Password','Parolă'),('bk.password2','Repeat password','Repetă parola'),('bk.short','Password too short (min. 8 characters)','Parolă prea scurtă (minim 8 caractere)'),('bk.mismatch','Passwords do not match','Parolele nu coincid'),('bk.needPw','This backup needs a password','Copia are nevoie de parolă'),('bk.wrongPw','Wrong password','Parolă greșită'),('bk.saved','Backup saved','Copie salvată'),('bk.import','Import a file','Importă un fișier'),('bk.paste','Import pasted text','Importă text lipit'),('bk.pasteHelp','Paste a backup or an old prototype export.','Lipește o copie sau un export din prototipul vechi.'),('bk.bad','Not a valid backup','Nu e o copie validă'),('bk.confirm','Restore backup?','Restaurez copia?'),('bk.confirmText','This replaces the current profile collection with {n} cars.','Se înlocuiește colecția profilului curent cu {n} mașini.'),('bk.restore','Restore','Restaurează'),('bk.done','Restored {n} cars','Restaurate {n} mașini'),('bk.skipped','{n} skipped.','{n} sărite.')]: a(k,e,r)
for k,e,r in [('pin.set','Set PIN','Setează PIN'),('pin.change','Change PIN','Schimbă PIN'),('pin.off','Turn off PIN','Dezactivează PIN'),('pin.digits','4–8 digits','4–8 cifre'),('pin.help','Locks the screen on this device. It does not encrypt your data.','Blochează ecranul pe acest telefon. Nu criptează datele.'),('pin.warn','If you forget the PIN, the only way in is to delete this profile.','Dacă uiți PIN-ul, singura cale e ștergerea profilului.'),('pin.enter','Enter PIN {n}','Introdu PIN {n}'),('pin.wrong','Wrong PIN','PIN greșit')]: a(k,e,r)
for k,e,r in [('profile.title','Profiles','Profile'),('profile.help','Each profile has its own separate collection on this device.','Fiecare profil are colecția lui separată pe acest dispozitiv.'),('profile.add','New profile','Profil nou'),('profile.newName','Profile name','Numele profilului'),('profile.active','Active','Activ'),('profile.unnamed','Unnamed','Fără nume')]: a(k,e,r)
for k,e,r in [('ob.welcome','Welcome','Bine ai venit'),('ob.local','Everything stays on this device. No account, no upload.','Totul rămâne pe acest telefon. Fără cont, fără încărcare pe internet.'),('ob.name','Your name','Numele tău'),('ob.like','What do you like?','Ce îți place?'),('ob.cats','Categories','Categorii'),('ob.brands','Favourite brands','Mărci preferate'),('ob.eras','Eras','Epoci'),('ob.more','A few more questions','Încă câteva întrebări'),('ob.how','How do you keep them?','Cum le păstrezi?'),('ob.goal','Your goal','Scopul tău'),('ob.count','About how many cars do you have?','Aproximativ câte mașini ai?'),('ob.buy','Where do you buy?','Unde cumperi?'),('ob.lines','Which lines?','Ce linii?'),('ob.dup','What counts as a duplicate?','Ce e o dublură?'),('ob.dupHelp','You can change this later in Settings.','Poți schimba mai târziu în Setări.'),('ob.done','Ready!','Gata!')]: a(k,e,r)
for k,e,r in [('about.title','About','Despre'),('about.privacy','Privacy','Confidențialitate'),('about.privacyText','No accounts, no tracking, no analytics. Your collection and photos stay in this browser on this device. The app only downloads catalogue data files.','Fără conturi, fără urmărire, fără analize. Colecția și pozele rămân în acest browser, pe acest dispozitiv. Aplicația descarcă doar fișiere cu date de catalog.'),('about.dataText','Catalogue data is compiled from the Hot Wheels Fandom wiki (CC BY-SA). Photos are not copied.','Datele din catalog sunt compilate din wiki-ul Hot Wheels de pe Fandom (CC BY-SA). Pozele nu sunt copiate.'),('about.dataset','Database v{v} · {d} · {n} releases','Baza de date v{v} · {d} · {n} lansări'),('about.seed','(starter data)','(date de pornire)'),('about.sources','Sources and licence','Surse și licență'),('about.libs','Uses Tesseract.js (Apache-2.0) for text reading, offline.','Folosește Tesseract.js (Apache-2.0) pentru citirea textului, offline.'),('about.license','App code © its author. Dataset licence: CC BY-SA.','Codul aplicației © autorul. Licența datelor: CC BY-SA.'),('about.mattel','Hot Wheels is a trademark of Mattel, Inc. This app is unofficial and not affiliated with or endorsed by Mattel.','Hot Wheels este marcă înregistrată a Mattel, Inc. Aplicația este neoficială și nu e afiliată sau susținută de Mattel.')]: a(k,e,r)
for k,e,r in [('add.colourUnknown','Unknown colour','Culoare necunoscută'),('add.pickColour','Pick the colour you have, or leave it unknown.','Alege culoarea pe care o ai sau las-o necunoscută.'),('add.wikiColour','In the database: {c}','În baza de date: {c}'),('add.separate','Keep it as a separate car (not a duplicate)','Păstrează-o ca mașină separată (nu dublură)'),('chk.score','Rarity score (estimate)','Scor de raritate (estimare)'),('chk.scoreRange','{a}–{b} across {n} known versions','{a}–{b} pe {n} versiuni cunoscute'),('chk.conf.high','Confidence: good – exact version selected.','Încredere: bună – ai ales versiunea exactă.'),('chk.conf.mid','Confidence: medium – versions are similar. Pick the exact one for a precise score.','Încredere: medie – versiunile sunt asemănătoare. Alege-o pe cea exactă pentru un scor precis.'),('chk.conf.low','Confidence: low – versions differ a lot. Pick the exact version below.','Încredere: scăzută – versiunile diferă mult. Alege versiunea exactă mai jos.'),('chk.conf.none','Not enough data to estimate rarity. Check online before deciding.','Date insuficiente pentru o estimare. Verifică online înainte să decizi.'),('chk.thWarn','This model has a Treasure Hunt / Super Treasure Hunt version. Look for the TH logo or special paint and check online.','Acest model are o versiune Treasure Hunt / Super Treasure Hunt. Caută sigla TH sau vopseaua specială și verifică online.'),('chk.dataWarn','Colour data is missing for this model, so the score can underestimate how rare it is.','Lipsesc datele despre culori pentru acest model, deci scorul poate subestima cât de rară e.')]: a(k,e,r)
for k,e,r in [('cmp.open','Compare 2 cars','Compară 2 mașini'),('cmp.title','Compare two cars','Compară două mașini'),('cmp.back','Back to check','Înapoi la verificare'),('cmp.a','Car A','Mașina A'),('cmp.b','Car B','Mașina B'),('cmp.ph','Code or name','Cod sau nume'),('cmp.hint','Search two cars to compare every detail side by side.','Caută două mașini ca să le compari, detaliu cu detaliu.'),('cmp.none','Nothing found.','Nu am găsit nimic.'),('cmp.mine','From your collection','Din colecția ta'),('cmp.pickVariant','Pick the exact version','Alege versiunea exactă'),('cmp.deco','Decoration','Decor'),('cmp.wheels','Wheels','Roți'),('cmp.versions','Known versions','Versiuni cunoscute'),('cmp.owned','You own','Ai'),('cmp.notOwned','Not owned','Nu ai'),('cmp.same','Same car (same model and colour).','Aceeași mașină (același model și aceeași culoare).'),('cmp.otherColour','Same model, different colour.','Același model, culoare diferită.'),('cmp.sameModel','Same model – pick a colour for both to compare.','Același model – alege culoarea la amândouă ca să le compari.'),('cmp.different','Different models.','Modele diferite.'),('cmp.rarer','Car {n} looks rarer ({a} vs {b}).','Mașina {n} pare mai rară ({a} față de {b}).'),('cmp.similarRarity','Similar rarity ({a} vs {b}).','Raritate asemănătoare ({a} față de {b}).'),('cmp.notExact','Pick an exact version or one of yours on both sides to compare rarity.','Alege o versiune exactă sau una din colecția ta, pe ambele părți, ca să compari raritatea.'),('cmp.diffNote','Highlighted rows are different.','Rândurile evidențiate sunt diferite.'),
 ('th.btn','How to recognise a TH / STH','Cum recunoști un TH / STH'),('th.title','Treasure Hunt guide','Ghid Treasure Hunt'),
 ('th.g.1','Regular Treasure Hunt (2013 onwards): a small flame-in-a-circle logo on the car, and often a silver flame symbol behind the car on the card.','Treasure Hunt obișnuit (din 2013): un mic logo cu flacără în cerc pe mașină și, adesea, un simbol argintiu cu flacără în spatele mașinii, pe card.'),
 ('th.g.2','Super Treasure Hunt (since 2007): usually Spectraflame paint and Real Riders rubber tyres, a TH logo on the car (sometimes on the back) and often a gold symbol behind the car on the card.','Super Treasure Hunt (din 2007): de obicei vopsea Spectraflame și roți din cauciuc Real Riders, un logo TH pe mașină (uneori în spate) și adesea un simbol auriu în spatele mașinii, pe card.'),
 ('th.g.3','Check the card: year, series position and collector number must match the release (for example 82/250).','Verifică cardul: anul, poziția în serie și numărul de colecție trebuie să se potrivească cu lansarea (de exemplu 82/250).'),
 ('th.g.4','Shiny paint or rubber tyres alone do not prove a Super. Wheels can be swapped and cars can be repainted or customised.','Vopseaua lucioasă sau roțile din cauciuc nu dovedesc singure un Super. Roțile se pot schimba, iar mașinile pot fi revopsite sau modificate.'),
 ('th.g.5','Older Treasure Hunts follow the rules of their own year; a 1998 car cannot be a Super. Look the year up before deciding.','Treasure Hunt-urile mai vechi respectă regulile anului lor; o mașină din 1998 nu poate fi Super. Caută anul înainte să decizi.'),
 ('th.g.6','If unsure, photograph the base, sides, wheels and packaging and compare with a reliable reference before paying a high price.','Dacă nu ești sigur, fotografiază baza, laturile, roțile și ambalajul și compară cu o sursă de încredere înainte să plătești mult.'),
 ('th.src','Summary of public collector guides. Details can differ by year, so always confirm online.','Rezumat după ghiduri publice pentru colecționari. Detaliile diferă de la an la an, deci confirmă mereu online.')]: a(k,e,r)
for k,e,r in [('f.typeAuto','Automatic (from series)','Automat (după serie)'),('bk.remindNever','You have {n} cars saved only on this phone and no backup yet.','Ai {n} mașini salvate doar pe acest telefon și nicio copie de siguranță.'),('bk.remindOld','Your last backup was {d} days ago.','Ultima copie de siguranță a fost acum {d} zile.'),('bk.now','Back up now','Fă copie acum'),('bk.later','Later','Mai târziu'),('chk.recent','Recently checked','Verificate recent'),('chk.recentClear','Clear','Șterge'),('stats.dupList','Cars you own more than once','Mașini pe care le ai de mai multe ori')]: a(k,e,r)
for k,e,r in [('wish.title','Wishlist','Dorințe'),('wish.add','Add to wishlist','Adaugă la dorințe'),('wish.added','Added to wishlist','Adăugat la dorințe'),('wish.in','In your wishlist','În dorințele tale'),('wish.remove','Remove from wishlist','Scoate din dorințe'),('col.refresh','Show other suggestions','Arată alte sugestii')]: a(k,e,r)
for k,e,r in [
('add.s1','Step 1 · Find the car','Pasul 1 · Caută mașina'),
('add.s2','Step 2 · Pick the exact version','Pasul 2 · Alege versiunea exactă'),
('add.s3','Last step · Colour and details','Ultimul pas · Culoare și detalii'),
('add.nf.title','“{q}” is not in the database','„{q}” nu e în baza de date'),
('add.nf.why','The database only holds the regular Hot Wheels lists from the wiki. Premium, Car Culture, multipacks and very new cars can be missing. You can still add it by hand, and the app remembers its code.','Baza de date are doar listele obișnuite Hot Wheels de pe wiki. Premium, Car Culture, multipack-urile și mașinile foarte noi pot lipsi. O poți adăuga oricum manual, iar aplicația îi ține minte codul.'),
('add.nf.btnCode','Add it manually with code {c}','Adaug-o manual cu codul {c}'),
('add.nf.btn','Add it manually','Adaug-o manual'),
('add.cantFind','Cannot find it?','Nu o găsești?'),
('add.cantFindText','Add it by hand: name, code and colour are enough.','Adaug-o manual: ajung numele, codul și culoarea.'),
('add.sugg','Known model with this name. Tap it to link your car to it:','Model cunoscut cu acest nume. Apasă ca să legi mașina ta de el:'),
('add.moreSum','More details (optional): series, year, country, type, place, note','Mai multe detalii (opțional): serie, an, țară, tip, loc, notă'),
('cmp.pickVariantHelp','Each row is one version: year · series, colour hint, toy code. Tap one, or leave none selected to compare the model in general.','Fiecare rând e o versiune: an · serie, culoarea din wiki, codul jucăriei. Apasă una sau nu alege nimic ca să compari modelul în general.'),
]: a(k,e,r)
for k,e,r in [
('mine.title','Added by hand ({n})','Adăugate de mine manual ({n})'),
('mine.help','These cars are not in the database (or not in that exact version). The list helps you see what is missing, and you can export it.','Aceste mașini nu sunt în baza de date (sau nu în versiunea exactă). Lista te ajută să vezi ce lipsește și o poți exporta.'),
('mine.export','Export the list (CSV)','Exportă lista (CSV)'),
('mine.saved','List exported','Lista a fost exportată'),
]: a(k,e,r)
for k,e,r in [
('set.version','App version','Versiunea aplicației'),
('ver.check','Check for updates','Verifică actualizări'),
('ver.apply','Update now','Actualizează acum'),
('ver.clean','Clean reload','Reîncărcare curată'),
('ver.checking','Checking…','Verific…'),
('ver.waiting','A new version is ready on this phone.','O versiune nouă e pregătită pe acest telefon.'),
('ver.r.current','You have the latest version.','Ai ultima versiune.'),
('ver.r.applying','Updating… the app will reload.','Actualizez… aplicația se va reîncărca.'),
('ver.r.offline','No internet connection, cannot check now.','Nu e internet, nu pot verifica acum.'),
('ver.r.unsupported','This browser manages updates by itself (no offline mode here).','Acest browser își gestionează singur actualizările (aici nu există mod offline).'),
('ver.help','The number grows with every change. If the app stays on an old version, use “Clean reload”: it reloads the app files and keeps your cars and the database.','Numărul crește la fiecare modificare. Dacă aplicația rămâne pe o versiune veche, folosește „Reîncărcare curată”: reîncarcă fișierele aplicației și păstrează mașinile și baza de date.'),
]: a(k,e,r)
a('f.alt','Paint run','Versiune de vopsire')
for k,e,r in [
('add.ocrGot','Read from the photo','Citit din poză'),
('add.ocrBtn','Add it manually with these details','Adaug-o manual cu aceste date'),
('add.ocrRead','Read from the card (may be wrong, check it):','Citit din poză (poate fi greșit, verifică):'),
('news.title',"What's new",'Ce e nou'),
('news.ok','Got it','Am înțeles'),
]: a(k,e,r)
a('update.available','Update available','Actualizare disponibilă'); a('update.reload','Reload','Reîncarcă')
for k,e,r in [
('vp.title','Which version is it?','Ce versiune este?'),
('vp.colours','Colours that exist for this car','Culorile în care există mașina'),
('vp.all','{n} versions in the database. Pick a colour to narrow them down.','{n} versiuni în baza de date. Alege o culoare ca să rămână mai puține.'),
('vp.inColour','{n} × {c}. If there are several, compare the graphics and wheels.','{n} × {c}. Dacă sunt mai multe, compară desenele și roțile.'),
('vp.more','+{n} more versions','+{n} versiuni în plus'),
('vp.stock','Other colour (not in the list)','Altă culoare (nu e în listă)'),
('vp.unknown','unknown','necunoscut'),
('vp.likely','likely','probabil'),
('vp.batch','Batch {b}: made in {y}.','Lotul {b}: fabricată în {y}.'),
('vp.made','Made in {c}.','Fabricată în {c}.'),
('add.cardOrBase','If you read {c} on the box, it is the version marked below. If you read it under the car, it can be any of them: pick yours.','Dacă ai citit {c} pe cutie, e versiunea marcată mai jos. Dacă l-ai citit sub mașină, poate fi oricare: alege-o pe a ta.'),
('near.title','Did you mean one of these codes?','Ai vrut să scrii unul dintre codurile astea?'),
('near.help','The code you typed is not in the database, but these are one easy mistake away.','Codul scris nu e în baza de date, dar acestea diferă printr-o confuzie ușoară.'),
('ocr.which','Which car is it?','Care mașină este?'),
('ocr.whichHelp','The photo fits several cars. Pick the one in your hand.','Poza se potrivește cu mai multe mașini. Alege-o pe cea din mână.'),
('v.group.owned','You own {n} of the {m} cars that carry this code.','Ai {n} din cele {m} mașini cu acest cod.'),
('v.group.none','You own none of the {m} cars that carry this code.','Nu ai niciuna dintre cele {m} mașini cu acest cod.'),
('v.group.which','Which one is in your hand?','Care e cea din mână?'),
('v.group.more','+{n} more. Type the name to find it.','+{n} în plus. Scrie numele ca s-o găsești.'),
('v.amber.otherLine','You own this colour, but from another line (for example mainline and premium).','Ai culoarea asta, dar din altă linie (de exemplu mainline și premium).'),
('v.amber.otherDeco','You own this colour, but with other graphics.','Ai culoarea asta, dar cu alt desen.'),
('v.amber.decoUnknown','You own this colour. The graphics of yours are not recorded, so compare them.','Ai culoarea asta. Desenul de pe a ta nu e salvat, deci compară-le.'),
('v.amber.pickVersion','You own this colour, and it exists with several graphics. Pick the version below.','Ai culoarea asta, iar ea există cu mai multe desene. Alege versiunea mai jos.'),
('add.colourFromDb','Filled in from the version you picked. Change it if yours is different.','Completată din versiunea aleasă. Schimb-o dacă a ta e diferită.'),
]: a(k,e,r)
en={k:e for k,e,_ in K}; ro={k:r for k,_,r in K}
for n,d in (('en',en),('ro',ro)): json.dump(d,open(f'src/locales/{n}.json','w'),ensure_ascii=False,indent=1)
print(len(K))
