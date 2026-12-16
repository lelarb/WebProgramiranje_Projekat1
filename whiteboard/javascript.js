// ====== Prikupi sve DOM elemente ======
const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

const colorPicker = document.getElementById("colorPicker");
const brushSize = document.getElementById("brushSize");
const clearBtn = document.getElementById("clearBtn");
const saveBtn = document.getElementById("saveBtn");
const eraserBtn = document.getElementById("eraserBtn");

// ====== Bijela pozadina (da PNG/PDF ne budu providni) ======
function fillWhite() {
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}
fillWhite();

// ====== Pocetne postavke ======
let drawing = false;
let currentColor = colorPicker.value;
let isErasing = false;

// ====== Funkcije crtanja ======
function startDraw(e) {
  drawing = true;
  draw(e);
}

function endDraw() {
  drawing = false;
  ctx.beginPath();
}

function draw(e) {
  if (!drawing) return;

  const rect = canvas.getBoundingClientRect();

  // Prilagodite polozaj misa velicini ploce
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;

  const x = (clientX - rect.left) * scaleX;
  const y = (clientY - rect.top) * scaleY;

  ctx.lineWidth = isErasing ? brushSize.value * 3 : brushSize.value;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = isErasing ? "#FFFFFF" : currentColor;

  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y);
}

// ====== Mouse Events ======
canvas.addEventListener("mousedown", startDraw);
canvas.addEventListener("mouseup", endDraw);
canvas.addEventListener("mousemove", draw);
canvas.addEventListener("mouseleave", endDraw);

// ====== Touch Events (mobile/tablet) ======
canvas.addEventListener("touchstart", startDraw);
canvas.addEventListener("touchmove", (e) => {
  draw(e);
  e.preventDefault();
});
canvas.addEventListener("touchend", endDraw);

// ====== Toolbar Logic ======
function setColor(color) {
  currentColor = color;
  colorPicker.value = color;
  setErasing(false);
  document.querySelectorAll(".swatch").forEach(s => {
    s.classList.toggle("is-active", s.dataset.color.toLowerCase() === color.toLowerCase());
  });
}

function setErasing(on) {
  isErasing = on;
  eraserBtn.textContent = isErasing ? "✏️ Olovka" : "🧽 Gumica";
  eraserBtn.classList.toggle("is-active", isErasing);
  document.body.classList.toggle("erasing", isErasing);
}

colorPicker.addEventListener("input", () => setColor(colorPicker.value));

document.querySelectorAll(".swatch").forEach(s => {
  s.addEventListener("click", () => setColor(s.dataset.color));
});

brushSize.addEventListener("input", () => {
  document.getElementById("brushValue").textContent = brushSize.value + " px";
});

eraserBtn.addEventListener("click", () => setErasing(!isErasing));

setColor(colorPicker.value);

clearBtn.addEventListener("click", () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  fillWhite();
});


saveBtn.addEventListener("click", () => {
  const image = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.href = image;
  link.download = "moj_crtez.png";
  link.click();
});

const pdfBtn = document.getElementById("pdfBtn");
pdfBtn.addEventListener("click", () => {
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({ 
    orientation: "landscape",
    unit: "px",
    format: [canvas.width, canvas.height]
  });

  const image = canvas.toDataURL("image/png");
  pdf.addImage(image, "PNG", 0, 0, canvas.width, canvas.height);
  pdf.save("moj_whiteboard.pdf");
});

const emailModal = document.getElementById("emailModal");
const emailBtn = document.getElementById("emailBtn");
const recipientEmail = document.getElementById("recipientEmail");
const sendEmailBtn = document.getElementById("sendEmailBtn");
const cancelEmailBtn = document.getElementById("cancelEmailBtn");

emailBtn.addEventListener("click", () => {
  emailModal.style.display = "flex";
  recipientEmail.value = "";
  recipientEmail.focus();
});

cancelEmailBtn.addEventListener("click", () => {
  emailModal.style.display = "none";
});

sendEmailBtn.addEventListener("click", () => {
  const email = recipientEmail.value.trim();
  if (!recipientEmail.checkValidity()) {
    recipientEmail.reportValidity();
    return;
  }

    const subject = encodeURIComponent("Moj Whiteboard");
    const message = encodeURIComponent("Zdravo,\n\nŠaljem ti svoj crtež sa whiteboarda.\n\nLijep pozdrav!");
    const mailtoLink = "mailto:" + email + "?subject=" + subject + "&body=" + message;
    window.location.href = mailtoLink;
    emailModal.style.display = "none";
});

window.addEventListener("click", (e) => {
  if (e.target === emailModal) {
    emailModal.style.display = "none";
  }
});