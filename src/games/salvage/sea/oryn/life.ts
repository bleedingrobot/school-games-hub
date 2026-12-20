/** Every page-wide listener the sea adds goes with this signal, so leaving the game takes them all away. */
let current = new AbortController();

export const life = {
  get signal() {
    return current.signal;
  },
  /** A fresh start: the old listeners go. Returns this start's controller (abort it to take its listeners away). */
  renew() {
    current.abort();
    current = new AbortController();
    return current;
  },
};

/** addEventListener on the window or document, taken away when the sea closes. */
export function listen<K extends keyof WindowEventMap>(target: Window, type: K, fn: (event: WindowEventMap[K]) => void): void;
export function listen<K extends keyof DocumentEventMap>(target: Document, type: K, fn: (event: DocumentEventMap[K]) => void): void;
export function listen(target: EventTarget, type: string, fn: (event: Event) => void) {
  target.addEventListener(type, fn, { signal: current.signal });
}
