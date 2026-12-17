export function Navbar({ activeView, onNavigate, historyCount }) {
  return (
    <header className="app-header">
      <div className="header-container">
        <div 
          className="brand" 
          onClick={() => onNavigate("browse")} 
          role="button" 
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && onNavigate("browse")}
          id="nav-brand"
        >
          <span className="brand-icon">🎓</span>
          <div className="brand-text">
            <span className="brand-title">EduQuiz</span>
            <span className="brand-tag">Concept Mastery</span>
          </div>
        </div>

        <nav className="nav-links" aria-label="Main Navigation">
          <button
            type="button"
            id="nav-browse-btn"
            className={`nav-btn ${activeView === "browse" ? "active" : ""}`}
            onClick={() => onNavigate("browse")}
          >
            <span className="nav-icon">📚</span>
            <span>Browse Topics</span>
          </button>

          <button
            type="button"
            id="nav-history-btn"
            className={`nav-btn ${activeView === "history" ? "active" : ""}`}
            onClick={() => onNavigate("history")}
          >
            <span className="nav-icon">📜</span>
            <span>Past History</span>
            {historyCount > 0 && <span className="history-badge">{historyCount}</span>}
          </button>
        </nav>
      </div>
    </header>
  );
}
