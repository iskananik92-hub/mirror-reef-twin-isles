// Classic script (no modules) so the game also runs from file:// offline.
window.MR = window.MR || {};
(function (MR) {
'use strict';
const { VIEW_W, VIEW_H, PANEL_L, PANEL_R, PANEL_W, PANEL_H, clamp, HUD_BUTTONS, menuCards, overlayButtons } = MR;
// input.js — mouse, keyboard and magnifier wiring.
// Translates raw events into game callbacks (onMark, onButton, onCard, ...) so
// main.js owns every state transition and this file only knows geometry.


function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function panelAt(x, y) {
  if (inside(x, y, PANEL_L)) return { panel: PANEL_L, twin: false, lx: x - PANEL_L.x, ly: y - PANEL_L.y };
  if (inside(x, y, PANEL_R)) return { panel: PANEL_R, twin: true, lx: x - PANEL_R.x, ly: y - PANEL_R.y };
  return null;
}

function attachInput(canvas, game, actions) {
  canvas.addEventListener('pointermove', (event) => {
    const p = canvasPoint(canvas, event);
    game.mouse.x = p.x;
    game.mouse.y = p.y;
    game.mouse.inside = true;
    if (event.shiftKey) game.magnifier = true;
  });

  canvas.addEventListener('pointerleave', () => {
    game.mouse.inside = false;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = canvasPoint(canvas, event);
    game.mouse.x = p.x;
    game.mouse.y = p.y;
    game.mouse.inside = true;
    actions.onFirstInteraction();
    if (game.mode === 'menu') {
      for (const card of menuCards()) {
        if (inside(p.x, p.y, card)) {
          actions.onCard(card.index);
          return;
        }
      }
      return;
    }
    // overlay buttons first (pause / complete / campaign / time-up)
    for (const b of overlayButtons(game)) {
      if (inside(p.x, p.y, b)) {
        actions.onButton(b.id);
        return;
      }
    }
    if (game.mode !== 'play' || game.paused) return;
    for (const b of HUD_BUTTONS) {
      if (inside(p.x, p.y, b)) {
        actions.onButton(b.id);
        return;
      }
    }
    const hit = panelAt(p.x, p.y);
    if (hit) actions.onMark(hit.lx, hit.ly, p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    actions.onFirstInteraction();
    if (key === 'z' || key === 'shift') {
      game.magnifier = true;
      return;
    }
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
      event.preventDefault();
    }
    if (game.mode === 'menu') {
      if (key >= '1' && key <= '5') actions.onCard(Number(key) - 1);
      return;
    }
    if (key === 'escape') {
      actions.onButton(game.paused ? 'resume' : 'menu');
      return;
    }
    if (key === 'p') {
      actions.onButton(game.paused ? 'resume' : 'pause');
      return;
    }
    if (key === 'm') {
      actions.onButton('mute');
      return;
    }
    if (game.mode !== 'play' || game.paused) {
      if (key === 'enter' || key === ' ') {
        const buttons = overlayButtons(game);
        if (buttons.length) actions.onButton(buttons[0].id);
      }
      return;
    }
    if (key === 'h') actions.onButton('hint');
    else if (key === 'r') actions.onButton('restart');
    else if (key >= '1' && key <= '5') actions.onJumpScene(Number(key) - 1);
    else if (key === 'enter' || key === ' ') {
      const c = game.crosshair;
      const hit = panelAt(c.x, c.y);
      if (hit) actions.onMark(hit.lx, hit.ly, c.x, c.y);
    } else {
      const step = event.shiftKey ? 6 : 18;
      const c = game.crosshair;
      if (!c.active) {
        c.active = true;
        c.x = PANEL_L.x + PANEL_W / 2;
        c.y = PANEL_L.y + PANEL_H / 2;
      }
      if (key === 'arrowleft' || key === 'a') c.x -= step;
      else if (key === 'arrowright' || key === 'd') c.x += step;
      else if (key === 'arrowup' || key === 'w') c.y -= step;
      else if (key === 'arrowdown' || key === 's') c.y += step;
      else return;
      // keep the crosshair inside one of the two panels
      c.y = clamp(c.y, PANEL_L.y + 14, PANEL_L.y + PANEL_H - 14);
      if (c.x > PANEL_L.x + PANEL_W && c.x < PANEL_R.x) {
        c.x = key === 'arrowleft' || key === 'a' ? PANEL_L.x + PANEL_W - 14 : PANEL_R.x + 14;
      }
      c.x = clamp(c.x, PANEL_L.x + 14, PANEL_R.x + PANEL_W - 14);
    }
  });

  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'z' || key === 'shift') game.magnifier = false;
  });
}

Object.assign(MR, { panelAt, attachInput });
})(window.MR);
