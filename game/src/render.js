// Classic script (no modules) so the game also runs from file:// offline.
window.MR = window.MR || {};
(function (MR) {
'use strict';
const { VIEW_W, VIEW_H, PANEL_L, PANEL_R, PANEL_W, PANEL_H, PALETTE, SCENE_META, circle, ellipse, poly, line, roundRect, grad, text, textShadow, star, ring, clamp, diffsFor, paintReef, paintAlpine, paintDesert, paintRainforest, paintAurora } = MR;
// render.js — all canvas drawing for HUD, panels, markers, particles and overlays.
// Scene artwork itself lives in scenes-*.js; this file frames it, labels it, and
// makes the game state readable at a glance (huge remain counter, bold markers).


const PAINTERS = {
  reef: paintReef,
  alpine: paintAlpine,
  desert: paintDesert,
  rainforest: paintRainforest,
  aurora: paintAurora,
};

const HUD_BUTTONS = [
  { id: 'hint', x: 1036, y: 68, w: 118, h: 40, label: 'HINT' },
  { id: 'pause', x: 1162, y: 68, w: 44, h: 40, label: 'II' },
  { id: 'mute', x: 1212, y: 68, w: 48, h: 40, label: 'SOUND' },
];

function menuCards() {
  const cards = [];
  for (let i = 0; i < 5; i++) {
    cards.push({ index: i, x: 36 + i * 246, y: 176, w: 232, h: 398 });
  }
  return cards;
}

function overlayButtons(game) {
  if (game.mode === 'complete') {
    return [
      { id: 'next', x: 470, y: 540, w: 340, h: 58, label: game.sceneIndex >= 4 ? 'FINISH EXPEDITION' : 'NEXT SCENE  >' },
      { id: 'replay', x: 470, y: 608, w: 162, h: 46, label: 'REPLAY' },
      { id: 'menu', x: 648, y: 608, w: 162, h: 46, label: 'MENU' },
    ];
  }
  if (game.mode === 'campaign') {
    return [
      { id: 'menu', x: 470, y: 548, w: 340, h: 58, label: 'BACK TO MENU' },
      { id: 'replay', x: 470, y: 616, w: 340, h: 46, label: 'PLAY AURORA AGAIN' },
    ];
  }
  if (game.mode === 'timeup') {
    return [
      { id: 'replay', x: 470, y: 500, w: 340, h: 58, label: 'TRY AGAIN' },
      { id: 'menu', x: 470, y: 568, w: 340, h: 46, label: 'MENU' },
    ];
  }
  if (game.paused) {
    return [
      { id: 'resume', x: 490, y: 392, w: 300, h: 56, label: 'RESUME' },
      { id: 'restart', x: 490, y: 460, w: 300, h: 48, label: 'RESTART SCENE' },
      { id: 'menu', x: 490, y: 520, w: 300, h: 48, label: 'MENU' },
    ];
  }
  return [];
}

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawButton(ctx, b, opts) {
  const o = opts || {};
  roundRect(ctx, b.x, b.y, b.w, b.h, 12, o.fill || '#ffc53d');
  roundRect(ctx, b.x, b.y, b.w, b.h * 0.52, 12, 'rgba(255,255,255,0.28)');
  ctx.strokeStyle = o.stroke || '#b97a06';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 12);
  ctx.stroke();
  text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, o.size || 19, o.color || '#4a2f00');
}

function drawPanel(ctx, game, panel, twin, label, accent) {
  // frame + drop shadow
  roundRect(ctx, panel.x - 4, panel.y - 2, panel.w + 8, panel.h + 10, 18, 'rgba(4,20,40,0.45)');
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 14);
  ctx.clip();
  ctx.translate(panel.x, panel.y);
  PAINTERS[SCENE_META[game.sceneIndex].id](ctx, twin);
  ctx.restore();
  // frame stroke
  ctx.beginPath();
  ctx.roundRect(panel.x, panel.y, panel.w, panel.h, 14);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(panel.x - 3, panel.y - 3, panel.w + 6, panel.h + 6, 16);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // label chip
  const chipW = label === 'ORIGINAL' ? 128 : 82;
  roundRect(ctx, panel.x + 12, panel.y + 12, chipW, 34, 17, 'rgba(8,30,55,0.82)');
  circle(ctx, panel.x + 30, panel.y + 29, 7, twin ? PALETTE.coral : PALETTE.teal);
  text(ctx, label, panel.x + 44 + (chipW - 44) / 2, panel.y + 30, 17, '#ffffff', 'center', 900);
}

function drawFoundMarkers(ctx, game, panel, now) {
  const diffs = diffsFor(SCENE_META[game.sceneIndex].id);
  for (const d of diffs) {
    if (!game.found.has(d.id)) continue;
    const x = panel.x + d.x;
    const y = panel.y + d.y;
    const r = Math.max(30, Math.min(46, d.r * 0.82));
    const age = game.foundAt[d.id] !== undefined ? now - game.foundAt[d.id] : 9;
    const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.28 : 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pop, pop);
    // halo + double ring
    circle(ctx, 0, 0, r + 7, 'rgba(46,230,107,0.20)');
    ring(ctx, 0, 0, r, '#ffffff', 9);
    ring(ctx, 0, 0, r, '#17b856', 5.4);
    ring(ctx, 0, 0, r - 9, 'rgba(23,184,86,0.65)', 3);
    // check badge
    const bx = r * 0.74;
    const by = -r * 0.74;
    circle(ctx, bx, by, 15, '#ffffff');
    circle(ctx, bx, by, 12.4, '#17b856');
    ctx.beginPath();
    ctx.moveTo(bx - 6.4, by + 0.6);
    ctx.lineTo(bx - 1.8, by + 5.2);
    ctx.lineTo(bx + 7, by - 5.4);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }
}

function drawHintRing(ctx, game, panel, now) {
  if (!game.hintDiff || game.hintT <= 0) return;
  const d = game.hintDiff;
  const x = panel.x + d.x;
  const y = panel.y + d.y;
  const pulse = 1 + Math.sin(now * 7) * 0.13;
  const r = Math.max(44, d.r + 16) * pulse;
  const fade = clamp(game.hintT / 0.5, 0, 1);
  ctx.save();
  ctx.globalAlpha = fade;
  const glow = ctx.createRadialGradient(x, y, 6, x, y, r + 42);
  glow.addColorStop(0, 'rgba(255,213,79,0.42)');
  glow.addColorStop(0.65, 'rgba(255,197,61,0.16)');
  glow.addColorStop(1, 'rgba(255,197,61,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r + 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.setLineDash([14, 10]);
  ctx.lineDashOffset = -now * 46;
  ring(ctx, x, y, r, '#ffd43b', 6);
  ctx.setLineDash([]);
  ring(ctx, x, y, r - 10, 'rgba(255,255,255,0.9)', 3);
  // sparkle points around the ring
  for (let i = 0; i < 6; i++) {
    const a = now * 2.2 + (i * Math.PI) / 3;
    star(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, 8, '#ffe89a');
  }
  ctx.restore();
}

function drawWrongMarks(ctx, game, now) {
  for (const m of game.wrongMarks) {
    const age = now - m.at;
    const t = clamp(age / 0.85, 0, 1);
    const r = 16 + t * 26;
    ctx.save();
    ctx.globalAlpha = 1 - t;
    ring(ctx, m.x, m.y, r, PALETTE.bad, 5);
    const s = 13;
    line(ctx, m.x - s, m.y - s, m.x + s, m.y + s, '#ffffff', 9);
    line(ctx, m.x + s, m.y - s, m.x - s, m.y + s, '#ffffff', 9);
    line(ctx, m.x - s, m.y - s, m.x + s, m.y + s, PALETTE.bad, 5.4);
    line(ctx, m.x + s, m.y - s, m.x - s, m.y + s, PALETTE.bad, 5.4);
    ctx.restore();
  }
}

function drawParticles(ctx, game, now) {
  for (const p of game.particles) {
    const age = now - p.at;
    const t = clamp(age / p.life, 0, 1);
    const x = p.x + p.vx * age;
    const y = p.y + p.vy * age + 130 * age * age;
    ctx.save();
    ctx.globalAlpha = 1 - t;
    ctx.translate(x, y);
    ctx.rotate(p.rot + age * p.spin);
    star(ctx, 0, 0, p.size * (1 - t * 0.5), p.color);
    ctx.restore();
  }
}

function drawPops(ctx, game, now) {
  for (const p of game.pops) {
    const age = now - p.at;
    const t = clamp(age / 1.15, 0, 1);
    const y = p.y - t * 54;
    ctx.save();
    ctx.globalAlpha = t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;
    const scale = age < 0.18 ? 0.6 + (age / 0.18) * 0.55 : 1.15 - Math.min(0.15, (age - 0.18) * 0.2);
    ctx.translate(p.x, y);
    ctx.scale(scale, scale);
    textShadow(ctx, p.text, 0, 0, p.size || 30, p.color || '#ffd43b');
    ctx.restore();
  }
}

function drawHud(ctx, game, now) {
  const meta = SCENE_META[game.sceneIndex];
  const diffs = diffsFor(meta.id);
  const remain = diffs.length - game.found.size;
  // bar background
  ctx.fillStyle = grad(ctx, 0, 0, 0, 118, [[0, PALETTE.hudTop], [1, PALETTE.hudBottom]]);
  ctx.fillRect(0, 0, VIEW_W, 118);
  ctx.fillStyle = PALETTE.hudLine;
  ctx.fillRect(0, 114, VIEW_W, 4);
  // decorative bubbles in hud
  ctx.save();
  ctx.globalAlpha = 0.16;
  for (const [bx, by, br] of [[60, 96, 16], [392, 24, 12], [872, 96, 18], [1240, 22, 13], [700, 104, 10]]) {
    ring(ctx, bx, by, br, '#ffffff', 2.4);
  }
  ctx.restore();
  // left: title + scene + progress dots
  text(ctx, 'MIRROR REEF: TWIN ISLES', 24, 24, 19, PALETTE.gold, 'left', 900);
  text(ctx, meta.name, 24, 56, meta.name.length > 24 ? 25 : 29, '#ffffff', 'left', 900);
  for (let i = 0; i < 5; i++) {
    const dx = 34 + i * 30;
    circle(ctx, dx, 92, 10, i === game.sceneIndex ? meta.accent : 'rgba(255,255,255,0.28)');
    if (i < game.sceneIndex || (game.starsEarned[i] || 0) > 0) star(ctx, dx, 92, 6.4, '#ffd43b');
    else text(ctx, String(i + 1), dx, 93, 12, i === game.sceneIndex ? '#ffffff' : 'rgba(255,255,255,0.75)');
  }
  text(ctx, `Scene ${game.sceneIndex + 1} of 5`, 196, 92, 16, 'rgba(255,255,255,0.8)', 'left', 700);
  // centre: HUGE remain counter with pulse on find
  const pulseAge = now - game.counterPulseAt;
  const pulse = pulseAge < 0.45 ? 1 + Math.sin((pulseAge / 0.45) * Math.PI) * 0.16 : 1;
  roundRect(ctx, 446, 8, 388, 74, 18, 'rgba(255,255,255,0.10)');
  ctx.strokeStyle = 'rgba(255,197,61,0.75)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(446, 8, 388, 74, 18);
  ctx.stroke();
  ctx.save();
  ctx.translate(640, 46);
  ctx.scale(pulse, pulse);
  const counterText = remain === 0 ? 'ALL FOUND!' : `${remain} REMAIN`;
  textShadow(ctx, counterText, 0, 0, remain === 0 ? 44 : 56, remain <= 3 && remain > 0 ? '#ffd43b' : '#ffffff');
  ctx.restore();
  // found/total pips under counter
  const pipW = 26;
  const totalW = diffs.length * pipW;
  for (let i = 0; i < diffs.length; i++) {
    const px = 640 - totalW / 2 + i * pipW + pipW / 2;
    const got = i < game.found.size;
    circle(ctx, px, 98, 9, got ? '#2ee66b' : 'rgba(255,255,255,0.22)');
    if (got) {
      ctx.beginPath();
      ctx.moveTo(px - 4, 98);
      ctx.lineTo(px - 1, 101.6);
      ctx.lineTo(px + 4.6, 94.6);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  }
  text(ctx, `${game.found.size} of ${diffs.length} found`, 940, 102, 16, 'rgba(255,255,255,0.85)', 'center', 700);
  // right: timer clock + bar
  const low = game.timeLeft <= 30 && game.mode === 'play';
  const timerColor = low ? (Math.sin(now * 9) > 0 ? '#ff4757' : '#ffb3ba') : game.timeLeft <= 60 ? '#ffb84d' : '#ffffff';
  text(ctx, fmtTime(game.timeLeft), 940, 32, 40, timerColor, 'center', 900);
  text(ctx, 'TIME', 940, 60, 13, 'rgba(255,255,255,0.7)');
  const barX = 852;
  const barW = 176;
  roundRect(ctx, barX, 72, barW, 16, 8, 'rgba(255,255,255,0.22)');
  const frac = clamp(game.timeLeft / game.timeTotal, 0, 1);
  if (frac > 0) {
    roundRect(ctx, barX, 72, Math.max(16, barW * frac), 16, 8, low ? '#ff4757' : frac < 0.25 ? '#ffb84d' : '#2ee66b');
  }
  // score + streak
  text(ctx, 'SCORE', 1098, 22, 13, 'rgba(255,255,255,0.7)');
  text(ctx, String(game.score), 1098, 46, 30, '#ffd43b', 'center', 900);
  if (game.streak >= 2) {
    const fx = 1196;
    const fy = 40;
    // flame
    ctx.beginPath();
    ctx.moveTo(fx, fy - 20);
    ctx.bezierCurveTo(fx + 13, fy - 6, fx + 11, fy + 10, fx, fy + 14);
    ctx.bezierCurveTo(fx - 11, fy + 10, fx - 13, fy - 6, fx, fy - 20);
    ctx.fillStyle = '#ff922b';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx, fy - 8);
    ctx.bezierCurveTo(fx + 7, fy, fx + 6, fy + 9, fx, fy + 12);
    ctx.bezierCurveTo(fx - 6, fy + 9, fx - 7, fy, fx, fy - 8);
    ctx.fillStyle = '#ffd43b';
    ctx.fill();
    text(ctx, `x${game.streak}`, fx + 30, fy + 2, 24, '#ffb84d', 'left', 900);
  } else {
    text(ctx, 'streak', 1214, 24, 13, 'rgba(255,255,255,0.55)');
    text(ctx, 'x0', 1214, 46, 22, 'rgba(255,255,255,0.55)');
  }
  // buttons
  for (const b of HUD_BUTTONS) {
    if (b.id === 'hint') {
      drawButton(ctx, { ...b, label: `HINT  ${game.hints}` }, { size: 18, fill: game.hints > 0 ? '#ffd43b' : '#8a93a3' });
    } else if (b.id === 'pause') {
      drawButton(ctx, b, { size: 17, fill: '#dbeafe', stroke: '#7aa7cc', color: '#1d3a5f' });
    } else {
      drawButton(ctx, { ...b, label: game.muted ? 'MUTE' : 'SOUND' }, { size: 12.5, fill: '#dbeafe', stroke: '#7aa7cc', color: '#1d3a5f' });
    }
  }
}

function drawMagnifier(ctx, game) {
  if (!game.magnifier || !game.mouse.inside) return;
  const { x, y } = game.mouse;
  const panel = x >= PANEL_L.x && x <= PANEL_L.x + PANEL_W && y >= PANEL_L.y && y <= PANEL_L.y + PANEL_H
    ? PANEL_L
    : x >= PANEL_R.x && x <= PANEL_R.x + PANEL_W && y >= PANEL_R.y && y <= PANEL_R.y + PANEL_H
      ? PANEL_R
      : null;
  if (!panel) return;
  const twin = panel === PANEL_R;
  const lx = x - panel.x;
  const ly = y - panel.y;
  const R = 112;
  const zoom = 2.1;
  ctx.save();
  circle(ctx, x, y, R + 10, 'rgba(4,20,40,0.4)');
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(x, y);
  ctx.scale(zoom, zoom);
  ctx.translate(-lx, -ly);
  PAINTERS[SCENE_META[game.sceneIndex].id](ctx, twin);
  // found markers inside lens
  for (const d of diffsFor(SCENE_META[game.sceneIndex].id)) {
    if (!game.found.has(d.id)) continue;
    ring(ctx, d.x, d.y, Math.max(30, Math.min(46, d.r * 0.82)), '#17b856', 5);
  }
  ctx.restore();
  ring(ctx, x, y, R, '#ffffff', 7);
  ring(ctx, x, y, R, '#b97a06', 3);
  // handle
  line(ctx, x + R * 0.72, y + R * 0.72, x + R * 0.72 + 44, y + R * 0.72 + 44, '#8a5a2b', 17);
  line(ctx, x + R * 0.72, y + R * 0.72, x + R * 0.72 + 44, y + R * 0.72 + 44, '#c98d4b', 10);
  // centre dot
  circle(ctx, x, y, 4, 'rgba(255,71,87,0.9)');
}

function drawCrosshair(ctx, game) {
  if (!game.crosshair.active || game.mode !== 'play') return;
  const { x, y } = game.crosshair;
  ring(ctx, x, y, 22, '#ffffff', 6);
  ring(ctx, x, y, 22, '#ff4757', 3.4);
  line(ctx, x - 32, y, x - 14, y, '#ff4757', 4);
  line(ctx, x + 14, y, x + 32, y, '#ff4757', 4);
  line(ctx, x, y - 32, x, y - 14, '#ff4757', 4);
  line(ctx, x, y + 14, x, y + 32, '#ff4757', 4);
  circle(ctx, x, y, 3.4, '#ff4757');
}

function drawPlay(ctx, game, now) {
  // backdrop behind panels
  ctx.fillStyle = grad(ctx, 0, 118, 0, VIEW_H, [[0, '#0d2b4d'], [1, '#081c33']]);
  ctx.fillRect(0, 118, VIEW_W, VIEW_H - 118);
  const meta = SCENE_META[game.sceneIndex];
  drawPanel(ctx, game, PANEL_L, false, 'ORIGINAL', meta.accent);
  drawPanel(ctx, game, PANEL_R, true, 'TWIN', PALETTE.coral);
  // centre divider badge
  circle(ctx, 640, 410, 21, '#ffc53d');
  circle(ctx, 640, 410, 17, '#0d2b4d');
  text(ctx, 'VS', 640, 411, 15, '#ffd43b', 'center', 900);
  drawHintRing(ctx, game, PANEL_L, now);
  drawHintRing(ctx, game, PANEL_R, now);
  drawFoundMarkers(ctx, game, PANEL_L, now);
  drawFoundMarkers(ctx, game, PANEL_R, now);
  drawWrongMarks(ctx, game, now);
  drawParticles(ctx, game, now);
  drawPops(ctx, game, now);
  drawMagnifier(ctx, game);
  drawCrosshair(ctx, game);
  drawHud(ctx, game, now);
  // wrong-click edge pulse
  const edgeAge = now - game.edgePulseAt;
  if (edgeAge < 0.5) {
    ctx.save();
    ctx.globalAlpha = (1 - edgeAge / 0.5) * 0.75;
    ctx.strokeStyle = '#ff4757';
    ctx.lineWidth = 16;
    ctx.strokeRect(8, 8, VIEW_W - 16, VIEW_H - 16);
    ctx.restore();
  }
}

function drawMenu(ctx, game, now) {
  // expedition-map backdrop
  ctx.fillStyle = grad(ctx, 0, 0, 0, VIEW_H, [[0, '#0b2a52'], [0.55, '#0f4d6e'], [1, '#0a6e63']]);
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // bubbles + sparkles
  for (let i = 0; i < 40; i++) {
    const bx = (i * 173) % VIEW_W;
    const by = (i * 97 + Math.sin(now + i) * 6 + VIEW_H) % VIEW_H;
    ring(ctx, bx, by, 4 + (i % 5) * 3, 'rgba(255,255,255,0.22)', 2);
  }
  for (let i = 0; i < 26; i++) {
    star(ctx, (i * 211) % VIEW_W, (i * 61) % 170, 4.4, 'rgba(255,232,154,0.85)');
  }
  textShadow(ctx, 'MIRROR REEF', 640, 58, 64, '#ffffff');
  textShadow(ctx, 'T W I N   I S L E S', 640, 108, 34, '#ffd43b');
  text(ctx, 'Two near-identical scenes. Spot every planted difference before time runs out!', 640, 146, 20, 'rgba(255,255,255,0.92)', 'center', 700);
  // scene cards
  const cards = menuCards();
  cards.forEach((card, i) => {
    const meta = SCENE_META[i];
    const locked = i > game.unlocked;
    const hover = game.mouse.inside && game.mouse.x >= card.x && game.mouse.x <= card.x + card.w
      && game.mouse.y >= card.y && game.mouse.y <= card.y + card.h;
    const lift = hover && !locked ? -6 : 0;
    roundRect(ctx, card.x, card.y + lift + 8, card.w, card.h, 20, 'rgba(4,20,40,0.45)');
    roundRect(ctx, card.x, card.y + lift, card.w, card.h, 20, '#ffffff');
    // thumbnail painted by the real scene painter
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(card.x + 8, card.y + lift + 8, card.w - 16, 204, 14);
    ctx.clip();
    ctx.translate(card.x + 8, card.y + lift + 8);
    ctx.scale((card.w - 16) / PANEL_W, 204 / PANEL_H);
    PAINTERS[meta.id](ctx, false);
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(card.x + 8, card.y + lift + 8, card.w - 16, 204, 14);
    ctx.strokeStyle = meta.accent;
    ctx.lineWidth = 3.4;
    ctx.stroke();
    // number badge
    circle(ctx, card.x + 30, card.y + lift + 30, 19, meta.accent);
    text(ctx, String(i + 1), card.x + 30, card.y + lift + 31, 20, '#ffffff', 'center', 900);
    // name (wrap by words to two lines max)
    const words = meta.name.split(' ');
    let line1 = '';
    let line2 = '';
    for (const w of words) {
      if ((line1 + ' ' + w).trim().length <= 16) line1 = (line1 + ' ' + w).trim();
      else line2 = (line2 + ' ' + w).trim();
    }
    text(ctx, line1, card.x + card.w / 2, card.y + lift + 238, 21, '#10233b', 'center', 900);
    if (line2) text(ctx, line2, card.x + card.w / 2, card.y + lift + 264, 21, '#10233b', 'center', 900);
    text(ctx, meta.place, card.x + card.w / 2, card.y + lift + (line2 ? 292 : 270), 16, '#5a6b7a', 'center', 700);
    text(ctx, `${diffsFor(meta.id).length} differences · ${fmtTime(meta.seconds)}`, card.x + card.w / 2, card.y + lift + 322, 17, '#1d3a5f', 'center', 800);
    // stars earned
    for (let s = 0; s < 3; s++) {
      const earned = (game.starsEarned[i] || 0) > s;
      star(ctx, card.x + card.w / 2 - 34 + s * 34, card.y + lift + 356, 15, earned ? '#ffc53d' : '#d5dde6');
      if (earned) star(ctx, card.x + card.w / 2 - 34 + s * 34, card.y + lift + 356, 8, '#ffe29a');
    }
    if (locked) {
      roundRect(ctx, card.x, card.y + lift, card.w, card.h, 20, 'rgba(10,30,55,0.62)');
      // padlock
      const lx = card.x + card.w / 2;
      const ly = card.y + lift + 150;
      ctx.beginPath();
      ctx.arc(lx, ly - 14, 20, Math.PI, 0);
      ctx.strokeStyle = '#ffd43b';
      ctx.lineWidth = 9;
      ctx.stroke();
      roundRect(ctx, lx - 28, ly - 16, 56, 46, 10, '#ffd43b');
      circle(ctx, lx, ly + 4, 7, '#7a5200');
      roundRect(ctx, lx - 3.4, ly + 6, 6.8, 13, 3, '#7a5200');
      text(ctx, 'LOCKED', lx, card.y + lift + 322, 20, '#ffffff', 'center', 900);
      text(ctx, 'finish the scene before', lx, card.y + lift + 348, 15, 'rgba(255,255,255,0.85)', 'center', 700);
    }
  });
  // how-to strip
  roundRect(ctx, 36, 592, 1208, 104, 20, 'rgba(6,28,52,0.78)');
  ctx.strokeStyle = 'rgba(255,197,61,0.6)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(36, 592, 1208, 104, 20);
  ctx.stroke();
  const tips = [
    ['CLICK either panel', 'to mark a difference'],
    ['Wrong click', '-8 seconds, streak lost'],
    ['HINT (H)', 'spotlight ring, -150 pts'],
    ['ZOOM (hold Z)', 'magnifier follows mouse'],
    ['KEYS', 'arrows + Enter, P pause'],
  ];
  tips.forEach(([head, sub], i) => {
    const x = 156 + i * 242;
    text(ctx, head, x, 630, 19, '#ffd43b', 'center', 900);
    text(ctx, sub, x, 660, 16.5, 'rgba(255,255,255,0.9)', 'center', 700);
  });
  if (game.bestScore > 0) {
    text(ctx, `Best score: ${game.bestScore}`, 1244, 146, 17, '#ffd43b', 'right', 800);
  }
}

function drawStarsRow(ctx, cx, y, earned, now, big) {
  for (let i = 0; i < 3; i++) {
    const x = cx - 92 + i * 92;
    const r = big ? 44 : 30;
    const bounce = earned > i ? Math.abs(Math.sin(now * 3 + i)) * 5 : 0;
    star(ctx, x, y - bounce, r + 5, 'rgba(4,20,40,0.35)');
    star(ctx, x, y - bounce, r, earned > i ? '#ffc53d' : 'rgba(255,255,255,0.28)');
    if (earned > i) star(ctx, x, y - bounce, r * 0.55, '#ffe29a');
  }
}

function drawComplete(ctx, game, now) {
  drawPlay(ctx, game, now);
  ctx.fillStyle = 'rgba(5,22,44,0.58)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const meta = SCENE_META[game.sceneIndex];
  roundRect(ctx, 390, 128, 500, 540, 28, 'rgba(10,42,74,0.94)');
  ctx.strokeStyle = '#ffc53d';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(390, 128, 500, 540, 28);
  ctx.stroke();
  textShadow(ctx, 'SCENE COMPLETE!', 640, 182, 42, '#ffffff');
  text(ctx, meta.name, 640, 222, 22, '#ffd43b', 'center', 800);
  drawStarsRow(ctx, 640, 292, game.lastStars, now, true);
  const rows = [
    ['Differences found', `${diffsFor(meta.id).length} / ${diffsFor(meta.id).length}`],
    ['Time remaining', fmtTime(game.timeLeft)],
    ['Mistakes', String(game.mistakes)],
    ['Best streak', `x${game.bestStreak}`],
    ['Scene score', String(game.score)],
  ];
  rows.forEach(([k, v], i) => {
    const y = 362 + i * 34;
    text(ctx, k, 470, y, 20, 'rgba(255,255,255,0.85)', 'left', 700);
    text(ctx, v, 810, y, 21, '#ffffff', 'right', 900);
    if (i < rows.length - 1) line(ctx, 470, y + 17, 810, y + 17, 'rgba(255,255,255,0.16)', 2);
  });
  for (const b of overlayButtons(game)) {
    const primary = b.id === 'next';
    drawButton(ctx, b, primary
      ? { size: 22 }
      : { size: 18, fill: '#dbeafe', stroke: '#7aa7cc', color: '#1d3a5f' });
  }
}

function drawCampaign(ctx, game, now) {
  drawPlay(ctx, game, now);
  ctx.fillStyle = 'rgba(5,22,44,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  roundRect(ctx, 370, 110, 540, 560, 28, 'rgba(10,42,74,0.95)');
  ctx.strokeStyle = '#ffc53d';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(370, 110, 540, 560, 28);
  ctx.stroke();
  textShadow(ctx, 'EXPEDITION', 640, 172, 46, '#ffffff');
  textShadow(ctx, 'COMPLETE!', 640, 224, 46, '#ffd43b');
  const totalStars = game.starsEarned.reduce((a, b) => a + (b || 0), 0);
  drawStarsRow(ctx, 640, 306, Math.round(totalStars / 5), now, true);
  text(ctx, `${totalStars} of 15 stars across the Twin Isles`, 640, 372, 21, 'rgba(255,255,255,0.92)', 'center', 800);
  SCENE_META.forEach((meta, i) => {
    const y = 416 + i * 30;
    text(ctx, meta.name, 470, y, 18, 'rgba(255,255,255,0.88)', 'left', 700);
    for (let s = 0; s < 3; s++) {
      star(ctx, 752 + s * 30, y, 12, (game.starsEarned[i] || 0) > s ? '#ffc53d' : 'rgba(255,255,255,0.28)');
    }
  });
  for (const b of overlayButtons(game)) {
    drawButton(ctx, b, b.id === 'menu' ? { size: 21 } : { size: 18, fill: '#dbeafe', stroke: '#7aa7cc', color: '#1d3a5f' });
  }
}

function drawTimeUp(ctx, game, now) {
  drawPlay(ctx, game, now);
  ctx.fillStyle = 'rgba(40,8,18,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  roundRect(ctx, 420, 196, 440, 420, 28, 'rgba(52,16,30,0.95)');
  ctx.strokeStyle = '#ff6b81';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(420, 196, 440, 420, 28);
  ctx.stroke();
  textShadow(ctx, "TIME'S UP!", 640, 268, 48, '#ffffff');
  const remain = diffsFor(SCENE_META[game.sceneIndex].id).length - game.found.size;
  text(ctx, `${remain} difference${remain === 1 ? '' : 's'} still hiding`, 640, 322, 23, '#ffd43b', 'center', 800);
  text(ctx, `Score ${game.score} · Best streak x${game.bestStreak}`, 640, 362, 20, 'rgba(255,255,255,0.9)', 'center', 700);
  text(ctx, 'Tip: the magnifier (hold Z) reveals tiny swaps.', 640, 404, 17.5, 'rgba(255,255,255,0.8)', 'center', 700);
  text(ctx, 'Hints refill every 4 finds.', 640, 432, 17.5, 'rgba(255,255,255,0.8)', 'center', 700);
  for (const b of overlayButtons(game)) {
    drawButton(ctx, b, b.id === 'replay' ? { size: 21 } : { size: 18, fill: '#dbeafe', stroke: '#7aa7cc', color: '#1d3a5f' });
  }
}

function drawPause(ctx, game, now) {
  drawPlay(ctx, game, now);
  ctx.fillStyle = 'rgba(5,22,44,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  roundRect(ctx, 440, 210, 400, 380, 28, 'rgba(10,42,74,0.95)');
  ctx.strokeStyle = '#ffc53d';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(440, 210, 400, 380, 28);
  ctx.stroke();
  textShadow(ctx, 'PAUSED', 640, 282, 48, '#ffffff');
  text(ctx, SCENE_META[game.sceneIndex].name, 640, 330, 20, '#ffd43b', 'center', 800);
  for (const b of overlayButtons(game)) {
    drawButton(ctx, b, b.id === 'resume' ? { size: 21 } : { size: 18, fill: '#dbeafe', stroke: '#7aa7cc', color: '#1d3a5f' });
  }
}

function draw(ctx, game, now) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (game.mode === 'menu') drawMenu(ctx, game, now);
  else if (game.mode === 'complete') drawComplete(ctx, game, now);
  else if (game.mode === 'campaign') drawCampaign(ctx, game, now);
  else if (game.mode === 'timeup') drawTimeUp(ctx, game, now);
  else if (game.paused) drawPause(ctx, game, now);
  else drawPlay(ctx, game, now);
}

Object.assign(MR, { PAINTERS, HUD_BUTTONS, menuCards, overlayButtons, draw });
})(window.MR);
