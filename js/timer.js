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
let timerExam = null;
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
    if (typeof createExamSession === "function") {
      const createdExam = createExamSession();
      if (createdExam) {
        return createdExam;
      }
    }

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
  if (!timerExam) {
    return;
  }

  if (overallTimerElement) {
    overallTimerElement.textContent = formatTime(timerExam.remainingTime);
  }

  if (subjectTimerElement) {
    const subjectSeconds =
      timerExam.currentSubject && timerExam.subjectTime
        ? Number(timerExam.subjectTime[timerExam.currentSubject]) || 0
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
  if (!timerExam) {
    return;
  }

  updateSingleTimer(overallTimerElement, timerExam.remainingTime);

  const subjectSeconds =
    timerExam.currentSubject && timerExam.subjectTime
      ? Number(timerExam.subjectTime[timerExam.currentSubject]) || 0
      : 0;

  updateSingleTimer(subjectTimerElement, subjectSeconds);
}

/*==================================================
    TIMER CONTROL
==================================================*/

function startTimers() {
  stopTimers();

  if (!timerExam || isExamSubmitted(timerExam)) {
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
  if (!timerExam) {
    return;
  }

  saveExamSession(timerExam);
}

function tick() {
  timerExam = loadExamSession();

  if (!timerExam) {
    stopTimers();
    return;
  }

  if (isExamSubmitted(timerExam)) {
    stopTimers();
    safeRedirect("summary.html");
    return;
  }

  if (timerExam.remainingTime > 0) {
    timerExam.remainingTime -= 1;
  }

  if (
    timerExam.currentSubject &&
    timerExam.subjectTime &&
    typeof timerExam.subjectTime[timerExam.currentSubject] === "number" &&
    timerExam.subjectTime[timerExam.currentSubject] > 0
  ) {
    timerExam.subjectTime[timerExam.currentSubject] -= 1;
  }

  saveTimerState();
  updateTimerDisplays();
  updateTimerColors();
  checkTimers();
}

function checkTimers() {
  if (!timerExam) {
    return;
  }

  if (timerExam.remainingTime <= 0) {
    handleOverallTimeout();
    return;
  }

  if (
    timerExam.currentSubject &&
    timerExam.subjectTime &&
    typeof timerExam.subjectTime[timerExam.currentSubject] === "number" &&
    timerExam.subjectTime[timerExam.currentSubject] <= 0
  ) {
    handleSubjectTimeout();
  }
}

function handleOverallTimeout() {
  if (!timerExam || isExamSubmitted(timerExam)) {
    return;
  }

  stopTimers();

  timerExam.remainingTime = 0;
  saveTimerState();

  safeShowToast("Overall examination time expired.");
  submitExamination();
}

function handleSubjectTimeout() {
  if (!timerExam || !timerExam.currentSubject) {
    return;
  }

  stopTimers();

  const expiredSubject = timerExam.currentSubject;
  timerExam.subjectTime[expiredSubject] = 0;
  saveTimerState();

  safeShowToast(expiredSubject.toUpperCase() + " time completed.");
  completeCurrentSubject();
  moveToNextSubject();
}

function completeCurrentSubject() {
  if (!timerExam || !timerExam.currentSubject) {
    return;
  }

  const subject = timerExam.currentSubject;
  timerExam.completedSubjects = ensureArray(timerExam.completedSubjects);

  if (!timerExam.completedSubjects.includes(subject)) {
    timerExam.completedSubjects.push(subject);
  }

  timerExam.currentSubject = null;
  saveTimerState();
}

function moveToNextSubject() {
  if (!timerExam) {
    return;
  }

  const nextSubject = findNextUnfinishedSubject(timerExam);

  if (nextSubject) {
    timerExam.currentSubject = nextSubject;
    ensureSubjectTimeMap(timerExam);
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
  if (!timerExam || isExamSubmitted(timerExam)) {
    return;
  }

  if (typeof finishExamination === "function") {
    finishExamination();
    return;
  }

  timerExam.submitted = true;
  timerExam.endTime = new Date().toLocaleString();
  saveTimerState();

  window.setTimeout(() => {
    safeRedirect("summary.html");
  }, 1000);
}

/*==================================================
    INITIALIZATION
==================================================*/

function initializeTimers() {
  timerExam = loadExamSession();

  if (!timerExam) {
    return;
  }

  if (isExamSubmitted(timerExam)) {
    safeRedirect("summary.html");
    return;
  }

  overallTimerElement = getTimerElement("overallTimer");
  subjectTimerElement = getTimerElement("subjectTimer");

  ensureExamDefaults(timerExam);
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
