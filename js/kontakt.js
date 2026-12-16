// =========================================================
// Kontakt forma – otvara korisnikovu e-mail aplikaciju (mailto:)
// s unaprijed popunjenim primaocem, naslovom i sadržajem.
// Stranica NE šalje mail sama – to radi korisnik iz svoje aplikacije.
// =========================================================

// DOPUNITI po potrebi: adresa na koju stižu poruke s kontakt forme
const KONTAKT_EMAIL = "info@ipi-akademija.ba";

const kontaktForma = document.getElementById("kontaktForma");
const kontaktPoruka = document.getElementById("kontaktPoruka");

function prikaziKontaktPoruku(tekst, vrsta) {
    kontaktPoruka.textContent = tekst;
    kontaktPoruka.className = "form-message " + vrsta;
    kontaktPoruka.hidden = false;
}

kontaktForma.addEventListener("submit", e => {
    e.preventDefault();

    // Ugrađena HTML validacija (required, type="email")
    if (!kontaktForma.checkValidity()) {
        kontaktForma.reportValidity();
        prikaziKontaktPoruku("Molimo popunite sva polja ispravno.", "error");
        return;
    }

    const ime = kontaktForma.ime.value.trim();
    const email = kontaktForma.email.value.trim();
    const poruka = kontaktForma.poruka.value.trim();

    if (!ime || !poruka) {
        prikaziKontaktPoruku("Ime i poruka ne smiju sadržavati samo razmake.", "error");
        return;
    }

    const naslov = "Upit s web stranice – " + ime;
    const tijelo =
        poruka +
        "\n\n---\n" +
        "Ime i prezime: " + ime + "\n" +
        "E-mail za odgovor: " + email;

    window.location.href =
        "mailto:" + KONTAKT_EMAIL +
        "?subject=" + encodeURIComponent(naslov) +
        "&body=" + encodeURIComponent(tijelo);

    // Ne tvrdimo da je poruka poslana – samo da je otvorena e-mail aplikacija.
    prikaziKontaktPoruku(
        "Otvara se vaša aplikacija za e-poštu s pripremljenom porukom. " +
        "Poruka će biti poslana tek kada je pošaljete iz te aplikacije. " +
        "Ako se ništa nije otvorilo, pišite nam direktno na " + KONTAKT_EMAIL + ".",
        "info"
    );
});
