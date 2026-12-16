// Classic script (no modules) so the game also runs from file:// offline.
window.MR = window.MR || {};
(function (MR) {
'use strict';
// random.js — deterministic seeded RNG so both panels paint identical clutter.
// A mulberry32 generator: tiny, fast, and stable across browsers, which matters
// because the ORIGINAL and TWIN panels must differ ONLY at planted differences.

function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rngRange(rng, lo, hi) {
  return lo + rng() * (hi - lo);
}

function rngInt(rng, lo, hi) {
  return Math.floor(rngRange(rng, lo, hi + 1));
}

function rngPick(rng, arr) {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

// Stable per-scene seeds: re-rolling a seed reshuffles that scene's clutter.
const SCENE_SEEDS = {
  reef: 1103515245,
  alpine: 224466889,
  desert: 987654321,
  rainforest: 555012345,
  aurora: 135792468,
};

Object.assign(MR, { makeRng, rngRange, rngInt, rngPick, SCENE_SEEDS });
})(window.MR);
