// Keyboard and touch input merged into one simple state object.
export class Input {
  constructor() {
    this.left = false;
    this.right = false;
    this.jumpHeld = false;
    this.jumpPressed = false; // true for one frame after a press
    this.actionPressed = false;
    this.pausePressed = false;
    this.keys = new Set();
    this.touchState = { left: false, right: false, jump: false, action: false };

    window.addEventListener('keydown', (e) => this.onKey(e, true));
    window.addEventListener('keyup', (e) => this.onKey(e, false));
    window.addEventListener('blur', () => this.reset());
  }

  onKey(e, down) {
    const k = e.code;
    const gameKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyE', 'ShiftLeft', 'ShiftRight'];
    if (gameKeys.includes(k) && document.body.dataset.state === 'playing') e.preventDefault();
    if (down) {
      if (!this.keys.has(k)) {
        if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW') this.jumpPressed = true;
        if (k === 'KeyE' || k === 'ShiftLeft' || k === 'ShiftRight') this.actionPressed = true;
        if (k === 'Escape' || k === 'KeyP') this.pausePressed = true;
      }
      this.keys.add(k);
    } else {
      this.keys.delete(k);
    }
  }

  bindTouch(root) {
    const buttons = root.querySelectorAll('[data-touch]');
    buttons.forEach((btn) => {
      const name = btn.dataset.touch;
      const press = (e) => {
        e.preventDefault();
        try {
          btn.setPointerCapture(e.pointerId);
        } catch {
          /* synthetic or already-released pointer */
        }
        btn.classList.add('is-down');
        if (name === 'jump' && !this.touchState.jump) this.jumpPressed = true;
        if (name === 'action' && !this.touchState.action) this.actionPressed = true;
        this.touchState[name] = true;
      };
      const release = (e) => {
        e.preventDefault();
        btn.classList.remove('is-down');
        this.touchState[name] = false;
      };
      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('pointerleave', release);
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
    });
  }

  update() {
    const k = this.keys;
    this.left = k.has('ArrowLeft') || k.has('KeyA') || this.touchState.left;
    this.right = k.has('ArrowRight') || k.has('KeyD') || this.touchState.right;
    this.jumpHeld = k.has('Space') || k.has('ArrowUp') || k.has('KeyW') || this.touchState.jump;
  }

  // Clears one-frame presses after the game has read them.
  endFrame() {
    this.jumpPressed = false;
    this.actionPressed = false;
    this.pausePressed = false;
  }

  reset() {
    this.keys.clear();
    Object.keys(this.touchState).forEach((n) => (this.touchState[n] = false));
    this.left = this.right = this.jumpHeld = false;
    this.endFrame();
  }
}
