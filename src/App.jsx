import { useState, useCallback } from 'react';
import Camera from './components/Camera';
import Dashboard from './components/Dashboard';
import AlertPanel from './components/AlertPanel';
import { DEFAULT_WATCHLIST } from './utils/alerts';
import './App.css';

export default function App() {
  const [predictions, setPredictions] = useState([]);
  const [status, setStatus] = useState('idle');
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [watchlist, setWatchlist] = useState(new Set(DEFAULT_WATCHLIST));
  const [alertHistory, setAlertHistory] = useState([]);

  const handleDetections = useCallback((preds) => {
    setPredictions(preds);

    if (preds && preds.length > 0) {
      for (const pred of preds) {
        if (watchlist.has(pred.class) && pred.score >= 0.6) {
          setAlertHistory((prev) => {
            const now = Date.now();
            const last = prev[0];
            if (last && last.class === pred.class && now - last.timestamp < 5000) return prev;
            return [
              { class: pred.class, confidence: Math.round(pred.score * 100), timestamp: now },
              ...prev,
            ].slice(0, 50);
          });
        }
      }
    }
  }, [watchlist]);

  const handleStatusChange = useCallback((s) => {
    setStatus(s);
  }, []);

  const toggleAlerts = useCallback(() => {
    setAlertsEnabled((prev) => !prev);
  }, []);

  const updateWatchlist = useCallback((newWatchlist) => {
    setWatchlist(newWatchlist);
  }, []);

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-brand">
          <div className="brand-logo">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="url(#logo-grad)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <defs>
                <linearGradient id="logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
              <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </div>
          <div className="brand-text">
            <h1 className="brand-name">
              Vision<span className="gradient-text">Sync</span>
            </h1>
            <p className="brand-tagline">Real-Time Object Detection System</p>
          </div>
        </div>
        <div className="header-status">
          <StatusBadge status={status} />
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-icon"
            title="View Source"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
            </svg>
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="app-main">
        <div className="main-camera">
          <Camera
            onDetections={handleDetections}
            onStatusChange={handleStatusChange}
            alertsEnabled={alertsEnabled}
            watchlist={watchlist}
          />
        </div>

        <aside className="main-sidebar">
          <Dashboard predictions={predictions} />
          <AlertPanel
            alerts={alertHistory}
            alertsEnabled={alertsEnabled}
            onToggleAlerts={toggleAlerts}
            watchlist={watchlist}
            onUpdateWatchlist={updateWatchlist}
          />
        </aside>
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>
          Powered by{' '}
          <a href="https://www.tensorflow.org/js" target="_blank" rel="noopener noreferrer">
            TensorFlow.js
          </a>
          {' '}& <a href="https://github.com/tensorflow/tfjs-models/tree/master/coco-ssd" target="_blank" rel="noopener noreferrer">COCO-SSD</a>
          {' '}— All processing happens locally in your browser
        </p>
      </footer>
    </div>
  );
}

function StatusBadge({ status }) {
  const config = {
    idle: { label: 'Idle', className: 'badge-info' },
    loading: { label: 'Loading Model…', className: 'badge-warning' },
    ready: { label: 'Ready', className: 'badge-success' },
    detecting: { label: 'Detecting', className: 'badge-success' },
    error: { label: 'Error', className: 'badge-danger' },
  };

  const { label, className } = config[status] || config.idle;

  return (
    <span id="status-badge" className={`badge ${className}`}>
      {status === 'detecting' && <span className="live-dot" style={{ width: 6, height: 6 }} />}
      {label}
    </span>
  );
}
