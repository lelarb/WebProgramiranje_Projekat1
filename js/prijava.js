// =========================================================
// Prijava – provjera podataka na strani klijenta
//
// VAŽNO: Ovaj projekat nema server ni bazu studenata.
// Stvarna prijava zahtijeva server (npr. PHP/Node.js) i bazu podataka
// u kojoj se čuvaju studenti i heširane lozinke, te provjeru preko
// HTTPS zahtjeva. Lista ispod služi SAMO za demonstraciju poruka
// i jasno je označena kao demo na samoj stranici.
// =========================================================

// DEMO podaci – zamijeniti pozivom prema serveru kada bude dostupan.
const DEMO_KORISNICI = [
    { korisnickoIme: "student.demo",  lozinka: "Demo2026", upisan: true },
    { korisnickoIme: "kandidat.demo", lozinka: "Demo2026", upisan: false }
];

const prijavaForma = document.getElementById("prijavaForma");
const prijavaPoruka = document.getElementById("prijavaPoruka");
const polje = {
    korisnik: document.getElementById("username"),
    lozinka: document.getElementById("password")
};

function prikaziPoruku(tekst, vrsta) {
    prijavaPoruka.textContent = tekst;
    prijavaPoruka.className = "form-message " + vrsta;
    prijavaPoruka.hidden = false;
}

function oznaciPolja(neispravna) {
    Object.values(polje).forEach(p => {
        p.classList.toggle("invalid", neispravna.includes(p));
        p.setAttribute("aria-invalid", neispravna.includes(p) ? "true" : "false");
    });
}

// Format: 3–30 znakova, slova, brojevi, tačka, crtica ili donja crta
const formatKorisnika = /^[a-zA-Z0-9._-]{3,30}$/;

prijavaForma.addEventListener("submit", e => {
    e.preventDefault();

    const korisnickoIme = polje.korisnik.value.trim();
    const lozinka = polje.lozinka.value;

    // 1) Prazna polja
    const prazna = [];
    if (!korisnickoIme) prazna.push(polje.korisnik);
    if (!lozinka) prazna.push(polje.lozinka);
    if (prazna.length) {
        oznaciPolja(prazna);
        prikaziPoruku("Molimo unesite korisničko ime i lozinku.", "error");
        prazna[0].focus();
        return;
    }

    // 2) Neispravan format
    if (!formatKorisnika.test(korisnickoIme) || lozinka.length < 6) {
        oznaciPolja([polje.korisnik, polje.lozinka]);
        prikaziPoruku("Uneseni podaci nisu ispravni. Provjerite korisničko ime i lozinku.", "error");
        return;
    }

    // 3) Provjera (DEMO lista – u stvarnoj aplikaciji ovo radi server)
    const korisnik = DEMO_KORISNICI.find(
        k => k.korisnickoIme.toLowerCase() === korisnickoIme.toLowerCase()
    );

    if (!korisnik || korisnik.lozinka !== lozinka) {
        oznaciPolja([polje.korisnik, polje.lozinka]);
        prikaziPoruku("Uneseni podaci nisu ispravni. Provjerite korisničko ime i lozinku.", "error");
        return;
    }

    oznaciPolja([]);

    if (!korisnik.upisan) {
        prikaziPoruku("Trenutno niste evidentirani kao student IPI Akademije. Za upis se obratite studentskoj službi.", "warning");
        return;
    }

    prikaziPoruku("Podaci su ispravni (demo provjera). Stvarna prijava u studentski sistem još nije povezana sa serverom.", "success");
});

// Ukloni oznaku greške dok korisnik ispravlja unos
Object.values(polje).forEach(p => {
    p.addEventListener("input", () => p.classList.remove("invalid"));
});
