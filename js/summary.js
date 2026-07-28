/*==================================================
    OHCDT PROGRAMMING TEST
    summary.js
    -----------------------------------------------
    Handles:
    • Load Student Information
    • Load Examination Result
    • Display Subject Scores
    • Display Overall Result
    • Display Correctly Answered Questions Only
    • Print
    • Download
    • New Test
==================================================*/

"use strict";

/*==================================================
    STORAGE KEYS
==================================================*/

const STUDENT_KEY = "ohcdt_student";
const EXAM_KEY = "ohcdt_exam";

/*==================================================
    GLOBAL VARIABLES
==================================================*/

let student = {};
let exam = {};

/*==================================================
    DOM ELEMENTS
==================================================*/

const studentName = document.getElementById("studentName");

const studentEmail = document.getElementById("studentEmail");

const studentCourse = document.getElementById("studentCourse");

const startTime = document.getElementById("startTime");

const endTime = document.getElementById("endTime");

const duration = document.getElementById("duration");

const subjectResultBody = document.getElementById("subjectResultBody");

const totalCorrect = document.getElementById("totalCorrect");

const totalQuestions = document.getElementById("totalQuestions");

const overallPercentage = document.getElementById("overallPercentage");

const overallGrade = document.getElementById("overallGrade");

const correctAnswerContainer = document.getElementById(
  "correctAnswerContainer",
);

const printBtn = document.getElementById("printBtn");

const downloadBtn = document.getElementById("downloadBtn");

const restartBtn = document.getElementById("restartBtn");

/*==================================================
    LOAD STORAGE
==================================================*/

function loadData() {
  const savedStudent = localStorage.getItem(STUDENT_KEY);

  const savedExam = localStorage.getItem(EXAM_KEY);

  if (!savedStudent || !savedExam) {
    alert("No examination record found.");

    window.location.href = "index.html";

    return;
  }

  student = JSON.parse(savedStudent);

  exam = JSON.parse(savedExam);
}

/*==================================================
    DISPLAY STUDENT
==================================================*/

function displayStudentInformation() {
  studentName.textContent = student.fullName;

  studentEmail.textContent = student.email;

  studentCourse.textContent = student.course;

  startTime.textContent = exam.startTime;

  endTime.textContent = exam.endTime;

  duration.textContent = calculateDuration();
}

/*==================================================
    CALCULATE DURATION
==================================================*/

function calculateDuration() {
  if (!exam.startTime || !exam.endTime) {
    return "-";
  }

  const start = new Date(exam.startTime);

  const end = new Date(exam.endTime);

  const difference = Math.floor((end - start) / 1000);

  const hours = Math.floor(difference / 3600);

  const minutes = Math.floor((difference % 3600) / 60);

  const seconds = difference % 60;

  return;

  hours + "h " + minutes + "m " + seconds + "s";
}

/*==================================================
    DISPLAY SUBJECT TABLE
==================================================*/

function displaySubjectResults() {
  subjectResultBody.innerHTML = "";

  const subjects = ["html", "css", "javascript", "java"];

  subjects.forEach(function (subject) {
    const score = exam.score[subject];

    const row = document.createElement("tr");

    row.innerHTML = `

            <td>${subject.toUpperCase()}</td>

            <td>${score.correct}</td>

            <td>${score.total}</td>

            <td>${score.percentage}%</td>

            <td>${score.grade}</td>

        `;

    subjectResultBody.appendChild(row);
  });
}

/*==================================================
    DISPLAY OVERALL RESULT
==================================================*/

function displayOverallResult() {
  totalCorrect.textContent = exam.result.totalCorrect;

  totalQuestions.textContent = exam.result.totalQuestions;

  overallPercentage.textContent = exam.result.percentage + "%";

  overallGrade.textContent = exam.result.grade;
}

/*==================================================
    DISPLAY CORRECT ANSWERS
==================================================*/

function displayCorrectAnswers() {
  correctAnswerContainer.innerHTML = "";

  if (exam.correctReview.length === 0) {
    correctAnswerContainer.innerHTML = "<p>No correct answers found.</p>";

    return;
  }

  exam.correctReview.forEach(function (item, index) {
    const card = document.createElement("div");

    card.className = "correct-answer-card";

    card.innerHTML = `

        <h3>

            ${index + 1}.
            ${item.subject.toUpperCase()}

        </h3>

        <p>

            <strong>Question:</strong>

            ${item.question}

        </p>

        <p>

            <strong>Your Answer:</strong>

            ${item.studentAnswer}

        </p>

        <p>

            <strong>Correct Answer:</strong>

            ${item.correctAnswer}

        </p>

        <p>

            <strong>Explanation:</strong>

            ${item.explanation}

        </p>

        `;

    correctAnswerContainer.appendChild(card);
  });
}

/*==================================================
    PRINT RESULT
==================================================*/

printBtn.addEventListener(
  "click",

  function () {
    window.print();
  },
);

/*==================================================
    DOWNLOAD RESULT
==================================================*/

downloadBtn.addEventListener(
  "click",

  function () {
    const html = document.documentElement.outerHTML;

    const blob = new Blob(
      [html],

      {
        type: "text/html",
      },
    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download = "OHCDT_Result.html";

    a.click();

    URL.revokeObjectURL(url);
  },
);

/*==================================================
    NEW TEST
==================================================*/

restartBtn.addEventListener(
  "click",

  function () {
    if (confirm("Start a new test?\n\nExisting data will be erased.")) {
      localStorage.removeItem(STUDENT_KEY);

      localStorage.removeItem(EXAM_KEY);

      window.location.href = "index.html";
    }
  },
);

/*==================================================
    INITIALIZE
==================================================*/

function initializeSummary() {
  loadData();

  displayStudentInformation();

  displaySubjectResults();

  displayOverallResult();

  displayCorrectAnswers();
}

/*==================================================
    START
==================================================*/

window.addEventListener(
  "load",

  initializeSummary,
);

console.log("summary.js Loaded Successfully.");
