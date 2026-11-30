// The puzzle itself: three rings, one firefly each, and the slow work of
// turning them home. No score, no timer, no fail state — a ring either
// rests on its star or it does not, and the night waits either way.
import {
  BREATH_COUNT,
  BREATH_IN_SECONDS,
  BREATH_OUT_SECONDS,
  DIM_AT_BREATHING,
  DIM_PER_SETTLED_RING,
  KEY_NUDGE_DEG,
  MAX_DRAG_DEG_PER_FRAME,
  RINGS,
  SETTLE_TOLERANCE_DEG,
} from './config.js';

// Smallest signed gap between two headings, in degrees.
export function angleGap(a, b) {
  let d = (a - b) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

export function createPuzzle() {
  return {
    phase: 'title', // title -> play -> breathing -> done
    rings: RINGS.map((ring) => ({
      ...ring,
      angleDeg: ring.startDeg,
      settled: false,
      settleGlow: 0, // 0..1, eases up after settling for a soft glow
    })),
    selectedRing: 0,
    settledCount: 0,
    breathsDone: 0,
    breathPhase: 'in', // in -> out, while phase is 'breathing'
    breathTime: 0,
    startedAt: null,
  };
}

// How far the night has dimmed: one step per settled ring, deepest at the
// breathing cue. dimming.js eases toward this target, never jumps to it.
export function dimTarget(puzzle) {
  if (puzzle.phase === 'breathing' || puzzle.phase === 'done') return DIM_AT_BREATHING;
  return puzzle.settledCount * DIM_PER_SETTLED_RING;
}

// Turn one ring by a small step. While the session is in its title the
// rings still turn — the player may fiddle before they begin.
export function turnRing(puzzle, index, deltaDeg) {
  const ring = puzzle.rings[index];
  if (!ring || ring.settled) return;
  const clamped = Math.max(-MAX_DRAG_DEG_PER_FRAME, Math.min(MAX_DRAG_DEG_PER_FRAME, deltaDeg));
  ring.angleDeg = (ring.angleDeg + clamped + 360) % 360;
  checkSettled(puzzle, index);
}

export function nudgeSelectedRing(puzzle, direction) {
  turnRing(puzzle, puzzle.selectedRing, direction * KEY_NUDGE_DEG);
}

export function selectRing(puzzle, index) {
  if (index >= 0 && index < puzzle.rings.length && !puzzle.rings[index].settled) {
    puzzle.selectedRing = index;
  }
}

export function selectNextUnsettledRing(puzzle) {
  const next = puzzle.rings.findIndex((ring) => !ring.settled);
  if (next !== -1) puzzle.selectedRing = next;
}

function checkSettled(puzzle, index) {
  const ring = puzzle.rings[index];
  if (ring.settled) return;
  if (Math.abs(angleGap(ring.angleDeg, ring.targetDeg)) <= SETTLE_TOLERANCE_DEG) {
    ring.angleDeg = ring.targetDeg;
    ring.settled = true;
    puzzle.settledCount += 1;
    puzzle.onSettled?.(index);
    if (puzzle.settledCount === puzzle.rings.length) {
      puzzle.phase = 'breathing';
      puzzle.breathPhase = 'in';
      puzzle.breathTime = 0;
      puzzle.onBreathing?.();
    } else {
      selectNextUnsettledRing(puzzle);
    }
  }
}

export function beginSession(puzzle) {
  if (puzzle.phase === 'title') {
    puzzle.phase = 'play';
    puzzle.startedAt = Date.now();
    puzzle.onBegin?.();
  }
}

export function beginAgain(puzzle) {
  const fresh = createPuzzle();
  Object.assign(puzzle, fresh, { phase: 'play', startedAt: Date.now() });
  puzzle.onBegin?.();
}

// Advance the breathing cue. Returns true when the last breath ends.
export function advanceBreathing(puzzle, dtSeconds) {
  if (puzzle.phase !== 'breathing') return false;
  puzzle.breathTime += dtSeconds;
  const phaseLength = puzzle.breathPhase === 'in' ? BREATH_IN_SECONDS : BREATH_OUT_SECONDS;
  if (puzzle.breathTime >= phaseLength) {
    puzzle.breathTime = 0;
    if (puzzle.breathPhase === 'in') {
      puzzle.breathPhase = 'out';
    } else {
      puzzle.breathPhase = 'in';
      puzzle.breathsDone += 1;
      if (puzzle.breathsDone >= BREATH_COUNT) {
        puzzle.phase = 'done';
        puzzle.onDone?.();
        return true;
      }
    }
  }
  return false;
}

// 0..1 through the current breath, for the circle's size.
export function breathProgress(puzzle) {
  const length = puzzle.breathPhase === 'in' ? BREATH_IN_SECONDS : BREATH_OUT_SECONDS;
  return Math.min(1, puzzle.breathTime / length);
}
