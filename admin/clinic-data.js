const DOCTORS_KEY = "bookClinicDoctors";
const SPECIALTIES_KEY = "bookClinicSpecialties";
const PATIENTS_KEY = "bookClinicPatients";
const APPOINTMENTS_KEY = "bookClinicAppointments";

const defaultDoctors = [
  { id: 1, name: "Ahmed Magdy", specialty: "Cardiology", university: "Cairo University", gradYear: 2008, experience: 17, patients: 6000, fee: 500, page: "doctor-1.html" },
  { id: 2, name: "Sara Mohamed", specialty: "Dermatology", university: "Ain Shams University", gradYear: 2012, experience: 13, patients: 4200, fee: 300, page: "doctor-2.html" },
  { id: 3, name: "Mohamed Ahmed", specialty: "Cardiology", university: "Alexandria University", gradYear: 2011, experience: 14, patients: 5100, fee: 400, page: "doctor-3.html" },
  { id: 4, name: "Ali Mostafa", specialty: "Pediatrics", university: "Mansoura University", gradYear: 2010, experience: 15, patients: 7000, fee: 300, page: "doctor-4.html" },
  { id: 5, name: "Mona Adel", specialty: "Orthopedics", university: "Assiut University", gradYear: 2009, experience: 16, patients: 3800, fee: 400, page: "doctor-5.html" },
  { id: 6, name: "Ahmed Tamer", specialty: "Orthopedics", university: "Tanta University", gradYear: 2013, experience: 12, patients: 3000, fee: 300, page: "doctor-6.html" },
  { id: 7, name: "Omar Khaled", specialty: "Pediatrics", university: "Zagazig University", gradYear: 2014, experience: 11, patients: 3500, fee: 250, page: "doctor-7.html" },
  { id: 8, name: "Esraa Ahmed", specialty: "Cardiology", university: "Al-Azhar University", gradYear: 2012, experience: 13, patients: 4000, fee: 350, page: "doctor-8.html" },
  { id: 9, name: "Laila Samir", specialty: "Dermatology", university: "Cairo University", gradYear: 2011, experience: 14, patients: 5500, fee: 350, page: "doctor-9.html" },
  { id: 10, name: "Moaz Hafez", specialty: "Pediatrics", university: "Beni-Suef University", gradYear: 2015, experience: 10, patients: 2800, fee: 200, page: "doctor-10.html" }
];

const defaultPatients = [
  { id: "001", name: "أحمد محمد", phone: "01012345678", appointment: "10 Dec 2026 - 10:30 AM", lastBooking: "2026-12-02" },
  { id: "002", name: "سارة علي", phone: "01098765432", appointment: "15 Dec 2026 - 01:00 PM", lastBooking: "2026-12-03" },
  { id: "003", name: "محمود حسن", phone: "01155544433", appointment: "", lastBooking: "2026-11-28" },
  { id: "004", name: "منى إبراهيم", phone: "01223344556", appointment: "12 Dec 2026 - 09:00 AM", lastBooking: "2026-12-04" },
  { id: "005", name: "يوسف عادل", phone: "01066778899", appointment: "18 Dec 2026 - 11:30 AM", lastBooking: "2026-12-05" },
  { id: "006", name: "نورهان السيد", phone: "01277889900", appointment: "", lastBooking: "2026-11-29" },
  { id: "007", name: "كريم طارق", phone: "01511223344", appointment: "20 Dec 2026 - 03:00 PM", lastBooking: "2026-12-06" },
  { id: "008", name: "ليلى سمير", phone: "01033445566", appointment: "22 Dec 2026 - 02:00 PM", lastBooking: "2026-12-06" }
];

const defaultAppointments = [
  { id: 1, patientId: "001", doctorId: 1, date: "2026-12-10", time: "10:30", status: "upcoming", notes: "" },
  { id: 2, patientId: "004", doctorId: 5, date: "2026-12-12", time: "09:00", status: "upcoming", notes: "" },
  { id: 3, patientId: "002", doctorId: 2, date: "2026-12-15", time: "13:00", status: "upcoming", notes: "" },
  { id: 4, patientId: "005", doctorId: 6, date: "2026-12-18", time: "11:30", status: "upcoming", notes: "" },
  { id: 5, patientId: "007", doctorId: 3, date: "2026-12-20", time: "15:00", status: "upcoming", notes: "" },
  { id: 6, patientId: "008", doctorId: 9, date: "2026-12-22", time: "14:00", status: "upcoming", notes: "" },
  { id: 7, patientId: "006", doctorId: 7, date: "2026-11-29", time: "12:00", status: "completed", notes: "" },
  { id: 8, patientId: "003", doctorId: 4, date: "2026-11-28", time: "10:00", status: "cancelled", notes: "" },
  { id: 9, patientId: "001", doctorId: 1, date: "2026-11-03", time: "10:00", status: "completed", notes: "" },
  { id: 10, patientId: "002", doctorId: 2, date: "2026-11-05", time: "11:00", status: "completed", notes: "" },
  { id: 11, patientId: "004", doctorId: 4, date: "2026-11-10", time: "09:30", status: "completed", notes: "" },
  { id: 12, patientId: "005", doctorId: 5, date: "2026-11-12", time: "13:00", status: "completed", notes: "" },
  { id: 13, patientId: "007", doctorId: 3, date: "2026-11-17", time: "12:30", status: "completed", notes: "" },
  { id: 14, patientId: "008", doctorId: 9, date: "2026-11-19", time: "15:00", status: "completed", notes: "" },
  { id: 15, patientId: "006", doctorId: 2, date: "2026-11-20", time: "10:30", status: "cancelled", notes: "" },
  { id: 16, patientId: "001", doctorId: 8, date: "2026-11-24", time: "10:00", status: "completed", notes: "" },
  { id: 17, patientId: "002", doctorId: 6, date: "2026-11-26", time: "14:30", status: "completed", notes: "" },
  { id: 18, patientId: "004", doctorId: 10, date: "2026-12-01", time: "11:00", status: "completed", notes: "" },
  { id: 19, patientId: "008", doctorId: 1, date: "2026-12-04", time: "09:00", status: "completed", notes: "" }
];

const defaultFee = 300;

const defaultSpecialties = ["Cardiology", "Dermatology", "Pediatrics", "Orthopedics"];

function copyOf(list) {
  return JSON.parse(JSON.stringify(list));
}

function readList(key, fallback) {
  try {
    const raw = localStorage.getItem(key);

    if (!raw) {
      return copyOf(fallback);
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : copyOf(fallback);
  } catch (error) {
    return copyOf(fallback);
  }
}

function writeList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
    return true;
  } catch (error) {
    return false;
  }
}

function feeOf(doctor) {
  return typeof doctor.fee === "number" ? doctor.fee : defaultFee;
}

function loadDoctors() {
  return readList(DOCTORS_KEY, defaultDoctors);
}

function saveDoctors(list) {
  return writeList(DOCTORS_KEY, list);
}

function loadSpecialties() {
  return readList(SPECIALTIES_KEY, defaultSpecialties);
}

function saveSpecialties(list) {
  return writeList(SPECIALTIES_KEY, list);
}

function loadPatients() {
  return readList(PATIENTS_KEY, defaultPatients);
}

function savePatients(list) {
  return writeList(PATIENTS_KEY, list);
}

function loadAppointments() {
  return readList(APPOINTMENTS_KEY, defaultAppointments);
}

function saveAppointments(list) {
  return writeList(APPOINTMENTS_KEY, list);
}
