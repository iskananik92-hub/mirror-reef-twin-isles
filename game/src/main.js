// Classic script (no modules) so the game also runs from file:// offline.
window.MR = window.MR || {};
(function (MR) {
'use strict';
const { VIEW_W, VIEW_H, PANEL_L, PANEL_R, SCENE_META, TIMING, diffsFor, hitTest, hitsFound, draw, attachInput, GameAudio } = MR;
// main.js — game state machine, main loop and deterministic screenshot modes.
// Modes: menu -> play -> complete -> (next scene | campaign), plus pause and
// time-up overlays. All transitions live here; render.js only draws, input.js
// only reports events, audio.js only makes noise.


const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const audio = new GameAudio();
const SHOT = new URLSearchParams(window.location.search).get('shot');
const SHOT_NOW = 100; // frozen clock for screenshots: no timing randomness

const store = {
  get(key, fallback) {
    try {
      const v = window.localStorage.getItem(`mirror-reef-${key}`);
      return v === null ? fallback : JSON.parse(v);
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(`mirror-reef-${key}`, JSON.stringify(value));
    } catch (e) { /* private mode: play on without saving */ }
  },
};

const game = {
  mode: 'menu',
  sceneIndex: 0,
  found: new Set(),
  foundAt: {},
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hints: 3,
  timeLeft: SCENE_META[0].seconds,
  timeTotal: SCENE_META[0].seconds,
  paused: false,
  muted: store.get('muted', false),
  particles: [],
  pops: [],
  wrongMarks: [],
  hintDiff: null,
  hintT: 0,
  counterPulseAt: -9,
  edgePulseAt: -9,
  mouse: { x: 640, y: 360, inside: false },
  crosshair: { x: 326, y: 410, active: false },
  magnifier: false,
  starsEarned: store.get('stars', [0, 0, 0, 0, 0]),
  unlocked: store.get('unlocked', 0),
  bestScore: store.get('best', 0),
  lastStars: 0,
  lastTickSecond: -1,
};
audio.setMuted(game.muted);

let nowSec = 0;

function saveProgress() {
  store.set('stars', game.starsEarned);
  store.set('unlocked', game.unlocked);
  store.set('best', game.bestScore);
  store.set('muted', game.muted);
}

function startScene(index) {
  game.sceneIndex = index;
  game.mode = 'play';
  game.paused = false;
  game.found = new Set();
  game.foundAt = {};
  game.score = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.mistakes = 0;
  game.hints = 3;
  game.timeTotal = SCENE_META[index].seconds;
  game.timeLeft = game.timeTotal;
  game.particles = [];
  game.pops = [];
  game.wrongMarks = [];
  game.hintDiff = null;
  game.hintT = 0;
  game.crosshair.active = false;
  game.lastTickSecond = -1;
}

function burst(panel, d) {
  const colors = ['#ffd43b', '#2ee66b', '#ffffff', '#ff8fab', '#4dd8ff'];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + (i % 5) * 0.31;
    const speed = 70 + (i % 6) * 26;
    game.particles.push({
      x: panel.x + d.x,
      y: panel.y + d.y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 60,
      at: nowSec,
      life: TIMING.particleLife,
      size: 6 + (i % 4) * 2.4,
      color: colors[i % colors.length],
      rot: a,
      spin: (i % 2 ? 1 : -1) * (3 + (i % 4)),
    });
  }
}

function completeScene() {
  const timeFrac = game.timeLeft / game.timeTotal;
  let stars = 1;
  if (timeFrac > 0.18 && game.mistakes <= 5) stars = 2;
  if (timeFrac > 0.38 && game.mistakes <= 2) stars = 3;
  game.lastStars = stars;
  game.starsEarned[game.sceneIndex] = Math.max(game.starsEarned[game.sceneIndex] || 0, stars);
  game.unlocked = Math.max(game.unlocked, Math.min(4, game.sceneIndex + 1));
  game.bestScore = Math.max(game.bestScore, game.score);
  saveProgress();
  game.mode = 'complete';
  audio.fanfare();
}

function onMark(lx, ly, screenX, screenY) {
  if (game.mode !== 'play' || game.paused) return;
  const sceneId = SCENE_META[game.sceneIndex].id;
  if (hitsFound(sceneId, game.found, lx, ly)) return; // re-clicking a marker is free
  const hit = hitTest(sceneId, game.found, lx, ly);
  if (hit) {
    game.found.add(hit.id);
    game.foundAt[hit.id] = nowSec;
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const gained = TIMING.baseFindScore + Math.min(game.streak - 1, TIMING.comboCap) * TIMING.comboStepScore;
    game.score += gained;
    if (game.found.size % 4 === 0) {
      game.hints += 1;
      game.pops.push({ x: 1098, y: 96, text: '+1 HINT', at: nowSec, color: '#7bf1a8', size: 24 });
    }
    if (game.hintDiff && game.hintDiff.id === hit.id) {
      game.hintDiff = null;
      game.hintT = 0;
    }
    burst(PANEL_L, hit);
    burst(PANEL_R, hit);
    game.pops.push({
      x: screenX,
      y: screenY - 44,
      text: `+${gained}${game.streak >= 2 ? `  x${game.streak}` : ''}`,
      at: nowSec,
      color: '#ffd43b',
      size: 32,
    });
    game.counterPulseAt = nowSec;
    audio.find(game.streak);
    if (game.found.size >= diffsFor(sceneId).length) {
      // small delay feel via fanfare + overlay; state flips immediately
      completeScene();
    }
  } else {
    game.mistakes += 1;
    game.streak = 0;
    game.timeLeft = Math.max(0, game.timeLeft - TIMING.wrongPenaltySeconds);
    game.wrongMarks.push({ x: screenX, y: screenY, at: nowSec });
    game.pops.push({
      x: screenX,
      y: screenY - 40,
      text: `-${TIMING.wrongPenaltySeconds}s`,
      at: nowSec,
      color: '#ff8fa3',
      size: 30,
    });
    game.edgePulseAt = nowSec;
    audio.wrong();
    if (game.timeLeft <= 0) {
      game.mode = 'timeup';
      audio.timeUp();
    }
  }
}

function useHint() {
  if (game.mode !== 'play' || game.paused || game.hints <= 0) return;
  const sceneId = SCENE_META[game.sceneIndex].id;
  const unfound = diffsFor(sceneId).filter((d) => !game.found.has(d.id));
  if (!unfound.length) return;
  game.hints -= 1;
  game.score = Math.max(0, game.score - TIMING.hintScoreCost);
  game.hintDiff = unfound[Math.floor(Math.random() * unfound.length)];
  game.hintT = TIMING.hintRingSeconds;
  audio.hint();
}

function onButton(id) {
  audio.click();
  if (id === 'hint') useHint();
  else if (id === 'pause') {
    if (game.mode === 'play') game.paused = true;
  } else if (id === 'resume') game.paused = false;
  else if (id === 'mute') {
    game.muted = !game.muted;
    audio.setMuted(game.muted);
    saveProgress();
  } else if (id === 'restart' || id === 'replay') {
    startScene(game.sceneIndex);
  } else if (id === 'menu') {
    game.mode = 'menu';
    game.paused = false;
  } else if (id === 'next') {
    if (game.sceneIndex >= 4) game.mode = 'campaign';
    else startScene(game.sceneIndex + 1);
  }
}

function onCard(index) {
  if (index <= game.unlocked) {
    audio.click();
    startScene(index);
  } else {
    audio.wrong();
  }
}

function onJumpScene(index) {
  if (index <= game.unlocked && index !== game.sceneIndex) startScene(index);
}

attachInput(canvas, game, {
  onMark,
  onButton,
  onCard,
  onJumpScene,
  onFirstInteraction: () => audio.ensure(),
});

// ---------------------------------------------------------- shot modes
// Frozen, flattering frames for the four dossier screenshots. No randomness,
// no reliance on frame timing: the clock is pinned and effects are pre-placed.

function shotSetup() {
  nowSec = SHOT_NOW;
  game.counterPulseAt = SHOT_NOW - 9;
  game.edgePulseAt = SHOT_NOW - 9;
  if (SHOT === 'play') {
    startScene(0);
    const diffs = diffsFor('reef');
    diffs.slice(0, 5).forEach((d) => {
      game.found.add(d.id);
      game.foundAt[d.id] = SHOT_NOW - 9;
    });
    game.score = 2480;
    game.streak = 4;
    game.bestStreak = 4;
    game.hints = 2;
    game.timeLeft = 151;
    game.hintDiff = diffs[6]; // anemone crown
    game.hintT = 2;
    const chest = diffs[2];
    burst(PANEL_R, chest);
    game.particles.forEach((p) => { p.at = SHOT_NOW - 0.32; });
    game.pops.push({
      x: PANEL_R.x + chest.x, y: PANEL_R.y + chest.y - 74,
      text: '+640  x4', at: SHOT_NOW - 0.3, color: '#ffd43b', size: 34,
    });
  } else if (SHOT === 'aurora') {
    startScene(4);
    const diffs = diffsFor('aurora');
    diffs.slice(0, 4).forEach((d) => {
      game.found.add(d.id);
      game.foundAt[d.id] = SHOT_NOW - 9;
    });
    game.score = 1960;
    game.streak = 2;
    game.bestStreak = 3;
    game.hints = 1;
    game.timeLeft = 24; // low-time amber/red pulsing state
    game.mistakes = 2;
  } else if (SHOT === 'menu') {
    game.mode = 'menu';
    game.starsEarned = [3, 2, 3, 1, 0];
    game.unlocked = 4;
    game.bestScore = 4120;
    game.mouse.inside = false;
  } else if (SHOT === 'complete') {
    startScene(1);
    const diffs = diffsFor('alpine');
    diffs.forEach((d) => {
      game.found.add(d.id);
      game.foundAt[d.id] = SHOT_NOW - 9;
    });
    game.score = 4380;
    game.streak = 9;
    game.bestStreak = 9;
    game.hints = 3;
    game.timeLeft = 132;
    game.mistakes = 1;
    game.lastStars = 3;
    game.starsEarned = [3, 3, 0, 0, 0];
    game.unlocked = 2;
    game.mode = 'complete';
  }
}

if (SHOT) shotSetup();

// ---------------------------------------------------------- main loop

let lastMs = performance.now();

function frame(ms) {
  const dt = Math.min(0.05, (ms - lastMs) / 1000);
  lastMs = ms;
  if (SHOT) {
    draw(ctx, game, SHOT_NOW);
    requestAnimationFrame(frame);
    return;
  }
  nowSec += dt;
  if (game.mode === 'play' && !game.paused) {
    game.timeLeft -= dt;
    if (game.hintT > 0) {
      game.hintT -= dt;
      if (game.hintT <= 0) game.hintDiff = null;
    }
    const whole = Math.ceil(game.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== game.lastTickSecond) {
      game.lastTickSecond = whole;
      audio.tick();
    }
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      game.mode = 'timeup';
      audio.timeUp();
    }
  }
  game.particles = game.particles.filter((p) => nowSec - p.at < p.life);
  game.pops = game.pops.filter((p) => nowSec - p.at < 1.2);
  game.wrongMarks = game.wrongMarks.filter((m) => nowSec - m.at < 0.9);
  draw(ctx, game, nowSec);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

})(window.MR);
