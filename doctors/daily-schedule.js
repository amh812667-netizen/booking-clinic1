const prevDay = document.getElementById("prevDay");
const nextDay = document.getElementById("nextDay");
const todayBtn = document.getElementById("todayBtn");
const dateFilter = document.getElementById("dateFilter");
const dayTitle = document.getElementById("dayTitle");
const statusFilter = document.getElementById("statusFilter");
const scheduleBody = document.getElementById("scheduleBody");
const noResult = document.getElementById("noResult");

function startingDay() {
  const requested = new URLSearchParams(window.location.search).get("date");
  return /^\d{4}-\d{2}-\d{2}$/.test(requested) ? requested : todayISO();
}

function formatLongDate(isoDate) {
  return new Date(isoDate + "T00:00").toLocaleDateString("en-GB", {
    weekday: "long",
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function countLabel(count, word) {
  return count + " " + word + (count === 1 ? "" : "s");
}

function statusOf(item) {
  return item.appointment ? item.appointment.status : "available";
}

function buildDayItems(day) {
  const appointments = myAppointments().filter(function (appointment) {
    return appointment.date === day;
  });

  const slots = loadMySlots().filter(function (slot) {
    return slot.date === day;
  });

  const items = [];
  const matched = [];

  slots.forEach(function (slot) {
    const booking = bookingFor(slot, appointments);

    if (booking) {
      matched.push(booking);
    }

    items.push({
      sortTime: slot.start,
      time: formatTime(slot.start) + " - " + formatTime(slot.end),
      slot: slot,
      appointment: booking || null
    });
  });

  appointments.forEach(function (appointment) {
    if (!matched.includes(appointment)) {
      items.push({
        sortTime: appointment.time,
        time: formatTime(appointment.time),
        slot: null,
        appointment: appointment
      });
    }
  });

  return items.sort(function (a, b) {
    return a.sortTime.localeCompare(b.sortTime);
  });
}

function addCell(row, text) {
  const cell = document.createElement("td");
  cell.textContent = text;
  row.appendChild(cell);
}

function createScheduleRow(item) {
  const row = document.createElement("tr");
  const notes = item.appointment ? item.appointment.notes : item.slot.notes;

  addCell(row, item.time);

  const statusCell = document.createElement("td");
  const badge = document.createElement("span");
  badge.className = "badge " + statusOf(item);
  badge.textContent = statusOf(item);
  statusCell.appendChild(badge);
  row.appendChild(statusCell);

  addCell(row, notes || "-");

  return row;
}

function countStatus(items, status) {
  return items.filter(function (item) {
    return statusOf(item) === status;
  }).length;
}

function showDayTitle(items) {
  const cancelled = countStatus(items, "cancelled");
  const open = countStatus(items, "available");
  const booked = items.length - cancelled - open;

  let text = formatLongDate(dateFilter.value) + " - " + countLabel(booked, "appointment") + ", " + countLabel(open, "open slot");

  if (cancelled > 0) {
    text += ", " + cancelled + " cancelled";
  }

  dayTitle.textContent = text;
}

function renderTable() {
  if (dateFilter.value === "") {
    dateFilter.value = todayISO();
  }

  const chosenStatus = statusFilter.value;
  const dayItems = buildDayItems(dateFilter.value);

  const visible = dayItems.filter(function (item) {
    return chosenStatus === "" || statusOf(item) === chosenStatus;
  });

  scheduleBody.innerHTML = "";

  visible.forEach(function (item) {
    scheduleBody.appendChild(createScheduleRow(item));
  });

  showDayTitle(dayItems);

  noResult.textContent = dayItems.length === 0 ? "No time slots or appointments on this day." : "Nothing found.";
  noResult.style.display = visible.length === 0 ? "block" : "none";
}

function shiftDay(days) {
  const date = new Date((dateFilter.value || todayISO()) + "T00:00");
  date.setDate(date.getDate() + days);
  dateFilter.value = toISO(date);
  renderTable();
}

prevDay.addEventListener("click", function () {
  shiftDay(-1);
});

nextDay.addEventListener("click", function () {
  shiftDay(1);
});

todayBtn.addEventListener("click", function () {
  dateFilter.value = todayISO();
  renderTable();
});

dateFilter.addEventListener("change", renderTable);
statusFilter.addEventListener("change", renderTable);

dateFilter.value = startingDay();

setupDoctorPicker(renderTable);
renderTable();
