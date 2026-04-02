/**
 * Drawing utilities for rendering detection results onto a canvas overlay.
 * Uses a polished, modern aesthetic with rounded boxes and gradient accents.
 */

// Colour palette for detection classes — maps class names → vibrant colours
const CLASS_COLOURS = {
  person:       '#6366f1',
  bicycle:      '#06b6d4',
  car:          '#f59e0b',
  motorcycle:   '#ec4899',
  airplane:     '#8b5cf6',
  bus:          '#14b8a6',
  train:        '#f97316',
  truck:        '#a855f7',
  boat:         '#0ea5e9',
  'traffic light': '#eab308',
  'fire hydrant':  '#ef4444',
  'stop sign':     '#ef4444',
  bench:        '#64748b',
  bird:         '#22d3ee',
  cat:          '#f472b6',
  dog:          '#a78bfa',
  horse:        '#fb923c',
  sheep:        '#34d399',
  cow:          '#fbbf24',
  elephant:     '#94a3b8',
  bear:         '#b45309',
  zebra:        '#e2e8f0',
  giraffe:      '#d97706',
  backpack:     '#7c3aed',
  umbrella:     '#2dd4bf',
  handbag:      '#c084fc',
  tie:          '#f43f5e',
  suitcase:     '#4f46e5',
  bottle:       '#06b6d4',
  'wine glass': '#be185d',
  cup:          '#0891b2',
  fork:         '#a3a3a3',
  knife:        '#a3a3a3',
  spoon:        '#a3a3a3',
  bowl:         '#16a34a',
  banana:       '#facc15',
  apple:        '#dc2626',
  sandwich:     '#d97706',
  orange:       '#ea580c',
  broccoli:     '#16a34a',
  carrot:       '#f97316',
  'hot dog':    '#b91c1c',
  pizza:        '#f59e0b',
  donut:        '#ec4899',
  cake:         '#fb7185',
  chair:        '#6366f1',
  couch:        '#818cf8',
  'potted plant': '#22c55e',
  bed:          '#8b5cf6',
  'dining table': '#64748b',
  toilet:       '#94a3b8',
  tv:           '#3b82f6',
  laptop:       '#6366f1',
  mouse:        '#a3a3a3',
  remote:       '#a3a3a3',
  keyboard:     '#6366f1',
  'cell phone': '#ef4444',
  microwave:    '#94a3b8',
  oven:         '#94a3b8',
  toaster:      '#94a3b8',
  sink:         '#0ea5e9',
  refrigerator: '#64748b',
  book:         '#8b5cf6',
  clock:        '#f59e0b',
  vase:         '#a78bfa',
  scissors:     '#ef4444',
  'teddy bear': '#f9a8d4',
  'hair drier':  '#a3a3a3',
  toothbrush:   '#22d3ee',
};

const DEFAULT_COLOUR = '#6366f1';

function getColour(className) {
  return CLASS_COLOURS[className] || DEFAULT_COLOUR;
}

/**
 * Hex colour to rgba
 */
function hexToRgba(hex, alpha = 1) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Draw all detections on the canvas.
 * @param {CanvasRenderingContext2D} ctx
 * @param {Array} predictions — array of COCO-SSD prediction objects
 * @param {number} scaleX — horizontal scale factor
 * @param {number} scaleY — vertical scale factor
 */
export function drawDetections(ctx, predictions, scaleX = 1, scaleY = 1) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  for (const pred of predictions) {
    const [x, y, width, height] = pred.bbox;
    const sx = x * scaleX;
    const sy = y * scaleY;
    const sw = width * scaleX;
    const sh = height * scaleY;
    const colour = getColour(pred.class);
    const confidence = Math.round(pred.score * 100);

    // --- Bounding box ---
    ctx.strokeStyle = colour;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';

    // Draw rounded rect
    const r = 6;
    ctx.beginPath();
    ctx.moveTo(sx + r, sy);
    ctx.lineTo(sx + sw - r, sy);
    ctx.arcTo(sx + sw, sy, sx + sw, sy + r, r);
    ctx.lineTo(sx + sw, sy + sh - r);
    ctx.arcTo(sx + sw, sy + sh, sx + sw - r, sy + sh, r);
    ctx.lineTo(sx + r, sy + sh);
    ctx.arcTo(sx, sy + sh, sx, sy + sh - r, r);
    ctx.lineTo(sx, sy + r);
    ctx.arcTo(sx, sy, sx + r, sy, r);
    ctx.closePath();
    ctx.stroke();

    // Filled background (very subtle)
    ctx.fillStyle = hexToRgba(colour, 0.08);
    ctx.fill();

    // Corner accents (short bright lines at the corners)
    const accentLen = Math.min(20, sw * 0.2, sh * 0.2);
    ctx.strokeStyle = colour;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';

    // Top-left
    ctx.beginPath();
    ctx.moveTo(sx, sy + accentLen);
    ctx.lineTo(sx, sy);
    ctx.lineTo(sx + accentLen, sy);
    ctx.stroke();

    // Top-right
    ctx.beginPath();
    ctx.moveTo(sx + sw - accentLen, sy);
    ctx.lineTo(sx + sw, sy);
    ctx.lineTo(sx + sw, sy + accentLen);
    ctx.stroke();

    // Bottom-left
    ctx.beginPath();
    ctx.moveTo(sx, sy + sh - accentLen);
    ctx.lineTo(sx, sy + sh);
    ctx.lineTo(sx + accentLen, sy + sh);
    ctx.stroke();

    // Bottom-right
    ctx.beginPath();
    ctx.moveTo(sx + sw - accentLen, sy + sh);
    ctx.lineTo(sx + sw, sy + sh);
    ctx.lineTo(sx + sw, sy + sh - accentLen);
    ctx.stroke();

    // --- Label chip ---
    const label = `${pred.class}  ${confidence}%`;
    ctx.font = '600 13px "Inter", sans-serif';
    const metrics = ctx.measureText(label);
    const labelW = metrics.width + 16;
    const labelH = 24;

    const labelX = sx;
    const labelY = sy - labelH - 4;

    // Pill background
    ctx.fillStyle = hexToRgba(colour, 0.92);
    ctx.beginPath();
    const lr = 6;
    ctx.moveTo(labelX + lr, labelY);
    ctx.lineTo(labelX + labelW - lr, labelY);
    ctx.arcTo(labelX + labelW, labelY, labelX + labelW, labelY + lr, lr);
    ctx.lineTo(labelX + labelW, labelY + labelH - lr);
    ctx.arcTo(labelX + labelW, labelY + labelH, labelX + labelW - lr, labelY + labelH, lr);
    ctx.lineTo(labelX + lr, labelY + labelH);
    ctx.arcTo(labelX, labelY + labelH, labelX, labelY + labelH - lr, lr);
    ctx.lineTo(labelX, labelY + lr);
    ctx.arcTo(labelX, labelY, labelX + lr, labelY, lr);
    ctx.closePath();
    ctx.fill();

    // Label text
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, labelX + 8, labelY + labelH / 2 + 1);
  }
}
