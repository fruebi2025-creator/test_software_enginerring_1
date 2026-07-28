/*==================================================
    OHCDT PROGRAMMING TEST
    storage.js
    -----------------------------------------------
    Centralized Local Storage Manager
==================================================*/

("use strict");

/*==================================================
    STORAGE KEYS
==================================================*/

const STORAGE_KEYS = {
  student: "ohcdt_student",

  exam: "ohcdt_exam",
};

/*==================================================
    SAVE DATA
==================================================*/

function saveData(key, value) {
  try {
    localStorage.setItem(
      key,

      JSON.stringify(value),
    );

    return true;
  } catch (error) {
    console.error(
      "Storage Error:",

      error,
    );

    return false;
  }
}

/*==================================================
    LOAD DATA
==================================================*/

function loadData(key) {
  try {
    const data = localStorage.getItem(key);

    if (!data) {
      return null;
    }

    return JSON.parse(data);
  } catch (error) {
    console.error(error);

    return null;
  }
}

/*==================================================
    REMOVE DATA
==================================================*/

function removeData(key) {
  localStorage.removeItem(key);
}

/*==================================================
    CLEAR ENTIRE STORAGE
==================================================*/

function clearExamStorage() {
  removeData(STORAGE_KEYS.student);

  removeData(STORAGE_KEYS.exam);
}

/*==================================================
    STUDENT FUNCTIONS
==================================================*/

function saveStudent(student) {
  return saveData(
    STORAGE_KEYS.student,

    student,
  );
}

function getStudent() {
  return loadData(STORAGE_KEYS.student);
}

/*==================================================
    CREATE EXAM SESSION
==================================================*/

function createExamSession() {
  const session = {
    currentSubject: null,

    submitted: false,

    startTime: new Date().toLocaleString(),

    endTime: "",

    remainingTime: 3600,

    subjectTime: {
      html: 900,

      css: 900,

      javascript: 900,

      java: 900,
    },

    answers: {
      html: {},

      css: {},

      javascript: {},

      java: {},
    },

    review: {
      html: [],

      css: [],

      javascript: [],

      java: [],
    },

    questionOrder: {
      html: [],

      css: [],

      javascript: [],

      java: [],
    },

    currentQuestionIndex: {
      html: 0,

      css: 0,

      javascript: 0,

      java: 0,
    },

    completedSubjects: [],

    score: {},

    result: {},

    correctReview: [],
  };

  saveExam(session);

  return session;
}

/*==================================================
    SAVE EXAM
==================================================*/

function saveExam(exam) {
  return saveData(
    STORAGE_KEYS.exam,

    exam,
  );
}

/*==================================================
    LOAD EXAM
==================================================*/

function getExam() {
  return loadData(STORAGE_KEYS.exam);
}

/*==================================================
    UPDATE CURRENT SUBJECT
==================================================*/

function updateCurrentSubject(subject) {
  const exam = getExam();

  if (!exam) return;

  exam.currentSubject = subject;

  saveExam(exam);
}

/*==================================================
    SAVE ANSWER
==================================================*/

function saveAnswer(
  subject,

  questionId,

  answer,
) {
  const exam = getExam();

  if (!exam) return;

  exam.answers[subject][questionId] = answer;

  saveExam(exam);
}

/*==================================================
    REMOVE ANSWER
==================================================*/

function clearAnswer(
  subject,

  questionId,
) {
  const exam = getExam();

  if (!exam) return;

  delete exam.answers[subject][questionId];

  saveExam(exam);
}

/*==================================================
    SAVE REVIEW STATUS
==================================================*/

function markReview(
  subject,

  questionId,
) {
  const exam = getExam();

  if (!exam) return;

  if (!exam.review[subject].includes(questionId)) {
    exam.review[subject].push(questionId);
  }

  saveExam(exam);
}

/*==================================================
    REMOVE REVIEW STATUS
==================================================*/

function removeReview(
  subject,

  questionId,
) {
  const exam = getExam();

  if (!exam) return;

  exam.review[subject] = exam.review[subject].filter((id) => id !== questionId);

  saveExam(exam);
}

/*==================================================
    COMPLETE SUBJECT
==================================================*/

function completeSubject(subject) {
  const exam = getExam();

  if (!exam) return;

  if (!exam.completedSubjects.includes(subject)) {
    exam.completedSubjects.push(subject);
  }

  saveExam(exam);
}

/*==================================================
    SAVE TIMER
==================================================*/

function saveRemainingTime(
  overall,

  subject,

  seconds,
) {
  const exam = getExam();

  if (!exam) return;

  exam.remainingTime = overall;

  exam.subjectTime[subject] = seconds;

  saveExam(exam);
}

/*==================================================
    SAVE RESULT
==================================================*/

function saveResults(
  score,

  result,

  review,
) {
  const exam = getExam();

  if (!exam) return;

  exam.score = score;

  exam.result = result;

  exam.correctReview = review;

  saveExam(exam);
}

/*==================================================
    SESSION VALIDATION
==================================================*/

function validateExam() {
  const student = getStudent();

  const exam = getExam();

  if (!student) {
    window.location.href = "index.html";

    return false;
  }

  if (!exam) {
    window.location.href = "index.html";

    return false;
  }

  if (exam.submitted) {
    window.location.href = "summary.html";

    return false;
  }

  return true;
}

/*==================================================
    RESTORE SESSION
==================================================*/

function restoreExam() {
  if (!validateExam()) {
    return null;
  }

  return getExam();
}

/*==================================================
    RESET APPLICATION
==================================================*/

function resetApplication() {
  clearExamStorage();

  window.location.href = "index.html";
}

/*==================================================
    LOGOUT
==================================================*/

function logoutExam() {
  if (confirm("Exit the examination?\n\nYour progress has been saved.")) {
    window.location.href = "subject.html";
  }
}

/*==================================================
    DEBUG
==================================================*/

console.log("storage.js Loaded Successfully.");
