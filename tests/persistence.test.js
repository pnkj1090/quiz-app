import { test, describe, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { quizReducer, initialQuizState } from "../src/reducer/quizReducer.js";
import { quizApi } from "../src/api/quizApi.js";

// Mock localStorage for Node testing environment
const mockStorage = new Map();
globalThis.localStorage = {
  getItem: (key) => mockStorage.get(key) || null,
  setItem: (key, val) => mockStorage.set(key, String(val)),
  removeItem: (key) => mockStorage.delete(key),
  clear: () => mockStorage.clear()
};

const sampleQuiz = {
  id: "persistence-test-quiz",
  title: "Persistence Test Quiz",
  category: "Architecture",
  questions: [
    {
      id: "pq-1",
      question: "Question 1 text?",
      options: ["A1", "B1", "C1", "D1"],
      correctIndex: 1, // B1
      explanation: "Explanation 1"
    },
    {
      id: "pq-2",
      question: "Question 2 text?",
      options: ["A2", "B2", "C2", "D2"],
      correctIndex: 0, // A2
      explanation: "Explanation 2"
    },
    {
      id: "pq-3",
      question: "Question 3 text?",
      options: ["A3", "B3", "C3", "D3"],
      correctIndex: 3, // D3
      explanation: "Explanation 3"
    }
  ]
};

describe("Active Progress and History Persistence Audit", () => {
  beforeEach(() => {
    mockStorage.clear();
  });

  test("Separate storage: Active progress and history use isolated keys", () => {
    // Save an active attempt progress
    const activeProgress = {
      activeQuiz: sampleQuiz,
      currentQuestionIndex: 1,
      selectedOptionIndex: 0,
      userAnswers: [
        {
          questionId: "pq-1",
          question: "Question 1 text?",
          options: ["A1", "B1", "C1", "D1"],
          selectedOptionIndex: 1,
          correctIndex: 1,
          isCorrect: true,
          explanation: "Explanation 1"
        }
      ],
      view: "quiz"
    };

    quizApi.saveActiveProgress(activeProgress);
    assert.ok(mockStorage.has("agentic_active_quiz_progress_v1"), "Active progress must exist in its own key");
    assert.equal(mockStorage.has("agentic_quiz_attempts_history_v1"), false, "History key must remain empty");

    // Save a completed attempt into history
    const completedAttempt = {
      id: "attempt-1",
      quizId: sampleQuiz.id,
      quizTitle: sampleQuiz.title,
      totalQuestions: 3,
      correctCount: 3,
      percentage: 100,
      completedAt: new Date().toISOString()
    };
    quizApi.saveAttempt(completedAttempt);

    // Verify both exist independently
    assert.ok(mockStorage.has("agentic_active_quiz_progress_v1"));
    assert.ok(mockStorage.has("agentic_quiz_attempts_history_v1"));

    // Clearing active progress does not alter completed attempts history
    quizApi.clearActiveProgress();
    assert.equal(quizApi.getActiveProgress(), null);
    assert.equal(quizApi.getHistory().length, 1, "Completed attempts history must remain intact");
  });

  test("Browser refresh during quiz: Safe restoration of active attempt", () => {
    // 1. User is on Question 1, answers correctly, and advances to Question 2
    let state = quizReducer(initialQuizState, { type: "START_QUIZ", payload: sampleQuiz });
    state = quizReducer(state, { type: "SELECT_OPTION", payload: 1 });
    state = quizReducer(state, { type: "SUBMIT_ANSWER" });
    state = quizReducer(state, { type: "NEXT_QUESTION" });

    assert.equal(state.currentQuestionIndex, 1);
    assert.equal(state.view, "quiz");
    assert.equal(state.userAnswers.length, 1);
    assert.equal(state.userAnswers[0].isCorrect, true);

    // User selects option 2 on Question 2 (not yet submitted)
    state = quizReducer(state, { type: "SELECT_OPTION", payload: 2 });

    // Simulate saving active progress to localStorage as happens before refresh
    quizApi.saveActiveProgress({
      activeQuiz: state.activeQuiz,
      currentQuestionIndex: state.currentQuestionIndex,
      selectedOptionIndex: state.selectedOptionIndex,
      userAnswers: state.userAnswers,
      view: state.view
    });

    // 2. Simulate browser refresh: app starts with fresh initialQuizState and restores progress
    const freshState = initialQuizState;
    const retrievedProgress = quizApi.getActiveProgress();
    assert.ok(retrievedProgress, "Stored progress must be retrieved");

    const restoredState = quizReducer(freshState, {
      type: "RESTORE_ACTIVE_PROGRESS",
      payload: retrievedProgress
    });

    // 3. Verify exact state integrity
    assert.equal(restoredState.view, "quiz", "View must be restored to quiz");
    assert.equal(restoredState.currentQuestionIndex, 1, "Must be on Question 2 (index 1)");
    assert.equal(restoredState.selectedOptionIndex, 2, "Selected option must be preserved");
    assert.equal(restoredState.userAnswers.length, 1, "Prior answered question must be retained");
    assert.equal(restoredState.userAnswers[0].questionId, "pq-1");
    assert.equal(restoredState.userAnswers[0].isCorrect, true, "Score of Question 1 must be unaltered");
  });

  test("Browser refresh on feedback screen: Safe restoration of feedback state", () => {
    // User answered Question 2 and is currently viewing the feedback screen
    let state = quizReducer(initialQuizState, { type: "START_QUIZ", payload: sampleQuiz });
    state = quizReducer(state, { type: "SELECT_OPTION", payload: 1 });
    state = quizReducer(state, { type: "SUBMIT_ANSWER" }); // view becomes feedback

    quizApi.saveActiveProgress({
      activeQuiz: state.activeQuiz,
      currentQuestionIndex: state.currentQuestionIndex,
      selectedOptionIndex: state.selectedOptionIndex,
      userAnswers: state.userAnswers,
      view: state.view
    });

    // Simulate refresh and restore
    const saved = quizApi.getActiveProgress();
    const restored = quizReducer(initialQuizState, {
      type: "RESTORE_ACTIVE_PROGRESS",
      payload: saved
    });

    assert.equal(restored.view, "feedback", "Feedback view must be restored");
    assert.equal(restored.currentQuestionIndex, 0);
    assert.equal(restored.userAnswers.length, 1);

    // From restored feedback view, clicking Next Question advances to Question 2 safely
    const nextState = quizReducer(restored, { type: "NEXT_QUESTION" });
    assert.equal(nextState.view, "quiz");
    assert.equal(nextState.currentQuestionIndex, 1);
  });
});
