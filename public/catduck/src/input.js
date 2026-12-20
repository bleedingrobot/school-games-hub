// Input: keyboard, mouse and touch (pointer events, several fingers at once; Games Hub added touch for iPads).
// Left flipper: Z or Left, or press the left half of the table. Right flipper: / or Right, or the right half.
// While the ball waits on the plunger, pressing anywhere charges it and letting go launches (Space does too).
// Enter starts a game from the menu.

export function attachInput(canvas, hooks) {
  const leftKeys = new Set(['KeyZ', 'ArrowLeft']);
  const rightKeys = new Set(['Slash', 'ArrowRight']);

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (leftKeys.has(e.code)) {
      e.preventDefault();
      hooks.onLeft(true);
    } else if (rightKeys.has(e.code)) {
      e.preventDefault();
      hooks.onRight(true);
    } else if (e.code === 'Space') {
      e.preventDefault();
      hooks.onSpaceDown();
    } else if (e.code === 'Enter') {
      hooks.onEnter();
    }
  });
  window.addEventListener('keyup', (e) => {
    if (leftKeys.has(e.code)) hooks.onLeft(false);
    else if (rightKeys.has(e.code)) hooks.onRight(false);
    else if (e.code === 'Space') hooks.onSpaceUp();
  });

  // Each finger (or the mouse) does one job from press to release: left, right or plunger.
  const fingers = new Map();
  const count = (job) => [...fingers.values()].filter((j) => j === job).length;
  function update(job) {
    if (job === 'left') hooks.onLeft(count('left') > 0);
    else if (job === 'right') hooks.onRight(count('right') > 0);
    else if (job === 'plunger' && count('plunger') === 0) hooks.onSpaceUp();
  }
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Older browsers: the window's pointerup still ends it.
    }
    let job;
    if (hooks.onPlunger()) {
      job = 'plunger';
      hooks.onSpaceDown();
    } else {
      const rect = canvas.getBoundingClientRect();
      job = e.clientX < rect.left + rect.width / 2 ? 'left' : 'right';
    }
    fingers.set(e.pointerId, job);
    update(job);
  });
  const lift = (e) => {
    const job = fingers.get(e.pointerId);
    if (!job) return;
    fingers.delete(e.pointerId);
    update(job);
  };
  window.addEventListener('pointerup', lift);
  window.addEventListener('pointercancel', lift);
  window.addEventListener('blur', () => {
    fingers.clear();
    hooks.onLeft(false);
    hooks.onRight(false);
    hooks.onSpaceUp();
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}
