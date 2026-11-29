// Lullock's constants: every number that sets the pace. Nothing here rushes:
// the dial turns slowly, the light fades slowly, and a breath lasts seconds.
export const TAU = Math.PI * 2;

/** The three petals sit 120 degrees apart, so the dial lines up every third of a turn. */
export const PETAL_COUNT = 3;
/** How far the dial must turn from its resting place to meet the stars (radians). */
export const TARGET_OFFSET = 0.66;
/** Within this angle of a target a petal settles (radians, about three degrees). */
export const SETTLE_WINDOW = 0.055;
/** The fastest the dial is ever allowed to turn (radians per second). */
export const MAX_TURN_SPEED = 0.35;
/** How quickly the dial eases toward the speed the player asks for. */
export const TURN_SMOOTHING = 5;
/** The angle over which the scene is fully bright; nearer than this, it dims. */
export const DIM_START_ERROR = 0.85;
/** How dark the overlay gets at full dim (0 to 1). */
export const DIM_MAX = 0.62;
/** How fast the dimming follows the dial (per second): slow, but it keeps up. */
export const DIM_RATE = 0.8;
/** Seconds of soft glow after the dial settles before the breathing cue begins. */
export const SETTLE_PAUSE_SECONDS = 1.6;
/** A breath in lasts this long (seconds), a breath out a little longer. */
export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 6;
/** How many slow breaths close the session. */
export const BREATH_COUNT = 3;
/** Fixed-step size for the world (seconds). */
export const STEP = 1 / 60;

/** The palette stays low-contrast and warm-dark, readable even at full dim. */
export const PALETTE = {
  skyTop: '#1c2344',
  skyBottom: '#33395e',
  star: '#e9e4d2',
  moon: '#f2e7c9',
  moonShade: '#d9cba4',
  petal: '#e6d49a',
  petalGlow: '#f7ecc2',
  target: '#b9c4e8',
  ring: '#8d97c4',
  text: '#efe9d6',
  textSoft: '#b9bdd4',
  breathe: '#cdd6f2',
};
