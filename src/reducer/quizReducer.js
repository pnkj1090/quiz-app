/**
 * Reducer for managing the core educational quiz flow:
 * browse -> quiz -> feedback -> result -> history
 */

export const initialQuizState = {
  view: "browse", // "browse" | "quiz" | "feedback" | "result" | "history"
  quizzes: [],
  loading: false,
  error: null,
  activeQuiz: null,
  currentQuestionIndex: 0,
  selectedOptionIndex: null,
  userAnswers: [],
  history: []
};

export function quizReducer(state, action) {
  switch (action.type) {
    case "SET_LOADING":
      return {
        ...state,
        loading: action.payload,
        error: null
      };

    case "SET_ERROR":
      return {
        ...state,
        loading: false,
        error: action.payload
      };

    case "SET_QUIZZES":
      return {
        ...state,
        quizzes: action.payload,
        loading: false,
        error: null
      };

    case "SET_HISTORY":
      return {
        ...state,
        history: action.payload
      };

    case "START_QUIZ":
      return {
        ...state,
        activeQuiz: action.payload,
        currentQuestionIndex: 0,
        selectedOptionIndex: null,
        userAnswers: [],
        view: "quiz",
        loading: false,
        error: null
      };

    case "RESTORE_ACTIVE_PROGRESS": {
      const progress = action.payload;
      if (!progress || !progress.activeQuiz) return state;

      return {
        ...state,
        activeQuiz: progress.activeQuiz,
        currentQuestionIndex: progress.currentQuestionIndex ?? 0,
        selectedOptionIndex: progress.selectedOptionIndex ?? null,
        userAnswers: Array.isArray(progress.userAnswers) ? progress.userAnswers : [],
        view: progress.view === "feedback" ? "feedback" : "quiz",
        loading: false,
        error: null
      };
    }

    case "SELECT_OPTION":
      // Only allow selection if we are on the quiz question screen
      if (state.view !== "quiz") return state;
      return {
        ...state,
        selectedOptionIndex: action.payload
      };

    case "SUBMIT_ANSWER": {
      // Must be on the quiz question screen and have an option selected
      if (state.view !== "quiz" || state.selectedOptionIndex === null || !state.activeQuiz) {
        return state;
      }

      const currentQ = state.activeQuiz.questions[state.currentQuestionIndex];
      if (!currentQ) return state;

      // Prevent scoring the same question more than once
      const alreadyAnswered = state.userAnswers.some((a) => a.questionId === currentQ.id);
      if (alreadyAnswered) return state;

      const isCorrect = state.selectedOptionIndex === currentQ.correctIndex;

      const answerRecord = {
        questionId: currentQ.id,
        question: currentQ.question,
        options: currentQ.options,
        selectedOptionIndex: state.selectedOptionIndex,
        correctIndex: currentQ.correctIndex,
        isCorrect,
        explanation: currentQ.explanation
      };

      return {
        ...state,
        userAnswers: [...state.userAnswers, answerRecord],
        view: "feedback"
      };
    }

    case "NEXT_QUESTION": {
      // Can only advance to the next question from the feedback screen
      if (state.view !== "feedback" || !state.activeQuiz) return state;

      const nextIndex = state.currentQuestionIndex + 1;
      const isQuizFinished = nextIndex >= state.activeQuiz.questions.length;

      if (isQuizFinished) {
        return {
          ...state,
          view: "result"
        };
      }

      return {
        ...state,
        currentQuestionIndex: nextIndex,
        selectedOptionIndex: null,
        view: "quiz"
      };
    }

    case "RETAKE_QUIZ": {
      if (!state.activeQuiz) return state;
      return {
        ...state,
        currentQuestionIndex: 0,
        selectedOptionIndex: null,
        userAnswers: [],
        view: "quiz"
      };
    }

    case "NAVIGATE_TO":
      return {
        ...state,
        view: action.payload,
        error: null
      };

    case "RESET_TO_BROWSE":
      return {
        ...state,
        view: "browse",
        activeQuiz: null,
        currentQuestionIndex: 0,
        selectedOptionIndex: null,
        userAnswers: [],
        error: null
      };

    default:
      return state;
  }
}
