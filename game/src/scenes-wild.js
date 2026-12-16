// Classic script (no modules) so the game also runs from file:// offline.
window.MR = window.MR || {};
(function (MR) {
'use strict';
const { circle, ellipse, poly, line, curve, roundRect, grad, star, shadowEllipse, ring, scallops, lightShaft, makeRng, rngRange, rngPick, SCENE_SEEDS } = MR;
// scenes-wild.js — painters for scene 4 (Rainforest Canopy Bridge) and
// scene 5 (Aurora Ice Harbor). Panel-local 608 x 572 space; `twin` applies the
// planted differences catalogued in differences.js, all else is seeded-identical.


const W = 608;
const H = 572;

// ------------------------------------------------------------ rainforest bits

function bigLeaf(ctx, x, y, s, rot, color, holes) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 46);
  ctx.bezierCurveTo(-34, 10, -30, -34, 0, -52);
  ctx.bezierCurveTo(30, -34, 34, 10, 0, 46);
  ctx.fillStyle = color;
  ctx.fill();
  line(ctx, 0, 46, 0, -48, 'rgba(10,70,35,0.55)', 3.4);
  for (let i = 0; i < 5; i++) {
    const yy = -34 + i * 17;
    line(ctx, 0, yy, -20 + i * 2, yy - 10, 'rgba(10,70,35,0.4)', 2.2);
    line(ctx, 0, yy, 20 - i * 2, yy - 10, 'rgba(10,70,35,0.4)', 2.2);
  }
  if (holes) {
    for (const [hx, hy, hr] of [[-13, -18, 6], [12, 2, 7], [-9, 20, 5]]) {
      circle(ctx, hx, hy, hr, '#0d4d2e');
      ring(ctx, hx, hy, hr, 'rgba(255,255,200,0.5)', 1.6);
    }
  }
  ctx.restore();
}

function toucan(ctx, x, y, s, beak, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  // tail
  poly(ctx, [[-8, 16], [-20, 52], [-4, 54], [4, 20]], '#1c2b3a');
  // body + white bib
  ellipse(ctx, 0, 0, 21, 27, '#22384f', -0.25);
  ellipse(ctx, 9, -12, 13, 17, '#ffffff', -0.25);
  // wing
  ellipse(ctx, -6, 6, 12, 19, '#314e68', -0.35);
  // head + huge beak (the difference is beak colour)
  circle(ctx, 14, -30, 15, '#22384f');
  ctx.beginPath();
  ctx.moveTo(24, -40);
  ctx.quadraticCurveTo(66, -38, 70, -24);
  ctx.quadraticCurveTo(48, -14, 26, -20);
  ctx.closePath();
  ctx.fillStyle = beak;
  ctx.fill();
  poly(ctx, [[58, -30], [70, -24], [56, -18]], '#e03131');
  circle(ctx, 18, -33, 5, '#4dd8ff');
  circle(ctx, 18, -33, 2.6, '#10233b');
  // feet on branch
  line(ctx, -4, 26, -4, 34, '#e8940a', 4);
  line(ctx, 8, 24, 8, 34, '#e8940a', 4);
  ctx.restore();
}

function parrot(ctx, x, y, s, body, wing) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  poly(ctx, [[-6, 14], [-14, 48], [-2, 50], [4, 16]], wing);
  ellipse(ctx, 0, 0, 16, 22, body, -0.2);
  ellipse(ctx, -4, 4, 9, 15, wing, -0.3);
  circle(ctx, 10, -24, 12, body);
  poly(ctx, [[19, -28], [32, -22], [20, -15]], '#f1f3f5');
  circle(ctx, 13, -27, 4, '#ffffff');
  circle(ctx, 13, -27, 2.2, '#10233b');
  line(ctx, -3, 20, -3, 28, '#868e96', 3.6);
  line(ctx, 7, 19, 7, 28, '#868e96', 3.6);
  ctx.restore();
}

function monkey(ctx, x, y, s, banana) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // tail curling up to branch
  ctx.beginPath();
  ctx.arc(-26, -34, 18, Math.PI * 0.2, Math.PI * 1.7);
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 7;
  ctx.stroke();
  // body + limbs
  ellipse(ctx, 0, 6, 20, 25, '#a06a33');
  ellipse(ctx, 2, 12, 13, 17, '#e8c39a');
  line(ctx, -14, -6, -34, -30, '#8a5a2b', 10);
  line(ctx, 14, -6, 32, 12, '#8a5a2b', 10);
  line(ctx, -10, 26, -24, 44, '#8a5a2b', 10);
  line(ctx, 12, 26, 26, 42, '#8a5a2b', 10);
  circle(ctx, 33, 14, 7, '#e8c39a');
  // head + ears + muzzle
  circle(ctx, -20, -26, 9, '#a06a33');
  circle(ctx, 20, -26, 9, '#a06a33');
  circle(ctx, -20, -26, 4.6, '#e8c39a');
  circle(ctx, 20, -26, 4.6, '#e8c39a');
  circle(ctx, 0, -24, 18, '#a06a33');
  ellipse(ctx, 0, -16, 12, 9, '#e8c39a');
  circle(ctx, -6, -28, 3, '#10233b');
  circle(ctx, 6, -28, 3, '#10233b');
  curve(ctx, -5, -13, 0, -9, 6, -13, '#7a4a21', 2.6);
  if (banana) {
    ctx.beginPath();
    ctx.arc(44, 2, 17, Math.PI * 0.9, Math.PI * 1.95);
    ctx.strokeStyle = '#ffd43b';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.stroke();
    line(ctx, 31, -12, 27, -19, '#8a5a2b', 4);
  }
  ctx.restore();
}

function butterfly(ctx, x, y, s, c1, c2, spotted) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ellipse(ctx, -15, -9, 16, 11, c1, -0.55);
  ellipse(ctx, 15, -9, 16, 11, c1, 0.55);
  ellipse(ctx, -12, 10, 13, 9, c2, 0.5);
  ellipse(ctx, 12, 10, 13, 9, c2, -0.5);
  if (spotted) {
    for (const [dx, dy] of [[-17, -11], [17, -11], [-11, 11], [11, 11], [-8, -4], [8, -4]]) {
      circle(ctx, dx, dy, 3.6, '#ffffff');
    }
  } else {
    line(ctx, -26, -16, -4, -2, 'rgba(255,255,255,0.85)', 4);
    line(ctx, 26, -16, 4, -2, 'rgba(255,255,255,0.85)', 4);
  }
  ellipse(ctx, 0, 0, 4.6, 15, '#343a40');
  circle(ctx, 0, -16, 5, '#343a40');
  curve(ctx, -2, -20, -12, -30, -18, -28, '#343a40', 2.2);
  curve(ctx, 2, -20, 12, -30, 18, -28, '#343a40', 2.2);
  ctx.restore();
}

function orchid(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    ellipse(ctx, Math.cos(a) * 11, Math.sin(a) * 11, 10, 6, color, a);
  }
  circle(ctx, 0, 0, 6, '#fff3bf');
  circle(ctx, 0, 0, 2.8, '#e8590c');
  ctx.restore();
}

// ------------------------------------------------------------ rainforest

function paintRainforest(ctx, twin) {
  const rng = makeRng(SCENE_SEEDS.rainforest);
  // deep canopy backdrop
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [
    [0, '#b2f2bb'], [0.3, '#51cf66'], [0.65, '#1e7a46'], [1, '#0d4d2e'],
  ]);
  ctx.fillRect(0, 0, W, H);
  // god rays through leaves
  lightShaft(ctx, 150, 54, 130, 520, 0.20, 50);
  lightShaft(ctx, 360, 70, 160, 560, 0.18, 40);
  lightShaft(ctx, 520, 44, 110, 480, 0.15, 60);
  // distant canopy blobs
  for (let i = 0; i < 46; i++) {
    circle(ctx, rng() * W, rngRange(rng, 10, 300), rngRange(rng, 22, 58),
      rngPick(rng, ['rgba(20,110,60,0.5)', 'rgba(32,140,75,0.5)', 'rgba(14,90,48,0.55)']));
  }
  // hanging vines
  for (let i = 0; i < 12; i++) {
    const vx = rngRange(rng, 10, 598);
    const vl = rngRange(rng, 90, 240);
    curve(ctx, vx, -6, vx + rngRange(rng, -26, 26), vl * 0.55, vx + rngRange(rng, -14, 14), vl, 'rgba(16,90,48,0.8)', 4);
    for (let j = 0; j < 4; j++) {
      ellipse(ctx, vx + rngRange(rng, -12, 12), vl * (0.3 + j * 0.2), 9, 5, '#37b24d', rngRange(rng, -0.8, 0.8));
    }
  }
  // waterfall centre (322,330) with rainbow arc (missing in twin)
  poly(ctx, [[262, 150], [382, 150], [398, 470], [246, 470]], '#8a7a68');
  poly(ctx, [[262, 150], [322, 150], [318, 470], [246, 470]], '#776652');
  const falls = grad(ctx, 0, 150, 0, 470, [[0, '#d6f5ff'], [0.6, '#7fd4ff'], [1, '#e8fbff']]);
  ctx.beginPath();
  ctx.moveTo(288, 152);
  ctx.bezierCurveTo(300, 260, 296, 360, 288, 466);
  ctx.lineTo(356, 466);
  ctx.bezierCurveTo(348, 360, 346, 260, 356, 152);
  ctx.closePath();
  ctx.fillStyle = falls;
  ctx.fill();
  for (let i = 0; i < 9; i++) {
    const fx = 296 + i * 7;
    curve(ctx, fx, 160, fx + (i % 2 ? 6 : -6), 310, fx, 460, 'rgba(255,255,255,0.75)', 3);
  }
  // foam pool
  ellipse(ctx, 322, 478, 92, 24, '#a5e8ff');
  ellipse(ctx, 322, 472, 72, 17, '#e8fbff');
  for (let i = 0; i < 22; i++) {
    circle(ctx, 322 + rngRange(rng, -76, 76), 470 + rngRange(rng, -8, 16), rngRange(rng, 3, 8), 'rgba(255,255,255,0.9)');
  }
  if (!twin) {
    const rainbow = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#9775fa'];
    rainbow.forEach((c, i) => {
      ctx.beginPath();
      ctx.arc(322, 452, 118 - i * 9, Math.PI * 1.08, Math.PI * 1.92);
      ctx.strokeStyle = c;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.globalAlpha = 1;
    });
  }
  // giant tree trunks left + right with buttress roots
  const trunk = (x, w) => {
    ctx.beginPath();
    ctx.moveTo(x - w / 2, H);
    ctx.quadraticCurveTo(x - w * 0.34, 300, x - w * 0.3, 60);
    ctx.lineTo(x + w * 0.3, 60);
    ctx.quadraticCurveTo(x + w * 0.34, 300, x + w / 2, H);
    ctx.closePath();
    ctx.fillStyle = '#6d4c2f';
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      curve(ctx, x - w * 0.24 + i * w * 0.1, 570, x - w * 0.2 + i * w * 0.09, 320, x - w * 0.16 + i * w * 0.08, 80,
        'rgba(60,38,18,0.55)', 4);
    }
    ellipse(ctx, x - w * 0.1, 300, w * 0.1, 120, 'rgba(255,220,170,0.18)');
  };
  trunk(58, 118);
  trunk(556, 124);
  // canopy crowns over trunks
  for (const [cx, cy] of [[58, 66], [556, 60], [150, 30], [452, 26]]) {
    for (let i = 0; i < 14; i++) {
      circle(ctx, cx + rngRange(rng, -86, 86), cy + rngRange(rng, -30, 42), rngRange(rng, 20, 42),
        rngPick(rng, ['#1e7a46', '#2b9e57', '#37b24d', '#177245']));
    }
  }
  // treehouse on right trunk; window at (472,202) lit/unlit
  shadowEllipse(ctx, 478, 286, 74, 12, 0.22);
  roundRect(ctx, 416, 196, 124, 88, 10, '#a06a33');
  for (let i = 0; i < 4; i++) line(ctx, 420, 216 + i * 20, 536, 216 + i * 20, 'rgba(90,55,25,0.5)', 3.4);
  poly(ctx, [[404, 202], [552, 202], [478, 138]], '#2f9e44');
  poly(ctx, [[428, 176], [528, 176], [478, 138]], '#37b24d');
  roundRect(ctx, 498, 226, 34, 58, 14, '#5d3d1c');
  circle(ctx, 524, 256, 3.4, '#ffd166');
  if (!twin) circle(ctx, 472, 202 + 36, 30, 'rgba(255,209,102,0.35)');
  roundRect(ctx, 452, 218, 40, 40, 7, '#5d3d1c');
  roundRect(ctx, 457, 223, 30, 30, 5, twin ? '#1d3a2a' : '#ffd166');
  line(ctx, 472, 223, 472, 253, '#5d3d1c', 3.4);
  line(ctx, 457, 238, 487, 238, '#5d3d1c', 3.4);
  // balcony + rope ladder
  roundRect(ctx, 408, 282, 140, 10, 4, '#7a4a21');
  for (let i = 0; i < 8; i++) line(ctx, 416 + i * 18, 282, 416 + i * 18, 262, '#7a4a21', 4);
  line(ctx, 410, 262, 546, 262, '#7a4a21', 5);
  line(ctx, 520, 292, 512, 392, '#c9a86a', 3.4);
  line(ctx, 544, 292, 536, 392, '#c9a86a', 3.4);
  for (let i = 0; i < 6; i++) line(ctx, 518 - i * 1.3, 306 + i * 15, 542 - i * 1.3, 306 + i * 15, '#a06a33', 4.4);
  // rope bridge sagging across lower third; hero plank at (302,432)
  const bridgeY = (x) => 398 + Math.sin(((x - 70) / 468) * Math.PI) * 44;
  curve(ctx, 70, 388, 304, 452, 538, 388, '#c9a86a', 5);
  curve(ctx, 70, 430, 304, 494, 538, 430, '#a06a33', 5);
  for (let i = 0; i <= 16; i++) {
    const x = 76 + i * 28.5;
    const y = bridgeY(x);
    line(ctx, x, y - 12, x, y + 30, 'rgba(160,106,51,0.85)', 3.4);
    const isHero = Math.abs(x - 302) < 15;
    roundRect(ctx, x - 13, y + 28, 26, 10, 3, isHero && twin ? '#9775fa' : (i % 2 ? '#a06a33' : '#8a5a2b'));
  }
  // branch for toucan (left) + parrots
  curve(ctx, 40, 226, 130, 206, 228, 222, '#6d4c2f', 13);
  curve(ctx, 120, 214, 170, 188, 214, 182, '#6d4c2f', 8);
  toucan(ctx, 152, 168, 1.05, twin ? '#4dabf7' : '#ff922b', false);
  parrot(ctx, 84, 150, 0.8, '#e03131', '#1971c2');
  // extra parrot appears only in twin at (382,138)
  curve(ctx, 318, 176, 382, 164, 448, 178, '#6d4c2f', 10);
  if (twin) parrot(ctx, 382, 138, 0.92, '#2ecc71', '#ffd43b');
  else parrot(ctx, 430, 150, 0.7, '#9775fa', '#ff6b9d');
  if (twin) parrot(ctx, 430, 150, 0.7, '#9775fa', '#ff6b9d');
  // monkeys: hero at (522,360) loses banana in twin; decoy left
  curve(ctx, 452, 318, 522, 306, 592, 322, '#6d4c2f', 11);
  monkey(ctx, 522, 360, 0.95, !twin);
  monkey(ctx, 128, 332, 0.78, true);
  curve(ctx, 62, 296, 128, 286, 196, 300, '#6d4c2f', 10);
  // butterflies: hero at (242,258) pattern change; decoys
  butterfly(ctx, 242, 258, 1.05, '#9775fa', '#ff6b9d', twin);
  butterfly(ctx, 470, 330, 0.8, '#ffa94d', '#ffd43b', true);
  butterfly(ctx, 150, 420, 0.72, '#4dabf7', '#63e6be', false);
  butterfly(ctx, 392, 452, 0.66, '#ff8787', '#ffa8a8', true);
  // giant leaves foreground; hero at (92,432) gains holes in twin
  bigLeaf(ctx, 92, 432, 1.25, -0.35, '#2b9e57', twin);
  bigLeaf(ctx, 34, 520, 1.4, 0.5, '#1e7a46', false);
  bigLeaf(ctx, 574, 512, 1.35, -0.55, '#1e7a46', false);
  bigLeaf(ctx, 540, 428, 1.05, 0.4, '#37b24d', false);
  bigLeaf(ctx, 206, 540, 1.1, 0.25, '#2b9e57', false);
  // forest floor
  ctx.beginPath();
  ctx.moveTo(0, 512);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 504 + Math.sin(x * 0.018) * 10);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, 0, 500, 0, H, [[0, '#14532d'], [1, '#0a3d22']]);
  ctx.fill();
  // ferns + grass
  for (let i = 0; i < 30; i++) {
    const fx = rngRange(rng, 6, 602);
    const fy = rngRange(rng, 516, 566);
    for (let b = -2; b <= 2; b++) {
      curve(ctx, fx, fy, fx + b * 7, fy - 16, fx + b * 13, fy - 26, rngPick(rng, ['#2f9e44', '#37b24d', '#40c057']), 3.4);
    }
  }
  // orchid cluster at (182,502): bloom count changes
  line(ctx, 182, 540, 178, 500, '#1e7a46', 4);
  line(ctx, 182, 540, 200, 506, '#1e7a46', 4);
  orchid(ctx, 172, 496, 1, '#ff6b9d');
  orchid(ctx, 196, 504, 0.85, '#e599f7');
  if (!twin) {
    orchid(ctx, 182, 482, 0.9, '#ffa8a8');
    orchid(ctx, 156, 512, 0.75, '#ff8787');
    orchid(ctx, 212, 520, 0.7, '#ffd43b');
  }
  orchid(ctx, 452, 530, 0.9, '#ffa94d');
  orchid(ctx, 96, 540, 0.8, '#e599f7');
  orchid(ctx, 556, 548, 0.85, '#ff6b9d');
  // tree frog at (432,502): colour change
  shadowEllipse(ctx, 432, 528, 30, 7, 0.25);
  bigLeaf(ctx, 432, 536, 0.95, Math.PI / 2.3, '#2b9e57', false);
  ellipse(ctx, 432, 504, 22, 17, twin ? '#ff922b' : '#51cf66');
  circle(ctx, 418, 488, 9, twin ? '#ff922b' : '#51cf66');
  circle(ctx, 446, 488, 9, twin ? '#ff922b' : '#51cf66');
  circle(ctx, 418, 487, 5.4, '#ffffff');
  circle(ctx, 446, 487, 5.4, '#ffffff');
  circle(ctx, 418, 487, 2.8, '#10233b');
  circle(ctx, 446, 487, 2.8, '#10233b');
  curve(ctx, 420, 508, 432, 516, 444, 508, '#14532d', 3);
  ellipse(ctx, 410, 520, 12, 6, twin ? '#e8590c' : '#2f9e44', 0.5);
  ellipse(ctx, 454, 520, 12, 6, twin ? '#e8590c' : '#2f9e44', -0.5);
  for (const [dx, dy] of [[-10, -6], [8, -10], [0, 4]]) circle(ctx, 432 + dx, 502 + dy, 3.4, 'rgba(255,255,255,0.65)');
  // trail sign at (542,482): arrow flips
  line(ctx, 542, 500, 542, 552, '#6d4c2f', 7);
  roundRect(ctx, 506, 464, 72, 36, 8, '#a06a33');
  roundRect(ctx, 510, 468, 64, 28, 6, '#f3e2c7');
  if (twin) {
    poly(ctx, [[562, 474], [562, 490], [528, 482]], '#e03131');
    roundRect(ctx, 548, 478, 16, 8, 3, '#e03131');
  } else {
    poly(ctx, [[522, 474], [522, 490], [556, 482]], '#e03131');
    roundRect(ctx, 520, 478, 16, 8, 3, '#e03131');
  }
  // fireflies / pollen motes
  for (let i = 0; i < 44; i++) {
    circle(ctx, rng() * W, rngRange(rng, 60, 540), rngRange(rng, 1.4, 3), 'rgba(255,243,150,0.8)');
  }
  // foreground canopy frame corners
  for (const [cx, cy] of [[-10, -6], [618, -8], [-14, 150], [622, 140]]) {
    for (let i = 0; i < 9; i++) {
      circle(ctx, cx + rngRange(rng, -34, 44), cy + rngRange(rng, -18, 44), rngRange(rng, 18, 38),
        rngPick(rng, ['rgba(13,77,46,0.92)', 'rgba(20,100,58,0.92)']));
    }
  }
}

// ------------------------------------------------------------ aurora bits

function penguin(ctx, x, y, s, scarf) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  shadowEllipse(ctx, 0, 34, 26, 6, 0.22);
  ellipse(ctx, -12, 32, 11, 5, '#ff922b');
  ellipse(ctx, 12, 32, 11, 5, '#ff922b');
  ellipse(ctx, 0, 0, 24, 33, '#22384f');
  ellipse(ctx, 0, 8, 16, 24, '#ffffff');
  ellipse(ctx, -25, 2, 8, 19, '#22384f', 0.45);
  ellipse(ctx, 25, 2, 8, 19, '#22384f', -0.45);
  circle(ctx, -8, -20, 3.6, '#10233b');
  circle(ctx, 8, -20, 3.6, '#10233b');
  circle(ctx, -6.8, -21.4, 1.3, '#ffffff');
  circle(ctx, 9.2, -21.4, 1.3, '#ffffff');
  poly(ctx, [[-6, -14], [6, -14], [0, -6]], '#ff922b');
  circle(ctx, -15, -11, 5, 'rgba(255,150,170,0.65)');
  circle(ctx, 15, -11, 5, 'rgba(255,150,170,0.65)');
  if (scarf) {
    roundRect(ctx, -19, -8, 38, 11, 5, scarf);
    roundRect(ctx, 10, 1, 11, 24, 5, scarf);
    line(ctx, 10, 20, 21, 20, 'rgba(255,255,255,0.7)', 3.4);
  }
  ctx.restore();
}

function sledDog(ctx, x, y, s, coat, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  shadowEllipse(ctx, 0, 26, 34, 6, 0.2);
  for (const [lx, ph] of [[-20, 0], [-12, 6], [16, 4], [24, -2]]) {
    line(ctx, lx, 8, lx + ph, 26, coat, 8);
  }
  ellipse(ctx, 0, 0, 34, 17, coat);
  ellipse(ctx, 2, 6, 26, 10, 'rgba(255,255,255,0.75)');
  // tail plume
  curve(ctx, -32, -8, -48, -20, -42, -34, coat, 9);
  // head + ears + snout
  circle(ctx, 36, -16, 15, coat);
  poly(ctx, [[26, -27], [30, -42], [38, -29]], coat);
  poly(ctx, [[40, -28], [48, -40], [50, -26]], coat);
  ellipse(ctx, 50, -10, 12, 8, '#ffffff');
  circle(ctx, 60, -12, 4, '#10233b');
  circle(ctx, 40, -19, 3.2, '#10233b');
  // harness
  line(ctx, 18, -14, 24, 12, '#e03131', 6);
  line(ctx, -6, -15, 0, 13, '#e03131', 5);
  ctx.restore();
}

function fishingBoat(ctx, x, y, s, sail, hull) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // reflection
  ellipse(ctx, 0, 44, 62, 9, 'rgba(120,200,255,0.35)');
  // hull
  poly(ctx, [[-62, 8], [62, 8], [44, 38], [-42, 38]], hull);
  roundRect(ctx, -64, 0, 128, 12, 5, '#f1f3f5');
  for (let i = 0; i < 4; i++) circle(ctx, -36 + i * 24, 22, 6, '#ffd166');
  // cabin
  roundRect(ctx, -44, -30, 40, 32, 6, '#ffffff');
  roundRect(ctx, -36, -22, 16, 16, 3, '#ffd166');
  roundRect(ctx, -14, -22, 12, 16, 3, '#274b63');
  // mast + sail (colour difference) + pennant
  line(ctx, 14, 4, 14, -104, '#6d4c2f', 6);
  poly(ctx, [[18, -100], [18, -8], [66, -8]], sail);
  poly(ctx, [[10, -92], [10, -8], [-30, -8]], '#f8f9fa');
  line(ctx, 18, -70, 48, -70, 'rgba(0,0,0,0.18)', 4);
  line(ctx, 18, -40, 58, -40, 'rgba(0,0,0,0.18)', 4);
  poly(ctx, [[14, -104], [40, -98], [14, -90]], '#ffd43b');
  // lantern at stern
  circle(ctx, -58, -12, 14, 'rgba(255,209,102,0.4)');
  circle(ctx, -58, -12, 6, '#ffd166');
  ctx.restore();
}

function igloo(ctx, x, y, s, twinWindow) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  shadowEllipse(ctx, 0, 6, 74, 10, 0.2);
  ctx.beginPath();
  ctx.arc(0, 4, 66, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#cfe8fb';
  ctx.fill();
  ctx.strokeStyle = '#7fb2dd';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 4, 66, Math.PI, 0);
  ctx.closePath();
  ctx.clip();
  ctx.strokeStyle = 'rgba(130,180,220,0.8)';
  ctx.lineWidth = 3.4;
  for (const rr of [22, 40, 56]) {
    ctx.beginPath();
    ctx.arc(0, 4, rr, Math.PI, 0);
    ctx.stroke();
  }
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    line(ctx, Math.cos(a) * 20, 4 + Math.sin(a) * 20, Math.cos(a) * 66, 4 + Math.sin(a) * 66, 'rgba(130,180,220,0.8)', 3.4);
  }
  ellipse(ctx, -26, -38, 26, 16, 'rgba(255,255,255,0.85)', -0.4);
  ctx.restore();
  // entrance tunnel
  roundRect(ctx, -18, -26, 36, 32, 14, '#d6ecff');
  ellipse(ctx, 0, -6, 12, 17, '#274b63');
  // round window: lit original, dark twin
  if (!twinWindow) circle(ctx, -40, -34, 20, 'rgba(255,209,102,0.4)');
  circle(ctx, -40, -34, 11, '#9fb3c8');
  circle(ctx, -40, -34, 8, twinWindow ? '#274b63' : '#ffd166');
  ctx.restore();
}

// ------------------------------------------------------------ aurora

function paintAurora(ctx, twin) {
  const rng = makeRng(SCENE_SEEDS.aurora);
  // polar night sky
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [
    [0, '#0b1035'], [0.4, '#1b2a6b'], [0.72, '#2a4a8f'], [1, '#3a6ea8'],
  ]);
  ctx.fillRect(0, 0, W, H);
  // stars
  for (let i = 0; i < 180; i++) {
    circle(ctx, rng() * W, rng() * 330, rngRange(rng, 0.8, 2.4), `rgba(255,255,255,${rngRange(rng, 0.4, 1).toFixed(2)})`);
  }
  for (let i = 0; i < 18; i++) star(ctx, rng() * W, rng() * 240, rngRange(rng, 3, 5.6), 'rgba(255,244,200,0.95)');
  // moon at (72,80): full original, crescent twin
  circle(ctx, 72, 80, 40, 'rgba(255,240,190,0.28)');
  circle(ctx, 72, 80, 27, '#fff3bf');
  if (twin) circle(ctx, 88, 72, 23, '#141c4d');
  else {
    circle(ctx, 62, 72, 6, 'rgba(220,195,130,0.8)');
    circle(ctx, 82, 90, 4.6, 'rgba(220,195,130,0.8)');
    circle(ctx, 74, 66, 3.6, 'rgba(220,195,130,0.8)');
  }
  // shooting star at (162,102): missing in twin
  if (!twin) {
    const g = ctx.createLinearGradient(118, 128, 196, 78);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(255,255,255,0.95)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(118, 128);
    ctx.lineTo(196, 78);
    ctx.stroke();
    star(ctx, 200, 76, 9, '#ffffff');
  }
  // aurora ribbons: middle band colour is the difference at (302,92)
  const ribbon = (baseY, amp, color, alpha, thick, phase) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    for (let x = -20; x <= W + 20; x += 16) {
      const y = baseY + Math.sin(x * 0.011 + phase) * amp + Math.sin(x * 0.03 + phase * 2) * 8;
      if (x === -20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let x = W + 20; x >= -20; x -= 16) {
      const y = baseY + thick + Math.sin(x * 0.011 + phase) * amp + Math.sin(x * 0.03 + phase * 2) * 8;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
    // curtain streaks
    ctx.save();
    ctx.globalAlpha = alpha * 0.55;
    for (let x = 0; x < W; x += 14) {
      const y = baseY + Math.sin(x * 0.011 + phase) * amp;
      line(ctx, x, y + 4, x + 6, y + thick + 26, color, 5);
    }
    ctx.restore();
  };
  ribbon(38, 22, '#51cf66', 0.5, 44, 0.6);
  ribbon(74, 26, twin ? '#ff6b9d' : '#3fd9c9', 0.62, 40, 2.4);
  ribbon(118, 20, '#9775fa', 0.42, 34, 4.2);
  // far snowy mountains
  const peak = (x, base, w, h, c) => {
    poly(ctx, [[x - w / 2, base], [x, base - h], [x + w / 2, base]], c);
    poly(ctx, [[x - w * 0.16, base - h * 0.68], [x, base - h], [x + w * 0.16, base - h * 0.68],
      [x + w * 0.05, base - h * 0.76], [x, base - h * 0.68], [x - w * 0.06, base - h * 0.78]], '#eaf6ff');
  };
  peak(80, 368, 280, 190, '#33507e');
  peak(300, 378, 320, 220, '#2a4470');
  peak(520, 368, 300, 200, '#33507e');
  // harbor water band
  ctx.fillStyle = grad(ctx, 0, 356, 0, 470, [[0, '#1d4e79'], [1, '#123a5e']]);
  ctx.fillRect(0, 356, W, 118);
  // aurora + moon reflections
  for (let i = 0; i < 42; i++) {
    const x = rng() * W;
    const y = rngRange(rng, 364, 462);
    line(ctx, x, y, x + rngRange(rng, 16, 44), y, rngPick(rng, ['rgba(81,207,102,0.5)', 'rgba(63,217,201,0.5)', 'rgba(151,117,250,0.45)', 'rgba(255,243,191,0.55)']), 3);
  }
  // icebergs: hero at (122,298) carries a penguin (missing in twin)
  const berg = (x, y, w, h) => {
    poly(ctx, [[x - w / 2, y], [x - w * 0.3, y - h * 0.7], [x - w * 0.08, y - h], [x + w * 0.24, y - h * 0.82], [x + w / 2, y]], '#dff3ff');
    poly(ctx, [[x - w * 0.08, y - h], [x + w * 0.24, y - h * 0.82], [x + w * 0.2, y], [x - w * 0.02, y]], '#a9d6f5');
    poly(ctx, [[x - w * 0.3, y - h * 0.7], [x - w * 0.08, y - h], [x - w * 0.02, y], [x - w * 0.34, y]], '#ffffff');
    ellipse(ctx, x, y + 6, w * 0.52, 8, 'rgba(160,215,255,0.4)');
  };
  berg(122, 372, 190, 96);
  if (!twin) penguin(ctx, 122, 262, 0.72, '#ffd43b');
  berg(330, 384, 150, 64);
  berg(556, 378, 140, 78);
  penguin(ctx, 548, 282, 0.6, null);
  // floating ice floes
  for (let i = 0; i < 16; i++) {
    const x = rng() * W;
    const y = rngRange(rng, 380, 466);
    ellipse(ctx, x, y, rngRange(rng, 14, 40), rngRange(rng, 4, 8), 'rgba(230,246,255,0.9)');
  }
  // harbor cabins row on far shore; hero window at (382,340)
  const cabin = (x, y, w, h, wall, roof, heroWin) => {
    roundRect(ctx, x - w / 2, y - h, w, h, 6, wall);
    poly(ctx, [[x - w * 0.6, y - h + 4], [x + w * 0.6, y - h + 4], [x, y - h - w * 0.4]], roof);
    poly(ctx, [[x - w * 0.38, y - h - w * 0.14], [x + w * 0.38, y - h - w * 0.14], [x, y - h - w * 0.4]], '#ffffff');
    roundRect(ctx, x - 9, y - 34, 18, 34, 8, '#5d3d1c');
    const lit = heroWin ? !twin : true;
    if (lit) circle(ctx, x + w * 0.26, y - h * 0.58, 20, 'rgba(255,209,102,0.35)');
    roundRect(ctx, x + w * 0.26 - 11, y - h * 0.58 - 13, 22, 26, 4, '#5d3d1c');
    roundRect(ctx, x + w * 0.26 - 8, y - h * 0.58 - 10, 16, 20, 3, lit ? '#ffd166' : '#274b63');
    roundRect(ctx, x - w * 0.3 - 9, y - h * 0.58 - 11, 18, 22, 4, '#5d3d1c');
    roundRect(ctx, x - w * 0.3 - 6, y - h * 0.58 - 8, 12, 16, 3, '#ffd166');
  };
  cabin(238, 372, 86, 64, '#c94f4f', '#6d4c2f', false);
  cabin(356, 376, 96, 72, '#e8a13a', '#5d3d1c', true);
  cabin(458, 372, 80, 60, '#4a7fb5', '#334155', false);
  // string lights between cabins
  curve(ctx, 196, 322, 300, 348, 404, 320, 'rgba(255,255,255,0.6)', 2.4);
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = 196 + t * 208;
    const y = 322 + Math.sin(t * Math.PI) * 20 - t * 2;
    circle(ctx, x, y + 5, 4.4, ['#ff6b9d', '#ffd43b', '#4dd8ff', '#69db7c'][i % 4]);
  }
  // lighthouse on rocky point at (502,208): lamp lit/unlit + flag flip nearby
  poly(ctx, [[438, 402], [478, 330], [540, 322], [584, 402]], '#3d4a63');
  poly(ctx, [[478, 330], [540, 322], [556, 402], [500, 402]], '#2f3a50');
  scallops(ctx, 436, 404, 150, 13, 'rgba(255,255,255,0.9)', rng, 4);
  // tower stripes
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(478, 330);
  ctx.lineTo(486, 196);
  ctx.lineTo(518, 196);
  ctx.lineTo(526, 330);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#f8f9fa';
  ctx.fillRect(470, 190, 64, 146);
  ctx.fillStyle = '#e03131';
  ctx.fillRect(470, 218, 64, 26);
  ctx.fillRect(470, 268, 64, 26);
  ctx.fillRect(470, 314, 64, 24);
  ctx.restore();
  roundRect(ctx, 494, 286, 17, 30, 8, '#334155');
  circle(ctx, 502, 252, 8, '#ffd166');
  // gallery + lamp room
  roundRect(ctx, 476, 186, 52, 12, 5, '#334155');
  if (!twin) {
    // light beams sweeping the harbor
    ctx.save();
    ctx.globalAlpha = 0.30;
    poly(ctx, [[502, 168], [300, 116], [316, 196]], '#ffe89a');
    poly(ctx, [[502, 168], [608, 132], [608, 206]], '#ffe89a');
    ctx.restore();
    circle(ctx, 502, 168, 34, 'rgba(255,232,154,0.45)');
  }
  roundRect(ctx, 486, 148, 32, 40, 6, '#334155');
  roundRect(ctx, 490, 152, 24, 32, 4, twin ? '#3a4a63' : '#ffe89a');
  if (!twin) star(ctx, 502, 168, 13, '#ffffff');
  poly(ctx, [[480, 150], [524, 150], [502, 118]], '#e03131');
  circle(ctx, 502, 114, 6, '#ffd43b');
  // harbor flag pole at (548,122): flag flips in twin
  line(ctx, 548, 210, 548, 122, '#c3d2e2', 4.4);
  poly(ctx, twin ? [[548, 122], [518, 131], [548, 142]] : [[548, 122], [578, 131], [548, 142]], '#12b5a5');
  circle(ctx, 548, 118, 5, '#ffd43b');
  // fishing boat hero sail at (182,418) + small decoy boat
  fishingBoat(ctx, 182, 424, 0.92, twin ? '#9775fa' : '#ff922b', '#c94f4f');
  fishingBoat(ctx, 428, 448, 0.58, '#4dabf7', '#2b6cb0');
  // buoy at (262,380): colour change
  ellipse(ctx, 262, 396, 26, 6, 'rgba(160,215,255,0.45)');
  poly(ctx, [[244, 392], [280, 392], [270, 362], [254, 362]], twin ? '#2ecc71' : '#e03131');
  roundRect(ctx, 250, 374, 24, 9, 4, '#ffffff');
  circle(ctx, 262, 356, 7, '#ffd43b');
  line(ctx, 262, 362, 262, 356, '#334155', 4);
  // snowy foreground shore
  ctx.beginPath();
  ctx.moveTo(0, 486);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 476 + Math.sin(x * 0.015 + 1) * 12);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, 0, 466, 0, H, [[0, '#f4faff'], [1, '#c9e4fb']]);
  ctx.fill();
  for (let i = 0; i < 36; i++) star(ctx, rng() * W, rngRange(rng, 492, 562), rngRange(rng, 2.4, 4.4), 'rgba(255,255,255,0.95)');
  // igloo at (92,478): window lit/unlit (window offset inside painter)
  igloo(ctx, 132, 534, 1.02, twin);
  // penguin family; hero scarf at (322,488)
  penguin(ctx, 322, 506, 1.02, twin ? '#9775fa' : '#e03131');
  penguin(ctx, 272, 522, 0.8, '#12b5a5');
  penguin(ctx, 366, 526, 0.66, '#ffd43b');
  penguin(ctx, 224, 540, 0.58, null);
  // sled + dog team at (432,502): twin has one fewer dog
  shadowEllipse(ctx, 470, 548, 96, 10, 0.18);
  roundRect(ctx, 492, 512, 84, 10, 5, '#a63d2a');
  curve(ctx, 492, 518, 478, 514, 480, 498, '#a63d2a', 6);
  line(ctx, 500, 522, 500, 540, '#7a4a21', 5);
  line(ctx, 562, 522, 562, 540, '#7a4a21', 5);
  line(ctx, 486, 542, 584, 542, '#5d3d1c', 5);
  // musher + cargo
  roundRect(ctx, 540, 478, 30, 34, 9, '#1971c2');
  circle(ctx, 555, 466, 13, '#ffb59d');
  ctx.beginPath();
  ctx.arc(555, 463, 13, Math.PI, 0);
  ctx.fillStyle = '#e03131';
  ctx.fill();
  circle(ctx, 555, 448, 6, '#ffffff');
  roundRect(ctx, 502, 488, 34, 24, 6, '#9775fa');
  line(ctx, 519, 488, 519, 512, '#ffd43b', 5);
  // dogs in line ahead of sled (to the left), count is the difference
  sledDog(ctx, 448, 516, 0.82, '#8a5a2b', false);
  sledDog(ctx, 386, 524, 0.78, '#5a6b7a', false);
  if (!twin) sledDog(ctx, 432, 486, 0.74, '#c9a86a', false);
  line(ctx, 486, 506, 462, 508, '#334155', 3.4);
  line(ctx, 420, 512, 400, 516, '#334155', 3.4);
  // seal: extra one appears in twin at (522,430) on a floe; base seal always left
  const seal = (x, y, s) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ellipse(ctx, 0, 16, 44, 8, 'rgba(230,246,255,0.95)');
    ellipse(ctx, 0, 2, 36, 16, '#8fa8bf');
    circle(ctx, 34, -8, 14, '#8fa8bf');
    ellipse(ctx, 44, -4, 10, 7, '#c3d2e2');
    circle(ctx, 38, -12, 3, '#10233b');
    circle(ctx, 52, -6, 2.6, '#10233b');
    poly(ctx, [[-34, 0], [-52, -12], [-48, 8]], '#7a93ad');
    ellipse(ctx, 8, 12, 14, 6, '#7a93ad', 0.4);
    for (const [dx, dy] of [[-16, -6], [2, -10], [16, -2]]) circle(ctx, dx, dy, 3.4, 'rgba(255,255,255,0.6)');
    ctx.restore();
  };
  seal(66, 448, 0.9);
  if (twin) seal(522, 430, 0.95);
  // snow pines framing foreground
  const snowPine = (x, y, s) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    roundRect(ctx, -5, -14, 10, 18, 3, '#5d3d1c');
    for (const [w, ty] of [[42, -12], [34, -44], [25, -74], [16, -100]]) {
      poly(ctx, [[-w, ty], [w, ty], [0, ty - 40]], '#14532d');
      poly(ctx, [[-w * 0.52, ty - 19], [w * 0.52, ty - 19], [0, ty - 40]], 'rgba(255,255,255,0.92)');
    }
    ctx.restore();
  };
  snowPine(24, 566, 0.9);
  snowPine(592, 560, 1);
  snowPine(196, 572, 0.66);
  // falling snow
  for (let i = 0; i < 90; i++) {
    circle(ctx, rng() * W, rng() * H, rngRange(rng, 1.2, 3.2), 'rgba(255,255,255,0.85)');
  }
}

Object.assign(MR, { paintRainforest, paintAurora });
})(window.MR);
