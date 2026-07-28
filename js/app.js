/*==================================================    OHCDT PROGRAMMING TEST    app.js    ------------------------------------------------    Handles:    • Registration Form Validation    • Save Student Information    • Local Storage    • Loading Screen    • Toast Notifications    • Navigation to instruction.html==================================================*/ "use strict";
/*==================================================    DOM ELEMENTS==================================================*/ const registrationForm =
  document.getElementById("registrationForm");
const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const course = document.getElementById("course");
const phone = document.getElementById("phone");
const studentId = document.getElementById("studentId");
const startBtn = document.getElementById("startBtn");
const loadingOverlay = document.getElementById("loadingOverlay");
const toast = document.getElementById("toast");
/*==================================================    SHOW TOAST==================================================*/ function showToast(
  message,
) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(function () {
    toast.classList.remove("show");
  }, 3000);
}
/*==================================================    SHOW LOADING==================================================*/ function showLoading() {
  if (loadingOverlay) {
    loadingOverlay.style.display = "flex";
  }
}
/*==================================================    HIDE LOADING==================================================*/ function hideLoading() {
  if (loadingOverlay) {
    loadingOverlay.style.display = "none";
  }
}
/*==================================================    EMAIL VALIDATION==================================================*/ function isValidEmail(
  emailAddress,
) {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(emailAddress.trim());
}
/*==================================================    VALIDATE FORM==================================================*/ function validateForm() {
  const validName = fullName.value.trim().length > 1;
  const validEmail = isValidEmail(email.value);
  const validCourse = course.value.trim().length > 1;
  startBtn.disabled = !(validName && validEmail && validCourse);
}
/*==================================================    SAVE STUDENT==================================================*/ function saveStudent() {
  const student = {
    fullName: fullName.value.trim(),
    email: email.value.trim(),
    course: course.value.trim(),
    phone: phone.value.trim(),
    studentId: studentId.value.trim(),
  };
  localStorage.setItem("ohcdt_student", JSON.stringify(student));
}
/*==================================================    CREATE EXAM SESSION==================================================*/ function createExamSession() {
  const exam = {
    started: false,
    startTime: new Date().toLocaleString(),
    endTime: "",
    submitted: false,
    currentSubject: null,
    remainingTime: 3600,
    subjectTime: { html: 900, css: 900, javascript: 900, java: 900 },
    completedSubjects: [],
    answers: { html: {}, css: {}, javascript: {}, java: {} },
    review: { html: [], css: [], javascript: [], java: [] },
    currentQuestionIndex: { html: 0, css: 0, javascript: 0, java: 0 },
    score: {},
    result: {},
    correctReview: [],
  };
  localStorage.setItem("ohcdt_exam", JSON.stringify(exam));
}
/*==================================================    FORM SUBMISSION==================================================*/ registrationForm.addEventListener(
  "submit",
  function (event) {
    event.preventDefault();
    validateForm();
    if (startBtn.disabled) {
      showToast("Please complete all required fields.");
      return;
    }
    saveStudent();
    createExamSession();
    showToast("Registration Successful.");
    showLoading();
    setTimeout(function () {
      window.location.href = "instruction.html";
    }, 1200);
  },
);
/*==================================================    LIVE VALIDATION==================================================*/ fullName.addEventListener(
  "input",
  validateForm,
);
email.addEventListener("input", validateForm);
course.addEventListener("input", validateForm);
/*==================================================    REMOVE EXTRA SPACES==================================================*/ [
  fullName,
  email,
  course,
  phone,
  studentId,
].forEach(function (field) {
  field.addEventListener("blur", function () {
    field.value = field.value.trim();
    validateForm();
  });
});
/*==================================================    PREVENT ENTER SUBMIT IF INVALID==================================================*/ document.addEventListener(
  "keydown",
  function (event) {
    if (event.key === "Enter" && startBtn.disabled) {
      event.preventDefault();
    }
  },
);
/*==================================================    RESTORE PREVIOUS STUDENT DETAILS (OPTIONAL)==================================================*/ function restoreStudentData() {
  const storedStudent = localStorage.getItem("ohcdt_student");
  if (!storedStudent) return;
  try {
    const student = JSON.parse(storedStudent);
    fullName.value = student.fullName || "";
    email.value = student.email || "";
    course.value = student.course || "";
    phone.value = student.phone || "";
    studentId.value = student.studentId || "";
  } catch (error) {
    console.error("Unable to restore student data.", error);
  }
}
/*==================================================    INITIALIZE PAGE==================================================*/ window.addEventListener(
  "load",
  function () {
    hideLoading();
    restoreStudentData();
    validateForm();
  },
);
/*==================================================    DEBUG==================================================*/ console.log(
  "app.js Loaded Successfully.",
);
