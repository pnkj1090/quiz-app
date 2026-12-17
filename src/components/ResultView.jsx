import { useState } from "react";

export function ResultView({
  activeQuiz,
  userAnswers,
  onRetake,
  onBrowse,
  onViewHistory
}) {
  const [showFullReview, setShowFullReview] = useState(false);

  const total = userAnswers.length;
  const correctCount = userAnswers.filter((a) => a.isCorrect).length;
  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  let assessmentMessage = "Keep practicing! Every mistake is a learning moment.";
  let badgeColor = "badge-amber";

  if (percentage === 100) {
    assessmentMessage = "Flawless score! You have mastered these core concepts.";
    badgeColor = "badge-emerald";
  } else if (percentage >= 70) {
    assessmentMessage = "Great performance! You demonstrated solid technical understanding.";
    badgeColor = "badge-indigo";
  }

  return (
    <section className="result-view" id="quiz-result-section">
      <div className="result-card">
        <div className={`result-score-badge ${badgeColor}`}>
          <span className="score-number">{percentage}%</span>
          <span className="score-detail">{correctCount} of {total} Correct</span>
        </div>

        <h2 className="result-title">{activeQuiz ? activeQuiz.title : "Quiz Completed"}</h2>
        <p className="result-message">{assessmentMessage}</p>

        <div className="result-actions">
          <button
            type="button"
            id="result-retake-btn"
            className="secondary-btn"
            onClick={onRetake}
          >
            ↻ Retake Quiz
          </button>

          <button
            type="button"
            id="result-browse-btn"
            className="primary-btn"
            onClick={onBrowse}
          >
            Browse Other Topics
          </button>

          <button
            type="button"
            id="result-history-btn"
            className="text-btn"
            onClick={onViewHistory}
          >
            View History Log →
          </button>
        </div>
      </div>

      <div className="review-toggle-container">
        <button
          type="button"
          id="toggle-review-btn"
          className="toggle-review-btn"
          onClick={() => setShowFullReview(!showFullReview)}
        >
          {showFullReview ? "Hide Detailed Answer Review ▲" : "Review All Questions & Explanations ▼"}
        </button>
      </div>

      {showFullReview && (
        <div className="review-breakdown-list" id="review-breakdown-list">
          {userAnswers.map((answer, i) => (
            <div 
              key={i} 
              className={`review-card ${answer.isCorrect ? "card-correct-border" : "card-incorrect-border"}`}
            >
              <div className="review-card-header">
                <span className="review-q-num">Question {i + 1}</span>
                <span className={`status-pill ${answer.isCorrect ? "pill-correct" : "pill-incorrect"}`}>
                  {answer.isCorrect ? "Correct ✓" : "Incorrect ✕"}
                </span>
              </div>

              <h4 className="review-question">{answer.question}</h4>

              <div className="review-answers-grid">
                <div className="answer-col">
                  <span className="col-label">Your Selection:</span>
                  <p className={`col-val ${answer.isCorrect ? "text-green" : "text-red"}`}>
                    {answer.options[answer.selectedOptionIndex]}
                  </p>
                </div>
                {!answer.isCorrect && (
                  <div className="answer-col">
                    <span className="col-label">Correct Answer:</span>
                    <p className="col-val text-green">
                      {answer.options[answer.correctIndex]}
                    </p>
                  </div>
                )}
              </div>

              <div className="review-explanation-note">
                <strong>Concept:</strong> {answer.explanation}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
