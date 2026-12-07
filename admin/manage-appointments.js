let appointments = loadAppointments();
let saveHandler = null;
let toastTimer = null;

const patients = loadPatients();
const doctors = loadDoctors();

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const addBtn = document.getElementById("addBtn");
const appointmentsBody = document.getElementById("appointmentsBody");
const noResult = document.getElementById("noResult");

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");
const modalSave = document.getElementById("modalSave");
const modalClose = document.getElementById("modalClose");
const toast = document.getElementById("toast");

const statusOptions = [
  { value: "upcoming", label: "Upcoming" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" }
];

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove("show");
  }, 2800);
}

function findPatient(id) {
  return patients.find(function (patient) {
    return patient.id === id;
  });
}

function findDoctor(id) {
  return doctors.find(function (doctor) {
    return doctor.id === id;
  });
}

function patientName(appointment) {
  const patient = findPatient(appointment.patientId);
  return patient ? patient.name : "Deleted patient";
}

function doctorName(appointment) {
  const doctor = findDoctor(appointment.doctorId);
  return doctor ? "Dr. " + doctor.name : "Deleted doctor";
}

function formatDate(isoDate) {
  return new Date(isoDate + "T00:00").toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function formatTime(time) {
  return new Date("2000-01-01T" + time).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function todayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return now.getFullYear() + "-" + month + "-" + day;
}

function nextAppointmentId() {
  return appointments.reduce(function (highest, appointment) {
    return Math.max(highest, appointment.id);
  }, 0) + 1;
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

function createAppointmentRow(appointment) {
  const row = document.createElement("tr");

  addCell(row, patientName(appointment));
  addCell(row, formatDate(appointment.date));
  addCell(row, formatTime(appointment.time));

  const statusCell = document.createElement("td");
  const badge = document.createElement("span");
  badge.className = "badge " + appointment.status;
  badge.textContent = appointment.status;
  statusCell.appendChild(badge);
  row.appendChild(statusCell);

  const actions = document.createElement("td");
  actions.appendChild(createActionButton("View", "btn-view", "view", appointment.id));
  actions.appendChild(createActionButton("Update", "btn-edit", "update", appointment.id));
  actions.appendChild(createActionButton("Delete", "btn-delete", "delete", appointment.id));
  row.appendChild(actions);

  return row;
}

function renderTable() {
  const term = searchInput.value.trim().toLowerCase();
  const chosenStatus = statusFilter.value;

  const visible = appointments
    .filter(function (appointment) {
      const text = patientName(appointment) + " " + doctorName(appointment);
      const matchesTerm = text.toLowerCase().includes(term);
      const matchesStatus = chosenStatus === "" || appointment.status === chosenStatus;
      return matchesTerm && matchesStatus;
    })
    .sort(function (a, b) {
      return (a.date + a.time).localeCompare(b.date + b.time);
    });

  appointmentsBody.innerHTML = "";

  visible.forEach(function (appointment) {
    appointmentsBody.appendChild(createAppointmentRow(appointment));
  });

  noResult.textContent = appointments.length === 0 ? "No appointments yet. Add the first one." : "No appointments found.";
  noResult.style.display = visible.length === 0 ? "block" : "none";
}

function finishChange(message) {
  const saved = saveAppointments(appointments);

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

function addConfirmText(text) {
  const paragraph = document.createElement("p");
  paragraph.className = "confirm-text";
  paragraph.textContent = text;
  modalBody.appendChild(paragraph);
}

function createField(parent, id, label, type, value) {
  const wrapper = document.createElement("div");

  const labelElement = document.createElement("label");
  labelElement.setAttribute("for", id);
  labelElement.textContent = label;

  const input = document.createElement("input");
  input.type = type;
  input.id = id;
  input.className = "modal-input";
  input.value = value;

  wrapper.appendChild(labelElement);
  wrapper.appendChild(input);
  parent.appendChild(wrapper);
}

function createReadOnlyField(parent, id, label, value) {
  const wrapper = document.createElement("div");

  const labelElement = document.createElement("label");
  labelElement.setAttribute("for", id);
  labelElement.textContent = label;

  const input = document.createElement("input");
  input.type = "text";
  input.id = id;
  input.className = "modal-input";
  input.value = value;
  input.readOnly = true;

  wrapper.appendChild(labelElement);
  wrapper.appendChild(input);
  parent.appendChild(wrapper);
}

function createSelect(parent, id, label, options, selected) {
  const wrapper = document.createElement("div");

  const labelElement = document.createElement("label");
  labelElement.setAttribute("for", id);
  labelElement.textContent = label;

  const select = document.createElement("select");
  select.id = id;
  select.className = "modal-input";

  options.forEach(function (option) {
    select.appendChild(new Option(option.label, option.value));
  });

  select.value = String(selected);

  wrapper.appendChild(labelElement);
  wrapper.appendChild(select);
  parent.appendChild(wrapper);
}

function createTextarea(parent, id, label, value) {
  const wrapper = document.createElement("div");

  const labelElement = document.createElement("label");
  labelElement.setAttribute("for", id);
  labelElement.textContent = label;

  const textarea = document.createElement("textarea");
  textarea.id = id;
  textarea.className = "modal-input";
  textarea.value = value;

  wrapper.appendChild(labelElement);
  wrapper.appendChild(textarea);
  parent.appendChild(wrapper);
}

function createRowWrapper() {
  const wrapper = document.createElement("div");
  wrapper.className = "form-row";
  modalBody.appendChild(wrapper);
  return wrapper;
}

function openView(appointment) {
  const patient = findPatient(appointment.patientId);
  const doctor = findDoctor(appointment.doctorId);

  openModal("Appointment Details", null, null);

  addInfoLine("Appointment ID", String(appointment.id).padStart(3, "0"));
  addInfoLine("Patient", patientName(appointment));
  addInfoLine("Patient phone", patient ? patient.phone : "-");
  addInfoLine("Doctor", doctorName(appointment));
  addInfoLine("Specialty", doctor ? doctor.specialty : "-");
  addInfoLine("Date", formatDate(appointment.date));
  addInfoLine("Time", formatTime(appointment.time));
  addInfoLine("Status", appointment.status);
  addInfoLine("Notes", appointment.notes || "-");
}

function openForm(appointment) {
  const editing = Boolean(appointment);

  if (doctors.length === 0 || (!editing && patients.length === 0)) {
    showToast("You need at least one patient and one doctor first.");
    return;
  }

  const data = appointment || {
    patientId: patients[0].id,
    doctorId: doctors[0].id,
    date: todayISO(),
    time: "09:00",
    status: "upcoming",
    notes: ""
  };

  const patientOptions = patients.map(function (patient) {
    return { value: patient.id, label: patient.name + " (ID " + patient.id + ")" };
  });

  const doctorOptions = doctors.map(function (doctor) {
    return { value: doctor.id, label: "Dr. " + doctor.name + " - " + doctor.specialty };
  });

  openModal(
    editing ? "Update Appointment" : "Add Appointment",
    editing ? "Update" : "Add",
    function () {
      return saveAppointment(appointment);
    }
  );

  if (editing) {
    createReadOnlyField(modalBody, "apptPatientName", "Patient", patientName(appointment));
  } else {
    createSelect(modalBody, "apptPatient", "Patient", patientOptions, data.patientId);
  }

  createSelect(modalBody, "apptDoctor", "Doctor", doctorOptions, data.doctorId);

  const dateRow = createRowWrapper();
  createField(dateRow, "apptDate", "Date", "date", data.date);
  createField(dateRow, "apptTime", "Time", "time", data.time);

  createSelect(modalBody, "apptStatus", "Status", statusOptions, data.status);
  createTextarea(modalBody, "apptNotes", "Notes (optional)", data.notes || "");
}

function saveAppointment(existing) {
  const patientId = existing ? existing.patientId : document.getElementById("apptPatient").value;
  const doctorId = Number(document.getElementById("apptDoctor").value);
  const date = document.getElementById("apptDate").value;
  const time = document.getElementById("apptTime").value;
  const status = document.getElementById("apptStatus").value;
  const notes = document.getElementById("apptNotes").value.trim();

  if (date === "") {
    return showError("Please choose the appointment date.");
  }

  if (time === "") {
    return showError("Please choose the appointment time.");
  }

  const clash = appointments.find(function (item) {
    if (existing && item.id === existing.id) {
      return false;
    }

    if (item.status === "cancelled" || status === "cancelled") {
      return false;
    }

    const sameSlot = item.date === date && item.time === time;
    return sameSlot && (item.doctorId === doctorId || item.patientId === patientId);
  });

  if (clash) {
    const message = clash.doctorId === doctorId
      ? "This doctor already has an appointment at that time."
      : "This patient already has an appointment at that time.";
    return showError(message);
  }

  if (existing) {
    existing.doctorId = doctorId;
    existing.date = date;
    existing.time = time;
    existing.status = status;
    existing.notes = notes;
    finishChange("The appointment was updated.");
  } else {
    appointments.push({
      id: nextAppointmentId(),
      patientId: patientId,
      doctorId: doctorId,
      date: date,
      time: time,
      status: status,
      notes: notes
    });

    const patient = findPatient(patientId);

    if (patient) {
      patient.lastBooking = todayISO();
      savePatients(patients);
    }

    finishChange("The appointment was added.");
  }

  return true;
}

function confirmDelete(appointment) {
  openModal("Delete Appointment", "Delete", function () {
    appointments = appointments.filter(function (item) {
      return item.id !== appointment.id;
    });

    finishChange("The appointment was deleted.");
    return true;
  }, true);

  const when = formatDate(appointment.date) + " at " + formatTime(appointment.time);
  addConfirmText("Are you sure you want to delete the appointment of " + patientName(appointment) + " on " + when + "? This cannot be undone.");
}

appointmentsBody.addEventListener("click", function (event) {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  const appointment = appointments.find(function (item) {
    return item.id === Number(button.dataset.id);
  });

  if (!appointment) {
    return;
  }

  if (button.dataset.action === "view") {
    openView(appointment);
  } else if (button.dataset.action === "update") {
    openForm(appointment);
  } else if (button.dataset.action === "delete") {
    confirmDelete(appointment);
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

searchInput.addEventListener("input", renderTable);
statusFilter.addEventListener("change", renderTable);

renderTable();
