// The moon dial: the one puzzle of a Lullock session. A ring with three petals
// turns slowly under the player's hand. Three stars wait on a fixed track; when
// the dial has turned far enough that every petal rests beside its star, the
// dial settles, the light has already been fading as it neared, and the session
// is ready for its breathing cue. There is nothing to win and nothing to lose.
import {
  BREATH_COUNT,
  DIM_MAX,
  DIM_RATE,
  DIM_START_ERROR,
  MAX_TURN_SPEED,
  PETAL_COUNT,
  SETTLE_PAUSE_SECONDS,
  SETTLE_WINDOW,
  TARGET_OFFSET,
  TAU,
  TURN_SMOOTHING,
} from './config.js';

export const EVENT_SETTLED = 1;
export const EVENT_BREATHE = 2;

/** The smallest angle between two directions on a circle. */
function angleDistance(a, b) {
  const d = (a - b) % TAU;
  return Math.abs(d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d);
}

/** How far the dial still has to turn before every petal meets its star. */
export function alignmentError(angle) {
  const remainder = ((angle - TARGET_OFFSET) % (TAU / PETAL_COUNT) + TAU) % (TAU / PETAL_COUNT);
  return Math.min(remainder, TAU / PETAL_COUNT - remainder);
}

/** Build a fresh dial: resting at zero, bright, unturned, unsettled. */
export function createPuzzle() {
  return {
    angle: 0,
    velocity: 0,
    dim: 0,
    settled: false,
    settleGlow: 0,
    settlePause: 0,
    breathsDone: 0,
    breathing: false,
    time: 0,
  };
}

/** Reset the dial for a new session. */
export function resetPuzzle(puzzle) {
  puzzle.angle = 0;
  puzzle.velocity = 0;
  puzzle.dim = 0;
  puzzle.settled = false;
  puzzle.settleGlow = 0;
  puzzle.settlePause = 0;
  puzzle.breathsDone = 0;
  puzzle.breathing = false;
  puzzle.time = 0;
}

/**
 * Advance the dial one step. `turn` is -1, 0 or 1 from the player's hand.
 * Returns EVENT_SETTLED the moment the petals rest, EVENT_BREATHE when the
 * pause after settling has run out, otherwise 0.
 */
export function stepPuzzle(puzzle, dt, turn) {
  puzzle.time += dt;
  if (puzzle.breathing) {
    puzzle.dim += (1 - puzzle.dim) * Math.min(1, DIM_RATE * dt);
    return 0;
  }
  const wanted = turn * MAX_TURN_SPEED;
  puzzle.velocity += (wanted - puzzle.velocity) * Math.min(1, TURN_SMOOTHING * dt);
  puzzle.angle += puzzle.velocity * dt;

  const error = alignmentError(puzzle.angle);
  if (!puzzle.settled && error <= SETTLE_WINDOW) {
    puzzle.settled = true;
    puzzle.velocity = 0;
    puzzle.settlePause = SETTLE_PAUSE_SECONDS;
    puzzle.settleGlow = 1;
    return EVENT_SETTLED;
  }
  if (puzzle.settled) {
    puzzle.settleGlow = Math.max(0, puzzle.settleGlow - dt * 0.4);
    puzzle.settlePause -= dt;
    if (puzzle.settlePause <= 0) {
      puzzle.breathing = true;
      return EVENT_BREATHE;
    }
  }
  const closeness = 1 - Math.min(1, error / DIM_START_ERROR);
  const dimTarget = puzzle.settled ? 1 : closeness * 0.85;
  puzzle.dim += (dimTarget - puzzle.dim) * Math.min(1, DIM_RATE * dt);
  return 0;
}

/** The dim level the renderer and the sound use, 0 (bright) to 1 (darkest). */
export function dimLevel(puzzle) {
  return puzzle.dim;
}

/** The overlay darkness (0 to DIM_MAX) for the current dim level. */
export function overlayDarkness(puzzle) {
  return puzzle.dim * DIM_MAX;
}

/** The petal angles on the dial, in radians, for the renderer. */
export function petalAngles() {
  const angles = [];
  for (let i = 0; i < PETAL_COUNT; i += 1) angles.push((i * TAU) / PETAL_COUNT);
  return angles;
}

/** The star angles on the fixed track, in radians, for the renderer. */
export function targetAngles() {
  return petalAngles().map((a) => a + TARGET_OFFSET);
}

/** True once all three breaths of the closing cue are done. */
export function breathsComplete(puzzle) {
  return puzzle.breathsDone >= BREATH_COUNT;
}
