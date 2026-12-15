// ===== 1. Data: load from array of objects =====
let students = [
  { id: 1, name: "sok",  age: 20, gender: "Male" },
  { id: 2, name: "maly", age: 25, gender: "Female" }
];

// null = Add mode, otherwise the ID of the student being edited
let editingId = null;

// ===== DOM elements =====
const form        = document.getElementById("studentForm");
const idInput     = document.getElementById("studentId");
const nameInput   = document.getElementById("studentName");
const ageInput    = document.getElementById("studentAge");
const genderInput = document.getElementById("studentGender");
const submitBtn   = document.getElementById("submitBtn");
const cancelBtn   = document.getElementById("cancelBtn");
const formTitle   = document.getElementById("form-title");
const tableBody   = document.getElementById("studentTableBody");
const emptyState  = document.getElementById("emptyState");
const countBadge  = document.getElementById("countBadge");
const toastEl     = document.getElementById("toast");

const fields = {
  id:     { input: idInput,     error: document.getElementById("idError") },
  name:   { input: nameInput,   error: document.getElementById("nameError") },
  age:    { input: ageInput,    error: document.getElementById("ageError") },
  gender: { input: genderInput, error: document.getElementById("genderError") }
};

const EDIT_ICON = '<svg viewBox="0 0 24 24"><path d="M3 5a2 2 0 0 1 2-2h8l-2 2H5v14h14v-6l2-2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5zm17.3-1.7a1 1 0 0 1 0 1.4L12 13l-3 .8.8-3 8.5-8.5a1 1 0 0 1 1.4 0l.6.6z"/></svg>';
const DELETE_ICON = '<svg viewBox="0 0 24 24"><path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>';

// ===== Render table =====
function renderTable() {
  tableBody.innerHTML = "";

  students.forEach(function (student) {
    const tr = document.createElement("tr");
    if (student.id === editingId) tr.classList.add("editing");

    [student.id, student.name, student.age, student.gender].forEach(function (value) {
      const td = document.createElement("td");
      td.textContent = value;
      tr.appendChild(td);
    });

    const actions = document.createElement("td");
    actions.className = "actions";
    actions.appendChild(makeIconButton("edit", EDIT_ICON, "Edit " + student.name, student.id));
    actions.appendChild(makeIconButton("delete", DELETE_ICON, "Delete " + student.name, student.id));
    tr.appendChild(actions);

    tableBody.appendChild(tr);
  });

  emptyState.hidden = students.length > 0;
  countBadge.textContent = students.length + (students.length === 1 ? " student" : " students");
}

function makeIconButton(action, svg, label, id) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "icon-btn " + action;
  btn.dataset.action = action;
  btn.dataset.id = id;
  btn.setAttribute("aria-label", label);
  btn.title = label;
  btn.innerHTML = svg;
  return btn;
}

// ===== Validation =====
function setError(key, message) {
  const field = fields[key];
  field.error.textContent = message;
  field.input.parentElement.classList.toggle("invalid", Boolean(message));
}

function clearErrors() {
  Object.keys(fields).forEach(function (key) { setError(key, ""); });
}

function validate(data) {
  clearErrors();
  let valid = true;

  if (!Number.isInteger(data.id) || data.id < 1) {
    setError("id", "Enter a whole number of 1 or more.");
    valid = false;
  } else if (editingId === null && students.some(function (s) { return s.id === data.id; })) {
    setError("id", "This ID is already used.");
    valid = false;
  }

  if (data.name === "") {
    setError("name", "Enter the student name.");
    valid = false;
  }

  if (!Number.isInteger(data.age) || data.age < 1 || data.age > 120) {
    setError("age", "Enter an age between 1 and 120.");
    valid = false;
  }

  if (data.gender === "") {
    setError("gender", "Select a gender.");
    valid = false;
  }

  return valid;
}

function readForm() {
  return {
    id: parseInt(idInput.value, 10),
    name: nameInput.value.trim(),
    age: parseInt(ageInput.value, 10),
    gender: genderInput.value
  };
}

// ===== 2. Add =====
function addStudent(data) {
  students.push(data);
  showToast("Student added");
}

// ===== 3. Edit: load the row into the form =====
function startEdit(id) {
  const student = students.find(function (s) { return s.id === id; });
  if (!student) return;

  editingId = id;
  idInput.value = student.id;
  idInput.readOnly = true;
  nameInput.value = student.name;
  ageInput.value = student.age;
  genderInput.value = student.gender;

  formTitle.textContent = "Edit student";
  submitBtn.textContent = "Update Student";
  cancelBtn.hidden = false;

  clearErrors();
  renderTable();
  nameInput.focus();
  nameInput.scrollIntoView({ behavior: "smooth", block: "center" });
}

// ===== 4. Update: save changes to the array =====
function updateStudent(data) {
  const index = students.findIndex(function (s) { return s.id === editingId; });
  if (index === -1) return;
  students[index] = data;
  showToast("Student updated");
}

// ===== 5. Delete =====
function deleteStudent(id) {
  const student = students.find(function (s) { return s.id === id; });
  if (!student) return;
  if (!confirm('Delete "' + student.name + '"?')) return;

  students = students.filter(function (s) { return s.id !== id; });
  if (editingId === id) resetForm();
  renderTable();
  showToast("Student deleted", true);
}

// ===== Form helpers =====
function resetForm() {
  editingId = null;
  form.reset();
  idInput.readOnly = false;
  formTitle.textContent = "Add student";
  submitBtn.textContent = "Add Student";
  cancelBtn.hidden = true;
  clearErrors();
}

let toastTimer;
function showToast(message, isDanger) {
  toastEl.textContent = message;
  toastEl.classList.toggle("danger", Boolean(isDanger));
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2000);
}

// ===== Events =====
form.addEventListener("submit", function (event) {
  event.preventDefault();

  const data = readForm();
  if (editingId !== null) data.id = editingId;

  if (!validate(data)) return;

  if (editingId === null) {
    addStudent(data);
  } else {
    updateStudent(data);
  }

  resetForm();
  renderTable();
});

cancelBtn.addEventListener("click", function () {
  resetForm();
  renderTable();
});

tableBody.addEventListener("click", function (event) {
  const btn = event.target.closest("button[data-action]");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  if (btn.dataset.action === "edit") startEdit(id);
  if (btn.dataset.action === "delete") deleteStudent(id);
});

// ===== Start =====
renderTable();