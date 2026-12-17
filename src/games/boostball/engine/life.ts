// One running game's lifetime: every window/document listener the engine adds is tied to this signal, so closing
// Boost Ball (mount.ts dispose) removes them all. KICKOFF was a whole page and never needed to clean up.
let controller = new AbortController();
export const life = {
  get signal(): AbortSignal {
    return controller.signal;
  },
  /** Ends the current game's listeners and starts a fresh lifetime for the next one. */
  end(): void {
    controller.abort();
    controller = new AbortController();
  },
};
