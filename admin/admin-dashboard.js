const doctors = loadDoctors();

const patients = loadPatients();

const allAppointments = loadAppointments();

const appointments = allAppointments.filter(function (appointment) {
  const doctorExists = doctors.some(function (doctor) {
    return doctor.id === appointment.doctorId;
  });

  const patientExists = patients.some(function (patient) {
    return patient.id === appointment.patientId;
  });

  return doctorExists && patientExists;
});

function formatDate(dateString, timeString) {
  const date = new Date(dateString + "T" + timeString);

  const day = date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

  const time = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit"
  });

  return day + " - " + time;
}

function formatShortDate(dateString) {
  return new Date(dateString + "T00:00").toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short"
  });
}

function createRow(title, subtitle, side, link) {
  const row = document.createElement("div");
  row.className = "row-item";

  const info = document.createElement("div");
  const bold = document.createElement("b");

  if (link) {
    const anchor = document.createElement("a");
    anchor.href = link;
    anchor.textContent = title;
    bold.appendChild(anchor);
  } else {
    bold.textContent = title;
  }

  const small = document.createElement("small");
  small.textContent = subtitle;

  info.appendChild(bold);
  info.appendChild(small);

  const sideText = document.createElement("div");
  sideText.className = "side";
  sideText.textContent = side;

  row.appendChild(info);
  row.appendChild(sideText);

  return row;
}

function fillList(listId, rows, emptyMessage) {
  const list = document.getElementById(listId);
  list.innerHTML = "";

  if (rows.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = emptyMessage;
    list.appendChild(empty);
    return;
  }

  rows.forEach(function (row) {
    list.appendChild(row);
  });
}

function countByStatus(status) {
  return appointments.filter(function (appointment) {
    return appointment.status === status;
  }).length;
}

function showStats() {
  document.getElementById("statPatients").textContent = patients.length;
  document.getElementById("statDoctors").textContent = doctors.length;
  document.getElementById("statUpcoming").textContent = countByStatus("upcoming");
  document.getElementById("statCancelled").textContent = countByStatus("cancelled");
}

function showRecentPatients() {
  const recent = patients
    .slice()
    .sort(function (a, b) {
      return b.lastBooking.localeCompare(a.lastBooking);
    })
    .slice(0, 5);

  const rows = recent.map(function (patient) {
    return createRow(
      patient.name,
      "ID " + patient.id + " - " + patient.phone,
      "Booked " + formatShortDate(patient.lastBooking)
    );
  });

  fillList("patientsList", rows, "No patients yet.");
}

function showTopDoctors() {
  const top = doctors
    .slice()
    .sort(function (a, b) {
      return b.patients - a.patients;
    })
    .slice(0, 4);

  const rows = top.map(function (doctor) {
    return createRow(
      "Dr. " + doctor.name,
      doctor.specialty + " - " + doctor.experience + " years",
      doctor.patients.toLocaleString() + "+ patients",
      doctor.page ? "./" + doctor.page : null
    );
  });

  fillList("doctorsList", rows, "No doctors yet.");
}

function showUpcomingAppointments() {
  const next = appointments
    .filter(function (appointment) {
      return appointment.status === "upcoming";
    })
    .sort(function (a, b) {
      return (a.date + a.time).localeCompare(b.date + b.time);
    })
    .slice(0, 5);

  const rows = next.map(function (appointment) {
    const patient = patients.find(function (item) {
      return item.id === appointment.patientId;
    });

    const doctor = doctors.find(function (item) {
      return item.id === appointment.doctorId;
    });

    return createRow(
      patient.name,
      "with Dr. " + doctor.name + " - " + doctor.specialty,
      formatDate(appointment.date, appointment.time)
    );
  });

  fillList("appointmentsList", rows, "No upcoming appointments.");
}

showStats();
showRecentPatients();
showTopDoctors();
showUpcomingAppointments();
