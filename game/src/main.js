// Lullock's boot: one canvas, one slow loop, and the modules that each
// do one job — puzzle, dimming, breathing, sound, hands, and paint.
// The loop clamps its step so a stalled frame never rushes the night.
import { createAudio } from './audio.js';
import { updateBreathing } from './breathing.js';
import { createDimming, updateDimming } from './dimming.js';
import { attachInput } from './input.js';
import { createPuzzle } from './puzzle.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const puzzle = createPuzzle();
const dimming = createDimming();
const audio = createAudio();

puzzle.onSettled = () => {
  audio.chime();
  announceSettled();
};
puzzle.onBreathing = () => {
  status.textContent = 'All three rings are resting. Breathe in, breathe out.';
};
puzzle.onDone = () => {
  status.textContent = 'The session is done. Sleep well.';
};
puzzle.onBegin = () => {
  audio.startHum();
};

function announceSettled() {
  const names = ['Dusk Ring', 'Dream Ring', 'Sleep Ring'];
  const settled = puzzle.rings.map((ring, i) => (ring.settled ? names[i] : null)).filter(Boolean);
  status.textContent = `${settled.join(', ')} resting. ${3 - settled.length} to go. The night grows darker.`;
}

// Screenshot moments (?shot=start|mid|dim|breathe) set the state at load.
const params = new URLSearchParams(window.location.search);
applyShot(puzzle, dimming, params.get('shot') ?? 'start');

attachInput(canvas, puzzle, () => audio.startHum());

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  const time = now / 1000;
  if (puzzle.phase === 'breathing') updateBreathing(puzzle, dt);
  // Settle glows ease in over a couple of seconds, like the dimming.
  for (const ring of puzzle.rings) {
    if (ring.settled && ring.settleGlow < 1) ring.settleGlow = Math.min(1, ring.settleGlow + dt * 0.5);
  }
  const dim = updateDimming(dimming, puzzle, dt);
  audio.setDim(dim);
  render(ctx, puzzle, dim, window.innerWidth, window.innerHeight, time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Keep the live region honest for players who cannot see the canvas.
window.__lullock = { puzzle, dimming };
