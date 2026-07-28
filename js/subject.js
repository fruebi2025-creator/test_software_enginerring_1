/*==================================================
    OHCDT PROGRAMMING TEST
    subject.js
    Part 1
    -----------------------------------------------
    Handles:
    • Initialization
    • Loading Student Details
    • Loading Exam State
    • Updating Subject Status
    • Progress Bar
==================================================*/

"use strict";

/*==================================================
    DOM ELEMENTS
==================================================*/

// Candidate Details
const candidateName = document.getElementById("candidateName");
const candidateEmail = document.getElementById("candidateEmail");
const candidateCourse = document.getElementById("candidateCourse");

// Timer
const overallTimer = document.getElementById("overallTimer");

// Progress
const overallProgress = document.getElementById("overallProgress");
const progressText = document.getElementById("progressText");

// Subject Status
const htmlStatus = document.getElementById("htmlStatus");
const cssStatus = document.getElementById("cssStatus");
const javascriptStatus = document.getElementById("javascriptStatus");
const javaStatus = document.getElementById("javaStatus");

// Subject Cards
const htmlCard = document.getElementById("htmlCard");
const cssCard = document.getElementById("cssCard");
const javascriptCard = document.getElementById("javascriptCard");
const javaCard = document.getElementById("javaCard");

// Buttons
const htmlButton = document.getElementById("startHTML");
const cssButton = document.getElementById("startCSS");
const javascriptButton = document.getElementById("startJavaScript");
const javaButton = document.getElementById("startJava");
const submitButton = document.getElementById("submitExam");

/*==================================================
    LOCAL STORAGE KEYS
==================================================*/

const STUDENT_KEY = "ohcdt_student";
const EXAM_KEY = "ohcdt_exam";

/*==================================================
    GLOBAL VARIABLES
==================================================*/

let student = null;
let exam = null;

/*==================================================
    LOAD STUDENT INFORMATION
==================================================*/

function createDefaultStudent() {
  return {
    fullName: "Guest",
    email: "N/A",
    course: "N/A",
    phone: "",
    studentId: "",
  };
}

function loadStudent() {
  const savedStudent = localStorage.getItem(STUDENT_KEY);

  if (!savedStudent) {
    student = createDefaultStudent();
    localStorage.setItem(STUDENT_KEY, JSON.stringify(student));
  } else {
    try {
      student = JSON.parse(savedStudent);
    } catch (error) {
      console.warn("Unable to parse saved student data.", error);
      student = createDefaultStudent();
      localStorage.setItem(STUDENT_KEY, JSON.stringify(student));
    }
  }

  candidateName.textContent = student.fullName || "N/A";
  candidateEmail.textContent = student.email || "N/A";
  candidateCourse.textContent = student.course || "N/A";
}

/*==================================================
    LOAD EXAM INFORMATION
==================================================*/

function createDefaultExam() {
  return {
    started: true,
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
}

function ensureExamState() {
  if (!exam || typeof exam !== "object") {
    exam = createDefaultExam();
  }

  exam.started = exam.started !== false;
  exam.submitted = Boolean(exam.submitted);
  exam.currentSubject = exam.currentSubject || null;
  exam.remainingTime =
    typeof exam.remainingTime === "number" && exam.remainingTime >= 0
      ? exam.remainingTime
      : 3600;
  exam.completedSubjects = Array.isArray(exam.completedSubjects)
    ? exam.completedSubjects
    : [];
  exam.subjectTime =
    exam.subjectTime && typeof exam.subjectTime === "object"
      ? exam.subjectTime
      : { html: 900, css: 900, javascript: 900, java: 900 };
  exam.answers =
    exam.answers && typeof exam.answers === "object"
      ? exam.answers
      : { html: {}, css: {}, javascript: {}, java: {} };
  exam.review =
    exam.review && typeof exam.review === "object"
      ? exam.review
      : { html: [], css: [], javascript: [], java: [] };
  exam.currentQuestionIndex =
    exam.currentQuestionIndex && typeof exam.currentQuestionIndex === "object"
      ? exam.currentQuestionIndex
      : { html: 0, css: 0, javascript: 0, java: 0 };
  exam.score = exam.score && typeof exam.score === "object" ? exam.score : {};
  exam.result =
    exam.result && typeof exam.result === "object" ? exam.result : {};
  exam.correctReview = Array.isArray(exam.correctReview)
    ? exam.correctReview
    : [];

  localStorage.setItem(EXAM_KEY, JSON.stringify(exam));
}

function loadExam() {
  const savedExam = localStorage.getItem(EXAM_KEY);

  if (!savedExam) {
    exam = createDefaultExam();
    localStorage.setItem(EXAM_KEY, JSON.stringify(exam));
    return;
  }

  try {
    const parsedExam = JSON.parse(savedExam);
    exam = parsedExam && typeof parsedExam === "object" ? parsedExam : null;
  } catch (error) {
    console.warn("Unable to parse saved exam data.", error);
    exam = null;
  }

  ensureExamState();
}

/*==================================================
    SAVE EXAM
==================================================*/

function saveExam() {
  localStorage.setItem(
    EXAM_KEY,

    JSON.stringify(exam),
  );
}

/*==================================================
    FORMAT TIME
==================================================*/

function formatTime(seconds) {
  const hours = Math.floor(seconds / 3600);

  const minutes = Math.floor((seconds % 3600) / 60);

  const secs = seconds % 60;

  return (
    String(hours).padStart(2, "0") +
    ":" +
    String(minutes).padStart(2, "0") +
    ":" +
    String(secs).padStart(2, "0")
  );
}

/*==================================================
    DISPLAY TIMER
==================================================*/

function updateTimerDisplay() {
  ensureExamState();
  overallTimer.textContent = formatTime(exam.remainingTime);
}

/*==================================================
    UPDATE PROGRESS BAR
==================================================*/

function updateProgress() {
  ensureExamState();
  const completed = exam.completedSubjects.length;

  const percentage = (completed / 4) * 100;

  overallProgress.style.width = percentage + "%";

  progressText.textContent = completed + " of 4 Subjects Completed";
}

/*==================================================
    UPDATE SUBJECT STATUS
==================================================*/

function updateSubjectStatus() {
  updateSingleSubject(
    "html",

    htmlStatus,

    htmlCard,

    htmlButton,
  );

  updateSingleSubject(
    "css",

    cssStatus,

    cssCard,

    cssButton,
  );

  updateSingleSubject(
    "javascript",

    javascriptStatus,

    javascriptCard,

    javascriptButton,
  );

  updateSingleSubject(
    "java",

    javaStatus,

    javaCard,

    javaButton,
  );
}

/*==================================================
    UPDATE ONE SUBJECT
==================================================*/

function updateSingleSubject(
  subject,

  statusElement,

  card,

  button,
) {
  ensureExamState();

  card.classList.remove(
    "completed",

    "active",
  );

  button.disabled = false;

  button.textContent =
    "Start " + subject.charAt(0).toUpperCase() + subject.slice(1);

  // Completed
  if (exam.completedSubjects.includes(subject)) {
    statusElement.textContent = "Completed";

    card.classList.add("completed");

    button.disabled = true;

    button.textContent = "Completed";

    return;
  }

  // Active
  if (exam.currentSubject === subject) {
    statusElement.textContent = "In Progress";

    card.classList.add("active");

    button.textContent = "Continue";

    return;
  }

  // Default
  statusElement.textContent = "Not Started";
}

/*==================================================
    PAGE INITIALIZATION
==================================================*/

function initializePage() {
  loadStudent();

  loadExam();

  updateTimerDisplay();

  updateProgress();

  updateSubjectStatus();
}

/*==================================================
    START APPLICATION
==================================================*/

window.addEventListener(
  "load",

  initializePage,
);

console.log("subject.js Part 1 Loaded Successfully.");
/*==================================================
    OHCDT PROGRAMMING TEST
    subject.js
    Part 2
    -----------------------------------------------
    Handles:
    • Starting Subjects
    • Continuing Subjects
    • Saving Current Subject
    • Redirecting to quiz.html
==================================================*/

("use strict");

/*==================================================
    START A SUBJECT
==================================================*/

function startSubject(subjectName) {
  // Prevent reopening completed subjects
  if (exam.completedSubjects.includes(subjectName)) {
    alert("This subject has already been completed.");

    return;
  }

  // Set current subject
  exam.currentSubject = subjectName;

  // Create subject timer object if it doesn't exist
  if (!exam.subjectTime) {
    exam.subjectTime = {};
  }

  // Allocate 15 minutes (900 seconds) per subject
  if (!exam.subjectTime[subjectName]) {
    exam.subjectTime[subjectName] = 15 * 60;
  }

  // Initialize answer container
  if (!exam.answers[subjectName]) {
    exam.answers[subjectName] = {};
  }

  // Initialize review container
  if (!exam.review[subjectName]) {
    exam.review[subjectName] = [];
  }

  // Initialize current question tracker
  if (!exam.currentQuestionIndex) {
    exam.currentQuestionIndex = {};
  }

  if (exam.currentQuestionIndex[subjectName] === undefined) {
    exam.currentQuestionIndex[subjectName] = 0;
  }

  saveExam();

  updateSubjectStatus();

  // Small delay for better UX
  setTimeout(() => {
    window.location.href = "quiz.html";
  }, 300);
}

/*==================================================
    CONTINUE CURRENT SUBJECT
==================================================*/

function continueSubject(subjectName) {
  exam.currentSubject = subjectName;

  saveExam();

  window.location.href = "quiz.html";
}

/*==================================================
    BUTTON CLICK HANDLER
==================================================*/

function handleSubjectSelection(subjectName) {
  // Already completed
  if (exam.completedSubjects.includes(subjectName)) {
    alert("You have already completed this subject.");

    return;
  }

  // Continue if already active
  if (exam.currentSubject === subjectName) {
    continueSubject(subjectName);

    return;
  }

  // Otherwise start subject
  startSubject(subjectName);
}

/*==================================================
    HTML BUTTON
==================================================*/

htmlButton.addEventListener("click", function () {
  handleSubjectSelection("html");
});

/*==================================================
    CSS BUTTON
==================================================*/

cssButton.addEventListener("click", function () {
  handleSubjectSelection("css");
});

/*==================================================
    JAVASCRIPT BUTTON
==================================================*/

javascriptButton.addEventListener("click", function () {
  handleSubjectSelection("javascript");
});

/*==================================================
    JAVA BUTTON
==================================================*/

javaButton.addEventListener("click", function () {
  handleSubjectSelection("java");
});

/*==================================================
    UPDATE BUTTON LABELS
==================================================*/

function refreshButtons() {
  const subjects = [
    {
      name: "html",
      button: htmlButton,
    },

    {
      name: "css",
      button: cssButton,
    },

    {
      name: "javascript",
      button: javascriptButton,
    },

    {
      name: "java",
      button: javaButton,
    },
  ];

  subjects.forEach((item) => {
    if (exam.completedSubjects.includes(item.name)) {
      item.button.textContent = "Completed";

      item.button.disabled = true;
    } else if (exam.currentSubject === item.name) {
      item.button.textContent = "Continue";

      item.button.disabled = false;
    } else {
      const title = item.name.charAt(0).toUpperCase() + item.name.slice(1);

      item.button.textContent = "Start " + title;

      item.button.disabled = false;
    }
  });
}

/*==================================================
    UPDATE PAGE AFTER START
==================================================*/

function updateSubjectPage() {
  updateSubjectStatus();

  updateProgress();

  refreshButtons();
}

/*==================================================
    INITIALIZE PART 2
==================================================*/

window.addEventListener("load", function () {
  updateSubjectPage();
});

console.log("subject.js Part 2 Loaded Successfully.");
/*==================================================
    OHCDT PROGRAMMING TEST
    subject.js
    Part 3
    -----------------------------------------------
    Handles:
    • Subject Completion
    • Final Submission
    • Auto Submission
    • End Time Recording
    • Redirect to summary.html
==================================================*/

("use strict");

/*==================================================
    COMPLETE CURRENT SUBJECT
==================================================*/

function completeCurrentSubject() {
  if (!exam.currentSubject) return;

  const subject = exam.currentSubject;

  // Avoid duplicates
  if (!exam.completedSubjects.includes(subject)) {
    exam.completedSubjects.push(subject);
  }

  exam.currentSubject = null;

  saveExam();

  updateProgress();

  updateSubjectStatus();

  refreshButtons();

  checkExamCompletion();
}

/*==================================================
    CHECK IF ALL SUBJECTS ARE COMPLETED
==================================================*/

function checkExamCompletion() {
  if (exam.completedSubjects.length === 4) {
    setTimeout(function () {
      submitExam(true);
    }, 500);
  }
}

/*==================================================
    RECORD EXAM END TIME
==================================================*/

function recordEndTime() {
  exam.endTime = new Date().toLocaleString();
}

/*==================================================
    CALCULATE TOTAL SCORE
==================================================*/

function calculateScore() {
  let totalCorrect = 0;

  let totalQuestions = 0;

  const subjects = ["html", "css", "javascript", "java"];

  subjects.forEach((subject) => {
    if (!exam.score[subject]) {
      exam.score[subject] = {
        correct: 0,

        total: 30,

        percentage: 0,
      };
    }

    totalCorrect += exam.score[subject].correct;

    totalQuestions += exam.score[subject].total;

    exam.score[subject].percentage = Math.round(
      (exam.score[subject].correct / exam.score[subject].total) * 100,
    );
  });

  exam.totalCorrect = totalCorrect;

  exam.totalQuestions = totalQuestions;

  exam.percentage = Math.round((totalCorrect / totalQuestions) * 100);

  exam.grade = calculateGrade(exam.percentage);
}

/*==================================================
    CALCULATE GRADE
==================================================*/

function calculateGrade(score) {
  if (score >= 90) return "A+";

  if (score >= 80) return "A";

  if (score >= 70) return "B";

  if (score >= 60) return "C";

  if (score >= 50) return "D";

  return "F";
}

/*==================================================
    SUBMIT EXAMINATION
==================================================*/

function submitExam(autoSubmit = false) {
  ensureExamState();

  let proceed = true;

  if (!autoSubmit) {
    proceed = confirm(
      "Are you sure you want to submit your examination?\n\nYou will not be able to make further changes.",
    );
  }

  if (!proceed) return;

  recordEndTime();

  calculateScore();

  exam.submitted = true;

  saveExam();

  localStorage.setItem(
    "ohcdt_exam",

    JSON.stringify(exam),
  );

  window.location.href = "summary.html";
}

/*==================================================
    SUBMIT BUTTON
==================================================*/

submitButton.addEventListener(
  "click",

  function () {
    submitExam(false);
  },
);

/*==================================================
    AUTO SUBMIT WHEN TIME EXPIRES
==================================================*/

function autoSubmitIfExpired() {
  ensureExamState();

  if (exam.remainingTime <= 0) {
    alert(
      "Time is up.\n\nYour examination will now be submitted automatically.",
    );

    submitExam(true);
  }
}

/*==================================================
    CHECK TIMER EVERY SECOND
==================================================*/

setInterval(function () {
  ensureExamState();
  if (!exam.submitted) {
    autoSubmitIfExpired();
  }
}, 1000);

/*==================================================
    PREVENT GOING BACK AFTER SUBMISSION
==================================================*/

window.history.pushState(
  null,

  "",

  window.location.href,
);

window.onpopstate = function () {
  window.history.go(1);
};

/*==================================================
    PREVENT PAGE REFRESH
==================================================*/

window.addEventListener(
  "beforeunload",

  function (e) {
    ensureExamState();
    if (!exam.submitted) {
      e.preventDefault();

      e.returnValue = "Leaving this page may interrupt your examination.";
    }
  },
);

/*==================================================
    DEVELOPER RESET FUNCTION
==================================================*/

function resetExam() {
  localStorage.removeItem("ohcdt_exam");

  localStorage.removeItem("ohcdt_student");
}

/*==================================================
    INITIALIZE FINAL MODULE
==================================================*/

window.addEventListener(
  "load",

  function () {
    updateProgress();

    updateSubjectStatus();

    refreshButtons();

    checkExamCompletion();
  },
);

/*==================================================
    CONSOLE
==================================================*/

console.log("subject.js Part 3 Loaded Successfully.");
