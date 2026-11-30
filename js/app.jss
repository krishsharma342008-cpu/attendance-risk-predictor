// Demo login details. This is a front-end demonstration, not secure authentication.
const accounts = [
  { username: "admin", password: "admin123", role: "admin" },
  { username: "stu001", password: "student123", role: "student", studentId: "STU001" }
];

// Load saved demo data, or create sample students for the first visit.
let students = JSON.parse(localStorage.getItem("attendwiseStudents")) || [
  { id: "STU001", name: "Aarav Sharma", course: "CSE", semester: "1", records: [
    { date: "2026-11-24", status: "Present" },
    { date: "2026-11-25", status: "Present" },
    { date: "2026-11-26", status: "Absent" },
    { date: "2026-11-27", status: "Present" }
  ]},
  { id: "STU002", name: "Diya Verma", course: "CSE", semester: "1", records: [
    { date: "2026-11-24", status: "Absent" },
    { date: "2026-11-25", status: "Present" },
    { date: "2026-11-26", status: "Absent" },
    { date: "2026-11-27", status: "Absent" }
  ]},
  { id: "STU003", name: "Kabir Singh", course: "ECE", semester: "2", records: [
    { date: "2026-11-24", status: "Present" },
    { date: "2026-11-25", status: "Present" },
    { date: "2026-11-26", status: "Present" },
    { date: "2026-11-27", status: "Present" }
  ]}
];

let currentAccount = null;

function saveData() {
  localStorage.setItem("attendwiseStudents", JSON.stringify(students));
}

function login() {
  const role = document.getElementById("role").value;
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const account = accounts.find(item =>
    item.username === username && item.password === password && item.role === role
  );

  if (!account) {
    document.getElementById("loginMessage").textContent = "Invalid login details. Try the demo account.";
    return;
  }

  currentAccount = account;
  document.getElementById("loginPage").classList.add("hidden");
  document.getElementById("logoutBtn").classList.remove("hidden");

  if (account.role === "admin") {
    document.getElementById("adminPage").classList.remove("hidden");
    refreshAdmin();
  } else {
    document.getElementById("studentPage").classList.remove("hidden");
    showStudentDashboard();
  }
}

function logout() {
  currentAccount = null;
  document.getElementById("loginPage").classList.remove("hidden");
  document.getElementById("adminPage").classList.add("hidden");
  document.getElementById("studentPage").classList.add("hidden");
  document.getElementById("logoutBtn").classList.add("hidden");
  document.getElementById("username").value = "";
  document.getElementById("password").value = "";
  document.getElementById("loginMessage").textContent = "";
}

function getAttendance(student) {
  const total = student.records.length;
  const present = student.records.filter(record => record.status === "Present").length;
  const percentage = total === 0 ? 0 : Math.round((present / total) * 100);
  return { total, present, percentage };
}

function addStudent() {
  const name = document.getElementById("newName").value.trim();
  const id = document.getElementById("newId").value.trim().toUpperCase();
  const course = document.getElementById("newCourse").value.trim();
  const semester = document.getElementById("newSemester").value.trim();
  const message = document.getElementById("studentMessage");

  if (!name || !id || !course || !semester) {
    message.textContent = "Please fill in all student details.";
    return;
  }
  if (students.some(student => student.id === id)) {
    message.textContent = "That student ID already exists.";
    return;
  }

  students.push({ id, name, course, semester, records: [] });
  saveData();
  ["newName", "newId", "newCourse", "newSemester"].forEach(id => document.getElementById(id).value = "");
  message.textContent = "Student added successfully.";
  refreshAdmin();
}

function markAttendance() {
  const id = document.getElementById("attendanceStudent").value;
  const date = document.getElementById("attendanceDate").value;
  const status = document.getElementById("attendanceStatus").value;
  const message = document.getElementById("attendanceMessage");
  const student = students.find(item => item.id === id);

  if (!student || !date) {
    message.textContent = "Choose a student and date.";
    return;
  }
  if (student.records.some(record => record.date === date)) {
    message.textContent = "Attendance for this student and date is already recorded.";
    return;
  }

  student.records.push({ date, status });
  saveData();
  message.textContent = "Attendance saved successfully.";
  refreshAdmin();
}

function renderStudents() {
  const search = document.getElementById("searchStudent").value.toLowerCase();
  const course = document.getElementById("courseFilter").value;
  const semester = document.getElementById("semesterFilter").value;
  const filtered = students.filter(student =>
    (student.name.toLowerCase().includes(search) || student.id.toLowerCase().includes(search)) &&
    (!course || student.course === course) &&
    (!semester || student.semester === semester)
  );

  document.getElementById("studentTable").innerHTML = filtered.map(student => {
    const data = getAttendance(student);
    const risk = data.percentage < 75 && data.total > 0;
    return `<tr>
      <td>${student.name}</td><td>${student.id}</td><td>${student.course}</td><td>${student.semester}</td>
      <td>${data.percentage}% (${data.present}/${data.total})</td>
      <td class="${risk ? "status-risk" : "status-good"}">${data.total === 0 ? "No records" : risk ? "At Risk" : "Good"}</td>
      <td><button onclick="viewHistory('${student.id}')">View</button></td>
    </tr>`;
  }).join("") || '<tr><td colspan="7">No matching students found.</td></tr>';
}

function viewHistory(id) {
  const student = students.find(item => item.id === id);
  const lines = student.records.map(record => `${record.date}: ${record.status}`).join("\\n");
  alert(`${student.name} (${student.id})\\n\\n${lines || "No attendance records yet."}`);
}

function refreshAdmin() {
  const total = students.length;
  const percentages = students.map(student => getAttendance(student).percentage);
  const average = total === 0 ? 0 : Math.round(percentages.reduce((sum, value) => sum + value, 0) / total);
  const riskStudents = students.filter(student => {
    const data = getAttendance(student);
    return data.total > 0 && data.percentage < 75;
  });

  document.getElementById("totalStudents").textContent = total;
  document.getElementById("averageAttendance").textContent = average + "%";
  document.getElementById("riskCount").textContent = riskStudents.length;
  document.getElementById("alertsList").innerHTML = riskStudents.map(student =>
    `<li><strong>${student.name}</strong> (${student.id}) — ${getAttendance(student).percentage}% attendance</li>`
  ).join("") || "<li>No students are currently below 75%.</li>";

  const courseSelect = document.getElementById("courseFilter");
  const semesterSelect = document.getElementById("semesterFilter");
  const oldCourse = courseSelect.value;
  const oldSemester = semesterSelect.value;
  courseSelect.innerHTML = '<option value="">All courses</option>' +
    [...new Set(students.map(student => student.course))].map(value => `<option>${value}</option>`).join("");
  semesterSelect.innerHTML = '<option value="">All semesters</option>' +
    [...new Set(students.map(student => student.semester))].map(value => `<option>${value}</option>`).join("");
  courseSelect.value = oldCourse;
  semesterSelect.value = oldSemester;

  document.getElementById("attendanceStudent").innerHTML = students.map(student =>
    `<option value="${student.id}">${student.name} (${student.id})</option>`
  ).join("");
  renderStudents();
}

function showAdminTab(tab, button) {
  ["students", "attendance", "reports"].forEach(name => {
    document.getElementById(name + "Tab").classList.add("hidden");
  });
  document.getElementById(tab + "Tab").classList.remove("hidden");
  document.querySelectorAll(".tab").forEach(item => item.classList.remove("active"));
  button.classList.add("active");
}

function showStudentDashboard() {
  const student = students.find(item => item.id === currentAccount.studentId);
  if (!student) {
    document.getElementById("studentWelcome").textContent = "Student record not found.";
    return;
  }

  const data = getAttendance(student);
  document.getElementById("studentWelcome").textContent =
    `${student.name} • ${student.id} • ${student.course}, Semester ${student.semester}`;
  document.getElementById("myPercentage").textContent = data.percentage + "%";
  document.getElementById("myPresent").textContent = data.present;
  document.getElementById("myTotal").textContent = data.total;
  document.getElementById("myRisk").textContent = data.total === 0
    ? "No attendance records available yet."
    : data.percentage < 75
      ? "Alert: Your attendance is below 75%. Please contact your faculty."
      : "Your attendance is currently 75% or above.";
  document.getElementById("myRisk").className =
    data.total > 0 && data.percentage < 75 ? "message status-risk" : "message status-good";
  document.getElementById("myHistory").innerHTML = student.records.map(record =>
    `<tr><td>${record.date}</td><td>${record.status}</td></tr>`
  ).join("") || '<tr><td colspan="2">No records yet.</td></tr>';
}

function exportReport() {
  let csv = "Student ID,Name,Course,Semester,Present Classes,Total Classes,Attendance Percentage,Status\\n";
  students.forEach(student => {
    const data = getAttendance(student);
    const status = data.total === 0 ? "No records" : data.percentage < 75 ? "At Risk" : "Good";
    csv += `${student.id},${student.name},${student.course},${student.semester},${data.present},${data.total},${data.percentage}%,${status}\\n`;
  });
  const file = new Blob([csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "attendwise-report.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

// Set today's date automatically for attendance entry.
document.getElementById("attendanceDate").value = new Date().toISOString().slice(0, 10);
