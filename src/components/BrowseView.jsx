import { QuizCard } from "./QuizCard";

export function BrowseView({ quizzes, onSelectQuiz, loading, onGoToHistory, historyCount }) {
  return (
    <section className="browse-view" id="browse-section">
      <div className="hero-banner">
        <div className="hero-badge">
          <span className="sparkle">✨</span> Targeted Interactive Learning
        </div>
        <h1 className="hero-title">
          Master Software Concepts Through <span className="text-gradient">Active Recall</span>
        </h1>
        <p className="hero-subtitle">
          Test your understanding with realistic scenario-based questions. Receive in-depth educational feedback on every answer to build lasting mental models.
        </p>

        <div className="hero-stats">
          <div className="stat-pill">
            <span className="stat-number">{quizzes.length}</span>
            <span className="stat-label">Core Tracks</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-pill">
            <span className="stat-number">100%</span>
            <span className="stat-label">Explained Answers</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-pill">
            <span className="stat-number">{historyCount}</span>
            <span className="stat-label">Attempts Saved</span>
          </div>
        </div>
      </div>

      <div className="catalog-header">
        <div>
          <h2 className="section-title">Available Learning Tracks</h2>
          <p className="section-subtitle">Select a subject below to begin your self-assessment</p>
        </div>
        {historyCount > 0 && (
          <button
            type="button"
            className="secondary-btn"
            id="view-past-attempts-btn"
            onClick={onGoToHistory}
          >
            View Past Attempts ({historyCount})
          </button>
        )}
      </div>

      {loading && (
        <div className="loading-container" id="browse-loading">
          <div className="spinner"></div>
          <p>Loading available quizzes...</p>
        </div>
      )}

      {!loading && (
        <div className="quiz-grid" id="quiz-catalog-grid">
          {quizzes.map((quiz) => (
            <QuizCard
              key={quiz.id}
              quiz={quiz}
              onStart={onSelectQuiz}
              loading={loading}
            />
          ))}
        </div>
      )}
    </section>
  );
}
