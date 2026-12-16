
const tank = document.getElementById("tank");
const tankItems = document.getElementById("tankItems");
const inventoryList = document.getElementById("inventoryList");
const inventoryHint = document.getElementById("inventoryHint");
const fishTab = document.getElementById("fishTab");
const decorTab = document.getElementById("decorTab");
const tankEmpty = document.getElementById("tankEmpty");

const fishTypes = [
    { id: "prugasta", name: "Prugasta ribica", max: 4, zone: "Površina", image: "riba-prugasta.png" },
    { id: "tropska", name: "Tropska ribica", max: 4, zone: "Površina", image: "riba-tropska.png" },
    { id: "zlatna", name: "Zlatna ribica", max: 3, zone: "Sredina", image: "riba-zlatna.png" },
    { id: "pirana", name: "Crvena pirana", max: 3, zone: "Sredina", image: "riba-pirana.png" },
    { id: "ajkulica", name: "Ajkulica", max: 1, zone: "Sredina", image: "riba-ajkulica.png" },
    { id: "napuhaca", name: "Zelena napuhača", max: 3, zone: "Dno", image: "riba-napuhaca.png" },
    { id: "kamenjarka", name: "Kamenjarka", max: 3, zone: "Dno", image: "riba-kamenjarka.png" },
    { id: "udicarka", name: "Udičarka", max: 2, zone: "Dno", image: "riba-udicarka.png" }
];

const decorTypes = [
    { id: "castle", name: "Ružičasti dvorac", max: 1, image: "dvorac.png" },
    { id: "chest", name: "Škrinja s blagom", max: 2, image: "skrinja.png" },
    { id: "ship", name: "Potopljeni brod", max: 1, image: "ship.svg" },
    { id: "plant", name: "Morska trava", max: 6, image: "trava.png" },
    { id: "coral", name: "Koralj", max: 4, image: "koralj.png" },
    { id: "starfish", name: "Morska zvijezda", max: 5, image: "zvjezdaca.png" },
    { id: "shell", name: "Školjka", max: 5, image: "skoljka.png" },
    { id: "rock", name: "Kamenčići", max: 5, image: "rock.svg" }
];

const STORAGE_KEY = "mojAkvarijum_v2";


const zoneRanges = {
    "Površina": [10, 28],
    "Sredina": [40, 60],
    "Dno": [70, 77]
};

function randomInZone(zone) {
    const [min, max] = zoneRanges[zone] || zoneRanges["Sredina"];
    return min + Math.random() * (max - min);
}

function zoneFromY(y) {
    return y < 33.33 ? "Površina" : y > 66.66 ? "Dno" : "Sredina";
}

let currentTab = "fish";
let selectedId = null;
let items = [];
let cleanliness = 100;
let mood = "happy";

let lastFed = Date.now();
let lightOn = true;
let lightLevel = 90;
let waterColor = "#39b8d4";
let itemCounter = 0;

let selectedFood = "flakes";
let lastFeedLabel = "Ribice čekaju svoj obrok.";
let lastFrame = 0;
let dirtyTick = 0;
let isCapturing = false;

const imagePath = file => "assets/" + file;
const fishById = id => fishTypes.find(x => x.id === id);
const decorById = id => decorTypes.find(x => x.id === id);

function countType(id) {
    return items.filter(x => x.typeId === id).length;
}

// PRIKAZ INVENTARA

function renderInventory() {
    const types = currentTab === "fish" ? fishTypes : decorTypes;

    inventoryList.innerHTML = "";

    inventoryHint.textContent = currentTab === "fish"
        ? "Odaberi ribicu i dodaj je u akvarijum. Svaka vrsta ima svoj maksimum."
        : "Izaberi ukras. Dekoracije se postavljaju na pijesak i mogu se premještati.";

    types.forEach(type => {
        const count = countType(type.id);
        const disabled = count >= type.max;

        const card = document.createElement("button");

        card.type = "button";
        card.className = "inventory-card" + (currentTab === "decor" ? " decor-card" : "");
        card.disabled = disabled;

        card.innerHTML = `
            <img src="${imagePath(type.image)}" alt="">
            <span class="inventory-name">${type.name}</span>
            ${type.zone ? `<span class="inventory-zone">Zona: ${type.zone}</span>` : ""}
            <span class="inventory-count">
                ${count} / ${type.max}${disabled ? " · Maksimum" : ""}
            </span>
        `;

        card.addEventListener("click", () => addItem(type, currentTab));

        inventoryList.appendChild(card);
    });
}

// DODAVANJE RIBICA I DEKORACIJA

function addItem(type, category) {
    if (countType(type.id) >= type.max) {
        showMessage("Dostigli ste maksimalan broj: " + type.name + ".");
        return;
    }

    itemCounter++;

    const startY = category === "fish" ? randomInZone(type.zone) : 87;

    const item = {
        id: "item-" + itemCounter,
        typeId: type.id,
        name: type.name,
        category,
        image: type.image,
        x: category === "decor" ? 20 + Math.random() * 60 : 15 + Math.random() * 70,
        y: startY,
        vx: category === "fish" ? (Math.random() > 0.5 ? 1 : -1) : 0,
        phase: Math.random() * Math.PI * 2,
        baseY: startY,
        zone: category === "fish" ? type.zone : "Dno",
        dragging: false
    };

    items.push(item);

    renderItems();
    renderInventory();
    updateStatus();
    saveState();

    showMessage(type.name + " je dodan/a u akvarijum.");
}

// PRIKAZ ELEMENATA U AKVARIJU

function renderItems() {
    tankItems.innerHTML = "";
    tank.classList.toggle("has-items", items.length > 0);

    items.forEach(item => {
        const el = document.createElement("div");

        el.className = `tank-item ${item.category} item-${item.typeId}`;
        el.dataset.id = item.id;
        el.style.left = item.x + "%";
        el.style.top = item.y + "%";

        if (item.vx < 0) {
            el.classList.add("facing-left");
        }

        const img = document.createElement("img");

        img.src = imagePath(
            item.image ||
            ((item.category === "fish" ? fishById(item.typeId) : decorById(item.typeId)) || {}).image || ""
        );

        img.alt = item.name;
        el.appendChild(img);

        if (item.category === "fish") {
            const tag = document.createElement("small");

            tag.className = "fish-name";
            tag.textContent = item.name;

            el.appendChild(tag);
        }

        const remove = document.createElement("button");

        remove.className = "item-delete";
        remove.type = "button";
        remove.textContent = "×";
        remove.title = "Ukloni element";

        remove.addEventListener("pointerdown", e => e.stopPropagation());

        remove.addEventListener("click", e => {
            e.stopPropagation();
            deleteItem(item.id);
        });

        el.appendChild(remove);

        el.addEventListener("click", e => e.stopPropagation());

        makeDraggable(el, item);

        tankItems.appendChild(el);
        item.element = el;
    });

    updateSelectedStyles();
}

function updateSelectedStyles() {
    document.querySelectorAll(".tank-item").forEach(el => {
        el.classList.toggle("selected", el.dataset.id === selectedId);
    });
}

// POVLAČENJE I PREMJEŠTANJE ELEMENATA

function makeDraggable(el, item) {
   
    el.addEventListener("pointerdown", e => {
        if (e.target.classList.contains("item-delete")) return;
        if (e.button !== 0) return;

        item.dragging = true;
        el.setPointerCapture(e.pointerId);

        selectedId = item.id;
        updateSelectedStyles();

        e.preventDefault();
    });

    el.addEventListener("pointermove", e => {
        if (!item.dragging) return;

        const r = tank.getBoundingClientRect();

        const x = ((e.clientX - r.left) / r.width) * 100;
        const y = ((e.clientY - r.top) / r.height) * 100;

        item.x = Math.max(5, Math.min(95, x));

        if (item.category === "decor") {
            const sand = tank.querySelector(".sand");
            const sandRect = sand.getBoundingClientRect();
            const sandTop = ((sandRect.top - r.top) / r.height) * 100;

            item.y = Math.max(sandTop + 2, Math.min(99, y));
        } else {
            item.y = Math.max(8, Math.min(78, y));
            item.baseY = item.y;
            item.targetY = null;
        }

        el.style.left = item.x + "%";
        el.style.top = item.y + "%";
    });

    function stopDragging() {
        if (!item.dragging) return;

        item.dragging = false;

        if (item.category === "fish") {
            const type = fishById(item.typeId);
            const home = type ? type.zone : item.zone;

            // Riba koja je spuštena izvan svoje zone otpliva nazad.
            if (zoneFromY(item.y) !== home) {
                item.targetY = randomInZone(home);
                showMessage(`${item.name} živi u zoni „${home}" – vraća se kući! 🐟`);
            }

            item.zone = home;
        }

        saveState();
    }

    el.addEventListener("pointerup", stopDragging);
    el.addEventListener("pointercancel", stopDragging);
}

tank.addEventListener("click", () => {
    if (selectedId !== null) {
        selectedId = null;
        updateSelectedStyles();
    }
});

// BRISANJE ELEMENATA

function deleteItem(id) {
    items = items.filter(x => x.id !== id);

    if (selectedId === id) {
        selectedId = null;
    }

    renderItems();
    renderInventory();
    updateStatus();
    saveState();

    showMessage("Element je uklonjen iz akvarijuma.");
}

function showMessage(msg) {
    document.getElementById("tankMessage").textContent = msg;
}

// AŽURIRANJE STATUSA

function updateStatus() {
    const fishCount = items.filter(x => x.category === "fish").length;
    const decorCount = items.filter(x => x.category === "decor").length;

    document.getElementById("tankSummary").textContent =
        `Ribice: ${fishCount} · Dekoracije: ${decorCount}`;

    document.getElementById("fishCount").textContent = fishCount;

    document.getElementById("cleanValue").textContent =
        Math.round(cleanliness) + "%";

    const meter = document.getElementById("cleanMeter");

    meter.style.width = cleanliness + "%";

    meter.style.background = cleanliness < 35
        ? "#d45f70"
        : cleanliness < 70
            ? "#d5a34d"
            : "#50ad88";

    document.getElementById("cleanText").textContent =
        cleanliness >= 70
            ? "Voda je bistra."
            : cleanliness >= 35
                ? "Voda je pomalo zamućena."
                : "Vrijeme je za čišćenje!";

    document.getElementById("moodLabel").textContent =
        mood === "happy" ? "Sretne 😊" : "Glad­ne 😟";

    document.getElementById("moodText").textContent =
        mood === "happy"
            ? "Ribice uživaju u svom domu."
            : "Ribice su gladne. Vrijeme je za hranu!";

    document.getElementById("moodFace").textContent =
        mood === "happy" ? "😊" : "😟";

    document.getElementById("feedStatus").textContent =
        mood === "happy" ? lastFeedLabel : "Ribice čekaju svoj obrok.";
}

// PROMJENA TABOVA

fishTab.addEventListener("click", () => setTab("fish"));
decorTab.addEventListener("click", () => setTab("decor"));

function setTab(tab) {
    currentTab = tab;

    fishTab.classList.toggle("active", tab === "fish");
    decorTab.classList.toggle("active", tab === "decor");

    renderInventory();
}

// BOJA VODE I OSVJETLJENJE

document.getElementById("waterColor").addEventListener("input", e => {
    waterColor = e.target.value;

    document.getElementById("waterOverlay").style.background = waterColor;

    saveState();
});

document.getElementById("lightLevel").addEventListener("input", e => {
    lightLevel = Number(e.target.value);

    document.getElementById("lightValue").textContent = lightLevel + "%";

    updateLight();
    saveState();
});

document.getElementById("lightToggle").addEventListener("click", () => {
    lightOn = !lightOn;

    document.getElementById("lightToggle").textContent =
        lightOn ? "☀ Ugasi svjetlo" : "☾ Upali svjetlo";

    updateLight();
    saveState();
});

function updateLight() {
    const alpha = lightOn
        ? (1 - lightLevel / 100) * 0.35
        : 0.58;

    document.getElementById("lightShade").style.background =
        `rgba(7,36,54,${alpha})`;
}

// ODABIR HRANE

document.querySelectorAll(".food-option").forEach(btn => {
    btn.addEventListener("click", () => {
        selectedFood = btn.dataset.food;

        document.querySelectorAll(".food-option").forEach(b => {
            b.classList.toggle("selected", b === btn);
        });
    });
});

const foodNames = {
    flakes: "riblje pahuljice",
    shrimp: "sušene račiće",
    plant: "biljnu hranu"
};

// HRANJENJE RIBICA

document.getElementById("feedFish").addEventListener("click", () => {
    if (!items.some(x => x.category === "fish")) {
        showMessage("Prvo dodaj barem jednu ribicu.");
        return;
    }

    lastFed = Date.now();
    mood = "happy";

    lastFeedLabel = "Nahranjene: " + foodNames[selectedFood] + ".";

    cleanliness = Math.max(0, cleanliness - 1);

    updateStatus();
    dropFood();

    items.filter(x => x.category === "fish").forEach(x => {
        x.speedBoost = 2.8;
    });

    showMessage("Hrana je ubačena u vodu – ribice plivaju prema obroku! 🐟");

    saveState();
});

function dropFood() {
    const layer = document.getElementById("bubbles");

    for (let i = 0; i < 12; i++) {
        const pellet = document.createElement("span");

        pellet.className = "feed-pellet";
        pellet.style.left = (35 + Math.random() * 30) + "%";
        pellet.style.animationDelay = (Math.random() * 0.7) + "s";

        if (selectedFood === "shrimp") {
            pellet.style.background = "#f28b68";
        }

        if (selectedFood === "plant") {
            pellet.style.background = "#6dbb65";
        }

        layer.appendChild(pellet);

        setTimeout(() => pellet.remove(), 3300);
    }
}

// ČIŠĆENJE AKVARIJA

document.getElementById("cleanTank").addEventListener("click", () => {
    cleanliness = 100;

    updateStatus();

    showMessage("Akvarijum je očišćen. Voda je ponovo bistra! ✨");

    saveState();
});

// PRAŽNJENJE AKVARIJA

document.getElementById("resetTank").addEventListener("click", () => {
    if (!confirm("Želiš li isprazniti akvarijum i ukloniti sve elemente?")) {
        return;
    }

    items = [];
    selectedId = null;
    cleanliness = 100;
    mood = "happy";

    renderItems();
    renderInventory();
    updateStatus();
    saveState();

    showMessage("Akvarijum je ispražnjen.");
});

// ANIMACIJA PLIVANJA RIBICA

function animateFish(time) {
    if (isCapturing) {
        requestAnimationFrame(animateFish);
        return;
    }

    const dt = lastFrame ? Math.min(40, time - lastFrame) : 16;

    lastFrame = time;

    items.forEach(item => {
        if (item.category !== "fish" || item.dragging) return;

        item.x += item.vx * (dt / 1000) * (item.speedBoost ? 13 : 6);

        if (item.x > 94) {
            item.x = 94;
            item.vx = -Math.abs(item.vx);
        }

        if (item.x < 6) {
            item.x = 6;
            item.vx = Math.abs(item.vx);
        }

        // Povratak u vlastitu zonu staništa
        if (item.targetY != null) {
            const diff = item.targetY - item.baseY;
            item.baseY += Math.sign(diff) * Math.min(Math.abs(diff), (dt / 1000) * 18);

            if (Math.abs(diff) < 0.3) {
                item.targetY = null;
            }
        }

        item.phase += (dt / 1000) * 1.2;

        item.y = Math.max(
            9,
            Math.min(77, item.baseY + Math.sin(item.phase) * 1.6)
        );

        if (item.element) {
            item.element.style.left = item.x + "%";
            item.element.style.top = item.y + "%";

            item.element.classList.toggle(
                "facing-left",
                item.vx < 0
            );
        }

        if (item.speedBoost) {
            item.speedBoost -= dt / 1000;

            if (item.speedBoost <= 0) {
                item.speedBoost = 0;
            }
        }
    });

    requestAnimationFrame(animateFish);
}

// STVARANJE MJEHURIĆA

function createAmbientBubbles() {
    const layer = document.getElementById("bubbles");

    for (let i = 0; i < 10; i++) {
        const b = document.createElement("span");

        b.className = "bubble";
        b.style.left = (5 + Math.random() * 90) + "%";
        b.style.animationDelay = (Math.random() * 6) + "s";
        b.style.animationDuration = (5 + Math.random() * 5) + "s";

        layer.appendChild(b);
    }
}

// ČUVANJE U LOCALSTORAGE

function saveState() {
    const cleanItems = items.map(({ element, ...x }) => x);

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
            items: cleanItems,
            cleanliness,
            mood,
            lastFed,
            lightOn,
            lightLevel,
            waterColor,
            itemCounter
        })
    );

    document.getElementById("storageStatus").textContent =
        "Akvarijum je automatski sačuvan.";
}

// UČITAVANJE SAČUVANOG AKVARIJA

function loadState() {
    try {
        let saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

        if (!saved) {
            const old = JSON.parse(
                localStorage.getItem("mojAkvarijum_v1") || "null"
            );

            saved = old;
        }

        if (!saved) return;

        items = Array.isArray(saved.items)
            ? saved.items
                .filter(item => (item.category === "fish" ? fishById(item.typeId) : decorById(item.typeId)))
                .map(item => {
                const type = item.category === "fish"
                    ? fishById(item.typeId)
                    : decorById(item.typeId);

                const y = item.category === "decor"
                    ? Math.max(77, Math.min(88, Number(item.y) || 87))
                    : Math.max(8, Math.min(78, Number(item.y) || 45));

                const zone = item.category === "fish" && type ? type.zone : (item.zone || "Dno");

                return {
                    ...item,
                    zone,
                    targetY: item.category === "fish" && zoneFromY(y) !== zone ? randomInZone(zone) : null,
                    y,
                    name: type.name,
                    image: type.image,
                    vx: item.vx || (Math.random() > 0.5 ? 1 : -1),
                    baseY: item.category === "fish"
                        ? Math.max(8, Math.min(78, Number(item.baseY) || y))
                        : 87,
                    phase: Math.random() * 6,
                    dragging: false
                };
            })
            : [];

        cleanliness = Number.isFinite(saved.cleanliness) ? saved.cleanliness : 100;
        mood = saved.mood || "happy";
        lastFed = saved.lastFed || Date.now();
        lightOn = saved.lightOn !== false;
        lightLevel = saved.lightLevel || 90;
        waterColor = saved.waterColor || "#39b8d4";
        itemCounter = saved.itemCounter || items.length;

        document.getElementById("waterColor").value = waterColor;

        document.getElementById("waterOverlay").style.background = waterColor;

        document.getElementById("lightLevel").value = lightLevel;
        document.getElementById("lightValue").textContent = lightLevel + "%";

        document.getElementById("lightToggle").textContent =
            lightOn ? "☀ Ugasi svjetlo" : "☾ Upali svjetlo";

        updateLight();

    } catch (e) {
        console.warn("Sačuvano stanje nije moguće učitati.", e);
    }
}

// AUTOMATSKO AŽURIRANJE AKVARIJA

function gameTick() {
    const fishCount = items.filter(x => x.category === "fish").length;

    if (fishCount && Date.now() - lastFed > 30000) {
        mood = "hungry";
    }

    dirtyTick++;

    if (dirtyTick >= 15) {
        dirtyTick = 0;

        if (fishCount) {
            cleanliness = Math.max(
                0,
                cleanliness - Math.max(1, Math.ceil(fishCount / 3))
            );
        }
    }

    updateStatus();
    saveState();
}

// PRIPREMA AKVARIJA ZA PNG I PDF IZVOZ

async function captureTank() {
    if (typeof html2canvas === "undefined") {
        alert("Biblioteka za snimanje nije učitana. Provjeri internet vezu.");
        return null;
    }

    try {
        isCapturing = true;

        const images = Array.from(tank.querySelectorAll("img"));

        await Promise.all(
            images.map(async img => {
                if (!img.complete) {
                    await new Promise(resolve => {
                        img.addEventListener("load", resolve, { once: true });
                        img.addEventListener("error", resolve, { once: true });
                    });
                }

                if (typeof img.decode === "function") {
                    try {
                        await img.decode();
                    } catch (error) {
                        console.warn("Dekodiranje slike nije uspjelo:", img.src);
                    }
                }
            })
        );

        await new Promise(resolve => {
            requestAnimationFrame(() => {
                requestAnimationFrame(resolve);
            });
        });

        const canvas = await html2canvas(tank, {
            scale: 2,
            useCORS: true,
            allowTaint: false,
            backgroundColor: null,
            logging: false,
            imageTimeout: 15000,

            onclone: function(clonedDocument) {
                const clonedTank = clonedDocument.getElementById("tank");

                clonedTank.querySelectorAll(".tank-item").forEach(item => {
                    item.classList.remove("selected");
                });

                clonedTank.querySelectorAll(".item-delete").forEach(button => {
                    button.style.display = "none";
                });

                clonedTank.querySelectorAll(".item-plant img").forEach(img => {
                    img.style.animationPlayState = "paused";
                });
            }
        });

        return canvas;

    } finally {
        isCapturing = false;
    }
}

// SNIMANJE AKVARIJA KAO PNG

document.getElementById("savePng").addEventListener("click", async () => {
    try {
        const canvas = await captureTank();

        if (!canvas) return;

        const a = document.createElement("a");

        a.download = "moj-akvarijum.png";
        a.href = canvas.toDataURL("image/png");

        a.click();

    } catch (e) {
        console.error(e);
        alert("Greška prilikom snimanja PNG slike.");
    }
});

// SNIMANJE AKVARIJA KAO PDF

document.getElementById("savePdf").addEventListener("click", async () => {
    try {
        const canvas = await captureTank();

        if (!canvas) return;

        if (!window.jspdf) {
            alert("PDF biblioteka nije učitana.");
            return;
        }

        const { jsPDF } = window.jspdf;

        const pdf = new jsPDF({
            orientation: "landscape",
            unit: "mm",
            format: "a4"
        });

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        const margin = 10;

        const ratio = Math.min(
            (pageWidth - margin * 2) / canvas.width,
            (pageHeight - margin * 2) / canvas.height
        );

        const imageWidth = canvas.width * ratio;
        const imageHeight = canvas.height * ratio;

        const x = (pageWidth - imageWidth) / 2;
        const y = (pageHeight - imageHeight) / 2;

        const image = canvas.toDataURL("image/png");

        pdf.addImage(
            image,
            "PNG",
            x,
            y,
            imageWidth,
            imageHeight
        );

        pdf.save("moj-akvarijum.pdf");

    } catch (error) {
        console.error("Greška pri kreiranju PDF-a:", error);
        alert("Greška prilikom kreiranja PDF-a.");
    }
});

// SLANJE AKVARIJA MAILOM

const emailModal = document.getElementById("emailModal");
const recipientEmail = document.getElementById("recipientEmail");

document.getElementById("emailOpen").addEventListener("click", () => {
    emailModal.classList.add("open");
    emailModal.setAttribute("aria-hidden", "false");

    recipientEmail.value = "";
    recipientEmail.focus();
});

function closeEmail() {
    emailModal.classList.remove("open");
    emailModal.setAttribute("aria-hidden", "true");
}

document.getElementById("emailCancel").addEventListener("click", closeEmail);

document.getElementById("sendEmail").addEventListener("click", () => {
    if (!recipientEmail.checkValidity()) {
        recipientEmail.reportValidity();
        return;
    }

    const subject = encodeURIComponent("Moj akvarijum");

    const body = encodeURIComponent(
        "Zdravo,\n\nŽelim podijeliti svoj akvarijum s tobom.\n\nLijep pozdrav!"
    );

    location.href =
        `mailto:${recipientEmail.value.trim()}?subject=${subject}&body=${body}`;

    closeEmail();
});

emailModal.addEventListener("click", e => {
    if (e.target === emailModal) {
        closeEmail();
    }
});

// POKRETANJE APLIKACIJE

loadState();
renderInventory();
renderItems();
updateStatus();
createAmbientBubbles();

requestAnimationFrame(animateFish);

setInterval(gameTick, 2000);
