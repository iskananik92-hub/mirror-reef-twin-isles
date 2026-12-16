// Classic script (no modules) so the game also runs from file:// offline.
window.MR = window.MR || {};
(function (MR) {
'use strict';
const { circle, ellipse, poly, line, curve, roundRect, grad, star, shadowEllipse, lightShaft, ring, makeRng, rngRange, rngPick, SCENE_SEEDS } = MR;
// scenes-reef.js — painter for scene 1, Mirror Reef.
// Draws in panel-local 608 x 572 space. `twin` true applies this scene's eight
// planted differences (see differences.js); everything else is seeded-identical.


const W = 608;
const H = 572;

function fish(ctx, x, y, s, body, stripe, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  // tail fin
  poly(ctx, [[-16, 0], [-30, -13], [-27, 0], [-30, 13]], stripe);
  // body
  ellipse(ctx, 0, 0, 22, 13, body);
  // dorsal fin
  poly(ctx, [[-6, -11], [6, -20], [12, -10]], stripe);
  // white bands with dark edges (clownfish look when body is orange)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 13, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = stripe;
  ctx.fillRect(4, -14, 7, 28);
  ctx.fillRect(-13, -14, 5, 28);
  ctx.restore();
  // pectoral fin + eye
  ellipse(ctx, -2, 6, 8, 4, stripe, 0.6);
  circle(ctx, 13, -3, 3.4, '#ffffff');
  circle(ctx, 14, -3, 1.9, '#10233b');
  ctx.restore();
}

function smallFish(ctx, x, y, s, color, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  poly(ctx, [[-10, 0], [-19, -8], [-17, 0], [-19, 8]], color);
  ellipse(ctx, 0, 0, 14, 7, color);
  circle(ctx, 8, -2, 1.8, '#10233b');
  ctx.restore();
}

function coralBranch(ctx, x, y, s, color, rng) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  const branch = (bx, by, len, ang, wid, depth) => {
    const ex = bx + Math.cos(ang) * len;
    const ey = by + Math.sin(ang) * len;
    ctx.lineWidth = wid;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(bx + Math.cos(ang) * len * 0.5, by + Math.sin(ang) * len * 0.5 - 4, ex, ey);
    ctx.stroke();
    circle(ctx, ex, ey, wid * 0.55, color);
    if (depth <= 0) return;
    branch(ex, ey, len * 0.72, ang - rngRange(rng, 0.25, 0.6), wid * 0.72, depth - 1);
    branch(ex, ey, len * 0.68, ang + rngRange(rng, 0.2, 0.55), wid * 0.7, depth - 1);
  };
  branch(0, 0, 34, -Math.PI / 2, 9, 3);
  ctx.restore();
}

function seaweed(ctx, x, y, h, color, sway, rng) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const bx = x + (i - 1.5) * 9;
    const hh = h * rngRange(rng, 0.7, 1.05);
    ctx.lineWidth = 7 - i * 0.8;
    ctx.beginPath();
    ctx.moveTo(bx, y);
    ctx.bezierCurveTo(bx + sway, y - hh * 0.35, bx - sway, y - hh * 0.7, bx + sway * 0.6, y - hh);
    ctx.stroke();
    ellipse(ctx, bx + sway * 0.6, y - hh, 5, 9, color, sway * 0.02);
  }
  ctx.restore();
}

function anemone(ctx, x, y, crown, base) {
  ellipse(ctx, x, y + 26, 36, 17, base);
  ellipse(ctx, x, y + 20, 28, 13, crown);
  for (let i = 0; i < 17; i++) {
    const a = Math.PI + (i / 16) * Math.PI;
    const tx = x + Math.cos(a) * 38;
    const ty = y + 12 + Math.sin(a) * 40;
    curve(ctx, x + Math.cos(a) * 10, y + 18, x + Math.cos(a) * 26, y - 6, tx, ty, crown, 7);
    circle(ctx, tx, ty, 6, crown);
    circle(ctx, tx - 2, ty - 2, 2.2, '#ffffff');
  }
  circle(ctx, x, y + 12, 11, crown);
  circle(ctx, x, y + 12, 5.6, '#ffffff');
}

function spongeTubes(ctx, x, y, color, dark) {
  const tubes = [[-22, 44, 13], [0, 62, 16], [24, 38, 11]];
  for (const [dx, h, w] of tubes) {
    roundRect(ctx, x + dx - w / 2, y - h, w, h, 6, color);
    ellipse(ctx, x + dx, y - h, w / 2, 5, dark);
    ellipse(ctx, x + dx, y - h, w / 4, 2.6, '#10233b');
  }
}

function shell(ctx, x, y, s, color, stripe) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.arc(0, 8, 16, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = stripe;
  ctx.lineWidth = 2.4;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(i * 4.6, 8 - Math.sqrt(Math.max(0, 256 - i * i * 21)));
    ctx.stroke();
  }
  ctx.restore();
}

function bubble(ctx, x, y, r) {
  circle(ctx, x, y, r, 'rgba(210,245,255,0.28)');
  ring(ctx, x, y, r, 'rgba(255,255,255,0.85)', 1.8);
  circle(ctx, x - r * 0.35, y - r * 0.35, r * 0.28, 'rgba(255,255,255,0.9)');
}

function turtle(ctx, x, y, twin) {
  shadowEllipse(ctx, x, y + 58, 86, 14, 0.18);
  // flippers (drawn wide so they read outside the shell silhouette)
  ellipse(ctx, x - 78, y + 34, 34, 14, '#3d9970', 0.75);
  ellipse(ctx, x + 70, y + 40, 34, 14, '#3d9970', -0.65);
  ellipse(ctx, x - 64, y - 42, 30, 12, '#48b381', -0.75);
  ellipse(ctx, x + 62, y - 46, 30, 12, '#48b381', 0.7);
  for (const [fx, fy] of [[-92, 46], [84, 52], [-80, -54], [78, -58]]) {
    circle(ctx, x + fx, y + fy, 4, 'rgba(255,255,255,0.5)');
  }
  // head
  circle(ctx, x + 92, y - 10, 23, '#57c48d');
  circle(ctx, x + 99, y - 16, 4.2, '#10233b');
  circle(ctx, x + 100.6, y - 17.6, 1.5, '#ffffff');
  curve(ctx, x + 96, y + 1, x + 105, y + 5, x + 111, y - 1, '#1d6b4a', 2.8);
  circle(ctx, x + 84, y + 2, 6, 'rgba(255,150,150,0.55)');
  // shell
  ellipse(ctx, x, y, 76, 54, '#2e8b62');
  ellipse(ctx, x, y - 4, 66, 45, twin ? '#7a5fd0' : '#37a874');
  // shell scute pattern: original has ringed hex spots, twin has bold stripes
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y - 4, 66, 45, 0, 0, Math.PI * 2);
  ctx.clip();
  if (twin) {
    ctx.fillStyle = '#ffd166';
    for (let i = -3; i <= 3; i++) ctx.fillRect(x + i * 20 - 5, y - 52, 10, 96);
  } else {
    const spots = [[-38, -22], [0, -30], [38, -22], [-44, 8], [-6, 2], [34, 10], [-20, 28], [18, 30]];
    for (const [dx, dy] of spots) {
      circle(ctx, x + dx, y + dy, 13, '#2e8b62');
      circle(ctx, x + dx, y + dy, 8, '#ffd166');
      circle(ctx, x + dx, y + dy, 3.6, '#2e8b62');
    }
  }
  ellipse(ctx, x - 24, y - 26, 34, 15, 'rgba(255,255,255,0.28)', -0.4);
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(x, y, 76, 54, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#1d6b4a';
  ctx.lineWidth = 4;
  ctx.stroke();
}

function treasureChest(ctx, x, y, twin) {
  shadowEllipse(ctx, x, y + 46, 66, 12, 0.25);
  // body
  roundRect(ctx, x - 56, y - 6, 112, 52, 8, '#8a5a2b');
  roundRect(ctx, x - 56, y - 6, 112, 14, 7, '#a06a33');
  for (const dx of [-38, 0, 38]) roundRect(ctx, x + dx - 6, y - 8, 12, 56, 4, '#5d3d1c');
  // lid: warm red-brown in original, teal-green in twin
  ctx.beginPath();
  ctx.moveTo(x - 58, y - 4);
  ctx.quadraticCurveTo(x, y - 62, x + 58, y - 4);
  ctx.closePath();
  ctx.fillStyle = twin ? '#15917b' : '#b03a2e';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 58, y - 4);
  ctx.quadraticCurveTo(x, y - 62, x + 58, y - 4);
  ctx.strokeStyle = twin ? '#0d6b5a' : '#7e2a20';
  ctx.lineWidth = 4;
  ctx.stroke();
  for (const dx of [-38, 0, 38]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, y - 4);
    ctx.quadraticCurveTo(x + dx * 0.92, y - 40, x + dx * 0.55, y - 48 + Math.abs(dx) * 0.35);
    ctx.strokeStyle = '#5d3d1c';
    ctx.lineWidth = 9;
    ctx.stroke();
  }
  // spilling coins + gems in front
  const rng = makeRng(4242);
  for (let i = 0; i < 16; i++) {
    const cx = x + rngRange(rng, -62, 62);
    const cy = y + rngRange(rng, 38, 54);
    circle(ctx, cx, cy, rngRange(rng, 5, 8), '#ffd166');
    circle(ctx, cx, cy, 3, '#e8940a');
  }
  star(ctx, x - 30, y + 42, 8, '#ff6b9d');
  star(ctx, x + 34, y + 46, 7, '#4dd8ff');
  // lock plate
  roundRect(ctx, x - 13, y - 16, 26, 30, 6, '#ffd166');
  circle(ctx, x, y - 4, 6, '#8a5a2b');
  roundRect(ctx, x - 3, y - 2, 6, 10, 3, '#8a5a2b');
}

function anchor(ctx, x, y, twin) {
  shadowEllipse(ctx, x, y + 58, 52, 10, 0.22);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.16);
  ctx.strokeStyle = '#546e7a';
  ctx.lineCap = 'round';
  ring(ctx, 0, -52, 13, '#78909c', 7);
  line(ctx, 0, -40, 0, 44, '#546e7a', 11);
  line(ctx, -30, -22, 30, -22, '#546e7a', 9);
  circle(ctx, -30, -22, 7, '#78909c');
  circle(ctx, 30, -22, 7, '#78909c');
  // arms
  ctx.beginPath();
  ctx.arc(0, 6, 44, Math.PI * 0.18, Math.PI * 0.82);
  ctx.strokeStyle = '#546e7a';
  ctx.lineWidth = 11;
  ctx.stroke();
  // right fluke always present; left fluke is the planted missing piece
  poly(ctx, [[40, 26], [58, 8], [56, 34]], '#78909c');
  if (!twin) poly(ctx, [[-40, 26], [-58, 8], [-56, 34]], '#78909c');
  // rope
  curve(ctx, 0, -60, 34, -84, 66, -66, '#c9a86a', 5);
  curve(ctx, 66, -66, 88, -54, 96, -30, '#c9a86a', 5);
  ctx.restore();
}

function seahorse(ctx, x, y, twin) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(twin ? -1 : 1, 1);
  // curled tail
  ctx.beginPath();
  ctx.arc(2, 38, 15, Math.PI * 0.4, Math.PI * 2.1);
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.stroke();
  // belly curve
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.bezierCurveTo(20, -18, 24, 8, 8, 30);
  ctx.bezierCurveTo(-2, 44, -16, 34, -14, 12);
  ctx.bezierCurveTo(-12, -8, -14, -22, -4, -34);
  ctx.fillStyle = '#ffc53d';
  ctx.fill();
  // belly bands
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = '#e8940a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(-18, -22 + i * 11);
    ctx.quadraticCurveTo(4, -16 + i * 11, 24, -22 + i * 11);
    ctx.stroke();
  }
  ctx.restore();
  // snout + coronet + fin
  poly(ctx, [[2, -40], [30, -34], [30, -27], [4, -28]], '#ffb703');
  star(ctx, -6, -44, 10, '#ff8fab');
  ellipse(ctx, -16, -6, 13, 7, 'rgba(255,183,3,0.75)', -0.7);
  circle(ctx, 4, -36, 4, '#10233b');
  circle(ctx, 5.5, -37.5, 1.4, '#ffffff');
  ctx.restore();
}

function jellyfish(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.arc(0, 0, 24, Math.PI, 0);
  ctx.quadraticCurveTo(12, 10, 0, 6);
  ctx.quadraticCurveTo(-12, 10, -24, 0);
  ctx.fillStyle = color;
  ctx.fill();
  circle(ctx, -8, -10, 5, 'rgba(255,255,255,0.6)');
  ctx.globalAlpha = 0.7;
  for (let i = -2; i <= 2; i++) {
    curve(ctx, i * 9, 6, i * 9 + 7, 26, i * 9 - 4, 46, color, 4);
  }
  ctx.restore();
}

function crab(ctx, x, y) {
  shadowEllipse(ctx, x, y + 14, 34, 7, 0.2);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      line(ctx, x + side * 20, y + 4 + i * 3, x + side * (38 + i * 4), y + 12 + i * 4, '#d94f30', 5);
    }
    circle(ctx, x + side * 34, y - 14, 12, '#ff6b5e');
    poly(ctx, [
      [x + side * 34, y - 14],
      [x + side * 48, y - 26],
      [x + side * 44, y - 10],
    ], '#ff8a75');
  }
  ellipse(ctx, x, y, 28, 17, '#ff6b5e');
  ellipse(ctx, x, y - 5, 20, 10, '#ff8a75');
  line(ctx, x - 9, y - 12, x - 11, y - 24, '#d94f30', 4);
  line(ctx, x + 9, y - 12, x + 11, y - 24, '#d94f30', 4);
  circle(ctx, x - 11, y - 26, 5, '#ffffff');
  circle(ctx, x + 11, y - 26, 5, '#ffffff');
  circle(ctx, x - 11, y - 26, 2.4, '#10233b');
  circle(ctx, x + 11, y - 26, 2.4, '#10233b');
}

function paintReef(ctx, twin) {
  const rng = makeRng(SCENE_SEEDS.reef);
  // water body
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [
    [0, '#3ec6e0'], [0.35, '#1a9bc4'], [0.72, '#0f6f9e'], [1, '#0a4d75'],
  ]);
  ctx.fillRect(0, 0, W, H);
  // surface shimmer band
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  for (let i = 0; i < 26; i++) {
    ellipse(ctx, rng() * W, rngRange(rng, 4, 26), rngRange(rng, 14, 42), 3.5, 'rgba(255,255,255,0.28)');
  }
  // sun rays
  lightShaft(ctx, 110, 46, 120, 470, 0.14, 70);
  lightShaft(ctx, 300, 60, 150, 520, 0.16, 60);
  lightShaft(ctx, 480, 40, 110, 440, 0.12, 80);
  // distant reef silhouettes
  ctx.fillStyle = 'rgba(8,70,105,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, 430);
  for (let x = 0; x <= W; x += 48) ctx.lineTo(x, 400 + Math.sin(x * 0.02) * 34 + rngRange(rng, -10, 10));
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  // plankton sparkle
  for (let i = 0; i < 90; i++) {
    circle(ctx, rng() * W, rng() * 470, rngRange(rng, 1, 2.6), 'rgba(255,255,255,0.45)');
  }
  // far small-fish shoals
  const shoalCols = ['#ffd166', '#ff8fab', '#8be9fd', '#c3fae8'];
  for (let i = 0; i < 14; i++) {
    smallFish(ctx, 356 + rngRange(rng, -70, 90), 84 + rngRange(rng, -26, 40), rngRange(rng, 0.55, 0.85), rngPick(rng, shoalCols), false);
  }
  for (let i = 0; i < 9; i++) {
    smallFish(ctx, 84 + rngRange(rng, -40, 60), 292 + rngRange(rng, -24, 30), rngRange(rng, 0.5, 0.8), rngPick(rng, shoalCols), true);
  }
  jellyfish(ctx, 452, 96, 0.9, '#ff9fd6');
  jellyfish(ctx, 66, 70, 0.65, '#b388ff');
  // sandy floor
  ctx.beginPath();
  ctx.moveTo(0, 486);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 478 + Math.sin(x * 0.016 + 2) * 13);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fillStyle = grad(ctx, 0, 460, 0, H, [[0, '#f2d492'], [1, '#d9a95c']]);
  ctx.fill();
  // sand ripples + pebbles + shells
  for (let i = 0; i < 22; i++) {
    const x = rng() * W;
    const y = rngRange(rng, 500, 562);
    curve(ctx, x, y, x + 22, y - 6, x + 46, y, 'rgba(160,110,50,0.5)', 2.4);
  }
  for (let i = 0; i < 30; i++) {
    ellipse(ctx, rng() * W, rngRange(rng, 492, 566), rngRange(rng, 3, 8), rngRange(rng, 2, 4.5),
      rngPick(rng, ['#c9a86a', '#e8cf9a', '#b08968', '#f4e3bb']));
  }
  shell(ctx, 356, 528, 0.9, '#ffd6e0', '#ff8fab');
  shell(ctx, 140, 540, 0.75, '#ffe8cc', '#e8940a');
  shell(ctx, 566, 524, 0.85, '#d0f4ff', '#4da3ff');
  shell(ctx, 44, 516, 0.65, '#e6dbff', '#9775fa');
  // midground rocks
  const rock = (x, y, w, h, c) => {
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.quadraticCurveTo(x - w / 2, y - h, x - w * 0.18, y - h * 1.05);
    ctx.quadraticCurveTo(x + w * 0.25, y - h * 1.2, x + w / 2, y - h * 0.55);
    ctx.quadraticCurveTo(x + w / 2, y - 6, x + w / 2, y);
    ctx.closePath();
    ctx.fillStyle = c;
    ctx.fill();
    ellipse(ctx, x - w * 0.14, y - h * 0.72, w * 0.2, h * 0.16, 'rgba(255,255,255,0.20)', -0.3);
  };
  rock(70, 500, 150, 62, '#5b7d8a');
  rock(300, 512, 190, 52, '#4a6b7a');
  rock(548, 506, 150, 70, '#5b7d8a');
  rock(196, 496, 110, 40, '#678b99');
  rock(430, 500, 120, 44, '#678b99');
  // coral gardens (dense, both sides)
  coralBranch(ctx, 52, 486, 1.15, '#ff6b9d', rng);
  coralBranch(ctx, 118, 502, 0.85, '#ff9f43', rng);
  coralBranch(ctx, 560, 490, 1.1, '#b388ff', rng);
  coralBranch(ctx, 500, 508, 0.8, '#ff6b9d', rng);
  coralBranch(ctx, 322, 510, 0.75, '#ff8787', rng);
  coralBranch(ctx, 196, 516, 0.65, '#ffa8a8', rng);
  // brain corals
  const brain = (x, y, r, c, lineC) => {
    circle(ctx, x, y, r, c);
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();
    for (let i = 0; i < 6; i++) {
      curve(ctx, x - r, y - r + i * r * 0.36, x, y - r * 0.7 + i * r * 0.36, x + r, y - r + i * r * 0.36, lineC, 3);
    }
    ctx.restore();
  };
  brain(160, 472, 26, '#f783ac', '#c2255c');
  brain(452, 400, 22, '#ffa94d', '#d9480f');
  brain(66, 392, 20, '#63e6be', '#0ca678');
  // sea fans
  const fan = (x, y, s, c) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.globalAlpha = 0.8;
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.24;
      line(ctx, 0, 0, Math.cos(a) * 52, Math.sin(a) * 52, c, 3);
    }
    for (const rr of [20, 34, 48]) {
      ctx.beginPath();
      ctx.arc(0, 0, rr, -Math.PI * 0.92, -Math.PI * 0.08);
      ctx.strokeStyle = c;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  };
  fan(238, 486, 1, '#e599f7');
  fan(392, 500, 0.85, '#ffa8a8');
  fan(30, 440, 0.8, '#ffd43b');
  spongeTubes(ctx, 278, 506, '#9775fa', '#7048e8');
  spongeTubes(ctx, 588, 452, '#ffd43b', '#e6a700');
  spongeTubes(ctx, 24, 356, '#ffa94d', '#e8590c');
  // seaweed beds
  seaweed(ctx, 96, 516, 120, '#2f9e44', 16, rng);
  seaweed(ctx, 520, 520, 104, '#37b24d', -14, rng);
  seaweed(ctx, 356, 524, 84, '#2b8a3e', 12, rng);
  seaweed(ctx, 168, 528, 70, '#40c057', -10, rng);
  // anemones: hero at (402,384) is a difference; two decoys flank it
  anemone(ctx, 402, 384, twin ? '#4dd8ff' : '#ff5d8f', '#c2255c');
  anemone(ctx, 300, 442, '#b388ff', '#7048e8');
  anemone(ctx, 120, 404, '#ffa94d', '#d9480f');
  // stingray gliding through the mid-water (fills the open blue, hides diffs)
  ctx.save();
  ctx.translate(438, 304);
  ctx.rotate(0.12);
  poly(ctx, [[-72, 0], [-24, -26], [34, -20], [76, 4], [30, 24], [-28, 22]], '#7a6fd0');
  poly(ctx, [[-72, 0], [-24, -26], [10, -8], [-20, 18], [-28, 22]], '#9388e0');
  curve(ctx, -70, 2, -116, 16, -142, 44, '#7a6fd0', 5);
  circle(ctx, 52, -8, 4, '#10233b');
  for (const [dx, dy] of [[-30, -8], [0, -14], [26, 2], [-8, 10]]) {
    circle(ctx, dx, dy, 4.4, 'rgba(255,255,255,0.55)');
  }
  ctx.restore();
  // extra mid-water fish arcs so no panel area sits empty
  for (let i = 0; i < 8; i++) {
    smallFish(ctx, 120 + i * 34, 316 + Math.sin(i * 1.1) * 18, 0.72, i % 2 ? '#ffd166' : '#8be9fd', false);
  }
  for (let i = 0; i < 6; i++) {
    smallFish(ctx, 430 + i * 30, 52 + Math.cos(i) * 10, 0.6, i % 2 ? '#ff8fab' : '#c3fae8', true);
  }
  // clownfish school; lead fish at (152,134) changes colour in the twin
  fish(ctx, 96, 104, 0.82, '#ff922b', '#ffffff', false);
  fish(ctx, 118, 168, 0.9, '#ff922b', '#ffffff', false);
  fish(ctx, 196, 102, 0.75, '#ffa94d', '#ffffff', false);
  fish(ctx, 210, 160, 0.7, '#ff922b', '#ffffff', true);
  fish(ctx, 74, 140, 0.66, '#ffa94d', '#ffffff', false);
  fish(ctx, 168, 196, 0.62, '#ff922b', '#ffffff', false);
  fish(ctx, 152, 134, 1.05, twin ? '#4da3ff' : '#ff7b1c', '#ffffff', false);
  // angelfish decoys
  fish(ctx, 470, 262, 0.8, '#ffd43b', '#1864ab', true);
  fish(ctx, 92, 238, 0.72, '#63e6be', '#0b7285', false);
  fish(ctx, 540, 210, 0.6, '#f783ac', '#ffffff', true);
  // hero turtle
  turtle(ctx, 302, 208, twin);
  // bubble column at x=522: twin loses the top bubbles (count change)
  const bubbleYs = twin ? [238, 206, 178] : [262, 230, 200, 172, 146, 122];
  bubbleYs.forEach((y, i) => bubble(ctx, 522 + Math.sin(i * 1.7) * 9, y, 7 + (i % 3) * 3.4));
  // stray bubbles elsewhere (identical both panels)
  bubble(ctx, 238, 300, 6);
  bubble(ctx, 252, 272, 8);
  bubble(ctx, 246, 240, 5);
  bubble(ctx, 420, 140, 7);
  bubble(ctx, 434, 112, 5);
  // seahorse (flips in twin) + a small companion
  seahorse(ctx, 548, 332, twin);
  ctx.save();
  ctx.translate(492, 356);
  ctx.scale(0.55, 0.55);
  ctx.translate(-492, -356);
  seahorse(ctx, 492, 356, false);
  ctx.restore();
  // starfish: hero at (252,506) changes colour; decoys nearby
  const starfish = (x, y, r, c, dot) => {
    star(ctx, x, y, r, c, -Math.PI / 2);
    circle(ctx, x, y, r * 0.3, dot);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      circle(ctx, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, 2.6, dot);
    }
  };
  starfish(252, 506, 27, twin ? '#4dd8ff' : '#ff922b', '#ffffff');
  starfish(420, 538, 20, '#f783ac', '#ffffff');
  starfish(64, 544, 18, '#ffd43b', '#e8940a');
  starfish(330, 552, 15, '#b388ff', '#ffffff');
  // anchor + chest heroes
  anchor(ctx, 104, 462, twin);
  treasureChest(ctx, 472, 466, twin);
  crab(ctx, 186, 452);
  // foreground framing seaweed silhouettes (depth)
  ctx.globalAlpha = 0.55;
  seaweed(ctx, 6, 572, 190, '#073b57', 20, rng);
  seaweed(ctx, 604, 572, 170, '#073b57', -18, rng);
  ctx.globalAlpha = 1;
  // vignette
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(2,30,55,0.35)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

Object.assign(MR, { paintReef });
})(window.MR);
