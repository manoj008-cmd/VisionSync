import { useState, useRef, useEffect, useCallback } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { drawDetections } from '../utils/draw';
import { checkAlerts, playAlertSound, DEFAULT_WATCHLIST } from '../utils/alerts';
import './Camera.css';

const TARGET_FPS = 22;
const FRAME_INTERVAL = 1000 / TARGET_FPS;
const COCO_MAX_DETECTIONS = 30;
const COCO_MIN_SCORE = 0.30;

export default function Camera({
  onDetections,
  onStatusChange,
  alertsEnabled,
  watchlist,
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const modelRef = useRef(null);
  const rafRef = useRef(null);
  const lastFrameTime = useRef(0);
  const streamRef = useRef(null);

  const [isStreaming, setIsStreaming] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  const [error, setError] = useState(null);
  const [fps, setFps] = useState(0);
  const [facingMode, setFacingMode] = useState('user');

  const fpsBuffer = useRef([]);
  const debugFrameCount = useRef(0);

  const loadModel = useCallback(async () => {
    if (modelRef.current) return modelRef.current;

    setIsLoading(true);
    onStatusChange?.('loading');

    try {
      await tf.ready();
      console.log(`[VisionSync] TF.js backend: ${tf.getBackend()}`);

      setLoadingStage('Loading COCO-SSD model…');
      const model = await cocoSsd.load({ base: 'mobilenet_v2' });
      modelRef.current = model;
      console.log('[VisionSync] ✅ COCO-SSD loaded (mobilenet_v2)');

      setLoadingStage('');
      onStatusChange?.('ready');
      return model;
    } catch (err) {
      console.error('[VisionSync] Model loading error:', err);
      setError('Failed to load COCO-SSD model. Please refresh.');
      onStatusChange?.('error');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [onStatusChange]);

  const startCamera = useCallback(async () => {
    try {
      setError(null);
      const model = await loadModel();

      let stream;
      try {
        const constraints = {
          video: {
            facingMode,
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        };
        stream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (e) {
        console.warn('[VisionSync] Advanced camera constraints failed, falling back to simple video...', e);
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }

      streamRef.current = stream;

      const video = videoRef.current;
      video.srcObject = stream;
      await video.play();

      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      console.log(`[VisionSync] Camera started: ${video.videoWidth}x${video.videoHeight}`);

      setIsStreaming(true);
      onStatusChange?.('detecting');
      debugFrameCount.current = 0;

      const ctx = canvas.getContext('2d');

      const detect = async (timestamp) => {
        if (!streamRef.current) return;

        if (timestamp - lastFrameTime.current >= FRAME_INTERVAL) {
          lastFrameTime.current = timestamp;
          debugFrameCount.current++;

          try {
            const predictions = await model.detect(video, COCO_MAX_DETECTIONS, COCO_MIN_SCORE);

            if (debugFrameCount.current <= 5 || debugFrameCount.current % 60 === 0) {
              console.log(`[VisionSync] Frame ${debugFrameCount.current}: ${predictions.length} detections`);
              if (predictions.length > 0) {
                console.log('[VisionSync]', predictions.map(p => `${p.class}(${Math.round(p.score * 100)}%)`).join(', '));
              }
            }

            const now = performance.now();
            fpsBuffer.current.push(now);
            fpsBuffer.current = fpsBuffer.current.filter(t => now - t < 1000);
            setFps(fpsBuffer.current.length);

            const scaleX = canvas.width / video.videoWidth;
            const scaleY = canvas.height / video.videoHeight;
            drawDetections(ctx, predictions, scaleX, scaleY);

            onDetections?.(predictions);

            if (alertsEnabled) {
              const wl = watchlist || DEFAULT_WATCHLIST;
              const newAlerts = checkAlerts(predictions, wl);
              if (newAlerts.length > 0) playAlertSound();
            }
          } catch (err) {
            if (debugFrameCount.current <= 5) console.error('[VisionSync] Error:', err);
          }
        }

        rafRef.current = requestAnimationFrame(detect);
      };

      rafRef.current = requestAnimationFrame(detect);
    } catch (err) {
      if (err.name === 'NotAllowedError') {
        setError('Camera access denied. Please allow camera permissions.');
      } else if (err.name === 'NotFoundError') {
        setError('No camera found. Please connect a camera.');
      } else {
        setError('Could not access camera. Please try again.');
      }
      console.error('[VisionSync] Camera error:', err);
      onStatusChange?.('error');
    }
  }, [loadModel, facingMode, onDetections, onStatusChange, alertsEnabled, watchlist]);

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    setIsStreaming(false);
    setFps(0);
    onStatusChange?.('ready');
    onDetections?.([]);
  }, [onDetections, onStatusChange]);

  const toggleCamera = useCallback(() => {
    if (isStreaming) stopCamera();
    else startCamera();
  }, [isStreaming, startCamera, stopCamera]);

  const switchCamera = useCallback(() => {
    const newMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(newMode);
    if (isStreaming) {
      stopCamera();
      setTimeout(() => startCamera(), 300);
    }
  }, [facingMode, isStreaming, stopCamera, startCamera]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    };
  }, []);

  return (
    <div className="camera-container">
      <div className={`camera-viewport ${isStreaming ? 'active' : ''}`}>
        <video ref={videoRef} className="camera-video" playsInline muted />
        <canvas ref={canvasRef} className="camera-canvas" />

        {!isStreaming && !isLoading && (
          <div className="camera-idle">
            <div className="idle-icon">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </div>
            <p className="idle-text">Click <strong>Start Detection</strong> to begin</p>
            <p className="idle-subtext">Detect 80+ objects in real-time using COCO-SSD — all processing stays in your browser</p>
          </div>
        )}

        {isLoading && (
          <div className="camera-loading">
            <div className="loading-spinner" />
            <p className="loading-text">{loadingStage || 'Loading AI model…'}</p>
            <p className="loading-subtext">This may take a moment on first load</p>
          </div>
        )}

        {error && (
          <div className="camera-error">
            <div className="error-icon">⚠️</div>
            <p className="error-text">{error}</p>
          </div>
        )}

        {isStreaming && (
          <div className="fps-badge">
            <span className="fps-dot" />
            {fps} FPS
          </div>
        )}

        {isStreaming && (
          <div className="live-badge">
            <span className="live-dot" />
            LIVE
          </div>
        )}
      </div>

      <div className="camera-controls">
        <button
          id="toggle-detection-btn"
          className={`btn ${isStreaming ? 'btn-danger' : 'btn-primary'}`}
          onClick={toggleCamera}
          disabled={isLoading}
        >
          {isLoading ? (
            <><span className="btn-spinner" /> Loading…</>
          ) : isStreaming ? (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
              Stop Detection
            </>
          ) : (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              Start Detection
            </>
          )}
        </button>

        <button
          id="switch-camera-btn"
          className="btn btn-ghost btn-icon"
          onClick={switchCamera}
          disabled={!isStreaming}
          title="Switch Camera"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10" />
            <polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
        </button>
      </div>
    </div>
  );
}
