let doctors = loadDoctors();
let specialties = loadSpecialties();
let saveHandler = null;
let toastTimer = null;

const searchInput = document.getElementById("searchInput");
const specialtyFilter = document.getElementById("specialtyFilter");
const doctorsBody = document.getElementById("doctorsBody");
const noResult = document.getElementById("noResult");
const specialtiesList = document.getElementById("specialtiesList");
const addDoctorBtn = document.getElementById("addDoctorBtn");
const addSpecialtyBtn = document.getElementById("addSpecialtyBtn");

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

function countDoctors(specialty) {
  return doctors.filter(function (doctor) {
    return doctor.specialty === specialty;
  }).length;
}

function nextDoctorId() {
  return doctors.reduce(function (highest, doctor) {
    return Math.max(highest, doctor.id);
  }, 0) + 1;
}

function renderFilter() {
  const current = specialtyFilter.value;

  specialtyFilter.innerHTML = "";
  specialtyFilter.appendChild(new Option("All specialties", ""));

  specialties.forEach(function (name) {
    specialtyFilter.appendChild(new Option(name, name));
  });

  specialtyFilter.value = specialties.includes(current) ? current : "";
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

function createDoctorRow(doctor) {
  const row = document.createElement("tr");

  addCell(row, String(doctor.id).padStart(3, "0"));
  addCell(row, "Dr. " + doctor.name);
  addCell(row, doctor.specialty);
  addCell(row, doctor.experience + " years");
  addCell(row, doctor.patients.toLocaleString() + "+");
  addCell(row, feeOf(doctor).toLocaleString() + " EGP");

  const actions = document.createElement("td");
  actions.appendChild(createActionButton("Edit", "btn-edit", "edit", doctor.id));
  actions.appendChild(createActionButton("Delete", "btn-delete", "delete", doctor.id));
  row.appendChild(actions);

  return row;
}

function renderTable() {
  const term = searchInput.value.trim().toLowerCase();
  const chosen = specialtyFilter.value;

  const visible = doctors.filter(function (doctor) {
    const matchesSpecialty = chosen === "" || doctor.specialty === chosen;
    const matchesTerm = (doctor.name + " " + doctor.university).toLowerCase().includes(term);
    return matchesSpecialty && matchesTerm;
  });

  doctorsBody.innerHTML = "";

  visible.forEach(function (doctor) {
    doctorsBody.appendChild(createDoctorRow(doctor));
  });

  noResult.style.display = visible.length === 0 ? "block" : "none";
}

function renderSpecialties() {
  specialtiesList.innerHTML = "";

  if (specialties.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "No specialties yet. Add the first one.";
    specialtiesList.appendChild(empty);
    return;
  }

  specialties.forEach(function (name) {
    const total = countDoctors(name);

    const row = document.createElement("div");
    row.className = "row-item";

    const info = document.createElement("div");
    const title = document.createElement("b");
    const small = document.createElement("small");

    title.textContent = name;
    small.textContent = total + (total === 1 ? " doctor" : " doctors");
    info.appendChild(title);
    info.appendChild(small);

    const side = document.createElement("div");
    const button = document.createElement("button");
    button.className = "action-btn btn-delete";
    button.textContent = "Delete";
    button.dataset.specialty = name;
    side.appendChild(button);

    row.appendChild(info);
    row.appendChild(side);
    specialtiesList.appendChild(row);
  });
}

function renderAll() {
  renderFilter();
  renderTable();
  renderSpecialties();
}

function finishChange(message) {
  const doctorsSaved = saveDoctors(doctors);
  const specialtiesSaved = saveSpecialties(specialties);

  renderAll();

  if (doctorsSaved && specialtiesSaved) {
    showToast(message);
  } else {
    showToast("The change could not be saved in this browser.");
  }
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

  if (type === "number") {
    input.min = "0";
  }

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

  options.forEach(function (name) {
    select.appendChild(new Option(name, name));
  });

  select.value = selected;

  wrapper.appendChild(labelElement);
  wrapper.appendChild(select);
  parent.appendChild(wrapper);
}

function createRowWrapper() {
  const wrapper = document.createElement("div");
  wrapper.className = "form-row";
  modalBody.appendChild(wrapper);
  return wrapper;
}

function readNumber(id) {
  const value = document.getElementById(id).value.trim();
  return value === "" ? NaN : Number(value);
}

function openDoctorForm(doctor) {
  if (specialties.length === 0) {
    showToast("Add a specialty first, then add doctors to it.");
    return;
  }

  const editing = Boolean(doctor);

  const data = doctor || {
    name: "",
    specialty: specialtyFilter.value || specialties[0],
    university: "",
    gradYear: "",
    experience: "",
    patients: ""
  };

  openModal(
    editing ? "Edit Doctor" : "Add Doctor",
    editing ? "Save" : "Add",
    function () {
      return saveDoctor(doctor);
    }
  );

  createField(modalBody, "docName", "Name", "text", data.name);
  createSelect(modalBody, "docSpecialty", "Specialty", specialties, data.specialty);
  createField(modalBody, "docUniversity", "University", "text", data.university);

  const yearsRow = createRowWrapper();
  createField(yearsRow, "docYear", "Graduation year", "number", data.gradYear);
  createField(yearsRow, "docExperience", "Experience (years)", "number", data.experience);

  createField(modalBody, "docPatients", "Patients treated", "number", data.patients);
  createField(modalBody, "docFee", "Consultation fee (EGP)", "number", editing ? feeOf(doctor) : "");
}

function saveDoctor(existing) {
  const name = document.getElementById("docName").value.trim().replace(/^dr\.?\s+/i, "");
  const specialty = document.getElementById("docSpecialty").value;
  const university = document.getElementById("docUniversity").value.trim();
  const gradYear = readNumber("docYear");
  const experience = readNumber("docExperience");
  const patients = readNumber("docPatients");
  const fee = readNumber("docFee");
  const thisYear = new Date().getFullYear();
  const currentId = existing ? existing.id : null;

  if (name === "") {
    return showError("Please enter the doctor's name.");
  }

  const duplicate = doctors.some(function (doctor) {
    return doctor.id !== currentId && doctor.name.toLowerCase() === name.toLowerCase();
  });

  if (duplicate) {
    return showError("A doctor with this name already exists.");
  }

  if (university === "") {
    return showError("Please enter the university.");
  }

  if (!Number.isInteger(gradYear) || gradYear < 1950 || gradYear > thisYear) {
    return showError("Enter a graduation year between 1950 and " + thisYear + ".");
  }

  if (!Number.isInteger(experience) || experience < 0 || experience > 60) {
    return showError("Experience must be a whole number between 0 and 60.");
  }

  if (!Number.isInteger(patients) || patients < 0) {
    return showError("Patients treated must be a whole number, 0 or more.");
  }

  if (!Number.isInteger(fee) || fee < 0 || fee > 100000) {
    return showError("Consultation fee must be a whole number between 0 and 100000.");
  }

  if (existing) {
    existing.name = name;
    existing.specialty = specialty;
    existing.university = university;
    existing.gradYear = gradYear;
    existing.experience = experience;
    existing.patients = patients;
    existing.fee = fee;
    finishChange("Dr. " + name + " was updated.");
  } else {
    doctors.push({
      id: nextDoctorId(),
      name: name,
      specialty: specialty,
      university: university,
      gradYear: gradYear,
      experience: experience,
      patients: patients,
      fee: fee,
      page: null
    });
    finishChange("Dr. " + name + " was added.");
  }

  return true;
}

function openSpecialtyForm() {
  openModal("Add Specialty", "Add", saveSpecialty);

  createField(modalBody, "specName", "Specialty name", "text", "");

  if (doctors.length === 0) {
    return;
  }

  const label = document.createElement("label");
  label.textContent = "Move doctors into it (optional)";
  modalBody.appendChild(label);

  const list = document.createElement("div");
  list.className = "check-list";

  doctors.forEach(function (doctor) {
    const item = document.createElement("label");
    item.className = "check-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = doctor.id;

    const text = document.createElement("span");
    text.textContent = "Dr. " + doctor.name + " (" + doctor.specialty + ")";

    item.appendChild(checkbox);
    item.appendChild(text);
    list.appendChild(item);
  });

  modalBody.appendChild(list);
}

function saveSpecialty() {
  const name = document.getElementById("specName").value.trim();

  if (name === "") {
    return showError("Please enter the specialty name.");
  }

  const exists = specialties.some(function (item) {
    return item.toLowerCase() === name.toLowerCase();
  });

  if (exists) {
    return showError("This specialty already exists.");
  }

  const selectedIds = Array.from(modalBody.querySelectorAll(".check-list input:checked")).map(function (box) {
    return Number(box.value);
  });

  specialties.push(name);

  doctors.forEach(function (doctor) {
    if (selectedIds.includes(doctor.id)) {
      doctor.specialty = name;
    }
  });

  const moved = selectedIds.length;
  const message = moved > 0
    ? name + " was added with " + moved + (moved === 1 ? " doctor." : " doctors.")
    : name + " was added.";

  finishChange(message);
  return true;
}

function addConfirmText(text) {
  const paragraph = document.createElement("p");
  paragraph.className = "confirm-text";
  paragraph.textContent = text;
  modalBody.appendChild(paragraph);
}

function confirmDeleteDoctor(doctor) {
  openModal("Delete Doctor", "Delete", function () {
    doctors = doctors.filter(function (item) {
      return item.id !== doctor.id;
    });

    finishChange("Dr. " + doctor.name + " was deleted.");
    return true;
  }, true);

  addConfirmText("Are you sure you want to delete Dr. " + doctor.name + "? This cannot be undone.");
}

function confirmDeleteSpecialty(name) {
  const total = countDoctors(name);

  openModal("Delete Specialty", "Delete", function () {
    specialties = specialties.filter(function (item) {
      return item !== name;
    });

    doctors = doctors.filter(function (doctor) {
      return doctor.specialty !== name;
    });

    finishChange(name + " was deleted.");
    return true;
  }, true);

  if (total === 0) {
    addConfirmText("Are you sure you want to delete the " + name + " specialty?");
  } else {
    const noun = total === 1 ? "doctor" : "doctors";
    addConfirmText("Deleting " + name + " will also delete its " + total + " " + noun + ". This cannot be undone. Continue?");
  }
}

doctorsBody.addEventListener("click", function (event) {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  const doctor = doctors.find(function (item) {
    return item.id === Number(button.dataset.id);
  });

  if (!doctor) {
    return;
  }

  if (button.dataset.action === "edit") {
    openDoctorForm(doctor);
  } else if (button.dataset.action === "delete") {
    confirmDeleteDoctor(doctor);
  }
});

specialtiesList.addEventListener("click", function (event) {
  const button = event.target.closest("button");

  if (button) {
    confirmDeleteSpecialty(button.dataset.specialty);
  }
});

addDoctorBtn.addEventListener("click", function () {
  openDoctorForm(null);
});

addSpecialtyBtn.addEventListener("click", openSpecialtyForm);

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
  const isTextInput = event.target.tagName === "INPUT" && event.target.type !== "checkbox";

  if (event.key === "Enter" && isTextInput) {
    modalSave.click();
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && modal.style.display === "flex") {
    closeModal();
  }
});

searchInput.addEventListener("input", renderTable);
specialtyFilter.addEventListener("change", renderTable);

renderAll();
