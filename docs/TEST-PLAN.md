# Plan de testare (pe iPhone, Safari → Adaugă pe ecranul principal)

Automat (rulează în `npm test` și `npm run smoke`): chei de traducere EN/RO, parser pe fixture sintetic, verdicte dubluri, raritate, criptare, căutare, adăugare manuală, boot în jsdom.
**Nu a fost testat într-un browser real** — de aceea lista de mai jos e obligatorie înainte de a te baza pe aplicație.

## 1. Instalare și offline
1. Deschide adresa în Safari, cu internet. Așteaptă „Instalez baza de date…" până dispare.
2. Partajare → Adaugă pe ecranul principal. Deschide din iconiță.
3. Pornește Modul avion. Închide complet aplicația și redeschide-o. ✔ pornește, colecția se vede.
4. Offline: Adaugă → scrie un nume inexistent → „Nu e în listă? Adaug-o manual" → salvează. ✔ apare în colecție și în căutare.
5. Offline: Adaugă → Scanează baza (poză cu partea de jos a unei mașini). ✔ citește codul sau cere scrierea manuală, fără blocare.

## 2. Actualizare bază de date
1. Rulează Actions → Refresh database (sau așteaptă luna viitoare). Deschide aplicația online.
2. Setări → Baza de date → „Caută actualizări". ✔ progres %, apoi „Baza de date actualizată: +N lansări noi" (doar shard-urile schimbate se descarcă).
3. Repetă imediat. ✔ „Baza de date e la zi".
4. Fii offline și apasă Caută actualizări. ✔ mesaj offline, aplicația rămâne folosibilă.

## 3. Backup și restaurare
1. Setări → Copie criptată (parolă ≥ 8). Salvează fișierul în Fișiere/iCloud.
2. Setări → Șterge colecția. ✔ goală.
3. Importă fișierul, parola corectă. ✔ revin toate mașinile. Parola greșită → mesaj, nimic șters.
4. Importă un export vechi din prototip. ✔ exemplele „ex" sunt sărite, restul importate.
5. Export CSV se deschide în Numbers/Excel.

6. Importă aceeași copie într-un profil nou, apoi revino la primul. ✔ ambele au toate mașinile (înainte de 29 dec. 2026 primul rămânea gol).
7. Copia readuce și lista de dorințe, fără dubluri.

## 3b. Verificare și versiuni (faza 1)
1. Notează câte mașini ai, apoi actualizează aplicația. ✔ același număr.
2. Verifică → codul de pe baza unei mașini pe care o ai. ✔ apare mașina corectă și lista „Ce versiune este?”.
3. Alege culoarea și versiunea ta. ✔ „O AI DEJA” și toate detaliile. Alege altă versiune de aceeași culoare. ✔ „VERIFICĂ”.
4. Scrie un cod cu O în loc de 0 (ex. GRX2O). ✔ sugestii, nu verdict.
5. Un cod dintr-un pachet (ex. X6999). ✔ listă de mașini, cu ale tale primele.
6. Fotografiază 5 baze: ✔ mașina corectă sau întrebarea „Care mașină este?”. Notează unde greșește.

## 3c. Mașinile tale după o actualizare (faza 2)
1. Fă o copie de siguranță și notează câte mașini ai. Actualizează aplicația și deschide ecranul Mașini. ✔ apare „Mașinile tale și baza de date” sau nimic, dacă nu lipsea nimic. ✔ același număr de mașini.
2. Deschide 3 mașini. ✔ nume, culoare, cantitate, lot, notă și poză neschimbate; detaliile lipsă completate.
3. La „De ales”, alege o variantă la o mașină și „Păstrez ce am” la alta. ✔ nu mai întreabă de ele.
4. Setări → „Actualizează mașinile” → „Anulează ultimele modificări”. ✔ valorile revin. Apasă din nou „Actualizează mașinile”. ✔ se completează iar.
5. Verifică → un cod → o versiune → „Ceva e greșit? Corectează”. Schimbă seria. ✔ apare „corectat de tine” și rămâne după repornire. „Revino la original” o scoate.
6. Rămâi pe Verifică imediat după pornire. ✔ rezumatul nu apare peste verificare, ci abia pe ecranul Mașini.

## 3d. Poza bazei, versiuni și raritate (faza 4)
1. Verifică → „Scanează baza” cu telefonul drept deasupra, lumină din lateral, baza cât tot ecranul. ✔ mașina corectă sau întrebarea „Care mașină este?”, în cel mult 20 de secunde. Notează modelele la care greșește.
2. Fă a doua poză cât timp o citește pe prima. ✔ rămâne doar rezultatul ultimei.
3. Scrie un cod de sub mașină (ex. DJF51) și lotul ei. ✔ versiunea din anul potrivit apare prima, cu „probabil”; celelalte rămân în listă.
4. Deschide o mașină salvată greșit → „Schimbă versiunea”. ✔ culoarea, seria și anul se schimbă; cantitatea, lotul, nota și poza rămân.
5. Editează → Materialul bazei → „Bază metalică”. ✔ apare eticheta și filtrul „Bază metalică” pe ecranul Mașini.
6. Statistici și sortarea după raritate se deschid imediat. „Cum se calculează raritatea?” arată punctele și certitudinea.

## 3e. Încadrare și design (faza 5)
1. Pe fiecare pagină: ciupește cu două degete și apasă de două ori. ✔ nu se mărește. Trage stânga-dreapta. ✔ pagina nu se mișcă. Încearcă și cu o listă deschisă, și în vizualizarea grilă.
2. Mod magazin → scrie un cod. ✔ verdictul și culorile se văd fără derulare; „Adaugă” și „Dorințe” stau jos.
3. O mașină → „Toate versiunile” → „Lipsă”. ✔ lista pe ani. Apasă o versiune → „Verifică / adaugă”.
4. Serii → o serie → „Adaugă lipsurile la dorințe”. ✔ apar în Dorințe → „Vezi toate”, cu filtru pe serie.
5. Dorințele de dinainte sunt toate în listă. ✔ același număr.

## 3f. Cele două coduri
1. Setări → „Ce cod folosești?”. ✔ pornit pe „Sub mașină”.
2. Verifică → codul de sub o mașină. ✔ modelul corect, scrie că e același la toate versiunile; nu apare niciun cod de cutie.
3. Scrie lotul. ✔ versiunea din anul potrivit e prima.
4. Adaugă mașina. ✔ în pagina ei, „Cod sub mașină” e codul scris de tine.
5. Scrie un cod de pe cutie (ex. HKD29). ✔ spune că e de pe cutie și marchează versiunea lui.
6. Un cod necunoscut. ✔ îți propune codul de pe cutie; la adăugarea manuală câmpul lui e opțional.
7. Setări → „Pe cutie” / „Ambele”. ✔ codurile de pe cutii apar din nou.

## 3g. Detalii la versiuni
1. Verifică → DJF51. ✔ fiecare versiune arată numărul în serie, țara, „Decor” și „Roți”; ce lipsește din bază nu apare.
2. Uită-te la cele două portocalii. ✔ la fiecare e marcat ce are doar ea (ex. „GTA 1300 Junior”).
3. „Toate versiunile”. ✔ aceleași detalii, fără să se miște pagina stânga-dreapta.

## 3h. Treasure Hunt și seriile mici
1. Serii → „Treasure Hunt și Super, pe ani”. ✔ anul curent, 15 Super Treasure Hunt, fără dubluri.
2. Schimbă anul, apoi scrie un nume. ✔ căutarea merge în toți anii.
3. Apasă ♡ la una. ✔ apare la Dorințe; încă o apăsare o scoate. La una pe care o ai scrie ✓.
4. Mod Avion, repornește aplicația. ✔ lista merge.
5. O mașină dintr-o serie mică (ex. Neon Speeders 4/8). ✔ „Serie mică”, 20 de puncte plus vechimea.

## 4. Profile și PIN
1. Profil nou → colecție separată. Comută între profile. ✔ nu se amestecă.
2. Setează PIN, închide aplicația. ✔ cere PIN la deschidere.

## 5. Verificări vizuale
Cele 4 teme × luminos/întunecat/sistem; „Reduce motion" activat în iOS → fără animații; text mare (Dynamic Type) → fără tăieturi; rotire ecran.
