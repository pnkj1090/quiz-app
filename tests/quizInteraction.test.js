import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { quizReducer, initialQuizState } from "../src/reducer/quizReducer.js";

// Mock sample quiz with 3 questions
const sampleQuiz = {
  id: "test-quiz",
  title: "Test Quiz",
  category: "Testing",
  questions: [
    {
      id: "q-1",
      question: "What is 2 + 2?",
      options: ["3", "4", "5", "6"],
      correctIndex: 1, // "4"
      explanation: "Basic arithmetic: 2 + 2 = 4."
    },
    {
      id: "q-2",
      question: "Which keyword declares a block-scoped constant in JS?",
      options: ["var", "let", "const", "def"],
      correctIndex: 2, // "const"
      explanation: "const declares a block-scoped constant."
    },
    {
      id: "q-3",
      question: "Is JavaScript single-threaded?",
      options: ["Yes", "No"],
      correctIndex: 0, // "Yes"
      explanation: "JavaScript runtime execution is single-threaded via the event loop."
    }
  ]
};

describe("Quiz Scoring and Rapid Interaction Audit", () => {
  function getActiveQuizState() {
    return quizReducer(initialQuizState, {
      type: "START_QUIZ",
      payload: sampleQuiz
    });
  }

  test("Case 1: Each question can score only once", () => {
    let state = getActiveQuizState();
    assert.equal(state.view, "quiz");
    assert.equal(state.currentQuestionIndex, 0);

    // Select correct option (index 1)
    state = quizReducer(state, { type: "SELECT_OPTION", payload: 1 });
    assert.equal(state.selectedOptionIndex, 1);

    // First submit
    state = quizReducer(state, { type: "SUBMIT_ANSWER" });
    assert.equal(state.view, "feedback");
    assert.equal(state.userAnswers.length, 1);
    assert.equal(state.userAnswers[0].questionId, "q-1");
    assert.equal(state.userAnswers[0].isCorrect, true);

    // Attempt second submit on the same question (e.g. rapid double click)
    const stateAfterDuplicateSubmit = quizReducer(state, { type: "SUBMIT_ANSWER" });
    assert.equal(stateAfterDuplicateSubmit.userAnswers.length, 1, "Must not add duplicate score record");
    assert.deepEqual(stateAfterDuplicateSubmit.userAnswers, state.userAnswers, "userAnswers array must remain intact");
  });

  test("Case 2: Repeated answer clicks cannot change the score", () => {
    let state = getActiveQuizState();

    // Select correct answer (index 1: "4")
    state = quizReducer(state, { type: "SELECT_OPTION", payload: 1 });
    // Submit answer -> enters feedback mode
    state = quizReducer(state, { type: "SUBMIT_ANSWER" });
    assert.equal(state.view, "feedback");
    assert.equal(state.userAnswers[0].isCorrect, true);

    // User attempts to click a different option after submission (e.g. option 0: "3")
    state = quizReducer(state, { type: "SELECT_OPTION", payload: 0 });
    // Selection must NOT change while in feedback mode
    assert.equal(state.selectedOptionIndex, 1, "Selected option must be locked after submission");

    // Repeated rapid SUBMIT_ANSWER clicks must not alter the score
    for (let i = 0; i < 5; i++) {
      state = quizReducer(state, { type: "SUBMIT_ANSWER" });
    }

    assert.equal(state.userAnswers.length, 1, "Exactly one answer record must exist");
    assert.equal(state.userAnswers[0].isCorrect, true, "Score correctness must not be mutated");
  });

  test("Case 3: Repeated next clicks cannot skip questions", () => {
    let state = getActiveQuizState();

    // On question 0: attempt to click Next without answering
    const skippedAttempt = quizReducer(state, { type: "NEXT_QUESTION" });
    assert.equal(skippedAttempt.currentQuestionIndex, 0, "Cannot skip question while in quiz view");
    assert.equal(skippedAttempt.view, "quiz");

    // Properly answer question 0
    state = quizReducer(state, { type: "SELECT_OPTION", payload: 1 });
    state = quizReducer(state, { type: "SUBMIT_ANSWER" });
    assert.equal(state.view, "feedback");
    assert.equal(state.currentQuestionIndex, 0);

    // First Next click: advances to question 1
    state = quizReducer(state, { type: "NEXT_QUESTION" });
    assert.equal(state.view, "quiz");
    assert.equal(state.currentQuestionIndex, 1, "Must advance to Question 1");
    assert.equal(state.selectedOptionIndex, null, "Selection must be reset for Question 1");

    // Rapid second Next click (fires while state.view === 'quiz'):
    const rapidSecondClickState = quizReducer(state, { type: "NEXT_QUESTION" });
    assert.equal(
      rapidSecondClickState.currentQuestionIndex,
      1,
      "Second click MUST NOT skip Question 1 to Question 2"
    );
    assert.equal(rapidSecondClickState.view, "quiz");
    assert.equal(rapidSecondClickState.userAnswers.length, 1, "No phantom answer records created");
  });

  test("Case 4: Full flow integrity with deterministic scoring", () => {
    let state = getActiveQuizState();

    // Q1: Answer correctly (index 1)
    state = quizReducer(state, { type: "SELECT_OPTION", payload: 1 });
    state = quizReducer(state, { type: "SUBMIT_ANSWER" });
    state = quizReducer(state, { type: "NEXT_QUESTION" });

    // Q2: Answer incorrectly (index 0 instead of 2)
    assert.equal(state.currentQuestionIndex, 1);
    state = quizReducer(state, { type: "SELECT_OPTION", payload: 0 });
    state = quizReducer(state, { type: "SUBMIT_ANSWER" });
    state = quizReducer(state, { type: "NEXT_QUESTION" });

    // Q3: Answer correctly (index 0)
    assert.equal(state.currentQuestionIndex, 2);
    state = quizReducer(state, { type: "SELECT_OPTION", payload: 0 });
    state = quizReducer(state, { type: "SUBMIT_ANSWER" });
    
    // Final question next transitions to result
    state = quizReducer(state, { type: "NEXT_QUESTION" });
    assert.equal(state.view, "result");
    assert.equal(state.userAnswers.length, 3);

    const correctCount = state.userAnswers.filter((a) => a.isCorrect).length;
    assert.equal(correctCount, 2, "Must accurately compute 2 correct out of 3");
  });
});
