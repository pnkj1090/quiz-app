import { useReducer, useEffect, useRef } from "react";
import { quizReducer, initialQuizState } from "./reducer/quizReducer";
import { quizApi } from "./api/quizApi";
import { Navbar } from "./components/Navbar";
import { BrowseView } from "./components/BrowseView";
import { QuizView } from "./components/QuizView";
import { FeedbackView } from "./components/FeedbackView";
import { ResultView } from "./components/ResultView";
import { HistoryView } from "./components/HistoryView";
import "./App.css";

// Lazy initialization: synchronously restore active progress and history before first paint
function getInitialState() {
  const storedHistory = quizApi.getHistory();
  const savedProgress = quizApi.getActiveProgress();

  if (savedProgress && savedProgress.activeQuiz) {
    return {
      ...initialQuizState,
      view: savedProgress.view === "feedback" ? "feedback" : "quiz",
      activeQuiz: savedProgress.activeQuiz,
      currentQuestionIndex: savedProgress.currentQuestionIndex ?? 0,
      selectedOptionIndex: savedProgress.selectedOptionIndex ?? null,
      userAnswers: Array.isArray(savedProgress.userAnswers) ? savedProgress.userAnswers : [],
      history: storedHistory
    };
  }

  return {
    ...initialQuizState,
    history: storedHistory
  };
}

export default function App() {
  const [state, dispatch] = useReducer(quizReducer, undefined, getInitialState);
  const isMountedRef = useRef(false);

  // Load quiz catalog on mount
  useEffect(() => {
    async function loadCatalog() {
      try {
        const quizzes = await quizApi.getQuizzes();
        dispatch({ type: "SET_QUIZZES", payload: quizzes });
      } catch (err) {
        dispatch({ type: "SET_ERROR", payload: err.message || "Failed to load quizzes." });
      }
    }

    loadCatalog();
  }, []);

  // Synchronize active progress to localStorage; skips initial render to prevent premature wiping
  useEffect(() => {
    if (!isMountedRef.current) {
      isMountedRef.current = true;
      return;
    }

    if ((state.view === "quiz" || state.view === "feedback") && state.activeQuiz) {
      quizApi.saveActiveProgress({
        activeQuiz: state.activeQuiz,
        currentQuestionIndex: state.currentQuestionIndex,
        selectedOptionIndex: state.selectedOptionIndex,
        userAnswers: state.userAnswers,
        view: state.view
      });
    } else if (state.view === "result" || state.view === "browse") {
      quizApi.clearActiveProgress();
    }
  }, [
    state.view,
    state.activeQuiz,
    state.currentQuestionIndex,
    state.selectedOptionIndex,
    state.userAnswers
  ]);

  // Handler to fetch full quiz and start
  const handleStartQuiz = async (quizId) => {
    dispatch({ type: "SET_LOADING", payload: true });
    try {
      const fullQuiz = await quizApi.getQuizById(quizId);
      dispatch({ type: "START_QUIZ", payload: fullQuiz });
    } catch (err) {
      dispatch({ type: "SET_ERROR", payload: err.message || "Failed to load quiz details." });
    }
  };

  // Select an option during active question
  const handleSelectOption = (idx) => {
    dispatch({ type: "SELECT_OPTION", payload: idx });
  };

  // Submit answer and view immediate educational feedback
  const handleSubmitAnswer = () => {
    if (state.view !== "quiz" || state.selectedOptionIndex === null) return;
    dispatch({ type: "SUBMIT_ANSWER" });
  };

  // Advance to next question or finalize attempt into history and show results
  const handleNextQuestion = () => {
    if (!state.activeQuiz || state.view !== "feedback") return;

    const isLast = state.currentQuestionIndex >= state.activeQuiz.questions.length - 1;

    if (isLast) {
      // Calculate final score
      const total = state.userAnswers.length;
      const correctCount = state.userAnswers.filter((a) => a.isCorrect).length;
      const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;

      const attempt = {
        id: `attempt-${Date.now()}`,
        quizId: state.activeQuiz.id,
        quizTitle: state.activeQuiz.title,
        totalQuestions: total,
        correctCount,
        percentage,
        completedAt: new Date().toISOString()
      };

      const updatedHistory = quizApi.saveAttempt(attempt);
      quizApi.clearActiveProgress();
      dispatch({ type: "SET_HISTORY", payload: updatedHistory });
    }

    dispatch({ type: "NEXT_QUESTION" });
  };

  // Restart the current quiz
  const handleRetakeQuiz = () => {
    quizApi.clearActiveProgress();
    dispatch({ type: "RETAKE_QUIZ" });
  };

  // Navigate views
  const handleNavigate = (viewName) => {
    dispatch({ type: "NAVIGATE_TO", payload: viewName });
  };

  // Clear history
  const handleClearHistory = () => {
    const updated = quizApi.clearHistory();
    dispatch({ type: "SET_HISTORY", payload: updated });
  };

  // Current answer record for feedback screen
  const currentAnswerRecord =
    state.userAnswers.length > 0 ? state.userAnswers[state.userAnswers.length - 1] : null;

  return (
    <div className="app-shell">
      <Navbar
        activeView={state.view}
        onNavigate={handleNavigate}
        historyCount={state.history.length}
      />

      <main className="main-content">
        {state.error && (
          <div className="error-alert" role="alert">
            <span>⚠️ {state.error}</span>
            <button
              type="button"
              className="text-btn"
              onClick={() => dispatch({ type: "NAVIGATE_TO", payload: "browse" })}
            >
              Return Home
            </button>
          </div>
        )}

        {state.view === "browse" && (
          <BrowseView
            quizzes={state.quizzes}
            onSelectQuiz={handleStartQuiz}
            loading={state.loading}
            onGoToHistory={() => handleNavigate("history")}
            historyCount={state.history.length}
          />
        )}

        {state.view === "quiz" && (
          <QuizView
            activeQuiz={state.activeQuiz}
            currentQuestionIndex={state.currentQuestionIndex}
            selectedOptionIndex={state.selectedOptionIndex}
            onSelectOption={handleSelectOption}
            onSubmitAnswer={handleSubmitAnswer}
            onExitQuiz={() => handleNavigate("browse")}
          />
        )}

        {state.view === "feedback" && (
          <FeedbackView
            activeQuiz={state.activeQuiz}
            currentQuestionIndex={state.currentQuestionIndex}
            lastAnswerRecord={currentAnswerRecord}
            onNextQuestion={handleNextQuestion}
            onExitQuiz={() => handleNavigate("browse")}
          />
        )}

        {state.view === "result" && (
          <ResultView
            activeQuiz={state.activeQuiz}
            userAnswers={state.userAnswers}
            onRetake={handleRetakeQuiz}
            onBrowse={() => handleNavigate("browse")}
            onViewHistory={() => handleNavigate("history")}
          />
        )}

        {state.view === "history" && (
          <HistoryView
            history={state.history}
            onClearHistory={handleClearHistory}
            onBrowse={() => handleNavigate("browse")}
          />
        )}
      </main>

      <footer className="app-footer">
        <p>EduQuiz • Concept Mastery Platform • Driven by Active Recall</p>
      </footer>
    </div>
  );
}
