// Classic script (no modules) so the game also runs from file:// offline.
window.MR = window.MR || {};
(function (MR) {
'use strict';
const { circle, ellipse, poly, line, curve, roundRect, grad, star, text, shadowEllipse, ring, scallops, makeRng, rngRange, rngPick, SCENE_SEEDS } = MR;
// scenes-land.js — painters for scene 2 (Alpine Cable-Car Village) and
// scene 3 (Desert Observatory). Panel-local 608 x 572 space; `twin` applies the
// planted differences catalogued in differences.js, all else is seeded-identical.


const W = 608;
const H = 572;

// ------------------------------------------------------------ shared bits

function pine(ctx, x, y, s, green, snow) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  roundRect(ctx, -5, -16, 10, 20, 3, '#6d4c2f');
  const tiers = [[46, -14], [38, -48], [29, -80], [19, -108]];
  for (const [w, ty] of tiers) {
    poly(ctx, [[-w, ty], [w, ty], [0, ty - 44]], green);
    if (snow) {
      poly(ctx, [[-w * 0.55, ty - 20], [w * 0.55, ty - 20], [0, ty - 44]], 'rgba(255,255,255,0.9)');
    }
  }
  ctx.restore();
}

function chalet(ctx, x, y, w, h, wall, roof, twinWindow) {
  shadowEllipse(ctx, x, y + 6, w * 0.58, 10, 0.18);
  roundRect(ctx, x - w / 2, y - h, w, h, 6, wall);
  // timber beams
  for (let i = -1; i <= 1; i++) line(ctx, x + i * w * 0.3, y - h + 6, x + i * w * 0.3, y - 4, 'rgba(90,55,25,0.55)', 5);
  line(ctx, x - w / 2 + 4, y - h * 0.52, x + w / 2 - 4, y - h * 0.52, 'rgba(90,55,25,0.55)', 5);
  // roof with snow cap
  poly(ctx, [[x - w * 0.62, y - h + 6], [x + w * 0.62, y - h + 6], [x, y - h - w * 0.42]], roof);
  poly(ctx, [[x - w * 0.4, y - h - w * 0.16], [x + w * 0.4, y - h - w * 0.16], [x, y - h - w * 0.42]], '#ffffff');
  // door + step
  roundRect(ctx, x - 13, y - 46, 26, 46, 10, '#5d3d1c');
  circle(ctx, x + 7, y - 22, 3, '#ffd166');
  // windows: the left one is the lit/unlit difference when twinWindow is set
  const win = (wx, wy, lit) => {
    roundRect(ctx, wx - 14, wy - 16, 28, 32, 4, '#5d3d1c');
    roundRect(ctx, wx - 10, wy - 12, 20, 24, 3, lit ? '#ffd166' : '#274b63');
    line(ctx, wx, wy - 12, wx, wy + 12, '#5d3d1c', 3);
    line(ctx, wx - 10, wy, wx + 10, wy, '#5d3d1c', 3);
    if (lit) circle(ctx, wx, wy, 22, 'rgba(255,209,102,0.28)');
  };
  win(x - w * 0.3, y - h * 0.62, !twinWindow);
  win(x + w * 0.3, y - h * 0.62, true);
  win(x, y - h * 0.86, true);
  // flower boxes
  for (const dx of [-w * 0.3, w * 0.3]) {
    roundRect(ctx, x + dx - 16, y - h * 0.62 + 16, 32, 9, 3, '#8a5a2b');
    for (let i = 0; i < 5; i++) circle(ctx, x + dx - 12 + i * 6, y - h * 0.62 + 14, 3.4, i % 2 ? '#ff6b9d' : '#ffd43b');
  }
}

function gondola(ctx, x, y, color) {
  line(ctx, x, y - 34, x, y - 12, '#334155', 5);
  roundRect(ctx, x - 30, y - 14, 60, 52, 12, color);
  roundRect(ctx, x - 24, y - 8, 48, 24, 7, '#cfeeff');
  line(ctx, x, y - 8, x, y + 16, color, 5);
  circle(ctx, x - 12, y + 4, 6, '#ffb59d');
  circle(ctx, x + 12, y + 4, 6, '#8d5a3b');
  roundRect(ctx, x - 30, y + 24, 60, 8, 4, 'rgba(0,0,0,0.25)');
  circle(ctx, x, y - 36, 7, '#334155');
}

function skier(ctx, x, y, jacket, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -1 : 1, 1);
  // spray
  for (let i = 0; i < 7; i++) circle(ctx, -26 - i * 5, 16 - (i % 3) * 5, 3.4, 'rgba(255,255,255,0.9)');
  // skis + poles
  line(ctx, -30, 22, 34, 14, '#e03131', 5);
  line(ctx, -26, 28, 36, 21, '#1971c2', 5);
  line(ctx, 8, -8, -16, 24, '#334155', 3.4);
  line(ctx, 16, -4, 34, 20, '#334155', 3.4);
  // legs
  line(ctx, 0, 2, 12, 16, '#243b53', 9);
  line(ctx, -4, 2, -10, 18, '#243b53', 9);
  // torso + arms
  line(ctx, -2, 4, 8, -24, jacket, 15);
  line(ctx, 6, -18, 20, -2, jacket, 8);
  line(ctx, 4, -20, -10, -6, jacket, 8);
  circle(ctx, 20, -2, 5, '#243b53');
  circle(ctx, -10, -6, 5, '#243b53');
  // head + hat + goggles
  circle(ctx, 12, -34, 11, '#ffb59d');
  ctx.beginPath();
  ctx.arc(12, -36, 11, Math.PI, 0);
  ctx.fillStyle = '#ffd43b';
  ctx.fill();
  circle(ctx, 12, -48, 5, '#ffffff');
  roundRect(ctx, 12, -38, 13, 7, 3, '#10233b');
  ctx.restore();
}

// ------------------------------------------------------------ alpine

function paintAlpine(ctx, twin) {
  const rng = makeRng(SCENE_SEEDS.alpine);
  // dawn sky
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [
    [0, '#8ec9ff'], [0.4, '#cdeaff'], [0.75, '#fff3d6'], [1, '#ffe3ec'],
  ]);
  ctx.fillRect(0, 0, W, H);
  // sun + glow
  circle(ctx, 84, 76, 52, 'rgba(255,209,102,0.35)');
  circle(ctx, 84, 76, 34, '#ffd166');
  circle(ctx, 84, 76, 27, '#ffe29a');
  // clouds
  const cloud = (x, y, s) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    scallops(ctx, -52, 0, 104, 20, 'rgba(255,255,255,0.95)', rng, 8);
    ellipse(ctx, 0, 8, 58, 16, 'rgba(255,255,255,0.95)');
    ctx.restore();
  };
  cloud(210, 62, 0.9);
  cloud(420, 44, 0.75);
  cloud(552, 92, 0.65);
  cloud(120, 140, 0.55);
  // far peaks
  const peak = (x, base, w, h, c) => {
    poly(ctx, [[x - w / 2, base], [x, base - h], [x + w / 2, base]], c);
    poly(ctx, [[x - w * 0.17, base - h * 0.66], [x, base - h], [x + w * 0.17, base - h * 0.66],
      [x + w * 0.06, base - h * 0.74], [x, base - h * 0.66], [x - w * 0.07, base - h * 0.76]], '#ffffff');
  };
  peak(90, 330, 300, 250, '#7aa7cc');
  peak(300, 340, 340, 290, '#6593bd');
  peak(520, 330, 320, 265, '#7aa7cc');
  peak(180, 356, 260, 190, '#8fb8d9');
  peak(430, 360, 280, 200, '#8fb8d9');
  // falling snow specks
  for (let i = 0; i < 110; i++) {
    circle(ctx, rng() * W, rng() * 430, rngRange(rng, 1.2, 3), 'rgba(255,255,255,0.85)');
  }
  // cable-car line across the valley
  curve(ctx, -10, 96, 300, 168, 618, 66, '#334155', 3.4);
  curve(ctx, -10, 108, 300, 180, 618, 78, 'rgba(51,65,85,0.6)', 2.2);
  // support pylons
  for (const [px, py] of [[66, 118], [540, 84]]) {
    line(ctx, px, py, px - 16, py + 120, '#475569', 7);
    line(ctx, px, py, px + 16, py + 120, '#475569', 7);
    line(ctx, px - 24, py + 4, px + 24, py + 4, '#475569', 6);
  }
  // gondolas: middle one at (252,148) is the colour difference
  gondola(ctx, 120, 132, '#4da3ff');
  gondola(ctx, 392, 128, '#2ecc71');
  gondola(ctx, 252, 148, twin ? '#9775fa' : '#e03131');
  // snowy ground
  ctx.beginPath();
  ctx.moveTo(0, 402);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 392 + Math.sin(x * 0.014) * 16);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, 0, 380, 0, H, [[0, '#ffffff'], [1, '#cfe6ff']]);
  ctx.fill();
  // ski piste sweep + tracks
  ctx.beginPath();
  ctx.moveTo(330, 400);
  ctx.bezierCurveTo(420, 440, 360, 500, 470, 572);
  ctx.lineTo(608, 572);
  ctx.lineTo(608, 420);
  ctx.bezierCurveTo(520, 430, 470, 400, 330, 400);
  ctx.closePath();
  ctx.fillStyle = 'rgba(190,220,255,0.55)';
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    curve(ctx, 360 + i * 26, 412, 440 + i * 20, 480, 500 + i * 18, 566, 'rgba(120,170,220,0.55)', 2.4);
  }
  // pine forest bands
  for (let i = 0; i < 16; i++) {
    pine(ctx, rngRange(rng, 6, 602), rngRange(rng, 392, 436), rngRange(rng, 0.42, 0.66),
      rngPick(rng, ['#1e6b4a', '#257a54', '#185c3e']), true);
  }
  // hero pine with star topper at (88,292): star missing in twin
  pine(ctx, 88, 430, 1.18, '#1e6b4a', true);
  if (!twin) star(ctx, 88, 292, 15, '#ffd43b');
  for (let i = 0; i < 12; i++) {
    circle(ctx, 88 + rngRange(rng, -34, 34), rngRange(rng, 330, 420), 4, rngPick(rng, ['#ff6b9d', '#ffd43b', '#4dd8ff', '#ff922b']));
  }
  pine(ctx, 566, 452, 0.95, '#257a54', true);
  pine(ctx, 28, 486, 0.85, '#185c3e', true);
  // chalets row
  chalet(ctx, 150, 430, 150, 104, '#f3e2c7', '#a63d2a', twin);
  chalet(ctx, 330, 420, 128, 92, '#f7ead2', '#7a4a21', false);
  chalet(ctx, 238, 452, 96, 70, '#efe0ff', '#5f3dc4', false);
  // roof flag on middle chalet at (352,252): flips direction in twin
  line(ctx, 352, 252, 352, 292, '#5d3d1c', 4);
  poly(ctx, twin
    ? [[352, 252], [322, 260], [352, 270]]
    : [[352, 252], [382, 260], [352, 270]], '#e03131');
  // chimney + smoke curls at (332,292): twin has fewer, smaller curls
  roundRect(ctx, 322, 300, 20, 34, 3, '#8d6e63');
  roundRect(ctx, 318, 296, 28, 9, 3, '#6d4c41');
  const puffs = twin ? [[332, 282, 9], [340, 264, 12]] : [[332, 284, 10], [342, 266, 14], [336, 244, 18], [350, 220, 22]];
  for (const [px, py, pr] of puffs) {
    circle(ctx, px, py, pr, 'rgba(255,255,255,0.88)');
    circle(ctx, px - pr * 0.4, py + 3, pr * 0.65, 'rgba(226,240,255,0.88)');
  }
  // clock tower at (472,178)
  shadowEllipse(ctx, 472, 398, 52, 10, 0.16);
  roundRect(ctx, 438, 196, 68, 200, 8, '#e8dcc8');
  for (let i = 0; i < 5; i++) line(ctx, 442, 240 + i * 34, 502, 240 + i * 34, 'rgba(140,110,80,0.4)', 3);
  roundRect(ctx, 458, 330, 28, 66, 12, '#5d3d1c');
  roundRect(ctx, 456, 268, 32, 40, 6, '#274b63');
  roundRect(ctx, 460, 272, 24, 32, 4, '#ffd166');
  line(ctx, 472, 272, 472, 304, '#5d3d1c', 3);
  // spire
  poly(ctx, [[428, 200], [516, 200], [472, 104]], '#2b6cb0');
  poly(ctx, [[452, 152], [492, 152], [472, 104]], '#ffffff');
  circle(ctx, 472, 100, 7, '#ffd43b');
  line(ctx, 472, 100, 472, 78, '#5d3d1c', 3.4);
  poly(ctx, [[472, 78], [496, 84], [472, 92]], '#ffd43b');
  // clock face: hands show a different time in the twin
  circle(ctx, 472, 178, 34, '#5d3d1c');
  circle(ctx, 472, 178, 29, '#fff8e6');
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    circle(ctx, 472 + Math.cos(a) * 23, 178 + Math.sin(a) * 23, i % 3 === 0 ? 3 : 1.8, '#5d3d1c');
  }
  if (twin) {
    line(ctx, 472, 178, 472, 156, '#10233b', 5); // minute up
    line(ctx, 472, 178, 490, 188, '#10233b', 6); // hour ~4
  } else {
    line(ctx, 472, 178, 490, 166, '#10233b', 5); // minute ~2
    line(ctx, 472, 178, 458, 164, '#10233b', 6); // hour ~11
  }
  circle(ctx, 472, 178, 4.4, '#e03131');
  // snowman at (212,486): scarf pattern changes in twin
  shadowEllipse(ctx, 212, 540, 40, 8, 0.18);
  circle(ctx, 212, 516, 30, '#ffffff');
  circle(ctx, 212, 472, 21, '#ffffff');
  circle(ctx, 212, 442, 15, '#ffffff');
  circle(ctx, 207, 438, 2.6, '#10233b');
  circle(ctx, 217, 438, 2.6, '#10233b');
  poly(ctx, [[212, 442], [232, 446], [212, 450]], '#ff922b');
  circle(ctx, 200, 450, 4.4, 'rgba(255,150,170,0.7)');
  circle(ctx, 224, 450, 4.4, 'rgba(255,150,170,0.7)');
  // scarf: stripes original, spots twin
  roundRect(ctx, 192, 454, 40, 13, 6, twin ? '#9775fa' : '#e03131');
  roundRect(ctx, 222, 464, 13, 34, 6, twin ? '#9775fa' : '#e03131');
  ctx.save();
  ctx.beginPath();
  ctx.rect(192, 454, 43, 44);
  ctx.clip();
  if (twin) {
    for (const [dx, dy] of [[200, 460], [214, 460], [228, 460], [228, 478], [228, 492]]) circle(ctx, dx, dy, 3.2, '#ffffff');
  } else {
    for (let i = 0; i < 4; i++) line(ctx, 196 + i * 10, 452, 196 + i * 10, 470, '#ffd43b', 4);
    for (let i = 0; i < 3; i++) line(ctx, 220, 472 + i * 10, 237, 472 + i * 10, '#ffd43b', 4);
  }
  ctx.restore();
  circle(ctx, 212, 486, 3.6, '#10233b');
  circle(ctx, 212, 502, 3.6, '#10233b');
  line(ctx, 190, 478, 162, 458, '#6d4c2f', 5);
  line(ctx, 234, 478, 260, 462, '#6d4c2f', 5);
  // skiers: hero at (432,468) jacket colour; decoys around
  skier(ctx, 432, 468, twin ? '#12b5a5' : '#e03131', false);
  skier(ctx, 520, 512, '#9775fa', false);
  skier(ctx, 348, 526, '#ff922b', true);
  skier(ctx, 566, 448, '#1971c2', false);
  // piste sign at (522,422): number changes in twin
  line(ctx, 522, 438, 522, 486, '#6d4c2f', 7);
  roundRect(ctx, 494, 396, 56, 46, 9, '#1971c2');
  roundRect(ctx, 498, 400, 48, 38, 7, '#ffffff');
  text(ctx, twin ? '9' : '7', 522, 420, 34, '#1971c2');
  // lamp posts with warm globes
  for (const lx of [64, 292, 448]) {
    line(ctx, lx, 520, lx, 452, '#334155', 5);
    circle(ctx, lx, 444, 15, 'rgba(255,209,102,0.35)');
    circle(ctx, lx, 444, 9, '#ffd166');
    poly(ctx, [[lx - 13, 438], [lx + 13, 438], [lx, 424]], '#334155');
  }
  // sled + gifts foreground
  roundRect(ctx, 96, 536, 74, 9, 4, '#a63d2a');
  curve(ctx, 170, 540, 188, 536, 186, 520, '#a63d2a', 6);
  roundRect(ctx, 108, 508, 30, 28, 4, '#2ecc71');
  line(ctx, 123, 508, 123, 536, '#ffd43b', 5);
  roundRect(ctx, 140, 516, 24, 20, 4, '#ff6b9d');
  line(ctx, 152, 516, 152, 536, '#ffffff', 4);
  // foreground snow drifts
  scallops(ctx, -20, 578, 660, 26, 'rgba(255,255,255,0.95)', rng, 6);
  // sparkle glints on snow
  for (let i = 0; i < 40; i++) {
    star(ctx, rng() * W, rngRange(rng, 440, 560), rngRange(rng, 2.4, 4.6), 'rgba(255,255,255,0.95)');
  }
}

// ------------------------------------------------------------ desert

function palm(ctx, x, y, s, lean, coconuts) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // trunk rings
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(lean * 30, -70, lean * 52, -128);
  ctx.strokeStyle = '#a06a33';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90,55,25,0.6)';
  ctx.lineWidth = 3;
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    const px = lean * 52 * t * t;
    const py = -128 * t;
    line(ctx, px - 8, py, px + 8, py - 3, 'rgba(90,55,25,0.6)', 3);
  }
  const tx = lean * 52;
  const ty = -128;
  // fronds
  for (let i = 0; i < 8; i++) {
    const a = Math.PI * (0.08 + i * 0.12);
    const ex = tx + Math.cos(a) * 74 * (i < 4 ? 1 : -1) * (0.7 + (i % 3) * 0.18);
    const ey = ty - Math.sin(a) * 34 + 30;
    curve(ctx, tx, ty, tx + (ex - tx) * 0.55, ty - 40, ex, ey, i % 2 ? '#2f9e44' : '#37b24d', 7);
  }
  // coconuts
  for (let i = 0; i < coconuts; i++) {
    circle(ctx, tx - 12 + i * 12, ty + 10 + (i % 2) * 7, 8, '#7a4a21');
    circle(ctx, tx - 14 + i * 12, ty + 7 + (i % 2) * 7, 2.6, '#c9a86a');
  }
  ctx.restore();
}

function camel(ctx, x, y, s, saddle, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  shadowEllipse(ctx, 0, 52, 62, 9, 0.2);
  // legs
  for (const [lx, bend] of [[-34, 6], [-22, -4], [28, 5], [40, -5]]) {
    line(ctx, lx, 6, lx + bend, 30, '#c98d4b', 10);
    line(ctx, lx + bend, 30, lx + bend - 3, 52, '#c98d4b', 8);
    ellipse(ctx, lx + bend - 1, 54, 8, 4, '#a06a33');
  }
  // body + humps
  ellipse(ctx, 0, -8, 52, 27, '#d9a45c');
  circle(ctx, -20, -30, 20, '#d9a45c');
  circle(ctx, 18, -32, 21, '#d9a45c');
  ellipse(ctx, -2, 2, 40, 18, '#e8bc7d');
  // neck + head
  curve(ctx, 44, -18, 66, -44, 70, -70, '#d9a45c', 17);
  ellipse(ctx, 78, -74, 17, 10, '#d9a45c', 0.25);
  circle(ctx, 72, -80, 3.4, '#10233b');
  poly(ctx, [[62, -84], [56, -96], [68, -90]], '#c98d4b');
  curve(ctx, 86, -66, 92, -62, 96, -66, '#8a5a2b', 2.6);
  // tail
  curve(ctx, -50, -16, -62, 6, -58, 28, '#c98d4b', 6);
  circle(ctx, -58, 32, 6, '#8a5a2b');
  // saddle blanket with trim
  roundRect(ctx, -24, -44, 48, 34, 8, saddle);
  ctx.save();
  ctx.beginPath();
  ctx.rect(-24, -44, 48, 34);
  ctx.clip();
  for (let i = 0; i < 5; i++) line(ctx, -24 + i * 12, -44, -24 + i * 12, -10, 'rgba(255,255,255,0.55)', 3.4);
  ctx.restore();
  for (let i = 0; i < 6; i++) circle(ctx, -20 + i * 8, -8, 3, '#ffd166');
  // packs
  roundRect(ctx, -40, -40, 18, 24, 5, '#7a4a21');
  roundRect(ctx, 26, -42, 16, 22, 5, '#9775fa');
  ctx.restore();
}

function cactus(ctx, x, y, s, flower) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  shadowEllipse(ctx, 0, 4, 34, 7, 0.18);
  roundRect(ctx, -13, -96, 26, 98, 13, '#2f9e44');
  roundRect(ctx, -38, -66, 15, 40, 7, '#37b24d');
  roundRect(ctx, -38, -34, 28, 13, 6, '#37b24d');
  roundRect(ctx, 24, -78, 15, 46, 7, '#37b24d');
  roundRect(ctx, 10, -40, 28, 13, 6, '#37b24d');
  ctx.strokeStyle = 'rgba(20,90,45,0.55)';
  ctx.lineWidth = 2.6;
  for (const dx of [-6, 0, 6]) line(ctx, dx, -90, dx, -8, 'rgba(20,90,45,0.55)', 2.6);
  for (let i = 0; i < 10; i++) {
    const sx = -9 + (i % 3) * 9;
    const sy = -84 + i * 8;
    line(ctx, sx, sy, sx + 4, sy - 4, '#e6fcf5', 1.8);
  }
  if (flower) {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ellipse(ctx, Math.cos(a) * 9, -102 + Math.sin(a) * 9, 8, 5, '#ff6b9d', a);
    }
    circle(ctx, 0, -102, 6, '#ffd43b');
  }
  ctx.restore();
}

function paintDesert(ctx, twin) {
  const rng = makeRng(SCENE_SEEDS.desert);
  // twilight sky: deep indigo to amber horizon (observatory at dusk)
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [
    [0, '#1b2a6b'], [0.34, '#5f3dc4'], [0.58, '#e8590c'], [0.78, '#ffa94d'], [1, '#ffd8a8'],
  ]);
  ctx.fillRect(0, 0, W, H);
  // stars in the upper sky
  for (let i = 0; i < 130; i++) {
    const y = rng() * 250;
    const a = 1 - y / 300;
    circle(ctx, rng() * W, y, rngRange(rng, 0.9, 2.4), `rgba(255,255,255,${a.toFixed(2)})`);
  }
  for (let i = 0; i < 16; i++) star(ctx, rng() * W, rng() * 180, rngRange(rng, 3, 5.4), 'rgba(255,244,200,0.95)');
  // crescent moon at (92,88): flips facing in twin
  circle(ctx, 92, 88, 34, 'rgba(255,240,190,0.30)');
  circle(ctx, 92, 88, 26, '#fff3bf');
  circle(ctx, twin ? 78 : 106, 80, 22, '#2a3577');
  // distant mesas
  poly(ctx, [[-10, 330], [60, 252], [170, 252], [230, 330]], '#8a4b6b');
  poly(ctx, [[60, 252], [170, 252], [196, 286], [36, 286]], '#a85d7f');
  poly(ctx, [[420, 336], [500, 262], [618, 262], [618, 336]], '#7a4060');
  poly(ctx, [[500, 262], [618, 262], [618, 292], [472, 292]], '#96536f');
  // dune sea layers
  const dune = (base, amp, c, phase) => {
    ctx.beginPath();
    ctx.moveTo(0, base);
    for (let x = 0; x <= W; x += 32) ctx.lineTo(x, base + Math.sin(x * 0.012 + phase) * amp);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fillStyle = c;
    ctx.fill();
  };
  dune(348, 20, '#e8a558', 1);
  dune(408, 24, '#dd9243', 3.4);
  dune(478, 22, '#cf7f33', 5.6);
  // dune crest highlights + ripple lines
  for (let i = 0; i < 26; i++) {
    const x = rng() * W;
    const y = rngRange(rng, 400, 556);
    curve(ctx, x, y, x + 26, y - 7, x + 54, y, 'rgba(255,220,170,0.55)', 2.4);
  }
  for (let i = 0; i < 40; i++) {
    ellipse(ctx, rng() * W, rngRange(rng, 430, 566), rngRange(rng, 3, 9), rngRange(rng, 2, 4),
      rngPick(rng, ['#b96f2a', '#e8b06a', '#9c5c22']));
  }
  // dune marker flag at (72,196) on a far crest: missing in twin
  line(ctx, 72, 232, 72, 196, '#5d3d1c', 4);
  if (!twin) poly(ctx, [[72, 196], [100, 204], [72, 214]], '#ff4757');
  ellipse(ctx, 72, 236, 46, 10, '#e8a558');
  // hot-air balloon at (502,112): stripe pattern changes in twin
  ctx.save();
  ctx.translate(502, 112);
  ctx.beginPath();
  ctx.moveTo(0, 52);
  ctx.bezierCurveTo(-52, 20, -50, -44, 0, -58);
  ctx.bezierCurveTo(50, -44, 52, 20, 0, 52);
  ctx.clip();
  const stripes = twin
    ? ['#12b5a5', '#ffd43b', '#12b5a5', '#ffd43b', '#12b5a5', '#ffd43b', '#12b5a5']
    : ['#e03131', '#ffd43b', '#1971c2', '#ffd43b', '#e03131', '#ffd43b', '#1971c2'];
  stripes.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(-56 + i * 16, -62, 16, 120);
  });
  ellipse(ctx, -18, -30, 14, 24, 'rgba(255,255,255,0.35)', 0.3);
  ctx.restore();
  line(ctx, 486, 158, 492, 186, '#5d3d1c', 3);
  line(ctx, 518, 158, 512, 186, '#5d3d1c', 3);
  roundRect(ctx, 488, 186, 28, 22, 4, '#a06a33');
  line(ctx, 488, 194, 516, 194, '#7a4a21', 3);
  circle(ctx, 502, 182, 6, '#ffb59d');
  // small distant balloon decoy
  ctx.save();
  ctx.translate(196, 128);
  ctx.scale(0.42, 0.42);
  ellipse(ctx, 0, 0, 40, 48, '#9775fa');
  ellipse(ctx, 0, 0, 16, 48, '#ffd43b');
  roundRect(ctx, -12, 58, 24, 18, 4, '#a06a33');
  ctx.restore();
  // observatory hill + building; dome centre (302,188)
  ellipse(ctx, 302, 372, 170, 44, '#c97a35');
  shadowEllipse(ctx, 302, 368, 120, 16, 0.2);
  roundRect(ctx, 226, 252, 152, 112, 10, '#f1e6d2');
  for (let i = 0; i < 4; i++) line(ctx, 232, 282 + i * 22, 372, 282 + i * 22, 'rgba(150,115,80,0.45)', 3);
  roundRect(ctx, 282, 302, 40, 62, 16, '#5d3d1c');
  circle(ctx, 314, 334, 3.6, '#ffd166');
  for (const wx of [252, 352]) {
    roundRect(ctx, wx - 14, 282, 28, 34, 6, '#5d3d1c');
    roundRect(ctx, wx - 10, 286, 20, 26, 4, '#ffd166');
    line(ctx, wx, 286, wx, 312, '#5d3d1c', 3);
  }
  // dome with slit; stripe pattern is the difference
  ctx.beginPath();
  ctx.arc(302, 256, 82, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#e9eef5';
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(302, 256, 82, Math.PI, 0);
  ctx.closePath();
  ctx.clip();
  if (twin) {
    ctx.fillStyle = '#ff922b';
    for (let i = 0; i < 4; i++) ctx.fillRect(220, 176 + i * 22, 164, 11);
  } else {
    ctx.fillStyle = '#4da3ff';
    for (let i = -3; i <= 3; i++) ctx.fillRect(302 + i * 24 - 6, 168, 12, 92);
  }
  ellipse(ctx, 262, 206, 30, 44, 'rgba(255,255,255,0.5)', 0.4);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(302, 256, 82, Math.PI, 0);
  ctx.strokeStyle = '#9fb3c8';
  ctx.lineWidth = 4;
  ctx.stroke();
  roundRect(ctx, 214, 248, 176, 16, 7, '#c3d2e2');
  // dome slit (dark opening the telescope pokes from)
  poly(ctx, [[330, 178], [362, 196], [344, 252], [318, 252]], '#1b2a4a');
  // telescope at (394,252): tube is shorter in twin
  ctx.save();
  ctx.translate(352, 252);
  ctx.rotate(-0.62);
  const tubeLen = twin ? 58 : 92;
  roundRect(ctx, 0, -13, tubeLen, 26, 10, '#ffd43b');
  roundRect(ctx, tubeLen - 16, -16, 18, 32, 7, '#e8940a');
  roundRect(ctx, -14, -9, 16, 18, 5, '#334155');
  circle(ctx, tubeLen + 1, 0, 9, '#a5d8ff');
  ctx.restore();
  line(ctx, 352, 262, 330, 300, '#334155', 6);
  line(ctx, 352, 262, 376, 300, '#334155', 6);
  circle(ctx, 352, 258, 9, '#334155');
  // oasis pool + palms; hero palm coconuts at (92,330) count changes
  ellipse(ctx, 104, 486, 96, 26, '#12b5a5');
  ellipse(ctx, 104, 480, 82, 20, '#3fd9c9');
  for (let i = 0; i < 8; i++) {
    curve(ctx, 44 + i * 15, 482 + (i % 3) * 6, 56 + i * 15, 478 + (i % 3) * 6, 70 + i * 15, 482 + (i % 3) * 6, 'rgba(255,255,255,0.7)', 2.4);
  }
  palm(ctx, 66, 478, 1.05, 0.55, twin ? 1 : 3);
  palm(ctx, 168, 492, 0.8, -0.7, 2);
  palm(ctx, 24, 500, 0.62, 0.8, 2);
  // grass tufts around oasis
  for (let i = 0; i < 18; i++) {
    const gx = rngRange(rng, 8, 210);
    const gy = rngRange(rng, 470, 512);
    for (let b = -1; b <= 1; b++) curve(ctx, gx, gy, gx + b * 5, gy - 12, gx + b * 9, gy - 20, '#2f9e44', 3);
  }
  // caravan camels; lead saddle at (162,428) changes colour
  camel(ctx, 162, 448, 0.92, twin ? '#12b5a5' : '#e03131', false);
  camel(ctx, 292, 486, 0.78, '#9775fa', false);
  camel(ctx, 420, 512, 0.66, '#1971c2', false);
  // rope between camels
  curve(ctx, 238, 414, 262, 438, 246, 456, '#7a4a21', 3);
  // tent with lantern at (432,428): lantern unlit in twin
  shadowEllipse(ctx, 452, 486, 74, 11, 0.2);
  poly(ctx, [[386, 484], [452, 392], [518, 484]], '#f3e2c7');
  poly(ctx, [[452, 392], [518, 484], [452, 484]], '#e3cda6');
  poly(ctx, [[430, 484], [452, 430], [474, 484]], '#5d3d1c');
  poly(ctx, [[440, 484], [452, 448], [464, 484]], '#2b1c10');
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    circle(ctx, 392 + t * 120, 478 - Math.sin(t * Math.PI) * 74, 4.4, ['#ff6b9d', '#ffd43b', '#4dd8ff'][i % 3]);
  }
  line(ctx, 432, 402, 432, 420, '#5d3d1c', 3);
  if (!twin) circle(ctx, 432, 432, 24, 'rgba(255,209,102,0.4)');
  roundRect(ctx, 422, 420, 20, 26, 6, twin ? '#5a6b7a' : '#ffd166');
  roundRect(ctx, 426, 424, 12, 18, 4, twin ? '#334155' : '#fff3bf');
  // cacti; hero flower at (522,458) missing in twin
  cactus(ctx, 522, 548, 0.95, !twin);
  cactus(ctx, 576, 520, 0.66, true);
  cactus(ctx, 356, 552, 0.58, false);
  cactus(ctx, 40, 556, 0.7, true);
  // oasis sign at (252,502): number changes
  line(ctx, 252, 518, 252, 560, '#6d4c2f', 7);
  roundRect(ctx, 220, 478, 64, 44, 9, '#0ca678');
  roundRect(ctx, 224, 482, 56, 36, 7, '#ffffff');
  text(ctx, twin ? '12' : '21', 252, 501, 27, '#0ca678');
  // rocks, bones, shrubs, scattered stars on sand
  for (const [rx, ry, rs] of [[120, 544, 1], [330, 446, 0.8], [556, 452, 0.9], [210, 402, 0.6]]) {
    ctx.save();
    ctx.translate(rx, ry);
    ctx.scale(rs, rs);
    poly(ctx, [[-30, 10], [-18, -14], [8, -22], [30, -6], [34, 10]], '#9c6644');
    poly(ctx, [[-18, -14], [8, -22], [14, -4], [-8, 0]], '#b07d52');
    ctx.restore();
  }
  for (let i = 0; i < 14; i++) {
    const sx = rngRange(rng, 16, 592);
    const sy = rngRange(rng, 452, 560);
    for (let b = -2; b <= 2; b++) curve(ctx, sx, sy, sx + b * 4, sy - 10, sx + b * 7, sy - 17, '#a98a4b', 2.6);
  }
  // foreground dune lip
  scallops(ctx, -24, 584, 670, 30, 'rgba(190,110,45,0.85)', rng, 5);
}

Object.assign(MR, { paintAlpine, paintDesert });
})(window.MR);
