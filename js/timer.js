"use strict";

/*==================================================
    OHCDT PROGRAMMING TEST
    timer.js
    -----------------------------------------------
    Handles:
    • Overall Examination Timer
    • Subject Timer
    • Timer Restoration
    • Auto Save
    • Timer State Styling
    • Subject Navigation
    • Auto Submission
==================================================*/

const TOTAL_EXAM_TIME = 60 * 60; // 3600 seconds
const SUBJECT_TIME = 15 * 60; // 900 seconds
const TIMER_TICK_MS = 1000;
const SUBJECTS = ["html", "css", "javascript", "java"];

let timerInterval = null;
let exam = null;
let overallTimerElement = null;
let subjectTimerElement = null;

/*==================================================
    DOM HELPERS
==================================================*/

function getTimerElement(id) {
  if (typeof document === "undefined") {
    return null;
  }

  return document.getElementById(id);
}

function safeRedirect(url) {
  if (typeof window !== "undefined") {
    window.location.href = url;
  }
}

function safeShowToast(message) {
  if (typeof showToast === "function") {
    showToast(message);
    return;
  }

  if (typeof console !== "undefined") {
    console.info("Toast:", message);
  }
}

/*==================================================
    EXAM SESSION HELPERS
==================================================*/

function loadExamSession() {
  const storedExam = typeof getExam === "function" ? getExam() : null;

  if (!storedExam) {
    safeRedirect("index.html");
    return null;
  }

  return storedExam;
}

function saveExamSession(examData) {
  if (examData && typeof saveExam === "function") {
    saveExam(examData);
  }
}

function ensureArray(value) {
  return Array.isArray(value) ? value : [];
}

function ensureSubjectTimeMap(examData) {
  if (!examData.subjectTime || typeof examData.subjectTime !== "object") {
    examData.subjectTime = {};
  }

  SUBJECTS.forEach((subject) => {
    if (
      typeof examData.subjectTime[subject] !== "number" ||
      examData.subjectTime[subject] < 0
    ) {
      examData.subjectTime[subject] = SUBJECT_TIME;
    }
  });
}

function findNextUnfinishedSubject(examData) {
  const completedSubjects = ensureArray(examData.completedSubjects);

  for (const subject of SUBJECTS) {
    if (!completedSubjects.includes(subject)) {
      return subject;
    }
  }

  return null;
}

function ensureCurrentSubject(examData) {
  const completedSubjects = ensureArray(examData.completedSubjects);

  if (
    !examData.currentSubject ||
    !SUBJECTS.includes(examData.currentSubject) ||
    completedSubjects.includes(examData.currentSubject)
  ) {
    examData.currentSubject = findNextUnfinishedSubject(examData);
  }
}

function ensureExamDefaults(examData) {
  examData.remainingTime =
    typeof examData.remainingTime === "number" && examData.remainingTime >= 0
      ? examData.remainingTime
      : TOTAL_EXAM_TIME;

  examData.subjectTime = examData.subjectTime || {};
  ensureSubjectTimeMap(examData);

  examData.completedSubjects = ensureArray(examData.completedSubjects);
  examData.submitted = Boolean(examData.submitted);
  examData.currentSubject = examData.currentSubject || null;

  ensureCurrentSubject(examData);

  if (!examData.currentSubject) {
    if (examData.completedSubjects.length === SUBJECTS.length) {
      submitExamination();
    }
  }
}

function isExamSubmitted(examData) {
  return examData && examData.submitted === true;
}

/*==================================================
    TIME FORMATTING
==================================================*/

function formatTime(seconds) {
  const safeSeconds = typeof seconds === "number" && seconds >= 0 ? seconds : 0;

  const hrs = Math.floor(safeSeconds / 3600);
  const mins = Math.floor((safeSeconds % 3600) / 60);
  const secs = safeSeconds % 60;

  return (
    String(hrs).padStart(2, "0") +
    ":" +
    String(mins).padStart(2, "0") +
    ":" +
    String(secs).padStart(2, "0")
  );
}

function formatMinutes(seconds) {
  const safeSeconds = typeof seconds === "number" && seconds >= 0 ? seconds : 0;

  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;

  return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
}

/*==================================================
    TIMER DISPLAY
==================================================*/

function updateTimerDisplays() {
  if (!exam) {
    return;
  }

  if (overallTimerElement) {
    overallTimerElement.textContent = formatTime(exam.remainingTime);
  }

  if (subjectTimerElement) {
    const subjectSeconds =
      exam.currentSubject && exam.subjectTime
        ? Number(exam.subjectTime[exam.currentSubject]) || 0
        : 0;

    subjectTimerElement.textContent = formatMinutes(subjectSeconds);
  }
}

function clearTimerClasses(element) {
  if (!element || !element.classList) {
    return;
  }

  element.classList.remove("green", "orange", "red", "flash");
}

function updateSingleTimer(element, seconds) {
  if (!element) {
    return;
  }

  clearTimerClasses(element);

  if (seconds > 300) {
    element.classList.add("green");
  } else if (seconds > 60) {
    element.classList.add("orange");
  } else {
    element.classList.add("red", "flash");
  }
}

function updateTimerColors() {
  if (!exam) {
    return;
  }

  updateSingleTimer(overallTimerElement, exam.remainingTime);

  const subjectSeconds =
    exam.currentSubject && exam.subjectTime
      ? Number(exam.subjectTime[exam.currentSubject]) || 0
      : 0;

  updateSingleTimer(subjectTimerElement, subjectSeconds);
}

/*==================================================
    TIMER CONTROL
==================================================*/

function startTimers() {
  stopTimers();

  if (!exam || isExamSubmitted(exam)) {
    return;
  }

  timerInterval = window.setInterval(tick, TIMER_TICK_MS);
}

function stopTimers() {
  if (timerInterval !== null) {
    window.clearInterval(timerInterval);
    timerInterval = null;
  }
}

function saveTimerState() {
  if (!exam) {
    return;
  }

  saveExamSession(exam);
}

function tick() {
  exam = loadExamSession();

  if (!exam) {
    stopTimers();
    return;
  }

  if (isExamSubmitted(exam)) {
    stopTimers();
    safeRedirect("summary.html");
    return;
  }

  if (exam.remainingTime > 0) {
    exam.remainingTime -= 1;
  }

  if (
    exam.currentSubject &&
    exam.subjectTime &&
    typeof exam.subjectTime[exam.currentSubject] === "number" &&
    exam.subjectTime[exam.currentSubject] > 0
  ) {
    exam.subjectTime[exam.currentSubject] -= 1;
  }

  saveTimerState();
  updateTimerDisplays();
  updateTimerColors();
  checkTimers();
}

function checkTimers() {
  if (!exam) {
    return;
  }

  if (exam.remainingTime <= 0) {
    handleOverallTimeout();
    return;
  }

  if (
    exam.currentSubject &&
    exam.subjectTime &&
    typeof exam.subjectTime[exam.currentSubject] === "number" &&
    exam.subjectTime[exam.currentSubject] <= 0
  ) {
    handleSubjectTimeout();
  }
}

function handleOverallTimeout() {
  if (!exam || isExamSubmitted(exam)) {
    return;
  }

  stopTimers();

  exam.remainingTime = 0;
  saveTimerState();

  safeShowToast("Overall examination time expired.");
  submitExamination();
}

function handleSubjectTimeout() {
  if (!exam || !exam.currentSubject) {
    return;
  }

  stopTimers();

  const expiredSubject = exam.currentSubject;
  exam.subjectTime[expiredSubject] = 0;
  saveTimerState();

  safeShowToast(expiredSubject.toUpperCase() + " time completed.");
  completeCurrentSubject();
  moveToNextSubject();
}

function completeCurrentSubject() {
  if (!exam || !exam.currentSubject) {
    return;
  }

  const subject = exam.currentSubject;
  exam.completedSubjects = ensureArray(exam.completedSubjects);

  if (!exam.completedSubjects.includes(subject)) {
    exam.completedSubjects.push(subject);
  }

  exam.currentSubject = null;
  saveTimerState();
}

function moveToNextSubject() {
  if (!exam) {
    return;
  }

  const nextSubject = findNextUnfinishedSubject(exam);

  if (nextSubject) {
    exam.currentSubject = nextSubject;
    ensureSubjectTimeMap(exam);
    saveTimerState();

    safeShowToast("Loading " + nextSubject.toUpperCase() + "...");

    window.setTimeout(() => {
      safeRedirect("quiz.html");
    }, 800);
    return;
  }

  submitExamination();
}

function submitExamination() {
  if (!exam || isExamSubmitted(exam)) {
    return;
  }

  if (typeof finishExamination === "function") {
    finishExamination();
    return;
  }

  exam.submitted = true;
  exam.endTime = new Date().toLocaleString();
  saveTimerState();

  window.setTimeout(() => {
    safeRedirect("summary.html");
  }, 1000);
}

/*==================================================
    INITIALIZATION
==================================================*/

function initializeTimers() {
  exam = loadExamSession();

  if (!exam) {
    return;
  }

  if (isExamSubmitted(exam)) {
    safeRedirect("summary.html");
    return;
  }

  overallTimerElement = getTimerElement("overallTimer");
  subjectTimerElement = getTimerElement("subjectTimer");

  ensureExamDefaults(exam);
  saveTimerState();

  updateTimerDisplays();
  updateTimerColors();
  checkTimers();
}

window.addEventListener("load", () => {
  initializeTimers();
  startTimers();
});

/*==================================================
    DEBUG
==================================================*/

if (typeof console !== "undefined") {
  console.log("timer.js Loaded Successfully.");
}
