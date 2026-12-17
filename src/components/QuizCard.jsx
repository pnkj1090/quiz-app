export function QuizCard({ quiz, onStart, loading }) {
  return (
    <article className="quiz-card" id={`quiz-card-${quiz.id}`}>
      <div className="card-top">
        <span className="quiz-icon" aria-hidden="true">{quiz.icon || "📝"}</span>
        <span className="category-pill">{quiz.category}</span>
      </div>

      <div className="card-body">
        <h3 className="quiz-title">{quiz.title}</h3>
        <p className="quiz-desc">{quiz.description}</p>
      </div>

      <div className="card-footer">
        <span className="question-count-badge">
          <span className="dot"></span>
          {quiz.questionCount} Questions
        </span>

        <button
          type="button"
          id={`start-quiz-btn-${quiz.id}`}
          className="start-quiz-btn"
          onClick={() => onStart(quiz.id)}
          disabled={loading}
        >
          {loading ? "Loading..." : "Start Quiz →"}
        </button>
      </div>
    </article>
  );
}
