import { useState, useEffect, useCallback, useRef } from 'react';
import { DEFAULT_WATCHLIST } from '../utils/alerts';
import './AlertPanel.css';

/**
 * AlertPanel — configure alert watchlist and view triggered alert history.
 */
export default function AlertPanel({
  alerts,
  alertsEnabled,
  onToggleAlerts,
  watchlist,
  onUpdateWatchlist,
}) {
  const [inputValue, setInputValue] = useState('');
  const alertListRef = useRef(null);

  // Auto-scroll alert list when new alerts arrive
  useEffect(() => {
    if (alertListRef.current) {
      alertListRef.current.scrollTop = 0;
    }
  }, [alerts]);

  const addToWatchlist = useCallback(() => {
    const item = inputValue.trim().toLowerCase();
    if (item && !watchlist.has(item)) {
      const newWatchlist = new Set(watchlist);
      newWatchlist.add(item);
      onUpdateWatchlist(newWatchlist);
      setInputValue('');
    }
  }, [inputValue, watchlist, onUpdateWatchlist]);

  const removeFromWatchlist = useCallback((item) => {
    const newWatchlist = new Set(watchlist);
    newWatchlist.delete(item);
    onUpdateWatchlist(newWatchlist);
  }, [watchlist, onUpdateWatchlist]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') addToWatchlist();
  };

  return (
    <div className="alert-panel">
      {/* Header */}
      <div className="alert-header">
        <div className="alert-header-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <h3>Smart Alerts</h3>
        </div>
        <button
          id="toggle-alerts-btn"
          className={`toggle-switch ${alertsEnabled ? 'active' : ''}`}
          onClick={onToggleAlerts}
          title={alertsEnabled ? 'Disable alerts' : 'Enable alerts'}
        >
          <span className="toggle-knob" />
        </button>
      </div>

      {/* Watchlist management */}
      <div className="watchlist-section">
        <p className="watchlist-desc">
          Get alerted when these objects are detected:
        </p>
        <div className="watchlist-input-row">
          <input
            id="watchlist-input"
            type="text"
            className="watchlist-input"
            placeholder="e.g. knife, person..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            id="add-watchlist-btn"
            className="btn btn-primary"
            onClick={addToWatchlist}
            disabled={!inputValue.trim()}
            style={{ padding: '8px 16px' }}
          >
            Add
          </button>
        </div>
        <div className="watchlist-tags">
          {[...watchlist].map((item) => (
            <span key={item} className="watchlist-tag">
              {item}
              <button
                className="tag-remove"
                onClick={() => removeFromWatchlist(item)}
                title={`Remove ${item}`}
              >
                ×
              </button>
            </span>
          ))}
          {watchlist.size === 0 && (
            <span className="watchlist-empty">No items in watchlist</span>
          )}
        </div>
      </div>

      {/* Alert history */}
      <div className="alert-history">
        <h4 className="section-title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          Recent Alerts
          {alerts.length > 0 && (
            <span className="alert-count-badge">{alerts.length}</span>
          )}
        </h4>
        <div className="alert-list" ref={alertListRef}>
          {alerts.length === 0 ? (
            <div className="alert-empty">
              <p>No alerts triggered yet</p>
            </div>
          ) : (
            alerts.slice(0, 20).map((alert, i) => (
              <div key={`${alert.class}-${alert.timestamp}-${i}`} className="alert-item">
                <div className="alert-item-icon">🚨</div>
                <div className="alert-item-content">
                  <span className="alert-item-class">{alert.class}</span>
                  <span className="alert-item-conf">{alert.confidence}% confidence</span>
                </div>
                <span className="alert-item-time">
                  {new Date(alert.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
