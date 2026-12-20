import { decodeSaveText, defaultSave, parseSave, serialize, type SaveData } from './core/save';

/** How long a change waits before the save text is handed to the page (a flush sends it sooner). */
const SAVE_DELAY_MS = 2000;

/**
 * Where the save lives: the page keeps it (the `savedText` given to startSpoutTown and the `hooks.save` calls).
 * Changes are handed over about 2 s after the last one, and at once on a flush (round end, pagehide, destroy).
 */
export class SaveStore {
  private timer = 0;
  private dirty: SaveData | null = null;
  private lastText: string | null = null;

  constructor(private readonly sink: (text: string) => void) {}

  /** The save in `text`; null or text the game cannot read gives a new save. Plain save JSON or its base64 form both load. */
  load(text: string | null): SaveData {
    if (!text) return defaultSave();
    try {
      const save = parseSave(text) ?? parseSave(decodeSaveText(text));
      if (save) return save;
    } catch {
      /* not a save */
    }
    return defaultSave();
  }

  /** Marks `save` changed: its text goes to the page after a short wait. */
  write(save: SaveData): void {
    this.dirty = save;
    if (!this.timer) this.timer = window.setTimeout(() => this.flush(), SAVE_DELAY_MS);
  }

  /** Hands over any waiting change now. */
  flush(): void {
    window.clearTimeout(this.timer);
    this.timer = 0;
    const save = this.dirty;
    if (!save) return;
    this.dirty = null;
    const text = serialize(save);
    if (text === this.lastText) return;
    this.lastText = text;
    this.sink(text);
  }

  /** Flushes, and stops the timer. */
  dispose(): void {
    this.flush();
  }
}
