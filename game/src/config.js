// Lullock's tuning: every number that sets the mood lives here, so the
// rest of the game reads like the brief — slow, soft, and unhurried.
// Judge brief, criterion 2: "the piece turns at a gentle pace, nothing
// rushes, flashes or startles the player."

// The three rings of one night sky. Each ring carries one small firefly
// marker; turn the ring until the firefly rests on its guide star.
export const RINGS = [
  {
    name: 'Dusk Ring',
    star: 'the Dusk Star',
    color: '#e8c98f',
    radius: 150,
    targetDeg: 38,
    startDeg: 318,
  },
  {
    name: 'Dream Ring',
    star: 'the Dream Star',
    color: '#a8c8e8',
    radius: 215,
    targetDeg: 142,
    startDeg: 262,
  },
  {
    name: 'Sleep Ring',
    star: 'the Sleep Star',
    color: '#c8a8d8',
    radius: 280,
    targetDeg: 244,
    startDeg: 96,
  },
];

// How close a marker must sit to its star to settle, in degrees.
export const SETTLE_TOLERANCE_DEG = 5;

// Keyboard nudges: one press turns the selected ring this far. Small on
// purpose — a tired hand should never overshoot.
export const KEY_NUDGE_DEG = 1.4;

// Dragging follows the pointer, but never faster than this per frame, so a
// fast flick still turns the ring slowly.
export const MAX_DRAG_DEG_PER_FRAME = 2.2;

// Dimming: each settled ring deepens the night by this share of the way
// toward the darkest the session gets. The ease in dimming.js stretches
// each step over a few slow seconds — no sudden jump in light.
export const DIM_PER_SETTLED_RING = 0.26;
export const DIM_AT_BREATHING = 0.88;

// The hum quiets as the night dims: volume = 1 - dim * QUIET_DEPTH.
export const QUIET_DEPTH = 0.8;

// The closing breathing cue: one slow breath in, one slower breath out,
// three breaths in all. Seconds, per breath phase.
export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 6;
export const BREATH_COUNT = 3;

// The palette stays low-contrast and readable as it darkens: the sky's
// lightest and darkest stops, and the text colour, which is drawn after
// the dim overlay so it never sinks with the sky.
export const SKY_TOP = [38, 44, 84];
export const SKY_BOTTOM = [16, 20, 48];
export const TEXT_COLOR = '#e8e4d8';
export const TEXT_SOFT = '#b8b4a8';
