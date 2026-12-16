
const modal = document.getElementById("taskModal");
const taskInput = document.getElementById("taskInput");
const clearModal = document.getElementById("clearModal");
const board = document.querySelector(".board");

const STORAGE_KEY = "kanbanTasks";


function saveTasks() {
    const tasks = [];

    document.querySelectorAll(".column").forEach(column => {
        const status = column.dataset.status;

        column.querySelectorAll(".task").forEach(task => {
            tasks.push({
                text: task.querySelector(".task-text").textContent,
                date: task.dataset.date,
                status: status
            });
        });
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    updateCounts();
}

// Broj zadataka u zaglavlju svake kolone
function updateCounts() {
    document.querySelectorAll(".column").forEach(column => {
        column.querySelector(".count").textContent =
            column.querySelectorAll(".task").length;
    });
}


function createTask(text, date = new Date().toLocaleDateString("bs-BA")) {
    const task = document.createElement("div");
    task.classList.add("task");
    task.draggable = true;
    task.dataset.date = date;

    const taskText = document.createElement("span");
    taskText.classList.add("task-text");
    taskText.textContent = text;

    const taskDate = document.createElement("small");
    taskDate.classList.add("task-date");
    taskDate.textContent = "Kreirano: " + date;

    const deleteBtn = document.createElement("button");
    deleteBtn.classList.add("delete-task");
    deleteBtn.type = "button";
    deleteBtn.textContent = "×";
    deleteBtn.title = "Obriši zadatak";

    deleteBtn.addEventListener("click", () => {
        task.remove();
        saveTasks();
    });

    task.appendChild(taskText);
    task.appendChild(taskDate);
    task.appendChild(deleteBtn);

    task.addEventListener("dragstart", () => {
        task.classList.add("dragging");
    });

    task.addEventListener("dragend", () => {
        task.classList.remove("dragging");
        document.querySelectorAll(".drag-over").forEach(l => l.classList.remove("drag-over"));
        saveTasks();
    });

    return task;
}


document.getElementById("addTaskBtn").addEventListener("click", () => {
    modal.style.display = "flex";
    taskInput.value = "";
    taskInput.focus();
});

document.getElementById("modalAdd").addEventListener("click", () => {
    const text = taskInput.value.trim();

    if (text === "") {
        alert("Unesite naziv zadatka!");
        return;
    }

    const task = createTask(text);

    document.querySelector('[data-status="todo"] .taskList')
        .appendChild(task);

    modal.style.display = "none";
    saveTasks();
});

taskInput.addEventListener("keydown", e => {
    if (e.key === "Enter") document.getElementById("modalAdd").click();
});

document.getElementById("modalCancel").addEventListener("click", () => {
    modal.style.display = "none";
});


document.querySelectorAll(".taskList").forEach(list => {
    list.addEventListener("dragover", e => {
        e.preventDefault();

        const dragging = document.querySelector(".dragging");

        if (dragging) {
            list.appendChild(dragging);
        }
    });

    list.addEventListener("dragenter", () => list.classList.add("drag-over"));
    list.addEventListener("dragleave", e => {
        if (!list.contains(e.relatedTarget)) list.classList.remove("drag-over");
    });

    list.addEventListener("drop", () => {
        list.classList.remove("drag-over");
        saveTasks();
    });
});


function loadTasks() {
    const savedTasks = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
    );

    savedTasks.forEach(item => {
        const column = document.querySelector(
            `[data-status="${item.status}"] .taskList`
        );

        if (column) {
            column.appendChild(
                createTask(item.text, item.date)
            );
        }
    });
}

loadTasks();
updateCounts();


document.getElementById("clearBoardBtn").addEventListener("click", () => {
    clearModal.style.display = "flex";
});

document.getElementById("clearYes").addEventListener("click", () => {
    document.querySelectorAll(".taskList").forEach(list => {
        list.innerHTML = "";
    });

    localStorage.removeItem(STORAGE_KEY);
    updateCounts();
    clearModal.style.display = "none";
});

document.getElementById("clearNo").addEventListener("click", () => {
    clearModal.style.display = "none";
});


document.getElementById("saveBoardBtn").addEventListener("click", async () => {
    try {
        const canvas = await html2canvas(board, {
            scale: 2,
            backgroundColor: "#ffffff"
        });

        const link = document.createElement("a");
        link.download = "kanban_board.png";
        link.href = canvas.toDataURL("image/png");
        link.click();

    } catch (error) {
        console.error(error);
        alert("Greška prilikom snimanja PNG slike.");
    }
});


document.getElementById("pdfBtn").addEventListener("click", async () => {
    try {
        const canvas = await html2canvas(board, {
            scale: 2,
            backgroundColor: "#ffffff"
        });

        const { jsPDF } = window.jspdf;

        const pdf = new jsPDF({
            orientation: "landscape",
            unit: "px",
            format: [canvas.width, canvas.height]
        });

        const image = canvas.toDataURL("image/png");

        pdf.addImage(
            image,
            "PNG",
            0,
            0,
            canvas.width,
            canvas.height
        );

        pdf.save("kanban_board.pdf");

    } catch (error) {
        console.error(error);
        alert("Greška prilikom kreiranja PDF-a.");
    }
});


const emailModal = document.getElementById("emailModal");
const recipientEmail = document.getElementById("recipientEmail");

document.getElementById("emailBtn").addEventListener("click", () => {
    emailModal.style.display = "flex";
    recipientEmail.value = "";
    recipientEmail.focus();
});

document.getElementById("cancelEmailBtn").addEventListener("click", () => {
    emailModal.style.display = "none";
});

document.getElementById("sendEmailBtn").addEventListener("click", () => {
    const email = recipientEmail.value.trim();

    if (!recipientEmail.checkValidity()) {
        recipientEmail.reportValidity();
        return;
    }

    const subject = encodeURIComponent("Moja Kanban ploča");

    const message = encodeURIComponent(
        "Zdravo,\n\nŠaljem ti svoju Kanban ploču.\n\nLijep pozdrav!"
    );

    window.location.href =
        "mailto:" + email +
        "?subject=" + subject +
        "&body=" + message;

    emailModal.style.display = "none";
});


window.addEventListener("click", e => {
    if (e.target === modal) {
        modal.style.display = "none";
    }

    if (e.target === clearModal) {
        clearModal.style.display = "none";
    }

    if (e.target === emailModal) {
        emailModal.style.display = "none";
    }
});
