import { useEffect } from "react";

export function QuizView({
  activeQuiz,
  currentQuestionIndex,
  selectedOptionIndex,
  onSelectOption,
  onSubmitAnswer,
  onExitQuiz
}) {
  const currentQ = activeQuiz?.questions?.[currentQuestionIndex];
  const totalQuestions = activeQuiz?.questions?.length || 0;
  // Progress reflects current question position in the track
  const progressPercent = totalQuestions > 0 
    ? Math.round(((currentQuestionIndex + 1) / totalQuestions) * 100) 
    : 0;

  // Keyboard accessibility: 1-4 or A-D selects option, Enter submits
  useEffect(() => {
    if (!currentQ) return;

    function handleKeyDown(e) {
      // Don't intercept if an input or textarea is active
      if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;

      const key = e.key.toLowerCase();
      if (key === "1" || key === "a") {
        if (currentQ.options[0]) onSelectOption(0);
      } else if (key === "2" || key === "b") {
        if (currentQ.options[1]) onSelectOption(1);
      } else if (key === "3" || key === "c") {
        if (currentQ.options[2]) onSelectOption(2);
      } else if (key === "4" || key === "d") {
        if (currentQ.options[3]) onSelectOption(3);
      } else if (e.key === "Enter" && selectedOptionIndex !== null) {
        e.preventDefault();
        onSubmitAnswer();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentQ, selectedOptionIndex, onSelectOption, onSubmitAnswer]);

  if (!activeQuiz || !activeQuiz.questions || !currentQ) return null;

  return (
    <section className="quiz-view" id="quiz-question-section">
      <div className="quiz-header-bar">
        <button
          type="button"
          className="text-btn"
          id="exit-quiz-btn"
          onClick={onExitQuiz}
        >
          ← Exit to Catalog
        </button>
        <span className="quiz-track-name">{activeQuiz.title}</span>
        <span className="question-indicator" id="question-indicator-badge">
          Question {currentQuestionIndex + 1} of {totalQuestions}
        </span>
      </div>

      <div 
        className="progress-track" 
        role="progressbar" 
        aria-valuenow={progressPercent} 
        aria-valuemin="0" 
        aria-valuemax="100"
        aria-label="Quiz progress"
      >
        <div className="progress-fill" style={{ width: `${progressPercent}%` }}></div>
      </div>

      <div className="question-card" id={`question-box-${currentQ.id}`}>
        <div className="question-badge-row">
          <span className="question-badge">Question {currentQuestionIndex + 1} of {totalQuestions}</span>
          <span className="category-subtle">{activeQuiz.category}</span>
        </div>

        <h2 className="question-prompt" id="current-question-text">{currentQ.question}</h2>

        <div className="options-list" role="radiogroup" aria-labelledby="current-question-text">
          {currentQ.options.map((optionText, idx) => {
            const isSelected = selectedOptionIndex === idx;
            const letterLabel = String.fromCharCode(65 + idx); // A, B, C, D

            return (
              <button
                key={idx}
                type="button"
                role="radio"
                aria-checked={isSelected}
                id={`option-btn-${idx}`}
                className={`option-btn ${isSelected ? "selected" : ""}`}
                onClick={() => onSelectOption(idx)}
              >
                <span className="option-letter">{letterLabel}</span>
                <span className="option-text">{optionText}</span>
                <span className="key-hint" aria-hidden="true">{idx + 1}</span>
              </button>
            );
          })}
        </div>

        <div className="question-actions">
          <button
            type="button"
            id="submit-answer-btn"
            className="primary-btn submit-btn"
            onClick={onSubmitAnswer}
            disabled={selectedOptionIndex === null}
          >
            Confirm & See Explanation →
          </button>
        </div>
      </div>
    </section>
  );
}
