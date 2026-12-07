let patients = loadPatients();
let saveHandler = null;
let toastTimer = null;

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const addBtn = document.getElementById("addBtn");
const patientsBody = document.getElementById("patientsBody");
const noResult = document.getElementById("noResult");

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");
const modalSave = document.getElementById("modalSave");
const modalClose = document.getElementById("modalClose");
const toast = document.getElementById("toast");

const noAppointmentText = "لا يوجد موعد";

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove("show");
  }, 2800);
}

function formatDate(isoDate) {
  return new Date(isoDate + "T00:00").toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function todayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return now.getFullYear() + "-" + month + "-" + day;
}

function formatTime(time) {
  return new Date("2000-01-01T" + time).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function nextAppointmentText(patient) {
  const upcoming = loadAppointments()
    .filter(function (appointment) {
      return appointment.patientId === patient.id && appointment.status === "upcoming";
    })
    .sort(function (a, b) {
      return (a.date + a.time).localeCompare(b.date + b.time);
    });

  if (upcoming.length === 0) {
    return noAppointmentText;
  }

  return formatDate(upcoming[0].date) + " - " + formatTime(upcoming[0].time);
}

function nextPatientId() {
  const highest = patients.reduce(function (max, patient) {
    return Math.max(max, Number(patient.id));
  }, 0);

  return String(highest + 1).padStart(3, "0");
}

function addCell(row, text) {
  const cell = document.createElement("td");
  cell.textContent = text;
  row.appendChild(cell);
}

function createActionButton(label, className, action, id) {
  const button = document.createElement("button");
  button.className = "action-btn " + className;
  button.textContent = label;
  button.dataset.action = action;
  button.dataset.id = id;
  return button;
}

function createPatientRow(patient) {
  const row = document.createElement("tr");

  addCell(row, patient.id);
  addCell(row, patient.name);
  addCell(row, patient.phone);

  const actions = document.createElement("td");
  actions.appendChild(createActionButton("View", "btn-view", "view", patient.id));
  actions.appendChild(createActionButton("Edit", "btn-edit", "edit", patient.id));
  actions.appendChild(createActionButton("Delete", "btn-delete", "delete", patient.id));
  row.appendChild(actions);

  return row;
}

function renderTable() {
  const term = searchInput.value.trim().toLowerCase();

  const visible = patients.filter(function (patient) {
    const text = patient.id + " " + patient.name + " " + patient.phone;
    return text.toLowerCase().includes(term);
  });

  patientsBody.innerHTML = "";

  visible.forEach(function (patient) {
    patientsBody.appendChild(createPatientRow(patient));
  });

  noResult.textContent = patients.length === 0 ? "No patients yet. Add the first one." : "No patients found.";
  noResult.style.display = visible.length === 0 ? "block" : "none";
}

function finishChange(message) {
  const saved = savePatients(patients);

  renderTable();
  showToast(saved ? message : "The change could not be saved in this browser.");
}

function openModal(title, saveText, handler, dangerous) {
  modalTitle.textContent = title;
  modalBody.innerHTML = "";
  saveHandler = handler;

  if (handler) {
    modalSave.textContent = saveText;
    modalSave.className = dangerous ? "search-btn danger" : "search-btn";
    modalSave.style.display = "inline-block";
    modalClose.textContent = "Cancel";
  } else {
    modalSave.style.display = "none";
    modalClose.textContent = "Close";
  }

  modal.style.display = "flex";
}

function closeModal() {
  modal.style.display = "none";
  modalBody.innerHTML = "";
  saveHandler = null;
}

function showError(message) {
  let error = document.getElementById("formError");

  if (!error) {
    error = document.createElement("p");
    error.id = "formError";
    error.className = "form-error";
    modalBody.appendChild(error);
  }

  error.textContent = message;
  return false;
}

function addInfoLine(label, value) {
  const line = document.createElement("p");
  line.className = "info-line";
  line.textContent = label + ": " + value;
  modalBody.appendChild(line);
}

function createField(id, label, type, value, maxLength) {
  const labelElement = document.createElement("label");
  labelElement.setAttribute("for", id);
  labelElement.textContent = label;

  const input = document.createElement("input");
  input.type = type;
  input.id = id;
  input.className = "modal-input";
  input.value = value;

  if (maxLength) {
    input.maxLength = maxLength;
  }

  modalBody.appendChild(labelElement);
  modalBody.appendChild(input);
}

function addConfirmText(text) {
  const paragraph = document.createElement("p");
  paragraph.className = "confirm-text";
  paragraph.textContent = text;
  modalBody.appendChild(paragraph);
}

function openView(patient) {
  openModal("Patient Details", null, null);

  addInfoLine("ID", patient.id);
  addInfoLine("Name", patient.name);
  addInfoLine("Phone", patient.phone);
  addInfoLine("Appointment", nextAppointmentText(patient));
  addInfoLine("Booked on", formatDate(patient.lastBooking));
}

function openForm(patient) {
  const editing = Boolean(patient);

  const data = patient || {
    name: "",
    phone: ""
  };

  openModal(
    editing ? "Edit Patient" : "Add Patient",
    editing ? "Save" : "Add",
    function () {
      return savePatient(patient);
    }
  );

  createField("patientName", "Name", "text", data.name);
  createField("patientPhone", "Phone", "tel", data.phone, 11);
}

function savePatient(existing) {
  const name = document.getElementById("patientName").value.trim();
  const phone = document.getElementById("patientPhone").value.trim();
  const currentId = existing ? existing.id : null;

  if (name.length < 2) {
    return showError("Please enter the patient's name.");
  }

  if (!/^01[0125]\d{8}$/.test(phone)) {
    return showError("Enter a valid 11-digit phone number starting with 01.");
  }

  const phoneTaken = patients.some(function (patient) {
    return patient.id !== currentId && patient.phone === phone;
  });

  if (phoneTaken) {
    return showError("Another patient already uses this phone number.");
  }

  if (existing) {
    existing.name = name;
    existing.phone = phone;
    finishChange(name + " was updated.");
  } else {
    patients.push({
      id: nextPatientId(),
      name: name,
      phone: phone,
      appointment: "",
      lastBooking: todayISO()
    });
    finishChange(name + " was added.");
  }

  return true;
}

function confirmDelete(patient) {
  openModal("Delete Patient", "Delete", function () {
    patients = patients.filter(function (item) {
      return item.id !== patient.id;
    });

    finishChange(patient.name + " was deleted.");
    return true;
  }, true);

  addConfirmText("Are you sure you want to delete " + patient.name + " (ID " + patient.id + ")? This cannot be undone.");
}

patientsBody.addEventListener("click", function (event) {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  const patient = patients.find(function (item) {
    return item.id === button.dataset.id;
  });

  if (!patient) {
    return;
  }

  if (button.dataset.action === "view") {
    openView(patient);
  } else if (button.dataset.action === "edit") {
    openForm(patient);
  } else if (button.dataset.action === "delete") {
    confirmDelete(patient);
  }
});

addBtn.addEventListener("click", function () {
  openForm(null);
});

modalSave.addEventListener("click", function () {
  if (saveHandler && saveHandler() !== false) {
    closeModal();
  }
});

modalClose.addEventListener("click", closeModal);

modal.addEventListener("click", function (event) {
  if (event.target === modal) {
    closeModal();
  }
});

modalBody.addEventListener("keydown", function (event) {
  const isTextInput = event.target.tagName === "INPUT";

  if (event.key === "Enter" && isTextInput && saveHandler) {
    modalSave.click();
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && modal.style.display === "flex") {
    closeModal();
  }
});

searchBtn.addEventListener("click", renderTable);
searchInput.addEventListener("input", renderTable);

renderTable();
