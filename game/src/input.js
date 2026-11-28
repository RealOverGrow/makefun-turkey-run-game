// Keyboard and mouse, read as one-frame actions: the loop asks what the
// player pressed this frame and the input forgets it right after, so a
// held key never queues up three lane changes.
export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_UP = 'up';
export const ACTION_DOWN = 'down';
export const ACTION_JUMP = 'jump';
export const ACTION_RESTART = 'restart';

const KEY_ACTIONS = {
  Enter: ACTION_CONFIRM,
  ' ': ACTION_JUMP,
  ArrowUp: ACTION_UP,
  ArrowDown: ACTION_DOWN,
  KeyW: ACTION_UP,
  KeyS: ACTION_DOWN,
  KeyP: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
  KeyR: ACTION_RESTART,
};

export function createInput(canvas) {
  const pressed = new Set();
  const held = new Set();

  function onKeyDown(event) {
    const action = KEY_ACTIONS[event.code];
    if (action === undefined) return;
    event.preventDefault();
    if (!event.repeat) pressed.add(action);
    held.add(action);
  }
  function onKeyUp(event) {
    const action = KEY_ACTIONS[event.code];
    if (action !== undefined) held.delete(action);
  }
  function onClick(event) {
    // A click is a confirm on menus and a jump while running.
    pressed.add(ACTION_CONFIRM);
    pressed.add(ACTION_JUMP);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onClick);

  return {
    // The actions pressed since the last call, then forgotten.
    take() {
      const out = [...pressed];
      pressed.clear();
      return out;
    },
    isHeld(action) {
      return held.has(action);
    },
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onClick);
    },
  };
}
