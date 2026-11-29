// Boot and the one loop: input is read every frame, the dial advances in fixed
// 1/60 s steps, and the renderer paints what is there. The session moves
// between three screens: title, play, and the breathing cue that closes it.
// There is no score, no timer and no fail state anywhere in the game.
//
// ?seed=N fixes the star field. ?shot=start|play|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BREATH_COUNT, BREATH_IN_SECONDS, BREATH_OUT_SECONDS, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  EVENT_BREATHE,
  EVENT_SETTLED,
  breathsComplete,
  createPuzzle,
  dimLevel,
  resetPuzzle,
  stepPuzzle,
} from './puzzle.js';
import {
  createLullabyAudio,
  playSettleChime,
  setQuiet,
  suspendAudio,
  toggleMuted,
  unlockAudio,
} from './audio.js';
import { ACTION_BEGIN, ACTION_MUTE, createInput } from './input.js';
import { createRenderer, SCREEN_BREATHE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const puzzle = createPuzzle();
const renderer = createRenderer(canvas, createRandom(seed));
const audio = createLullabyAudio();

function runShot(name) {
  const scene = stageShot(name, puzzle);
  renderer.resize();
  let painted = 0;
  function paint() {
    renderer.draw(puzzle, scene.screen, scene.breath, 2.4);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let breathPhase = 'in';
  let breathTime = 0;
  let breathDone = false;
  let soundOn = true;
  let accumulator = 0;
  let last = performance.now();

  // The breathing cue's slow shape, 0 (small) to 1 (full), for the renderer.
  function breathSize() {
    if (breathDone) return 0.15;
    const span = breathPhase === 'in' ? BREATH_IN_SECONDS : BREATH_OUT_SECONDS;
    const t = Math.min(1, breathTime / span);
    return breathPhase === 'in' ? t : 1 - t;
  }

  function breathState() {
    return {
      phase: breathPhase,
      size: breathSize(),
      count: Math.min(puzzle.breathsDone + 1, BREATH_COUNT),
      total: BREATH_COUNT,
      done: breathDone,
    };
  }

  function announce(message) {
    status.textContent = message;
  }

  function startSession() {
    resetPuzzle(puzzle);
    breathPhase = 'in';
    breathTime = 0;
    breathDone = false;
    screen = SCREEN_PLAY;
    announce('Playing. Turn the dial slowly until each petal meets its star.');
  }

  function beginBreathing() {
    screen = SCREEN_BREATHE;
    breathPhase = 'in';
    breathTime = 0;
    announce('The dial is settled. Breathe in…');
  }

  function stepBreath(dt) {
    if (breathDone) return;
    breathTime += dt;
    const span = breathPhase === 'in' ? BREATH_IN_SECONDS : BREATH_OUT_SECONDS;
    if (breathTime < span) return;
    breathTime = 0;
    if (breathPhase === 'in') {
      breathPhase = 'out';
      announce('Breathe out…');
    } else {
      puzzle.breathsDone += 1;
      if (breathsComplete(puzzle)) {
        breathDone = true;
        announce('Good night. Press Space or click to begin again, whenever you like.');
      } else {
        breathPhase = 'in';
        announce('Breathe in…');
      }
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      soundOn = toggleMuted(audio);
      announce(soundOn ? 'Sound on.' : 'Sound off.');
    }
    if (actions & ACTION_BEGIN) {
      unlockAudio(audio);
      if (screen === SCREEN_TITLE) startSession();
      else if (screen === SCREEN_BREATHE && breathDone) startSession();
    }
  }

  function step() {
    if (screen !== SCREEN_PLAY) return;
    const events = stepPuzzle(puzzle, STEP, input.direction());
    setQuiet(audio, dimLevel(puzzle));
    if (events & EVENT_SETTLED) {
      playSettleChime(audio);
      announce('Settled. Rest now — breathe with the circle.');
    } else if (events & EVENT_BREATHE) {
      beginBreathing();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    while (accumulator >= STEP) {
      if (screen === SCREEN_PLAY) step();
      else if (screen === SCREEN_BREATHE) stepBreath(STEP);
      accumulator -= STEP;
    }
    if (screen === SCREEN_BREATHE) {
      // The hum is at its quietest while the player breathes.
      setQuiet(audio, 1);
    }
    renderer.draw(puzzle, screen, breathState(), now / 1000);
  }

  window.addEventListener('resize', () => renderer.resize());
  renderer.resize();

  // Leaving the tab rests the hum rather than letting it play unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspendAudio(audio);
  });

  announce('Lullock. Press Space or click to begin, then turn the dial slowly.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
