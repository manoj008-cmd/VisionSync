import { useMemo } from 'react';
import './Dashboard.css';

/**
 * Dashboard — live stats panel showing detection metrics.
 */
export default function Dashboard({ predictions }) {
  const stats = useMemo(() => {
    if (!predictions || predictions.length === 0) {
      return { total: 0, unique: 0, topClass: '—', topScore: 0, classCounts: {} };
    }

    const classCounts = {};
    let topClass = predictions[0].class;
    let topScore = predictions[0].score;

    for (const pred of predictions) {
      classCounts[pred.class] = (classCounts[pred.class] || 0) + 1;
      if (pred.score > topScore) {
        topScore = pred.score;
        topClass = pred.class;
      }
    }

    return {
      total: predictions.length,
      unique: Object.keys(classCounts).length,
      topClass,
      topScore: Math.round(topScore * 100),
      classCounts,
    };
  }, [predictions]);

  const sortedClasses = useMemo(() => {
    return Object.entries(stats.classCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [stats.classCounts]);

  return (
    <div className="dashboard">
      {/* Stat cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value gradient-text">{stats.total}</div>
          <div className="stat-label">Objects Detected</div>
        </div>
        <div className="stat-card">
          <div className="stat-value gradient-text">{stats.unique}</div>
          <div className="stat-label">Unique Classes</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--accent-secondary)', fontSize: '1.2rem' }}>
            {stats.topClass}
          </div>
          <div className="stat-label">Top Detection</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: getConfidenceColour(stats.topScore) }}>
            {stats.topScore}%
          </div>
          <div className="stat-label">Top Confidence</div>
        </div>
      </div>

      {/* Object breakdown */}
      {sortedClasses.length > 0 && (
        <div className="class-breakdown">
          <h3 className="section-title">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
            Live Breakdown
          </h3>
          <div className="class-list">
            {sortedClasses.map(([className, count]) => (
              <div key={className} className="class-row">
                <span className="class-name">{className}</span>
                <div className="class-bar-track">
                  <div
                    className="class-bar-fill"
                    style={{ width: `${Math.min(100, (count / stats.total) * 100)}%` }}
                  />
                </div>
                <span className="class-count">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {stats.total === 0 && (
        <div className="dashboard-empty">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--text-muted)' }}>
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <p>No objects detected yet</p>
          <span>Start the camera to begin real-time detection</span>
        </div>
      )}
    </div>
  );
}

function getConfidenceColour(score) {
  if (score >= 80) return 'var(--accent-success)';
  if (score >= 50) return 'var(--accent-warning)';
  return 'var(--accent-danger)';
}
