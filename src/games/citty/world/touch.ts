export interface TouchControlsElements {
  appRoot: HTMLElement;
  joystickZone: HTMLElement;
  joystickBase: HTMLElement;
  joystickKnob: HTMLElement;
  btnJump: HTMLButtonElement;
  btnSprint: HTMLButtonElement;
  btnMeow: HTMLButtonElement;
}

export interface TouchControlsCallbacks {
  onMove: (x: number, z: number) => void;
  onJump: () => void;
  onJumpHeldChanged: (held: boolean) => void;
  onSprintChanged: (sprinting: boolean) => void;
  onMeow: () => void;
}

export class TouchControls {
  private activeStickPointerId: number | null = null;
  private activeJumpPointerId: number | null = null;
  private stickOriginX = 0;
  private stickOriginY = 0;
  private stickMaxDist = 48;
  private sprintActive = false;
  private touchEnabled = false;

  private readonly deadzone = 0.12;
  private readonly cleanups: (() => void)[] = [];

  constructor(
    private readonly els: TouchControlsElements,
    private readonly callbacks: TouchControlsCallbacks,
  ) {
    this.detectInitialTouchMode();
    this.bindEvents();
  }

  private detectInitialTouchMode(): void {
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const narrowTouch =
      navigator.maxTouchPoints > 0 && Math.min(window.innerWidth, window.innerHeight) <= 1024;
    if (coarse || narrowTouch) {
      this.enableTouchMode();
    }
  }

  enableTouchMode(): void {
    if (this.touchEnabled) return;
    this.touchEnabled = true;
    this.els.appRoot.classList.add('ct-touch-mode');
  }

  isTouchMode(): boolean {
    return this.touchEnabled;
  }

  reset(): void {
    this.releaseStick();
    this.releaseJump();
  }

  private addListener<T extends EventTarget, K extends string>(
    target: T,
    type: K,
    handler: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ): void {
    target.addEventListener(type, handler, options);
    this.cleanups.push(() => target.removeEventListener(type, handler, options));
  }

  private bindEvents(): void {
    // Enable touch UI automatically on first touch interaction (for hybrid laptops/tablets)
    this.addListener(
      window,
      'pointerdown',
      (ev) => {
        const e = ev as PointerEvent;
        if (e.pointerType === 'touch') {
          this.enableTouchMode();
        }
      },
      { passive: true },
    );

    // Virtual joystick
    const { joystickZone, joystickBase, btnJump, btnSprint, btnMeow } = this.els;

    this.addListener(joystickZone, 'pointerdown', (ev) => {
      const e = ev as PointerEvent;
      if (this.activeStickPointerId !== null) return;
      e.preventDefault();
      e.stopPropagation();

      this.activeStickPointerId = e.pointerId;
      try {
        joystickZone.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture isn't supported for synthetic events
      }

      // Compute resting center before shifting the floating base
      joystickBase.style.transform = 'translate3d(0px, 0px, 0px)';
      const baseRect = joystickBase.getBoundingClientRect();
      const zoneRect = joystickZone.getBoundingClientRect();
      const restCenterX = baseRect.left + baseRect.width / 2;
      const restCenterY = baseRect.top + baseRect.height / 2;
      const halfBase = baseRect.width / 2;
      this.stickMaxDist = Math.max(32, baseRect.width * 0.42);

      // Float the joystick base to where the thumb landed (clamped inside the zone)
      const minX = zoneRect.left + halfBase;
      const maxX = zoneRect.right - halfBase;
      const minY = zoneRect.top + halfBase;
      const maxY = zoneRect.bottom - halfBase;

      this.stickOriginX =
        minX <= maxX ? Math.max(minX, Math.min(maxX, e.clientX)) : restCenterX;
      this.stickOriginY =
        minY <= maxY ? Math.max(minY, Math.min(maxY, e.clientY)) : restCenterY;

      const offsetX = this.stickOriginX - restCenterX;
      const offsetY = this.stickOriginY - restCenterY;
      joystickBase.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0px)`;
      joystickBase.classList.add('ct-active');

      this.updateStickFromPointer(e.clientX, e.clientY);
    });

    this.addListener(joystickZone, 'pointermove', (ev) => {
      const e = ev as PointerEvent;
      if (e.pointerId !== this.activeStickPointerId) return;
      e.preventDefault();
      e.stopPropagation();
      this.updateStickFromPointer(e.clientX, e.clientY);
    });

    const onStickEnd = (ev: Event): void => {
      const e = ev as PointerEvent;
      if (e.pointerId !== this.activeStickPointerId) return;
      e.preventDefault();
      this.releaseStick();
    };
    this.addListener(joystickZone, 'pointerup', onStickEnd);
    this.addListener(joystickZone, 'pointercancel', onStickEnd);
    this.addListener(joystickZone, 'lostpointercapture', onStickEnd);

    // Pounce / Jump button
    this.addListener(btnJump, 'pointerdown', (ev) => {
      const e = ev as PointerEvent;
      e.preventDefault();
      e.stopPropagation();
      this.activeJumpPointerId = e.pointerId;
      try {
        btnJump.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
      btnJump.classList.add('ct-pressed');
      this.callbacks.onJump();
      this.callbacks.onJumpHeldChanged(true);
    });

    const onJumpEnd = (ev: Event): void => {
      const e = ev as PointerEvent;
      if (this.activeJumpPointerId !== null && e.pointerId !== this.activeJumpPointerId) {
        return;
      }
      this.releaseJump();
    };
    this.addListener(btnJump, 'pointerup', onJumpEnd);
    this.addListener(btnJump, 'pointercancel', onJumpEnd);
    this.addListener(btnJump, 'lostpointercapture', onJumpEnd);

    // Sprint toggle button
    this.addListener(btnSprint, 'pointerdown', (ev) => {
      const e = ev as PointerEvent;
      e.preventDefault();
      e.stopPropagation();
      this.sprintActive = !this.sprintActive;
      btnSprint.classList.toggle('ct-active', this.sprintActive);
      btnSprint.setAttribute('aria-pressed', String(this.sprintActive));
      this.callbacks.onSprintChanged(this.sprintActive);
    });

    // Meow button
    this.addListener(btnMeow, 'pointerdown', (ev) => {
      const e = ev as PointerEvent;
      e.preventDefault();
      e.stopPropagation();
      btnMeow.classList.add('ct-pressed');
      this.callbacks.onMeow();
    });

    const onMeowEnd = (): void => {
      btnMeow.classList.remove('ct-pressed');
    };
    this.addListener(btnMeow, 'pointerup', onMeowEnd);
    this.addListener(btnMeow, 'pointercancel', onMeowEnd);
    this.addListener(btnMeow, 'pointerleave', onMeowEnd);

    // Prevent stuck inputs on tab switch or blur
    this.addListener(window, 'blur', () => this.reset());
    this.addListener(document, 'visibilitychange', () => {
      if (document.hidden) this.reset();
    });
  }

  private updateStickFromPointer(clientX: number, clientY: number): void {
    const dx = clientX - this.stickOriginX;
    const dy = clientY - this.stickOriginY;
    const dist = Math.hypot(dx, dy);
    const maxDist = this.stickMaxDist;

    const clampedDist = Math.min(dist, maxDist);
    const angle = dist > 0.0001 ? Math.atan2(dy, dx) : 0;
    const knobX = Math.cos(angle) * clampedDist;
    const knobY = Math.sin(angle) * clampedDist;

    this.els.joystickKnob.style.transform = `translate3d(${knobX}px, ${knobY}px, 0px)`;

    const rawMag = clampedDist / maxDist;
    if (rawMag <= this.deadzone) {
      this.callbacks.onMove(0, 0);
      return;
    }

    const scaledMag = (rawMag - this.deadzone) / (1 - this.deadzone);
    const outX = Math.cos(angle) * scaledMag;
    const outZ = Math.sin(angle) * scaledMag;
    this.callbacks.onMove(outX, outZ);
  }

  private releaseStick(): void {
    this.activeStickPointerId = null;
    this.els.joystickBase.classList.remove('ct-active');
    this.els.joystickBase.style.transform = 'translate3d(0px, 0px, 0px)';
    this.els.joystickKnob.style.transform = 'translate3d(0px, 0px, 0px)';
    this.callbacks.onMove(0, 0);
  }

  private releaseJump(): void {
    this.activeJumpPointerId = null;
    this.els.btnJump.classList.remove('ct-pressed');
    this.callbacks.onJumpHeldChanged(false);
  }

  dispose(): void {
    this.reset();
    for (const cleanup of this.cleanups) {
      cleanup();
    }
    this.cleanups.length = 0;
  }
}
