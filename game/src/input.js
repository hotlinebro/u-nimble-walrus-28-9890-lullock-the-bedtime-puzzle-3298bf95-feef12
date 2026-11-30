// Hands on the rings: slow mouse drags and gentle keyboard nudges.
// Nothing here hurries the player — a fast flick still turns a ring
// slowly, and the keys move it a degree at a time.
import { beginAgain, beginSession, nudgeSelectedRing, selectRing, turnRing } from './puzzle.js';

function pointerAngle(event, rect, cx, cy) {
  const x = event.clientX - rect.left - cx;
  const y = event.clientY - rect.top - cy;
  return (Math.atan2(y, x) * 180) / Math.PI + 90;
}

function pointerRadius(event, rect, cx, cy) {
  const x = event.clientX - rect.left - cx;
  const y = event.clientY - rect.top - cy;
  return Math.hypot(x, y);
}

export function attachInput(canvas, puzzle, onFirstGesture) {
  let dragging = false;
  let dragRing = -1;
  let lastAngle = 0;
  let gestured = false;

  const gesture = () => {
    if (!gestured) {
      gestured = true;
      onFirstGesture();
    }
  };

  const center = () => {
    const rect = canvas.getBoundingClientRect();
    return { rect, cx: rect.width / 2, cy: rect.height / 2 + 24 };
  };

  canvas.addEventListener('pointerdown', (event) => {
    gesture();
    beginSession(puzzle);
    const { rect, cx, cy } = center();
    const radius = pointerRadius(event, rect, cx, cy);
    // The ring nearest the pointer is the one the player means.
    let best = -1;
    let bestGap = Infinity;
    puzzle.rings.forEach((ring, index) => {
      if (ring.settled) return;
      const gap = Math.abs(radius - ring.radius);
      if (gap < bestGap) {
        bestGap = gap;
        best = index;
      }
    });
    if (best !== -1 && bestGap < 60) {
      dragging = true;
      dragRing = best;
      puzzle.selectedRing = best;
      lastAngle = pointerAngle(event, rect, cx, cy);
      canvas.classList.add('dragging');
      canvas.setPointerCapture(event.pointerId);
    }
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!dragging || dragRing === -1) return;
    const { rect, cx, cy } = center();
    const angle = pointerAngle(event, rect, cx, cy);
    let delta = angle - lastAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    lastAngle = angle;
    // puzzle.turnRing clamps the step, so a quick hand stays slow.
    turnRing(puzzle, dragRing, delta);
  });

  const endDrag = () => {
    dragging = false;
    dragRing = -1;
    canvas.classList.remove('dragging');
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    gesture();
    if (event.key === 'Enter' && puzzle.phase === 'title') beginSession(puzzle);
    if (puzzle.phase === 'done' && (event.key === 'r' || event.key === 'R')) beginAgain(puzzle);
    if (puzzle.phase !== 'play' && puzzle.phase !== 'title') return;
    if (event.key === 'ArrowLeft') {
      beginSession(puzzle);
      nudgeSelectedRing(puzzle, -1);
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      beginSession(puzzle);
      nudgeSelectedRing(puzzle, 1);
      event.preventDefault();
    } else if (event.key === '1' || event.key === '2' || event.key === '3') {
      selectRing(puzzle, Number(event.key) - 1);
    } else if (event.key === 'Tab') {
      const next = puzzle.rings.findIndex((ring, i) => i > puzzle.selectedRing && !ring.settled);
      selectRing(puzzle, next === -1 ? puzzle.rings.findIndex((ring) => !ring.settled) : next);
      event.preventDefault();
    }
  });
}
