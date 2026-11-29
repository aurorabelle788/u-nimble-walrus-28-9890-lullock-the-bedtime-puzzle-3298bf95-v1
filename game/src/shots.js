// The screenshot scenes behind ?shot=start|play|end. Each one sets the real
// dial to the state a player would actually be in at that moment of a session,
// so the frame is what the game really looks like and the same seed always
// gives the same frame.
import { BREATH_COUNT, TARGET_OFFSET } from './config.js';
import { resetPuzzle } from './puzzle.js';
import { SCREEN_BREATHE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * Stage `name` on a fresh dial and return the screen to draw and the breath
 * state to show with it (start, play or end; any other name is start).
 */
export function stageShot(name, puzzle) {
  resetPuzzle(puzzle);
  if (name === 'play') {
    // Almost there: the dial rests a breath short of its stars, the scene
    // already well dimmed, one petal glowing beside its star.
    puzzle.angle = TARGET_OFFSET - 0.1;
    puzzle.dim = 0.62;
    return {
      screen: SCREEN_PLAY,
      breath: { phase: 'in', size: 0.5, count: 1, total: BREATH_COUNT, done: false },
    };
  }
  if (name === 'end') {
    // The closing cue: the dial settled long ago, the scene at its darkest,
    // the breathing circle mid-breath on the second slow breath.
    puzzle.angle = TARGET_OFFSET;
    puzzle.settled = true;
    puzzle.breathing = true;
    puzzle.dim = 1;
    puzzle.breathsDone = 1;
    return {
      screen: SCREEN_BREATHE,
      breath: { phase: 'in', size: 0.75, count: 2, total: BREATH_COUNT, done: false },
    };
  }
  return {
    screen: SCREEN_TITLE,
    breath: { phase: 'in', size: 0.5, count: 1, total: BREATH_COUNT, done: false },
  };
}
