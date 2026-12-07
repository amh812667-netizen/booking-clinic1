const doctors = loadDoctors();
const patients = loadPatients();

let currentDoctor = findCurrentDoctor();

function findCurrentDoctor() {
  const savedId = getCurrentDoctorId();

  return doctors.find(function (doctor) {
    return doctor.id === savedId;
  }) || doctors[0];
}

function doctorId() {
  return currentDoctor ? currentDoctor.id : null;
}

function showDoctorName() {
  const label = document.getElementById("doctorName");
  label.textContent = currentDoctor ? "Dr. " + currentDoctor.name : "no doctor";
}

function setupDoctorPicker(onChange) {
  const picker = document.getElementById("doctorPicker");

  doctors.forEach(function (doctor) {
    picker.appendChild(new Option("Dr. " + doctor.name + " - " + doctor.specialty, doctor.id));
  });

  if (currentDoctor) {
    picker.value = String(currentDoctor.id);
  }

  picker.addEventListener("change", function () {
    setCurrentDoctorId(picker.value);
    currentDoctor = findCurrentDoctor();
    showDoctorName();
    onChange();
  });

  showDoctorName();
}

function findPatient(id) {
  return patients.find(function (patient) {
    return patient.id === id;
  });
}

function patientName(appointment) {
  const patient = findPatient(appointment.patientId);
  return patient ? patient.name : "Deleted patient";
}

function myAppointments() {
  return loadAppointments().filter(function (appointment) {
    return appointment.doctorId === doctorId();
  });
}

function loadMySlots() {
  return loadSlots().filter(function (slot) {
    return slot.doctorId === doctorId();
  });
}

function sortByTime(list) {
  return list.slice().sort(function (a, b) {
    return (a.date + a.time).localeCompare(b.date + b.time);
  });
}

function bookingFor(slot, appointments) {
  return appointments.find(function (appointment) {
    return appointment.status !== "cancelled"
      && appointment.date === slot.date
      && appointment.time >= slot.start
      && appointment.time < slot.end;
  });
}

function toISO(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

function todayISO() {
  return toISO(new Date());
}

function tomorrowISO() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return toISO(date);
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
