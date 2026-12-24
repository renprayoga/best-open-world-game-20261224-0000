// windSystem.js — the one system the whole valley answers to.
// The wind veers slowly through the day. A sail-cart is quick downwind and
// stubborn upwind, kite gates only open on a fair wind, wind-seeds collect
// where gusts drop them, and the shrine winch only turns while it favours you.
// On foot you ignore all of it — slower, but never becalmed. That trade-off is
// the game: read the dial, choose the road, or walk the fields.
'use strict';
const KWw = window.KW;

KWw.WIND_NAMES = ['North wind','North-east wind','East wind','South-east wind',
  'South wind','South-west wind','West wind','North-west wind'];

// Wind direction (radians, direction it blows TOWARD) as a slow function of
// the in-game clock, so a player can plan a crossing around it.
KWw.windAt = function (dayMinutes) {
  const t = dayMinutes / 60; // hours since dawn
  return Math.PI * 0.15 + Math.sin(t * 0.55) * 1.15 + t * 0.22;
};

KWw.windName = function (angle) {
  const deg = ((angle * 180 / Math.PI) % 360 + 360) % 360; // 0 = east, canvas-style
  const compass = (deg + 90) % 360;                          // 0 = north
  return KWw.WIND_NAMES[Math.round(compass / 45) % 8];
};

// How much the wind helps travel along `heading`: +1 dead astern, -1 head-on.
KWw.windFavour = function (heading, windAngle) {
  return Math.cos(heading - windAngle);
};

// Sail-cart speed multiplier: 2.1x running before the wind, 0.55x beating into it.
KWw.sailMultiplier = function (heading, windAngle) {
  const f = KWw.windFavour(heading, windAngle);
  return f >= 0 ? 1 + f * 1.1 : 1 + f * 0.45;
};

KWw.favourLabel = function (f) {
  if (f > 0.65) return 'FAIR WIND — full sail';
  if (f > 0.2)  return 'kind wind';
  if (f > -0.2) return 'crosswind';
  if (f > -0.65) return 'headwind — tack or walk';
  return 'DEAD HEADWIND — walk the fields';
};

// Day clock: dawn 06:00 to dusk 20:00. The Crown kite must fly before dusk.
KWw.clockLabel = function (dayMinutes) {
  const m = 360 + dayMinutes;
  const hh = String(Math.floor(m / 60) % 24).padStart(2, '0');
  const mm = String(Math.floor(m % 60)).padStart(2, '0');
  return hh + ':' + mm;
};

KWw.dayPhase = function (dayMinutes) {
  if (dayMinutes < 90) return 'dawn';
  if (dayMinutes < 480) return 'morning';
  if (dayMinutes < 660) return 'afternoon';
  if (dayMinutes < 800) return 'golden hour';
  return 'dusk';
};

// Warm overlay colour per phase — screenshots at golden hour sell the valley.
KWw.phaseTint = function (dayMinutes) {
  const p = KWw.dayPhase(dayMinutes);
  if (p === 'dawn') return 'rgba(255,180,120,0.10)';
  if (p === 'golden hour') return 'rgba(255,150,60,0.16)';
  if (p === 'dusk') return 'rgba(40,30,90,0.28)';
  return 'rgba(255,255,240,0.03)';
};
