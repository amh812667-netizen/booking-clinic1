const maxListRows = 5;

function createRow(title, subtitle, side) {
  const row = document.createElement("div");
  row.className = "row-item";

  const info = document.createElement("div");
  const bold = document.createElement("b");
  bold.textContent = title;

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

function slotsOn(day) {
  return loadMySlots()
    .filter(function (slot) {
      return slot.date === day;
    })
    .sort(function (a, b) {
      return a.start.localeCompare(b.start);
    });
}

function createSlotRows(list, appointments) {
  return list.slice(0, maxListRows).map(function (slot) {
    const booking = bookingFor(slot, appointments);
    const title = booking ? patientName(booking) : "Open slot";
    const subtitle = booking ? (booking.notes || booking.status) : (slot.notes || "available");

    return createRow(title, subtitle, formatTime(slot.start) + " - " + formatTime(slot.end));
  });
}

function render() {
  const appointments = myAppointments();
  const today = slotsOn(todayISO());
  const tomorrow = slotsOn(tomorrowISO());

  const coming = loadMySlots().filter(function (slot) {
    return slot.date >= todayISO();
  });

  const booked = coming.filter(function (slot) {
    return bookingFor(slot, appointments);
  }).length;

  document.getElementById("statToday").textContent = today.length;
  document.getElementById("statTomorrow").textContent = tomorrow.length;
  document.getElementById("statUpcoming").textContent = booked;
  document.getElementById("statOpenSlots").textContent = coming.length - booked;

  document.getElementById("todayTitle").textContent = "today - " + formatDate(todayISO());
  document.getElementById("tomorrowTitle").textContent = "tomorrow - " + formatDate(tomorrowISO());
  document.getElementById("tomorrowLink").href = "./daily-schedule.html?date=" + tomorrowISO();

  fillList("todayList", createSlotRows(today, appointments), "No time slots today.");
  fillList("tomorrowList", createSlotRows(tomorrow, appointments), "No time slots tomorrow.");
}

setupDoctorPicker(render);
render();
