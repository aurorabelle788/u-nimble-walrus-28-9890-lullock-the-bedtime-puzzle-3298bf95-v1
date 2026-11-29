// The sound of Lullock: a soft two-note hum that starts only when the player
// first touches the dial, and grows quieter as the scene grows darker, plus
// one gentle chime when the petals settle. Everything is made with the
// WebAudio API at the moment it is needed; no sound file is loaded.
const PAD_NOTES = [174.61, 261.63];
const CHIME_NOTES = [523.25, 659.25, 783.99];
const PAD_VOLUME = 0.045;
const CHIME_VOLUME = 0.12;

/** Build the sound keeper. Nothing sounds until `unlock()` runs on a gesture. */
export function createLullabyAudio() {
  return {
    context: null,
    padGain: null,
    padOscillators: [],
    unlocked: false,
    muted: false,
    quiet: 0,
  };
}

function ensureContext(audio) {
  if (audio.context) return audio.context;
  try {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return null;
    audio.context = new Ctor();
    const padGain = audio.context.createGain();
    padGain.gain.value = 0;
    padGain.connect(audio.context.destination);
    audio.padGain = padGain;
    audio.padOscillators = PAD_NOTES.map((frequency) => {
      const osc = audio.context.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = frequency;
      osc.detune.value = (frequency % 7) - 3;
      osc.connect(padGain);
      osc.start();
      return osc;
    });
    return audio.context;
  } catch {
    return null;
  }
}

/** Start the hum after a player gesture (browsers need one before sound). */
export function unlockAudio(audio) {
  const context = ensureContext(audio);
  if (!context) return;
  if (context.state === 'suspended') context.resume().catch(() => {});
  if (!audio.unlocked) {
    audio.unlocked = true;
    audio.padGain.gain.setTargetAtTime(audio.muted ? 0 : PAD_VOLUME, context.currentTime, 1.5);
  }
}

/** How quiet the hum should be: 0 is its full soft volume, 1 is silence. */
export function setQuiet(audio, quiet) {
  audio.quiet = Math.max(0, Math.min(1, quiet));
  if (!audio.context || !audio.padGain) return;
  const target = audio.muted || !audio.unlocked ? 0 : PAD_VOLUME * (1 - audio.quiet * 0.85);
  audio.padGain.gain.setTargetAtTime(target, audio.context.currentTime, 1.2);
}

/** The one chime: three soft notes that rise and fade, never a sting. */
export function playSettleChime(audio) {
  const context = ensureContext(audio);
  if (!context || audio.muted) return;
  if (context.state === 'suspended') context.resume().catch(() => {});
  CHIME_NOTES.forEach((frequency, index) => {
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    const start = context.currentTime + index * 0.35;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(CHIME_VOLUME * (1 - index * 0.2), start + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.2);
    osc.connect(gain);
    gain.connect(context.destination);
    osc.start(start);
    osc.stop(start + 2.4);
  });
}

/** Toggle the sound on and off; returns whether sound is now on. */
export function toggleMuted(audio) {
  audio.muted = !audio.muted;
  setQuiet(audio, audio.quiet);
  return !audio.muted;
}

/** Rest the hum when the tab is hidden, so nothing plays unseen. */
export function suspendAudio(audio) {
  if (audio.context && audio.context.state === 'running') {
    audio.context.suspend().catch(() => {});
  }
}
