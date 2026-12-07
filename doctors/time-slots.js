let slots = loadSlots();
let saveHandler = null;
let toastTimer = null;

const dateFilter = document.getElementById("dateFilter");
const statusFilter = document.getElementById("statusFilter");
const addBtn = document.getElementById("addBtn");
const slotsBody = document.getElementById("slotsBody");
const noResult = document.getElementById("noResult");

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");
const modalSave = document.getElementById("modalSave");
const modalClose = document.getElementById("modalClose");
const toast = document.getElementById("toast");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove("show");
  }, 2800);
}

function mySlots() {
  return slots.filter(function (slot) {
    return slot.doctorId === doctorId();
  });
}

function nextSlotId() {
  return slots.reduce(function (highest, slot) {
    return Math.max(highest, slot.id);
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

function createSlotRow(slot, booking) {
  const row = document.createElement("tr");
  const status = booking ? "booked" : "available";

  addCell(row, formatDate(slot.date));
  addCell(row, formatTime(slot.start) + " - " + formatTime(slot.end));

  const statusCell = document.createElement("td");
  const badge = document.createElement("span");
  badge.className = "badge " + status;
  badge.textContent = status;
  statusCell.appendChild(badge);
  row.appendChild(statusCell);

  addCell(row, booking ? patientName(booking) : "-");
  addCell(row, slot.notes || "-");

  const actions = document.createElement("td");
  actions.appendChild(createActionButton("Edit", "btn-edit", "edit", slot.id));
  actions.appendChild(createActionButton("Delete", "btn-delete", "delete", slot.id));
  row.appendChild(actions);

  return row;
}

function renderTable() {
  const appointments = myAppointments();
  const chosenDate = dateFilter.value;
  const chosenStatus = statusFilter.value;
  const own = mySlots();

  const visible = own
    .map(function (slot) {
      return { slot: slot, booking: bookingFor(slot, appointments) };
    })
    .filter(function (item) {
      const status = item.booking ? "booked" : "available";
      const matchesDate = chosenDate === "" || item.slot.date === chosenDate;
      const matchesStatus = chosenStatus === "" || status === chosenStatus;
      return matchesDate && matchesStatus;
    })
    .sort(function (a, b) {
      return (a.slot.date + a.slot.start).localeCompare(b.slot.date + b.slot.start);
    });

  slotsBody.innerHTML = "";

  visible.forEach(function (item) {
    slotsBody.appendChild(createSlotRow(item.slot, item.booking));
  });

  noResult.textContent = own.length === 0 ? "No time slots yet. Add the first one." : "No time slots found.";
  noResult.style.display = visible.length === 0 ? "block" : "none";
}

function moveBooking(booking, date, time) {
  if (!booking) {
    return;
  }

  const stored = loadAppointments();

  const target = stored.find(function (appointment) {
    return appointment.id === booking.id;
  });

  if (target) {
    target.date = date;
    target.time = time;
    saveAppointments(stored);
  }
}

function removeBooking(booking) {
  if (!booking) {
    return;
  }

  saveAppointments(loadAppointments().filter(function (appointment) {
    return appointment.id !== booking.id;
  }));
}

function finishChange(message) {
  const saved = saveSlots(slots);

  renderTable();
  showToast(saved ? message : "The change could not be saved in this browser.");
}

function openModal(title, saveText, handler, dangerous) {
  modalTitle.textContent = title;
  modalBody.innerHTML = "";
  modalSave.textContent = saveText;
  modalSave.className = dangerous ? "search-btn danger" : "search-btn";
  saveHandler = handler;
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

function openForm(slot) {
  if (!currentDoctor) {
    showToast("There is no doctor to add slots for.");
    return;
  }

  const editing = Boolean(slot);

  const data = slot || {
    date: todayISO(),
    start: "09:00",
    end: "09:30",
    notes: ""
  };

  openModal(
    editing ? "Edit Time Slot" : "Add Time Slot",
    editing ? "Save" : "Add",
    function () {
      return saveSlot(slot);
    }
  );

  createField(modalBody, "slotDate", "Date", "date", data.date);

  const timeRow = createRowWrapper();
  createField(timeRow, "slotStart", "Start time", "time", data.start);
  createField(timeRow, "slotEnd", "End time", "time", data.end);

  createTextarea(modalBody, "slotNotes", "Notes (optional)", data.notes);
}

function saveSlot(existing) {
  const date = document.getElementById("slotDate").value;
  const start = document.getElementById("slotStart").value;
  const end = document.getElementById("slotEnd").value;
  const notes = document.getElementById("slotNotes").value.trim();
  const dateChanged = !existing || existing.date !== date;

  if (date === "") {
    return showError("Please choose the date.");
  }

  if (dateChanged && date < todayISO()) {
    return showError("Choose today or a later date.");
  }

  if (start === "" || end === "") {
    return showError("Please choose the start and end time.");
  }

  if (end <= start) {
    return showError("The end time must be after the start time.");
  }

  const overlaps = mySlots().some(function (item) {
    const isOther = !existing || item.id !== existing.id;
    return isOther && item.date === date && start < item.end && end > item.start;
  });

  if (overlaps) {
    return showError("This overlaps another slot on the same day.");
  }

  if (existing) {
    const booking = bookingFor(existing, myAppointments());

    existing.date = date;
    existing.start = start;
    existing.end = end;
    existing.notes = notes;
    moveBooking(booking, date, start);
    finishChange("The time slot was updated.");
  } else {
    slots.push({
      id: nextSlotId(),
      doctorId: currentDoctor.id,
      date: date,
      start: start,
      end: end,
      notes: notes
    });
    finishChange("The time slot was added.");
  }

  return true;
}

function confirmDelete(slot) {
  const booking = bookingFor(slot, myAppointments());

  openModal("Delete Time Slot", "Delete", function () {
    slots = slots.filter(function (item) {
      return item.id !== slot.id;
    });

    removeBooking(booking);
    finishChange("The time slot was deleted.");
    return true;
  }, true);

  const when = formatDate(slot.date) + " from " + formatTime(slot.start) + " to " + formatTime(slot.end);
  let text = "Are you sure you want to delete the slot on " + when + "?";

  if (booking) {
    text += " The booking of " + patientName(booking) + " will be removed too.";
  }

  addConfirmText(text + " This cannot be undone.");
}

slotsBody.addEventListener("click", function (event) {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  const slot = slots.find(function (item) {
    return item.id === Number(button.dataset.id);
  });

  if (!slot) {
    return;
  }

  if (button.dataset.action === "edit") {
    openForm(slot);
  } else if (button.dataset.action === "delete") {
    confirmDelete(slot);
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
  if (event.key === "Enter" && event.target.tagName === "INPUT") {
    modalSave.click();
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && modal.style.display === "flex") {
    closeModal();
  }
});

dateFilter.addEventListener("change", renderTable);
statusFilter.addEventListener("change", renderTable);

setupDoctorPicker(renderTable);
renderTable();
