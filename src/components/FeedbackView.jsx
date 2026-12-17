import { useEffect, useRef } from "react";

export function FeedbackView({
  activeQuiz,
  currentQuestionIndex,
  lastAnswerRecord,
  onNextQuestion,
  onExitQuiz
}) {
  const nextBtnRef = useRef(null);

  // Auto-focus the next button and support Enter key to advance smoothly
  useEffect(() => {
    if (!lastAnswerRecord) return;

    if (nextBtnRef.current) {
      nextBtnRef.current.focus();
    }

    function handleKeyDown(e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onNextQuestion();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lastAnswerRecord, onNextQuestion]);

  if (!activeQuiz || !lastAnswerRecord) return null;

  const totalQuestions = activeQuiz.questions.length;
  const isLastQuestion = currentQuestionIndex >= totalQuestions - 1;
  const { isCorrect, selectedOptionIndex, correctIndex, options, explanation, question } = lastAnswerRecord;
  const progressPercent = Math.round(((currentQuestionIndex + 1) / totalQuestions) * 100);

  return (
    <section className="feedback-view" id="feedback-section">
      <div className="quiz-header-bar">
        {onExitQuiz && (
          <button
            type="button"
            className="text-btn"
            id="feedback-exit-btn"
            onClick={onExitQuiz}
          >
            ← Exit to Catalog
          </button>
        )}
        <span className="quiz-track-name">{activeQuiz.title}</span>
        <span className="question-indicator" id="feedback-indicator-badge">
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

      <div className={`feedback-banner-header ${isCorrect ? "banner-correct" : "banner-incorrect"}`}>
        <div className="status-icon-bubble" aria-hidden="true">
          {isCorrect ? "✓" : "✕"}
        </div>
        <div>
          <h2 className="feedback-title" id="feedback-status-title">
            {isCorrect ? "Correct! Well reasoned." : "Not quite right — Learning Opportunity."}
          </h2>
          <p className="feedback-subtitle">
            {isCorrect 
              ? "Your answer matches the engineering specification."
              : "Review the correct concept breakdown below to reinforce your understanding."}
          </p>
        </div>
      </div>

      <div className="feedback-content-card">
        <h3 className="feedback-question-title">{question}</h3>

        <div className="options-review-list">
          {options.map((optText, idx) => {
            const isUserSelection = idx === selectedOptionIndex;
            const isTargetCorrect = idx === correctIndex;
            const letter = String.fromCharCode(65 + idx);

            let stateClass = "option-neutral";
            let statusBadge = null;

            if (isTargetCorrect) {
              stateClass = "option-correct";
              statusBadge = <span className="status-tag tag-correct">Correct Answer ✓</span>;
            } else if (isUserSelection && !isCorrect) {
              stateClass = "option-incorrect";
              statusBadge = <span className="status-tag tag-incorrect">Your Answer ✕</span>;
            }

            return (
              <div key={idx} className={`option-review-item ${stateClass}`}>
                <span className="option-letter">{letter}</span>
                <span className="option-review-text">{optText}</span>
                {statusBadge}
              </div>
            );
          })}
        </div>

        <div className="explanation-box" id="educational-explanation-box">
          <div className="explanation-header">
            <span className="lightbulb-icon" aria-hidden="true">💡</span>
            <h4>Educational Rationale & Concept Takeaway</h4>
          </div>
          <p className="explanation-text">{explanation}</p>
        </div>

        <div className="feedback-actions">
          <button
            ref={nextBtnRef}
            type="button"
            id="feedback-next-btn"
            className="primary-btn next-btn"
            onClick={onNextQuestion}
          >
            {isLastQuestion ? "Complete Quiz & View Results →" : "Next Question → (Press Enter)"}
          </button>
        </div>
      </div>
    </section>
  );
}
