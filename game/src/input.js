// The player's hand: drag the dial sideways, or hold an arrow key, and the
// dial follows at its own gentle pace. A click or Space begins the session
// and, at the very end, begins it again. Nothing here is quick.
export const ACTION_BEGIN = 1;
export const ACTION_MUTE = 2;

/** Watch the canvas and keys; returns the live turn (-1, 0 or 1) and actions. */
export function createInput(canvas) {
  let turn = 0;
  let keyTurn = 0;
  let dragTurn = 0;
  let actions = 0;
  let lastX = 0;
  let dragging = false;

  function onKeyDown(event) {
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
      keyTurn = -1;
      event.preventDefault();
    } else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
      keyTurn = 1;
      event.preventDefault();
    } else if (event.key === ' ' || event.key === 'Enter') {
      actions |= ACTION_BEGIN;
      event.preventDefault();
    } else if (event.key === 'm' || event.key === 'M') {
      actions |= ACTION_MUTE;
    }
  }

  function onKeyUp(event) {
    if ((event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') && keyTurn === -1) keyTurn = 0;
    if ((event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') && keyTurn === 1) keyTurn = 0;
  }

  function onPointerDown(event) {
    dragging = true;
    lastX = event.clientX;
    canvas.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event) {
    if (!dragging) return;
    const dx = event.clientX - lastX;
    lastX = event.clientX;
    dragTurn = Math.max(-1, Math.min(1, dx * 0.06));
  }

  function onPointerUp() {
    dragging = false;
    dragTurn = 0;
  }

  function onPointerCancel() {
    dragging = false;
    dragTurn = 0;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerCancel);
  canvas.addEventListener('click', () => {
    actions |= ACTION_BEGIN;
  });

  return {
    /** The turn the player is asking for right now, -1 (left) to 1 (right). */
    direction() {
      turn = keyTurn !== 0 ? keyTurn : dragTurn;
      return turn;
    },
    /** Actions since the last call, as a bitmask; the call clears them. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
