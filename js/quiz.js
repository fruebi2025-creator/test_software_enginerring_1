/*==================================================
    OHCDT PROGRAMMING TEST
    quiz.js
    Part 1A
    -----------------------------------------------
    Handles:
    • Global Variables
    • DOM References
    • Loading Student
    • Loading Exam State
    • Application Initialization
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

let student = null;
let exam = null;
let questionData = {};

let currentSubject = "";
let currentQuestions = [];

let currentQuestionIndex = 0;

let totalQuestions = 30;

/*==================================================
    DOM ELEMENTS
==================================================*/

// Candidate
const candidateName = document.getElementById("candidateName");

const candidateEmail = document.getElementById("candidateEmail");

const candidateCourse = document.getElementById("candidateCourse");

const currentSubjectLabel = document.getElementById("currentSubject");

// Timers
const overallTimer = document.getElementById("overallTimer");

const subjectTimer = document.getElementById("subjectTimer");

// Progress
const overallProgress = document.getElementById("overallProgress");

const subjectProgress = document.getElementById("subjectProgress");

const progressText = document.getElementById("progressText");

const subjectProgressText = document.getElementById("subjectProgressText");

// Subject Status
const htmlStatus = document.getElementById("htmlStatus");

const cssStatus = document.getElementById("cssStatus");

const javascriptStatus = document.getElementById("javascriptStatus");

const javaStatus = document.getElementById("javaStatus");

// Question Header
const questionNumber = document.getElementById("questionNumber");

const questionId = document.getElementById("questionId");

// Question
const questionText = document.getElementById("questionText");

// Option Labels
const optionAText = document.getElementById("optionAText");

const optionBText = document.getElementById("optionBText");

const optionCText = document.getElementById("optionCText");

const optionDText = document.getElementById("optionDText");

// Radio Buttons
const optionA = document.getElementById("optionA");

const optionB = document.getElementById("optionB");

const optionC = document.getElementById("optionC");

const optionD = document.getElementById("optionD");

// Buttons
const previousBtn = document.getElementById("previousBtn");

const nextBtn = document.getElementById("nextBtn");

const saveBtn = document.getElementById("saveBtn");

const clearBtn = document.getElementById("clearBtn");

const reviewBtn = document.getElementById("reviewBtn");

const submitSubjectBtn = document.getElementById("submitSubjectBtn");

const backSubjectsBtn = document.getElementById("backSubjectsBtn");

// Status Labels
const selectedAnswer = document.getElementById("selectedAnswer");

const reviewStatus = document.getElementById("reviewStatus");

const saveStatus = document.getElementById("saveStatus");

const remainingQuestions = document.getElementById("remainingQuestions");

// Navigator
const navigatorContainer = document.getElementById("questionNavigator");

// Loading
const loadingOverlay = document.getElementById("loadingOverlay");

// Toast
const toast = document.getElementById("toast");

/*==================================================
    LOAD STUDENT
==================================================*/

function loadStudent() {
  const saved = localStorage.getItem(STUDENT_KEY);

  if (!saved) {
    student = {
      fullName: "Guest",
      email: "guest@example.com",
      course: "N/A",
    };

    localStorage.setItem(STUDENT_KEY, JSON.stringify(student));
  } else {
    try {
      student = JSON.parse(saved);
    } catch (error) {
      student = {
        fullName: "Guest",
        email: "guest@example.com",
        course: "N/A",
      };

      localStorage.setItem(STUDENT_KEY, JSON.stringify(student));
    }
  }

  candidateName.textContent = student.fullName || "N/A";

  candidateEmail.textContent = student.email || "N/A";

  candidateCourse.textContent = student.course || "N/A";

  return true;
}

/*==================================================
    LOAD EXAM
==================================================*/

function normalizeSubject(subject) {
  if (!subject) {
    return "";
  }

  const normalized = String(subject).toLowerCase().trim();

  const mapping = {
    html: "html",
    css: "css",
    javascript: "javascript",
    java: "java",
  };

  return mapping[normalized] || normalized;
}

function loadExam() {
  const saved = localStorage.getItem(EXAM_KEY);

  if (!saved) {
    exam = {
      started: true,
      startTime: new Date().toLocaleString(),
      endTime: "",
      submitted: false,
      currentSubject: "html",
      remainingTime: 3600,
      subjectTime: { html: 900, css: 900, javascript: 900, java: 900 },
      completedSubjects: [],
      answers: { html: {}, css: {}, javascript: {}, java: {} },
      review: { html: [], css: [], javascript: [], java: [] },
      questionOrder: { html: [], css: [], javascript: [], java: [] },
      currentQuestionIndex: { html: 0, css: 0, javascript: 0, java: 0 },
      score: {},
      result: {},
      correctReview: [],
    };

    localStorage.setItem(EXAM_KEY, JSON.stringify(exam));
  } else {
    try {
      exam = JSON.parse(saved);
    } catch (error) {
      exam = null;
    }

    if (!exam || typeof exam !== "object") {
      exam = {
        started: true,
        startTime: new Date().toLocaleString(),
        endTime: "",
        submitted: false,
        currentSubject: "html",
        remainingTime: 3600,
        subjectTime: { html: 900, css: 900, javascript: 900, java: 900 },
        completedSubjects: [],
        answers: { html: {}, css: {}, javascript: {}, java: {} },
        review: { html: [], css: [], javascript: [], java: [] },
        questionOrder: { html: [], css: [], javascript: [], java: [] },
        currentQuestionIndex: { html: 0, css: 0, javascript: 0, java: 0 },
        score: {},
        result: {},
        correctReview: [],
      };

      localStorage.setItem(EXAM_KEY, JSON.stringify(exam));
    }
  }

  currentSubject = normalizeSubject(exam.currentSubject || "html");

  currentSubjectLabel.textContent = currentSubject.toUpperCase();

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

  exam.completedSubjects = Array.isArray(exam.completedSubjects)
    ? exam.completedSubjects
    : [];

  exam.questionOrder =
    exam.questionOrder && typeof exam.questionOrder === "object"
      ? exam.questionOrder
      : { html: [], css: [], javascript: [], java: [] };

  if (!exam.answers[currentSubject]) {
    exam.answers[currentSubject] = {};
  }

  if (!exam.review[currentSubject]) {
    exam.review[currentSubject] = [];
  }

  if (!exam.questionOrder[currentSubject]) {
    exam.questionOrder[currentSubject] = [];
  }

  if (typeof exam.currentQuestionIndex[currentSubject] !== "number") {
    exam.currentQuestionIndex[currentSubject] = 0;
  }

  currentQuestionIndex = exam.currentQuestionIndex[currentSubject] || 0;

  saveExam();

  return true;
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
    SHOW LOADING
==================================================*/

function showLoading() {
  if (loadingOverlay) {
    loadingOverlay.style.display = "flex";
  }
}

/*==================================================
    HIDE LOADING
==================================================*/

function hideLoading() {
  if (loadingOverlay) {
    loadingOverlay.style.display = "none";
  }
}

/*==================================================
    SHOW TOAST
==================================================*/

function showToast(message) {
  toast.textContent = message;

  toast.classList.add("show");

  setTimeout(function () {
    toast.classList.remove("show");
  }, 2500);
}

/*==================================================
    INITIALIZE APPLICATION
==================================================*/

async function initializeQuiz() {
  const studentLoaded = loadStudent();
  const examLoaded = loadExam();

  if (!studentLoaded || !examLoaded) {
    hideLoading();
    return;
  }

  try {
    await loadQuestions();
  } catch (error) {
    console.error(error);
    hideLoading();
  }
}

/*==================================================
    START APPLICATION
==================================================*/

window.addEventListener(
  "load",

  function () {
    initializeQuiz();
  },
);

console.log("quiz.js Part 1A Loaded Successfully.");
/*==================================================
    OHCDT PROGRAMMING TEST
    quiz.js
    Part 1B
    -----------------------------------------------
    Handles:
    • Load question.json
    • Validate JSON
    • Load Current Subject Questions
    • Shuffle Questions
    • Restore Question Position
    • Generate Navigator
    • Display First Question
==================================================*/

("use strict");

/*==================================================
    LOAD QUESTION.JSON
==================================================*/

async function loadQuestions() {
  try {
    const candidates = [
      "data/question.json",
      "./data/question.json",
      "../data/question.json",
    ];
    let response = null;
    let lastError = null;

    for (const url of candidates) {
      try {
        response = await fetch(url);
        if (response.ok) {
          break;
        }
        lastError = new Error(`Unable to load ${url}`);
      } catch (error) {
        lastError = error;
      }
    }

    if (!response || !response.ok) {
      throw lastError || new Error("Unable to load question.json");
    }

    questionData = await response.json();

    validateQuestionData();
    prepareCurrentSubject();
  } catch (error) {
    console.error(error);

    hideLoading();

    alert(
      "Unable to load examination questions.\nPlease contact the administrator.",
    );
  }
}

/*==================================================
    VALIDATE JSON STRUCTURE
==================================================*/

function validateQuestionData() {
  const requiredSubjects = ["html", "css", "javascript", "java"];

  requiredSubjects.forEach((subject) => {
    if (!questionData.hasOwnProperty(subject)) {
      throw new Error(subject + " questions missing.");
    }

    if (!Array.isArray(questionData[subject])) {
      throw new Error(subject + " must contain an array.");
    }
  });
}

/*==================================================
    PREPARE CURRENT SUBJECT
==================================================*/

function prepareCurrentSubject() {
  const subjectKey = normalizeSubject(currentSubject);
  const subjectQuestions = questionData[subjectKey];

  if (!Array.isArray(subjectQuestions)) {
    throw new Error(`No questions found for subject: ${subjectKey}`);
  }

  currentSubject = subjectKey;
  currentQuestions = subjectQuestions.map((question) => ({ ...question }));

  shuffleQuestions(currentQuestions);
  restoreSavedOrder();
  generateNavigator();
  displayQuestion();
  updateProgressDisplay();
  updateSubjectStatusDisplay();
  hideLoading();
}

/*==================================================
    SHUFFLE QUESTIONS
==================================================*/

function shuffleQuestions(array) {
  // Do not reshuffle if already stored

  if (exam.questionOrder && exam.questionOrder[currentSubject]) {
    return;
  }

  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [array[i], array[j]] = [array[j], array[i]];
  }

  if (!exam.questionOrder) {
    exam.questionOrder = {};
  }

  exam.questionOrder[currentSubject] = array.map((question) => question.id);

  saveExam();
}

/*==================================================
    RESTORE SAVED QUESTION ORDER
==================================================*/

function restoreSavedOrder() {
  if (!exam.questionOrder || !exam.questionOrder[currentSubject]) {
    return;
  }

  const savedOrder = exam.questionOrder[currentSubject];

  currentQuestions.sort(function (a, b) {
    return savedOrder.indexOf(a.id) - savedOrder.indexOf(b.id);
  });
}

/*==================================================
    UPDATE PROGRESS DISPLAY
==================================================*/

function updateProgressDisplay() {
  subjectProgress.style.width =
    ((currentQuestionIndex + 1) / currentQuestions.length) * 100 + "%";

  subjectProgressText.textContent =
    "Question " + (currentQuestionIndex + 1) + " of " + currentQuestions.length;
}

/*==================================================
    UPDATE SUBJECT STATUS
==================================================*/

function updateSubjectStatusDisplay() {
  htmlStatus.textContent = exam.completedSubjects.includes("html")
    ? "Completed"
    : currentSubject === "html"
      ? "In Progress"
      : "Not Started";

  cssStatus.textContent = exam.completedSubjects.includes("css")
    ? "Completed"
    : currentSubject === "css"
      ? "In Progress"
      : "Not Started";

  javascriptStatus.textContent = exam.completedSubjects.includes("javascript")
    ? "Completed"
    : currentSubject === "javascript"
      ? "In Progress"
      : "Not Started";

  javaStatus.textContent = exam.completedSubjects.includes("java")
    ? "Completed"
    : currentSubject === "java"
      ? "In Progress"
      : "Not Started";
}

console.log("quiz.js Part 1B Loaded Successfully.");
/*==================================================
    OHCDT PROGRAMMING TEST
    quiz.js
    Part 2
    -----------------------------------------------
    Handles:
    • Display Question
    • Display Options
    • Restore Saved Answers
    • Update Question Header
    • Update Question Status
==================================================*/

("use strict");

/*==================================================
    DISPLAY CURRENT QUESTION
==================================================*/

function displayQuestion() {
  if (
    currentQuestionIndex < 0 ||
    currentQuestionIndex >= currentQuestions.length
  ) {
    return;
  }

  const question = currentQuestions[currentQuestionIndex];

  questionNumber.textContent =
    "Question " + (currentQuestionIndex + 1) + " of " + currentQuestions.length;

  questionId.textContent = "ID: " + question.id;

  questionText.textContent = question.question;

  optionAText.textContent = question.options.A;

  optionBText.textContent = question.options.B;

  optionCText.textContent = question.options.C;

  optionDText.textContent = question.options.D;

  restoreSelectedAnswer();

  updateQuestionInformation();

  updateProgressDisplay();

  updateNavigatorHighlight();
}

/*==================================================
    CLEAR RADIO BUTTONS
==================================================*/

function clearRadioButtons() {
  optionA.checked = false;
  optionB.checked = false;
  optionC.checked = false;
  optionD.checked = false;
}

/*==================================================
    RESTORE SAVED ANSWER
==================================================*/

function restoreSelectedAnswer() {
  clearRadioButtons();

  const question = currentQuestions[currentQuestionIndex];

  const savedAnswer = exam.answers[currentSubject][question.id];

  if (!savedAnswer) {
    selectedAnswer.textContent = "None";

    saveStatus.textContent = "No";

    return;
  }

  switch (savedAnswer) {
    case "A":
      optionA.checked = true;
      break;

    case "B":
      optionB.checked = true;
      break;

    case "C":
      optionC.checked = true;
      break;

    case "D":
      optionD.checked = true;
      break;
  }

  selectedAnswer.textContent = savedAnswer;

  saveStatus.textContent = "Yes";
}

/*==================================================
    GET CURRENT SELECTED ANSWER
==================================================*/

function getSelectedAnswer() {
  if (optionA.checked) return "A";

  if (optionB.checked) return "B";

  if (optionC.checked) return "C";

  if (optionD.checked) return "D";

  return null;
}

/*==================================================
    UPDATE QUESTION INFORMATION
==================================================*/

function updateQuestionInformation() {
  const question = currentQuestions[currentQuestionIndex];

  const answer = exam.answers[currentSubject][question.id];

  selectedAnswer.textContent = answer || "None";

  saveStatus.textContent = answer ? "Yes" : "No";

  reviewStatus.textContent = exam.review[currentSubject].includes(question.id)
    ? "Marked"
    : "No";

  remainingQuestions.textContent = calculateRemainingQuestions();
}

/*==================================================
    CALCULATE REMAINING QUESTIONS
==================================================*/

function calculateRemainingQuestions() {
  let answered = Object.keys(exam.answers[currentSubject]).length;

  return totalQuestions - answered;
}

/*==================================================
    UPDATE QUESTION INDEX
==================================================*/

function saveCurrentQuestionIndex() {
  exam.currentQuestionIndex[currentSubject] = currentQuestionIndex;

  saveExam();
}

/*==================================================
    GO TO QUESTION
==================================================*/

function gotoQuestion(index) {
  if (index < 0 || index >= currentQuestions.length) {
    return;
  }

  currentQuestionIndex = index;

  saveCurrentQuestionIndex();

  displayQuestion();
}

/*==================================================
    PREVIOUS BUTTON
==================================================*/

previousBtn.addEventListener(
  "click",

  function () {
    if (currentQuestionIndex > 0) {
      gotoQuestion(currentQuestionIndex - 1);
    }
  },
);

/*==================================================
    NEXT BUTTON
==================================================*/

nextBtn.addEventListener(
  "click",

  function () {
    if (currentQuestionIndex < currentQuestions.length - 1) {
      gotoQuestion(currentQuestionIndex + 1);
    }
  },
);

/*==================================================
    OPTION CHANGE EVENTS
==================================================*/

const optionInputs = [optionA, optionB, optionC, optionD];

optionInputs.forEach(function (input) {
  input.addEventListener(
    "change",

    function () {
      selectedAnswer.textContent = getSelectedAnswer() || "None";
    },
  );
});

console.log("quiz.js Part 2 Loaded Successfully.");
/*==================================================
    OHCDT PROGRAMMING TEST
    quiz.js
    Part 3
    -----------------------------------------------
    Handles:
    • Save Answer
    • Auto Save
    • Clear Answer
    • Toast Notifications
    • Update Question Status
==================================================*/

("use strict");

/*==================================================
    SAVE CURRENT ANSWER
==================================================*/

function saveCurrentAnswer() {
  const answer = getSelectedAnswer();

  if (!answer) {
    showToast("Please select an answer first.");

    return false;
  }

  const question = currentQuestions[currentQuestionIndex];

  exam.answers[currentSubject][question.id] = answer;

  saveExam();

  selectedAnswer.textContent = answer;

  saveStatus.textContent = "Yes";

  updateNavigatorHighlight();

  updateQuestionInformation();

  showToast("Answer saved successfully.");

  return true;
}

/*==================================================
    SAVE BUTTON
==================================================*/

saveBtn.addEventListener(
  "click",

  function () {
    saveCurrentAnswer();
  },
);

/*==================================================
    AUTO SAVE WHEN OPTION CHANGES
==================================================*/

function autoSaveAnswer() {
  const answer = getSelectedAnswer();

  if (!answer) {
    return;
  }

  const question = currentQuestions[currentQuestionIndex];

  exam.answers[currentSubject][question.id] = answer;

  saveExam();

  selectedAnswer.textContent = answer;

  saveStatus.textContent = "Yes";

  updateNavigatorHighlight();
}

/*==================================================
    OPTION AUTO SAVE
==================================================*/

optionInputs.forEach(function (input) {
  input.addEventListener(
    "change",

    function () {
      autoSaveAnswer();
    },
  );
});

/*==================================================
    CLEAR ANSWER
==================================================*/

function clearCurrentAnswer() {
  const question = currentQuestions[currentQuestionIndex];

  delete exam.answers[currentSubject][question.id];

  clearRadioButtons();

  saveExam();

  selectedAnswer.textContent = "None";

  saveStatus.textContent = "No";

  updateNavigatorHighlight();

  updateQuestionInformation();

  showToast("Answer cleared.");
}

/*==================================================
    CLEAR BUTTON
==================================================*/

clearBtn.addEventListener(
  "click",

  function () {
    clearCurrentAnswer();
  },
);

/*==================================================
    AUTO SAVE EVERY 5 SECONDS
==================================================*/

setInterval(function () {
  saveExam();
}, 5000);

/*==================================================
    SAVE BEFORE PAGE CLOSE
==================================================*/

window.addEventListener(
  "beforeunload",

  function () {
    saveExam();
  },
);

/*==================================================
    UPDATE ANSWER COUNTER
==================================================*/

function updateAnswerCounter() {
  const answered = Object.keys(exam.answers[currentSubject]).length;

  const unanswered = totalQuestions - answered;

  remainingQuestions.textContent = unanswered;
}

/*==================================================
    REFRESH QUESTION STATUS
==================================================*/

function refreshQuestionStatus() {
  updateAnswerCounter();

  updateQuestionInformation();

  updateNavigatorHighlight();
}

/*==================================================
    AUTO REFRESH
==================================================*/

setInterval(function () {
  refreshQuestionStatus();
}, 1000);

/*==================================================
    AUTO SAVE INDICATOR
==================================================*/

function showAutoSaveIndicator() {
  const indicator = document.getElementById("autosaveIndicator");

  if (!indicator) return;

  indicator.style.display = "block";

  setTimeout(function () {
    indicator.style.display = "none";
  }, 1200);
}

/*==================================================
    ENHANCED AUTO SAVE
==================================================*/

function autoSaveExam() {
  saveExam();

  showAutoSaveIndicator();
}

setInterval(
  autoSaveExam,

  10000,
);

/*==================================================
    INITIALIZE PART 3
==================================================*/

window.addEventListener(
  "load",

  function () {
    refreshQuestionStatus();
  },
);

console.log("quiz.js Part 3 Loaded Successfully.");
/*==================================================
    OHCDT PROGRAMMING TEST
    quiz.js
    Part 3
    -----------------------------------------------
    Handles:
    • Save Answer
    • Auto Save
    • Clear Answer
    • Toast Notifications
    • Update Question Status
==================================================*/

("use strict");

/*==================================================
    SAVE CURRENT ANSWER
==================================================*/

function saveCurrentAnswer() {
  const answer = getSelectedAnswer();

  if (!answer) {
    showToast("Please select an answer first.");

    return false;
  }

  const question = currentQuestions[currentQuestionIndex];

  exam.answers[currentSubject][question.id] = answer;

  saveExam();

  selectedAnswer.textContent = answer;

  saveStatus.textContent = "Yes";

  updateNavigatorHighlight();

  updateQuestionInformation();

  showToast("Answer saved successfully.");

  return true;
}

/*==================================================
    SAVE BUTTON
==================================================*/

saveBtn.addEventListener(
  "click",

  function () {
    saveCurrentAnswer();
  },
);

/*==================================================
    AUTO SAVE WHEN OPTION CHANGES
==================================================*/

function autoSaveAnswer() {
  const answer = getSelectedAnswer();

  if (!answer) {
    return;
  }

  const question = currentQuestions[currentQuestionIndex];

  exam.answers[currentSubject][question.id] = answer;

  saveExam();

  selectedAnswer.textContent = answer;

  saveStatus.textContent = "Yes";

  updateNavigatorHighlight();
}

/*==================================================
    OPTION AUTO SAVE
==================================================*/

optionInputs.forEach(function (input) {
  input.addEventListener(
    "change",

    function () {
      autoSaveAnswer();
    },
  );
});

/*==================================================
    CLEAR ANSWER
==================================================*/

function clearCurrentAnswer() {
  const question = currentQuestions[currentQuestionIndex];

  delete exam.answers[currentSubject][question.id];

  clearRadioButtons();

  saveExam();

  selectedAnswer.textContent = "None";

  saveStatus.textContent = "No";

  updateNavigatorHighlight();

  updateQuestionInformation();

  showToast("Answer cleared.");
}

/*==================================================
    CLEAR BUTTON
==================================================*/

clearBtn.addEventListener(
  "click",

  function () {
    clearCurrentAnswer();
  },
);

/*==================================================
    AUTO SAVE EVERY 5 SECONDS
==================================================*/

setInterval(function () {
  saveExam();
}, 5000);

/*==================================================
    SAVE BEFORE PAGE CLOSE
==================================================*/

window.addEventListener(
  "beforeunload",

  function () {
    saveExam();
  },
);

/*==================================================
    UPDATE ANSWER COUNTER
==================================================*/

function updateAnswerCounter() {
  const answered = Object.keys(exam.answers[currentSubject]).length;

  const unanswered = totalQuestions - answered;

  remainingQuestions.textContent = unanswered;
}

/*==================================================
    REFRESH QUESTION STATUS
==================================================*/

function refreshQuestionStatus() {
  updateAnswerCounter();

  updateQuestionInformation();

  updateNavigatorHighlight();
}

/*==================================================
    AUTO REFRESH
==================================================*/

setInterval(function () {
  refreshQuestionStatus();
}, 1000);

/*==================================================
    AUTO SAVE INDICATOR
==================================================*/

function showAutoSaveIndicator() {
  const indicator = document.getElementById("autosaveIndicator");

  if (!indicator) return;

  indicator.style.display = "block";

  setTimeout(function () {
    indicator.style.display = "none";
  }, 1200);
}

/*==================================================
    ENHANCED AUTO SAVE
==================================================*/

function autoSaveExam() {
  saveExam();

  showAutoSaveIndicator();
}

setInterval(
  autoSaveExam,

  10000,
);

/*==================================================
    INITIALIZE PART 3
==================================================*/

window.addEventListener(
  "load",

  function () {
    refreshQuestionStatus();
  },
);

console.log("quiz.js Part 3 Loaded Successfully.");
/*==================================================
    OHCDT PROGRAMMING TEST
    quiz.js
    Part 4
    -----------------------------------------------
    Handles:
    • Mark for Review
    • Remove Review
    • Review Status
    • Navigator Review Color
==================================================*/

("use strict");

/*==================================================
    TOGGLE REVIEW STATUS
==================================================*/

function toggleReviewStatus() {
  const question = currentQuestions[currentQuestionIndex];

  const questionId = question.id;

  const reviewList = exam.review[currentSubject];

  const index = reviewList.indexOf(questionId);

  if (index === -1) {
    reviewList.push(questionId);

    reviewStatus.textContent = "Marked";

    reviewBtn.innerHTML = '<i class="fa-solid fa-bookmark"></i> Remove Review';

    showToast("Question marked for review.");
  } else {
    reviewList.splice(index, 1);

    reviewStatus.textContent = "No";

    reviewBtn.innerHTML =
      '<i class="fa-regular fa-bookmark"></i> Mark for Review';

    showToast("Review mark removed.");
  }

  saveExam();

  updateNavigatorHighlight();
}

/*==================================================
    REVIEW BUTTON
==================================================*/

reviewBtn.addEventListener(
  "click",

  function () {
    toggleReviewStatus();
  },
);

/*==================================================
    CHECK REVIEW STATUS
==================================================*/

function isMarkedForReview(questionId) {
  return exam.review[currentSubject].includes(questionId);
}

/*==================================================
    UPDATE REVIEW BUTTON
==================================================*/

function updateReviewButton() {
  const question = currentQuestions[currentQuestionIndex];

  if (isMarkedForReview(question.id)) {
    reviewStatus.textContent = "Marked";

    reviewBtn.innerHTML = '<i class="fa-solid fa-bookmark"></i> Remove Review';
  } else {
    reviewStatus.textContent = "No";

    reviewBtn.innerHTML =
      '<i class="fa-regular fa-bookmark"></i> Mark for Review';
  }
}

/*==================================================
    REFRESH QUESTION STATE
==================================================*/

function refreshQuestionState() {
  restoreSelectedAnswer();

  updateQuestionInformation();

  updateReviewButton();

  updateNavigatorHighlight();
}

/*==================================================
    UPDATE DISPLAY AFTER NAVIGATION
==================================================*/

const originalGotoQuestion = gotoQuestion;

gotoQuestion = function (index) {
  originalGotoQuestion(index);

  refreshQuestionState();
};

/*==================================================
    COUNT REVIEWED QUESTIONS
==================================================*/

function getReviewedQuestionCount() {
  return exam.review[currentSubject].length;
}

/*==================================================
    OPTIONAL REVIEW SUMMARY
==================================================*/

function updateReviewSummary() {
  console.log(
    "Reviewed Questions:",

    getReviewedQuestionCount(),
  );
}

/*==================================================
    CLEAR REVIEW FOR CURRENT QUESTION
==================================================*/

function clearReview(questionId) {
  const list = exam.review[currentSubject];

  const position = list.indexOf(questionId);

  if (position > -1) {
    list.splice(position, 1);

    saveExam();

    updateReviewButton();

    updateNavigatorHighlight();
  }
}

/*==================================================
    CLEAR ALL REVIEWS (OPTIONAL)
==================================================*/

function clearAllReviews() {
  exam.review[currentSubject] = [];

  saveExam();

  updateNavigatorHighlight();

  updateReviewButton();
}

/*==================================================
    INITIALIZE REVIEW SYSTEM
==================================================*/

window.addEventListener(
  "load",

  function () {
    updateReviewButton();

    updateReviewSummary();
  },
);

console.log("quiz.js Part 4 Loaded Successfully.");
/*==================================================
    OHCDT PROGRAMMING TEST
    quiz.js
    Part 5
    -----------------------------------------------
    Handles:
    • Generate Question Navigator
    • Jump to Any Question
    • Navigator Status Colors
    • Update Navigator Automatically
==================================================*/

("use strict");

/*==================================================
    GENERATE QUESTION NAVIGATOR
==================================================*/

function generateNavigator() {
  navigatorContainer.innerHTML = "";

  currentQuestions.forEach(function (question, index) {
    const button = document.createElement("button");

    button.className = "navigator-btn";

    button.id = "nav-" + question.id;

    button.textContent = index + 1;

    button.title = "Question " + (index + 1);

    button.addEventListener("click", function () {
      gotoQuestion(index);
    });

    navigatorContainer.appendChild(button);
  });

  updateNavigatorHighlight();
}

/*==================================================
    UPDATE NAVIGATOR COLORS
==================================================*/

function updateNavigatorHighlight() {
  const buttons = navigatorContainer.querySelectorAll(".navigator-btn");

  buttons.forEach(function (button, index) {
    const question = currentQuestions[index];

    const questionId = question.id;

    button.classList.remove(
      "current",

      "answered",

      "review",

      "unanswered",
    );

    // Current Question
    if (index === currentQuestionIndex) {
      button.classList.add("current");

      return;
    }

    // Marked for Review
    if (exam.review[currentSubject].includes(questionId)) {
      button.classList.add("review");

      return;
    }

    // Answered
    if (exam.answers[currentSubject][questionId]) {
      button.classList.add("answered");

      return;
    }

    // Not Answered
    button.classList.add("unanswered");
  });
}

/*==================================================
    UPDATE ONE NAVIGATOR BUTTON
==================================================*/

function updateSingleNavigatorButton(questionId) {
  const button = document.getElementById("nav-" + questionId);

  if (!button) return;

  button.classList.remove(
    "current",

    "answered",

    "review",

    "unanswered",
  );

  const index = currentQuestions.findIndex((q) => q.id === questionId);

  if (index === currentQuestionIndex) {
    button.classList.add("current");

    return;
  }

  if (exam.review[currentSubject].includes(questionId)) {
    button.classList.add("review");

    return;
  }

  if (exam.answers[currentSubject][questionId]) {
    button.classList.add("answered");

    return;
  }

  button.classList.add("unanswered");
}

/*==================================================
    REFRESH ENTIRE NAVIGATOR
==================================================*/

function refreshNavigator() {
  updateNavigatorHighlight();

  updateAnswerCounter();
}

/*==================================================
    COUNT ANSWERED QUESTIONS
==================================================*/

function getAnsweredCount() {
  return Object.keys(exam.answers[currentSubject]).length;
}

/*==================================================
    COUNT UNANSWERED QUESTIONS
==================================================*/

function getUnansweredCount() {
  return totalQuestions - getAnsweredCount();
}

/*==================================================
    UPDATE SUBJECT PROGRESS BAR
==================================================*/

function updateSubjectCompletionBar() {
  const answered = getAnsweredCount();

  const percentage = (answered / totalQuestions) * 100;

  subjectProgress.style.width = percentage + "%";

  subjectProgressText.textContent =
    answered + " of " + totalQuestions + " Answered";
}

/*==================================================
    REFRESH NAVIGATION DISPLAY
==================================================*/

function refreshNavigationDisplay() {
  refreshNavigator();

  updateSubjectCompletionBar();

  updateQuestionInformation();
}

/*==================================================
    KEYBOARD NAVIGATION
==================================================*/

document.addEventListener(
  "keydown",

  function (event) {
    switch (event.key) {
      case "ArrowLeft":
        if (currentQuestionIndex > 0) {
          gotoQuestion(currentQuestionIndex - 1);
        }

        break;

      case "ArrowRight":
        if (currentQuestionIndex < currentQuestions.length - 1) {
          gotoQuestion(currentQuestionIndex + 1);
        }

        break;
    }
  },
);

/*==================================================
    AUTO REFRESH NAVIGATOR
==================================================*/

setInterval(function () {
  refreshNavigationDisplay();
}, 1500);

/*==================================================
    INITIALIZE NAVIGATOR
==================================================*/

window.addEventListener(
  "load",

  function () {
    generateNavigator();

    refreshNavigationDisplay();
  },
);

console.log("quiz.js Part 5 Loaded Successfully.");
/*==================================================
    OHCDT PROGRAMMING TEST
    quiz.js
    Part 6
    -----------------------------------------------
    Handles:
    • Subject Scoring
    • Overall Scoring
    • Percentage Calculation
    • Grade Calculation
    • Correct Answer Review Data
==================================================*/

("use strict");

/*==================================================
    CALCULATE CURRENT SUBJECT SCORE
==================================================*/

function calculateSubjectScore(subject) {
  let correct = 0;

  let incorrect = 0;

  let unanswered = 0;

  let correctQuestions = [];

  const questions = questionData[subject];

  questions.forEach(function (question) {
    const studentAnswer = exam.answers[subject][question.id];

    if (!studentAnswer) {
      unanswered++;

      return;
    }

    if (studentAnswer === question.answer) {
      correct++;

      correctQuestions.push({
        id: question.id,

        subject: subject,

        question: question.question,

        studentAnswer: studentAnswer,

        correctAnswer: question.answer,

        explanation: question.explanation,
      });
    } else {
      incorrect++;
    }
  });

  const percentage = Math.round((correct / questions.length) * 100);

  exam.score[subject] = {
    correct,

    incorrect,

    unanswered,

    total: questions.length,

    percentage,

    grade: calculateGrade(percentage),

    correctQuestions,
  };
}

/*==================================================
    CALCULATE ALL SUBJECT SCORES
==================================================*/

function calculateAllScores() {
  const subjects = ["html", "css", "javascript", "java"];

  subjects.forEach(function (subject) {
    calculateSubjectScore(subject);
  });
}

/*==================================================
    CALCULATE OVERALL RESULT
==================================================*/

function calculateOverallResult() {
  let totalCorrect = 0;

  let totalIncorrect = 0;

  let totalUnanswered = 0;

  let totalQuestions = 0;

  Object.values(exam.score).forEach(function (score) {
    totalCorrect += score.correct;

    totalIncorrect += score.incorrect;

    totalUnanswered += score.unanswered;

    totalQuestions += score.total;
  });

  const percentage = Math.round((totalCorrect / totalQuestions) * 100);

  exam.result = {
    totalCorrect,

    totalIncorrect,

    totalUnanswered,

    totalQuestions,

    percentage,

    grade: calculateGrade(percentage),
  };
}

/*==================================================
    GRADE CALCULATION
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
    SAVE RESULT
==================================================*/

function saveResult() {
  calculateAllScores();

  calculateOverallResult();

  saveExam();
}

/*==================================================
    GET CURRENT SUBJECT SCORE
==================================================*/

function getCurrentSubjectScore() {
  return exam.score[currentSubject];
}

/*==================================================
    GET TOTAL CORRECT
==================================================*/

function getOverallCorrect() {
  return exam.result.totalCorrect;
}

/*==================================================
    GET TOTAL QUESTIONS
==================================================*/

function getOverallQuestions() {
  return exam.result.totalQuestions;
}

/*==================================================
    GET OVERALL PERCENTAGE
==================================================*/

function getOverallPercentage() {
  return exam.result.percentage;
}

/*==================================================
    GET OVERALL GRADE
==================================================*/

function getOverallGrade() {
  return exam.result.grade;
}

/*==================================================
    BUILD REVIEW DATA
==================================================*/

function buildCorrectAnswerReview() {
  let review = [];

  Object.keys(exam.score).forEach(function (subject) {
    review = review.concat(exam.score[subject].correctQuestions);
  });

  exam.correctReview = review;

  saveExam();
}

/*==================================================
    PREPARE RESULT DATA
==================================================*/

function prepareSummaryData() {
  saveResult();

  buildCorrectAnswerReview();
}

/*==================================================
    EXPORT RESULT
==================================================*/

function finalizeCurrentSubject() {
  prepareSummaryData();

  console.log(
    "Subject Score:",

    getCurrentSubjectScore(),
  );
}

/*==================================================
    INITIALIZE SCORING
==================================================*/

window.addEventListener(
  "load",

  function () {
    if (!exam.score) {
      exam.score = {};
    }

    if (!exam.result) {
      exam.result = {};
    }
  },
);

console.log("quiz.js Part 6 Loaded Successfully.");
/*==================================================
    OHCDT PROGRAMMING TEST
    quiz.js
    Part 7
    -----------------------------------------------
    Handles:
    • Subject Submission
    • Confirmation Modal
    • Lock Completed Subject
    • Auto Transition
    • Final Examination Completion
==================================================*/

("use strict");

/*==================================================
    MODAL ELEMENTS
==================================================*/

const submitModal = document.getElementById("submitModal");

const confirmSubmitBtn = document.getElementById("confirmSubmitBtn");

const cancelSubmitBtn = document.getElementById("cancelSubmitBtn");

/*==================================================
    OPEN SUBMIT MODAL
==================================================*/

function openSubmitModal() {
  submitModal.style.display = "flex";
}

/*==================================================
    CLOSE SUBMIT MODAL
==================================================*/

function closeSubmitModal() {
  submitModal.style.display = "none";
}

/*==================================================
    SUBMIT BUTTON
==================================================*/

submitSubjectBtn.addEventListener(
  "click",

  function () {
    openSubmitModal();
  },
);

/*==================================================
    CANCEL SUBMISSION
==================================================*/

cancelSubmitBtn.addEventListener(
  "click",

  function () {
    closeSubmitModal();
  },
);

/*==================================================
    MARK SUBJECT AS COMPLETED
==================================================*/

function completeSubject() {
  if (!exam.completedSubjects.includes(currentSubject)) {
    exam.completedSubjects.push(currentSubject);
  }

  exam.currentSubject = null;

  saveExam();
}

/*==================================================
    FIND NEXT SUBJECT
==================================================*/

function getNextSubject() {
  const subjects = ["html", "css", "javascript", "java"];

  for (const subject of subjects) {
    if (!exam.completedSubjects.includes(subject)) {
      return subject;
    }
  }

  return null;
}

/*==================================================
    MOVE TO NEXT SUBJECT
==================================================*/

function moveToNextSubject() {
  const nextSubject = getNextSubject();

  if (nextSubject) {
    exam.currentSubject = nextSubject;

    saveExam();

    showToast("Loading " + nextSubject.toUpperCase() + "...");

    setTimeout(function () {
      window.location.href = "quiz.html";
    }, 800);

    return;
  }

  finishExamination();
}

/*==================================================
    COMPLETE EXAMINATION
==================================================*/

function finishExamination() {
  prepareSummaryData();

  exam.submitted = true;

  exam.endTime = new Date().toLocaleString();

  saveExam();

  showToast("Examination Completed");

  setTimeout(function () {
    window.location.href = "summary.html";
  }, 1000);
}

/*==================================================
    CONFIRM SUBJECT SUBMISSION
==================================================*/

confirmSubmitBtn.addEventListener(
  "click",

  function () {
    closeSubmitModal();

    finalizeCurrentSubject();

    completeSubject();

    moveToNextSubject();
  },
);

/*==================================================
    RETURN TO SUBJECT PAGE
==================================================*/

backSubjectsBtn.addEventListener(
  "click",

  function () {
    const confirmLeave = confirm(
      "Return to Subject Selection?\n\nYour answers have already been saved.",
    );

    if (!confirmLeave) return;

    saveExam();

    window.location.href = "subject.html";
  },
);

/*==================================================
    AUTO SUBMIT WHEN SUBJECT TIME EXPIRES
==================================================*/

function autoSubmitSubject() {
  if (exam.subjectTime && exam.subjectTime[currentSubject] <= 0) {
    showToast("Time Up! Submitting Subject...");

    finalizeCurrentSubject();

    completeSubject();

    moveToNextSubject();
  }
}

/*==================================================
    CHECK SUBJECT TIMER
==================================================*/

setInterval(function () {
  autoSubmitSubject();
}, 1000);

/*==================================================
    CLOSE MODAL WHEN CLICKING OUTSIDE
==================================================*/

window.addEventListener(
  "click",

  function (event) {
    if (event.target === submitModal) {
      closeSubmitModal();
    }
  },
);

/*==================================================
    ESC KEY CLOSES MODAL
==================================================*/

document.addEventListener(
  "keydown",

  function (event) {
    if (event.key === "Escape" && submitModal.style.display === "flex") {
      closeSubmitModal();
    }
  },
);

/*==================================================
    INITIALIZE SUBMISSION MODULE
==================================================*/

window.addEventListener(
  "load",

  function () {
    closeSubmitModal();
  },
);

console.log("quiz.js Part 7 Loaded Successfully.");
