export function HistoryView({ history, onClearHistory, onBrowse }) {
  const hasHistory = history && history.length > 0;

  return (
    <section className="history-view" id="history-section">
      <div className="history-header">
        <div>
          <button
            type="button"
            className="text-btn"
            id="history-back-btn"
            onClick={onBrowse}
          >
            ← Back to Quiz Catalog
          </button>
          <h2 className="section-title">Your Learning History</h2>
          <p className="section-subtitle">
            Track your past attempts and self-assessment progression
          </p>
        </div>

        {hasHistory && (
          <button
            type="button"
            id="clear-history-btn"
            className="clear-history-btn"
            onClick={onClearHistory}
          >
            Clear History
          </button>
        )}
      </div>

      {!hasHistory ? (
        <div className="empty-state" id="history-empty-state">
          <div className="empty-icon">📂</div>
          <h3>No Past Attempts Yet</h3>
          <p>Complete any quiz topic to see your historical scores and performance breakdowns recorded here.</p>
          <button
            type="button"
            id="empty-browse-btn"
            className="primary-btn"
            onClick={onBrowse}
          >
            Explore Quizzes
          </button>
        </div>
      ) : (
        <div className="history-list" id="history-items-list">
          {history.map((item, index) => {
            const formattedDate = new Date(item.completedAt).toLocaleString(undefined, {
              dateStyle: "medium",
              timeStyle: "short"
            });

            return (
              <article key={item.id || index} className="history-card">
                <div className="history-main">
                  <span className="history-quiz-title">{item.quizTitle}</span>
                  <span className="history-timestamp">{formattedDate}</span>
                </div>

                <div className="history-stats-pill">
                  <span className="history-ratio">{item.correctCount} / {item.totalQuestions}</span>
                  <span className={`history-pct ${item.percentage >= 70 ? "pct-pass" : "pct-needswork"}`}>
                    {item.percentage}%
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
