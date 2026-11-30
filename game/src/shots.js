// Fixed moments of one session, for the screenshots the maker takes:
// the puzzle near its start, the scene dimmed further on, and the
// closing breathing cue. ?shot=start|mid|dim|breathe sets the state the
// moment the page loads, so a screenshot is a real render of the app's
// own code at that moment — never staged or edited afterwards.
import { DIM_PER_SETTLED_RING } from './config.js';

function settleRing(puzzle, index) {
  const ring = puzzle.rings[index];
  ring.angleDeg = ring.targetDeg;
  ring.settled = true;
  ring.settleGlow = 1;
  puzzle.settledCount += 1;
}

export function applyShot(puzzle, dimming, name) {
  if (name === 'mid') {
    puzzle.phase = 'play';
    puzzle.startedAt = Date.now();
    settleRing(puzzle, 0);
    puzzle.rings[1].angleDeg = puzzle.rings[1].targetDeg - 26;
    puzzle.selectedRing = 1;
    dimming.level = DIM_PER_SETTLED_RING;
  } else if (name === 'dim') {
    puzzle.phase = 'play';
    puzzle.startedAt = Date.now();
    settleRing(puzzle, 0);
    settleRing(puzzle, 1);
    puzzle.rings[2].angleDeg = puzzle.rings[2].targetDeg - 14;
    puzzle.selectedRing = 2;
    dimming.level = DIM_PER_SETTLED_RING * 2;
  } else if (name === 'breathe') {
    puzzle.phase = 'breathing';
    puzzle.startedAt = Date.now();
    settleRing(puzzle, 0);
    settleRing(puzzle, 1);
    settleRing(puzzle, 2);
    puzzle.breathPhase = 'in';
    puzzle.breathTime = 1.6;
    puzzle.breathsDone = 0;
    dimming.level = 0.82;
  }
  // 'start' (and anything else) leaves the opening as the player finds
  // it: bright, nothing settled, the rings waiting to be turned.
}

export const SHOT_NAMES = ['start', 'mid', 'dim', 'breathe'];
