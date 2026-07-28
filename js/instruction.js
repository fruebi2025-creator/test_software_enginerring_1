/*====================================================    OHCDT PROGRAMMING TEST    instruction.js=====================================================*/ "use strict";
/*=========================================    DOM ELEMENTS=========================================*/ const studentName =
  document.getElementById("studentName");
const studentEmail = document.getElementById("studentEmail");
const studentCourse = document.getElementById("studentCourse");
const studentPhone = document.getElementById("studentPhone");
const studentId = document.getElementById("studentIdDisplay");
const agree = document.getElementById("acceptInstructions");
const continueBtn = document.getElementById("continueBtn");
const message = document.getElementById("instructionMessage");
/*=========================================    LOAD STUDENT DETAILS=========================================*/ function loadStudentDetails() {
  const data = localStorage.getItem("ohcdt_student");
  if (!data) {
    alert("Student information not found.");
    window.location.href = "index.html";
    return;
  }
  const student = JSON.parse(data);

  studentName.textContent = student.fullName || "N/A";
  studentEmail.textContent = student.email || "N/A";
  studentCourse.textContent = student.course || "N/A";
  studentPhone.textContent = student.phone || "N/A";
  studentId.textContent = student.studentId || "N/A";
}
/*=========================================    VALIDATE CHECKBOX=========================================*/ agree.addEventListener(
  "change",
  () => {
    if (agree.checked) {
      continueBtn.disabled = false;
      message.textContent = "You may proceed to the examination.";
      message.style.color = "green";
    } else {
      continueBtn.disabled = true;
      message.textContent = "Please accept the examination instructions.";
      message.style.color = "red";
    }
  },
);
/*=========================================    START EXAMINATION=========================================*/ continueBtn.addEventListener(
  "click",
  () => {
    const storedExam = localStorage.getItem("ohcdt_exam");

    if (!storedExam) {
      alert("Exam session is missing. Please register again.");
      window.location.href = "index.html";
      return;
    }

    const exam = JSON.parse(storedExam);

    if (!exam || typeof exam !== "object") {
      alert("Exam session is invalid. Please register again.");
      window.location.href = "index.html";
      return;
    }

    exam.started = true;
    exam.startTime = new Date().toLocaleString();
    localStorage.setItem("ohcdt_exam", JSON.stringify(exam));
    window.location.href = "subject.html";
  },
);
/*=========================================    PREVENT ACCESS WITHOUT REGISTRATION=========================================*/ window.addEventListener(
  "load",
  () => {
    loadStudentDetails();
  },
);
/*=========================================    WARN BEFORE LEAVING=========================================*/ window.addEventListener(
  "beforeunload",
  function (e) {
    const exam = JSON.parse(localStorage.getItem("ohcdt_exam"));
    if (exam && !exam.started) {
      e.preventDefault();
      e.returnValue = "";
    }
  },
);
/*=========================================    CONSOLE=========================================*/ console.log(
  "Instruction Page Loaded Successfully.",
);
