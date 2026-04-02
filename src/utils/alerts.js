/**
 * Alert system — triggers visual & audio alerts when configured objects are detected.
 */

// Debounce map: className → lastAlertTimestamp
const lastAlertTimes = {};

const ALERT_COOLDOWN_MS = 5000; // 5 seconds between alerts for the same class

/**
 * Checks predictions against watchlist and fires alerts.
 * Returns an array of alert objects for newly triggered alerts.
 *
 * @param {Array} predictions — COCO-SSD predictions
 * @param {Set} watchlist — Set of class names to watch for
 * @param {number} minConfidence — minimum confidence threshold (0–1)
 * @returns {Array<{class: string, confidence: number, timestamp: number}>}
 */
export function checkAlerts(predictions, watchlist, minConfidence = 0.6) {
  const now = Date.now();
  const triggered = [];

  for (const pred of predictions) {
    if (!watchlist.has(pred.class)) continue;
    if (pred.score < minConfidence) continue;

    const lastTime = lastAlertTimes[pred.class] || 0;
    if (now - lastTime < ALERT_COOLDOWN_MS) continue;

    lastAlertTimes[pred.class] = now;
    triggered.push({
      class: pred.class,
      confidence: Math.round(pred.score * 100),
      timestamp: now,
    });
  }

  return triggered;
}

/**
 * Plays a short beep using the Web Audio API.
 */
export function playAlertSound() {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    oscillator.connect(gain);
    gain.connect(audioCtx.destination);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
    oscillator.frequency.setValueAtTime(660, audioCtx.currentTime + 0.1);

    gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);

    oscillator.start(audioCtx.currentTime);
    oscillator.stop(audioCtx.currentTime + 0.3);
  } catch (e) {
    // Ignore — audio context may not be available
  }
}

// Default watchlist items
export const DEFAULT_WATCHLIST = new Set([
  'cell phone',
  'knife',
  'scissors',
]);
