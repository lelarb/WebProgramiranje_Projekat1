
# IPI Akademija – Student Fun Zone (Web programiranje, Projekat 1)

Web stranica IPI Akademije sa sekcijom **Student Fun Zone** koja sadrži šest aplikacija: Bingo, Kviz, Whiteboard, Visionboard, Kanban i Akvarijum. Sve aplikacije otvaraju se unutar iste stranice, tako da zaglavlje i meni ostaju na mjestu. Korištene tehnologije: čisti **HTML, CSS i JavaScript**. Za izvoz u PNG i PDF koriste se biblioteke html2canvas, jsPDF i html2pdf.js.

## Pokretanje (setup)

1. Preuzeti ili klonirati repozitorij:

   ```bash
   git clone https://github.com/lelarb/WebProgramiranje_Projekat1.git
   ```

2. Otvoriti projekat u Visual Studio Codeu i pokrenuti `pocetna.html` pomoću ekstenzije **Live Server**.
3. Projekat koristiti u pregledniku Chrome, Edge ili Firefox.
4. Za dugmad **Snimi kao PNG / PDF** potrebna je internet konekcija jer se biblioteke učitavaju putem CDN-a.

## Meni i "framework" stranice

- Glavni meni nalazi se na svim stranicama, a **Student Fun Zone** ima padajući podmeni sa šest aplikacija.
- Sve aplikacije otvaraju se unutar stranice `StudentFunZone.html` pomoću iframe-a, bez otvaranja zasebnih prozora ili stranica.
- Odabirom aplikacije prikazuje se njen sadržaj ispod naslova Student Fun Zone, a opcija „Sve aplikacije“ vraća na pregled svih aplikacija.
- Paleta boja zasnovana je na plavim tonovima koji odgovaraju logu IPI Akademije, uz zlatne, tirkizne i ljubičaste detalje.
- Svaka aplikacija ima svoju prepoznatljivu boju definisanu u CSS-u.
- Zaglavlje sadrži logo Akademije i ikone društvenih mreža (Instagram, Facebook, LinkedIn i YouTube).
- Početna stranica sadrži fotografiju zgrade Akademije i uvodni sadržaj.
- Stranica je prilagođena računarima, tabletima i mobilnim uređajima, a na manjim ekranima meni prelazi u hamburger meni.

## Opis funkcija

### Zajedničko za Whiteboard, Visionboard, Kanban i Akvarijum

- **Snimi kao PNG** – preuzima sliku sadržaja aplikacije.
- **Snimi kao PDF** – preuzima sadržaj u PDF formatu.
- **Pošalji mailom** – otvara pop-up prozor s poljem za unos e-mail adrese i dugmadima **Pošalji** i **Poništi**. Nakon provjere adrese otvara se program za e-poštu pomoću `mailto:` metode. Slika se ne dodaje automatski kao prilog, već je potrebno prethodno preuzeti i ručno priložiti uz poruku.

### Whiteboard

- Digitalna ploča za crtanje pomoću miša ili prsta na ekranu osjetljivom na dodir.
- Izbor boje i debljine četke.
- Gumica za brisanje i opcija za brisanje cijele ploče.
- Mogućnost preuzimanja crteža u PNG i PDF formatu.
- Opcija slanja crteža putem e-maila.

### Visionboard

- Plutana ploča za organizovanje ideja i inspiracije.
- Dodavanje post-it bilješki, slika i citata.
- Elementi se mogu slobodno premještati mišem (drag and drop).
- Brisanje elemenata klikom na pribadaču.
- Automatsko čuvanje sadržaja pomoću localStorage-a.
- Mogućnost preuzimanja ploče u PDF formatu, čišćenja sadržaja i slanja putem e-maila.

### Kanban

- Tri kolone: **To Do**, **In Progress** i **Done**.
- Dodavanje novih zadataka putem pop-up prozora.
- Premještanje zadataka između kolona pomoću drag and drop funkcionalnosti.
- Svaka kolona prikazuje broj zadataka koji se u njoj nalaze.
- Automatsko čuvanje zadataka pomoću localStorage-a.
- Dugmad za preuzimanje u PNG i PDF formatu, slanje putem e-maila i čišćenje ploče.

### Akvarijum

- **8 vrsta riba:** prugasta, tropska, zlatna, crvena pirana, ajkulica, zelena napuhača, kamenjarka i udičarka.
- **8 dekoracija:** ružičasti dvorac, škrinja s blagom, potopljeni brod, morska trava, koralj, morska zvijezda, školjka i kamenčići.
- Pješčano dno na koje se postavljaju dekoracije.
- Dodavanje i premještanje riba i dekoracija pomoću miša (drag and drop).
- Postavljen je maksimalan dozvoljeni broj za pojedine vrste riba i dekoracija.
- Promjena boje vode i podešavanje jačine osvjetljenja.
- Mogućnost potpunog gašenja i ponovnog uključivanja svjetla.
- **Bonus funkcije:**
- **Zone staništa** – svaka vrsta ribe pripada određenoj zoni (površina, sredina ili dno). Ako se riba premjesti u pogrešnu zonu, automatski se vraća u svoje stanište.
- **Animacija plivanja** – ribe se neprestano kreću i mijenjaju smjer.
- **Mjehurići** – pojavljuju se unutar akvarijuma.
- **Hranjenje riba** – dostupne su tri vrste hrane: pahuljice, račići i biljna hrana.
- **Gladovanje riba** – ribe postaju gladne ako se ne nahrane 30 sekundi.
- **Održavanje akvarijuma** – voda se vremenom prlja i potrebno ju je povremeno očistiti.
- **Čuvanje akvarijuma** – ribe, dekoracije i podešavanja automatski se čuvaju pomoću localStorage-a.

## Način korištenja

1. Otvoriti `pocetna.html` pomoću Live Servera.
2. U glavnom meniju preći mišem preko **Student Fun Zone** i odabrati željenu aplikaciju.
3. Aplikacija se otvara unutar iste stranice, ispod naslova Student Fun Zone.
4. Za povratak na pregled svih aplikacija odabrati opciju **Sve aplikacije**.
5. U aplikacijama Whiteboard, Visionboard, Kanban i Akvarijum dostupne su opcije za preuzimanje sadržaja i slanje putem e-maila.

## Izvori resursa

- **Ribe i dekoracije** (`akvarijum/assets/`) – grafički materijali preuzeti sa online izvora-pngtree.com, uz uklanjanje pozadine i dodatnu obradu.
- **Brod, kamenčići i zdjelice s hranom** (`ship.svg`, `rock.svg`, `hrana-*.svg`) – vlastite SVG ilustracije izrađene za potrebe projekta.
- **Fotografije IPI Akademije** – službena web stranica IPI Akademije.
- **Logo IPI Akademije** – materijali sa laboratorijskih vježbi / IPI Akademija.
- **Slike za Visionboard** (`visionboard/slike/`) – online grafički materijali.
- **Ikone društvenih mreža i aplikacija** – SVG ikone izrađene za potrebe projekta.
- **html2canvas** – [https://html2canvas.hertzen.com](https://html2canvas.hertzen.com) (MIT licenca).
- **jsPDF** – [https://github.com/parallax/jsPDF](https://github.com/parallax/jsPDF) (MIT licenca).
- **html2pdf.js** – [https://github.com/eKoopmans/html2pdf.js](https://github.com/eKoopmans/html2pdf.js) (MIT licenca).
- Biblioteke se učitavaju putem CDN-a.
