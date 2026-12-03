/**
 * A pupil's class settings (settings_of) read once for a request, not once per question about it (shared code item 4,
 * Dec 2026: Diamond Drop asked the database three times on every call: is it on, is it unlimited, is it double).
 * The row is kept for KEEP_MS for that pupil, so a teacher's switch reaches pupils within a few seconds. A failed
 * read isn't kept. Logs say which game and the error code, never who.
 */
export const KEEP_MS = 3_000;

export type SettingsRow = Record<string, unknown>;
type Read = (player: string) => PromiseLike<{ data: unknown; error: { code?: string } | null }>;

export function settingsReader(game: string, read: Read, now: () => number = Date.now): (player: string) => Promise<SettingsRow | null> {
  const kept = new Map<string, { at: number; row: Promise<SettingsRow | null> }>();
  return (player) => {
    const t = now();
    const hit = kept.get(player);
    if (hit && t - hit.at < KEEP_MS) return hit.row;
    if (kept.size > 2000) kept.clear();
    const forget = () => {
      if (kept.get(player)?.row === row) kept.delete(player);
    };
    const row: Promise<SettingsRow | null> = Promise.resolve(read(player)).then(
      ({ data, error }) => {
        if (error || !data || typeof data !== 'object') {
          console.error(`${game}: settings failed (${error?.code ?? 'none'})`);
          forget();
          return null;
        }
        return data as SettingsRow;
      },
      () => {
        console.error(`${game}: settings failed (thrown)`);
        forget();
        return null;
      },
    );
    kept.set(player, { at: t, row });
    return row;
  };
}
