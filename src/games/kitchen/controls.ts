/** Keys for a chef: WASD or the arrows to walk, Space, Enter or E to use the bench in front, Z for zest. Taps are the kitchen's own (stage.ts). */
export interface Controls {
  read(): { x: number; y: number };
  drop(): void;
  close(): void;
}
const DIRS: Record<string, [number, number]> = {
  KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0],
};
const USE = ['Space', 'Enter', 'KeyE'];

export function createControls(o: { open: () => boolean; use: () => void; zest: () => void; onKeys: () => void }): Controls {
  const keys = new Set<string>();
  const stop = new AbortController();
  window.addEventListener('keydown', (e) => {
    if (!o.open() || e.metaKey || e.ctrlKey || e.altKey) return;
    if (!(e.code in DIRS) && !USE.includes(e.code) && e.code !== 'KeyZ') return;
    const at = document.activeElement;
    if (at instanceof HTMLElement && at.closest('button, a')) {
      // Tabbed to a button: Enter presses it. A button only clicked before must not take the use key.
      if (e.code === 'Enter' && at.matches(':focus-visible')) return;
      at.blur();
    }
    e.preventDefault();
    o.onKeys();
    if (e.repeat) return;
    if (USE.includes(e.code)) o.use();
    else if (e.code === 'KeyZ') o.zest();
    else keys.add(e.code);
  }, { signal: stop.signal });
  window.addEventListener('keyup', (e) => keys.delete(e.code), { signal: stop.signal });
  window.addEventListener('blur', () => keys.clear(), { signal: stop.signal });
  return {
    read() {
      let x = 0;
      let y = 0;
      for (const [code, [dx, dy]] of Object.entries(DIRS)) if (keys.has(code)) [x, y] = [x + dx, y + dy];
      return { x: Math.sign(x), y: Math.sign(y) };
    },
    drop: () => keys.clear(),
    close: () => stop.abort(),
  };
}
