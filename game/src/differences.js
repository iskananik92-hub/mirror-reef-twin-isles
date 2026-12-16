// Classic script (no modules) so the game also runs from file:// offline.
window.MR = window.MR || {};
(function (MR) {
'use strict';
// differences.js — the planted-difference catalogue for every scene, plus hit testing.
// Coordinates are panel-local (608 x 572). Each painter reads the same ids: when it
// paints the TWIN panel it applies the change named here at (x, y); the ORIGINAL
// panel paints the untouched object. `kind` documents the trick being played so the
// hunt mixes colour swaps, missing items, pattern changes, signs and size changes
// instead of repeating one gimmick. Later scenes use smaller radii and subtler kinds.

const DIFFERENCES = {
  reef: [
    { id: 'turtle-shell', x: 302, y: 208, r: 56, kind: 'pattern', label: 'Turtle shell spots' },
    { id: 'clownfish-colour', x: 152, y: 134, r: 34, kind: 'colour', label: 'Lead clownfish' },
    { id: 'chest-lid', x: 472, y: 466, r: 50, kind: 'colour', label: 'Treasure chest lid' },
    { id: 'anchor-fluke', x: 104, y: 462, r: 46, kind: 'missing', label: 'Anchor fluke' },
    { id: 'starfish-colour', x: 252, y: 506, r: 34, kind: 'colour', label: 'Starfish' },
    { id: 'bubble-count', x: 522, y: 176, r: 40, kind: 'count', label: 'Bubble column' },
    { id: 'anemone-colour', x: 402, y: 384, r: 42, kind: 'colour', label: 'Anemone crown' },
    { id: 'seahorse-flip', x: 548, y: 332, r: 36, kind: 'flipped', label: 'Seahorse facing' },
  ],
  alpine: [
    { id: 'clock-hands', x: 472, y: 178, r: 44, kind: 'sign', label: 'Clock tower time' },
    { id: 'gondola-colour', x: 252, y: 148, r: 42, kind: 'colour', label: 'Middle gondola' },
    { id: 'chalet-window', x: 150, y: 362, r: 36, kind: 'lit', label: 'Chalet window light' },
    { id: 'smoke-curls', x: 332, y: 292, r: 38, kind: 'count', label: 'Chimney smoke' },
    { id: 'skier-jacket', x: 432, y: 468, r: 38, kind: 'colour', label: 'Skier jacket' },
    { id: 'pine-star', x: 88, y: 292, r: 34, kind: 'missing', label: 'Pine-top star' },
    { id: 'piste-sign', x: 522, y: 422, r: 34, kind: 'sign', label: 'Piste number sign' },
    { id: 'snowman-scarf', x: 212, y: 486, r: 40, kind: 'pattern', label: 'Snowman scarf' },
    { id: 'roof-flag', x: 352, y: 252, r: 34, kind: 'flipped', label: 'Roof flag direction' },
  ],
  desert: [
    { id: 'dome-stripe', x: 302, y: 188, r: 54, kind: 'pattern', label: 'Observatory dome stripe' },
    { id: 'telescope-tube', x: 394, y: 252, r: 44, kind: 'size', label: 'Telescope length' },
    { id: 'balloon-stripes', x: 502, y: 112, r: 48, kind: 'pattern', label: 'Balloon stripes' },
    { id: 'camel-saddle', x: 162, y: 428, r: 44, kind: 'colour', label: 'Lead camel saddle' },
    { id: 'palm-coconuts', x: 92, y: 330, r: 42, kind: 'count', label: 'Palm coconuts' },
    { id: 'cactus-flower', x: 522, y: 458, r: 34, kind: 'missing', label: 'Cactus flower' },
    { id: 'dune-sign', x: 252, y: 502, r: 34, kind: 'sign', label: 'Oasis sign number' },
    { id: 'tent-lantern', x: 432, y: 428, r: 36, kind: 'lit', label: 'Tent lantern' },
    { id: 'dune-flag', x: 72, y: 196, r: 34, kind: 'missing', label: 'Dune marker flag' },
    { id: 'moon-flip', x: 92, y: 88, r: 38, kind: 'flipped', label: 'Crescent moon facing' },
  ],
  rainforest: [
    { id: 'toucan-beak', x: 152, y: 168, r: 42, kind: 'colour', label: 'Toucan beak' },
    { id: 'treehouse-window', x: 472, y: 202, r: 40, kind: 'lit', label: 'Treehouse window' },
    { id: 'falls-rainbow', x: 322, y: 330, r: 46, kind: 'missing', label: 'Waterfall rainbow' },
    { id: 'butterfly-wings', x: 242, y: 258, r: 34, kind: 'pattern', label: 'Butterfly wings' },
    { id: 'monkey-banana', x: 522, y: 360, r: 40, kind: 'missing', label: 'Monkey banana' },
    { id: 'bridge-plank', x: 302, y: 432, r: 42, kind: 'colour', label: 'Bridge plank' },
    { id: 'leaf-holes', x: 92, y: 432, r: 42, kind: 'count', label: 'Giant leaf holes' },
    { id: 'frog-colour', x: 432, y: 502, r: 34, kind: 'colour', label: 'Tree frog' },
    { id: 'parrot-added', x: 382, y: 138, r: 36, kind: 'added', label: 'Extra parrot' },
    { id: 'orchid-count', x: 182, y: 502, r: 36, kind: 'count', label: 'Orchid blooms' },
    { id: 'trail-arrow', x: 542, y: 482, r: 34, kind: 'flipped', label: 'Trail arrow direction' },
  ],
  aurora: [
    { id: 'lighthouse-lamp', x: 502, y: 208, r: 52, kind: 'lit', label: 'Lighthouse lamp' },
    { id: 'boat-sail', x: 182, y: 418, r: 46, kind: 'colour', label: 'Fishing boat sail' },
    { id: 'penguin-scarf', x: 322, y: 488, r: 38, kind: 'colour', label: 'Penguin scarf' },
    { id: 'igloo-window', x: 92, y: 478, r: 42, kind: 'lit', label: 'Igloo window' },
    { id: 'aurora-band', x: 302, y: 92, r: 62, kind: 'colour', label: 'Aurora ribbon band' },
    { id: 'sled-dogs', x: 432, y: 502, r: 42, kind: 'count', label: 'Sled dog team' },
    { id: 'berg-penguin', x: 122, y: 298, r: 44, kind: 'missing', label: 'Iceberg penguin' },
    { id: 'cabin-window', x: 382, y: 340, r: 34, kind: 'lit', label: 'Harbor cabin window' },
    { id: 'harbor-flag', x: 548, y: 122, r: 32, kind: 'flipped', label: 'Harbor flag direction' },
    { id: 'shooting-star', x: 162, y: 102, r: 40, kind: 'missing', label: 'Shooting star' },
    { id: 'buoy-colour', x: 262, y: 380, r: 34, kind: 'colour', label: 'Harbor buoy' },
    { id: 'seal-added', x: 522, y: 430, r: 38, kind: 'added', label: 'Extra seal' },
    { id: 'moon-phase', x: 72, y: 80, r: 38, kind: 'pattern', label: 'Moon phase' },
  ],
};

function diffsFor(sceneId) {
  return DIFFERENCES[sceneId] || [];
}

function diffCount(sceneId) {
  return diffsFor(sceneId).length;
}

// Nearest unfound difference within its radius of a panel-local point, or null.
// A small forgiveness margin keeps near-misses on tiny late-game diffs feeling fair.
function hitTest(sceneId, foundIds, px, py) {
  let best = null;
  let bestDist = Infinity;
  for (const d of diffsFor(sceneId)) {
    if (foundIds.has(d.id)) continue;
    const dx = px - d.x;
    const dy = py - d.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= d.r + 6 && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  return best;
}

// True when the point lands on an already-found difference (so re-clicking a
// marked spot is a gentle no-op rather than a wrong-click penalty).
function hitsFound(sceneId, foundIds, px, py) {
  for (const d of diffsFor(sceneId)) {
    if (!foundIds.has(d.id)) continue;
    if (Math.hypot(px - d.x, py - d.y) <= d.r + 6) return d;
  }
  return null;
}

Object.assign(MR, { DIFFERENCES, diffsFor, diffCount, hitTest, hitsFound });
})(window.MR);
