// Classic script (no modules) so the game also runs from file:// offline.
window.MR = window.MR || {};
(function (MR) {
'use strict';
// config.js — layout, palette, timing constants and shared canvas drawing primitives.
// Every scene painter draws in panel-local coordinates: 608 x 572 units, origin top-left.
// Callers translate (and optionally scale) the context before invoking a painter, which
// lets the same painter fill a play panel, a menu thumbnail, or a magnifier lens.

const VIEW_W = 1280;
const VIEW_H = 720;
const PANEL_W = 608;
const PANEL_H = 572;
const PANEL_L = { x: 22, y: 124, w: PANEL_W, h: PANEL_H };
const PANEL_R = { x: 650, y: 124, w: PANEL_W, h: PANEL_H };
const HUD_H = 116;

const TIMING = {
  wrongPenaltySeconds: 8,
  hintRingSeconds: 2.2,
  hintScoreCost: 150,
  baseFindScore: 400,
  comboStepScore: 60,
  comboCap: 8,
  particleLife: 0.9,
  popLife: 1.15,
  wrongMarkLife: 0.85,
  counterPulseLife: 0.45,
};

const PALETTE = {
  ink: '#10233b',
  inkSoft: '#1d3a5f',
  paper: '#fff7e6',
  gold: '#ffc53d',
  goldDeep: '#e8940a',
  coral: '#ff6b5e',
  teal: '#12b5a5',
  sky: '#7fd4ff',
  good: '#2ee66b',
  bad: '#ff4757',
  hudTop: '#0d2b4d',
  hudBottom: '#123a68',
  hudLine: '#ffc53d',
};

const SCENE_META = [
  { id: 'reef', name: 'Mirror Reef', place: 'Coral Gardens', seconds: 240, diffs: 8, accent: '#12b5a5' },
  { id: 'alpine', name: 'Alpine Cable-Car Village', place: 'Snowline', seconds: 260, diffs: 9, accent: '#4da3ff' },
  { id: 'desert', name: 'Desert Observatory', place: 'Dune Sea', seconds: 285, diffs: 10, accent: '#ff9f43' },
  { id: 'rainforest', name: 'Rainforest Canopy Bridge', place: 'Emerald Canopy', seconds: 310, diffs: 11, accent: '#2ecc71' },
  { id: 'aurora', name: 'Aurora Ice Harbor', place: 'Polar Night', seconds: 340, diffs: 13, accent: '#b388ff' },
];

// ---------------------------------------------------------------- primitives

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

function ring(ctx, x, y, r, stroke, width) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width || 3;
  ctx.stroke();
}

function ellipse(ctx, x, y, rx, ry, fill, rot) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width || 3;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function curve(ctx, x1, y1, cx, cy, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width || 3;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function roundRect(ctx, x, y, w, h, r, fill) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [offset, color] of stops) g.addColorStop(offset, color);
  return g;
}

function text(ctx, str, x, y, size, fill, align, weight) {
  ctx.font = `${weight || 800} ${size}px "Trebuchet MS", "Segoe UI", Verdana, sans-serif`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
}

function textShadow(ctx, str, x, y, size, fill, align, weight) {
  ctx.font = `${weight || 800} ${size}px "Trebuchet MS", "Segoe UI", Verdana, sans-serif`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(4,20,40,0.55)';
  ctx.fillText(str, x + 2, y + 3);
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
}

function star(ctx, x, y, r, fill, rot) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (rot || -Math.PI / 2) + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function heart(ctx, x, y, s, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.4, y, x - s * 0.7, y - s * 1.1, x, y - s * 0.35);
  ctx.bezierCurveTo(x + s * 0.7, y - s * 1.1, x + s * 1.4, y, x, y + s * 0.9);
  ctx.fillStyle = fill;
  ctx.fill();
}

function shadowEllipse(ctx, x, y, rx, ry, alpha) {
  ellipse(ctx, x, y, rx, ry, `rgba(6,24,44,${alpha === undefined ? 0.22 : alpha})`);
}

// A soft vertical light shaft / sun ray wedge.
function lightShaft(ctx, x, topW, bottomW, h, alpha, lean) {
  ctx.save();
  ctx.globalAlpha = alpha;
  poly(ctx, [
    [x - topW / 2, 0],
    [x + topW / 2, 0],
    [x + (lean || 40) + bottomW / 2, h],
    [x + (lean || 40) - bottomW / 2, h],
  ], '#ffffff');
  ctx.restore();
}

// Row of scalloped bumps (clouds, bushes, snow drifts, foam) along a baseline.
function scallops(ctx, x, y, w, r, fill, rng, jitter) {
  let cx = x;
  while (cx < x + w) {
    const rr = r * (0.75 + (rng ? rng() * 0.6 : 0.3));
    const cy = y + (rng && jitter ? (rng() - 0.5) * jitter : 0);
    circle(ctx, cx + rr * 0.6, cy, rr, fill);
    cx += rr * 1.15;
  }
}

Object.assign(MR, { VIEW_W, VIEW_H, PANEL_W, PANEL_H, PANEL_L, PANEL_R, HUD_H, TIMING, PALETTE, SCENE_META, clamp, lerp, circle, ring, ellipse, poly, line, curve, roundRect, grad, text, textShadow, star, heart, shadowEllipse, lightShaft, scallops });
})(window.MR);
