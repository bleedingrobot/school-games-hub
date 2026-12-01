// Connects the monster handler to Supabase. Edit handler.ts for the logic, then run
// `npm run build:functions` to rebuild index.ts, the single file that actually gets deployed.
import { createClient } from '@supabase/supabase-js';
import { userIdFromToken } from '../_shared/signIn';
import { makePlaceSyncer, type PlacePorts } from '../../../shared/maths/syncPlace';
import { recordPackAnswers } from '../_shared/recordAnswers';
import { makeHandler, type Outcome } from './handler';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

/** The server's own key. Supabase provides it automatically; it never leaves the server. */
function serverKey(): string {
  const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (legacy) return legacy;
  const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}') as Record<string, string>;
  return keys.default ?? Object.values(keys)[0] ?? '';
}

const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', serverKey(), {
  auth: { persistSession: false, autoRefreshToken: false },
});

/** Calls a database function. Logs say which one and the error code, never who. */
async function call<T>(name: string, args: Record<string, unknown>): Promise<Outcome<T>> {
  const { data, error } = await admin.rpc(name, args);
  if (!error) return { ok: true, value: data as T };
  return failure(name, error.code);
}

/** What a failed database call means for the game: retry later, or drop the item. */
function failure(name: string, code: string | undefined): Outcome<never> {
  console.error(`monster: ${name} failed (${code ?? 'unknown'})`);
  if (code === '54000') return { ok: false, why: 'too-many' };
  // Bad data (22xxx) or a broken rule (23xxx): that item will never save, so it's dropped.
  if (code && /^2[23]/.test(code)) return { ok: false, why: 'refused' };
  return { ok: false, why: 'busy' };
}

/** The database calls the ladder needs to keep the furthest place (the same as Gem Keep's; a placement is never made here). */
const placePorts: PlacePorts = {
  async loadContext(player) {
    const { data, error } = await admin.rpc('space_maths_context', { player });
    if (error) throw new Error(error.code ?? 'unknown');
    return (data as never) ?? null;
  },
  async savePlace(player, skill, rank) {
    const { error } = await admin.rpc('record_ladder_place', { player, skill, rank });
    if (error) throw new Error(error.code ?? 'unknown');
  },
  async savePlacementRow() {
    throw new Error('not here');
  },
};

Deno.serve(
  makeHandler({
    syncPlace: makePlaceSyncer(placePorts),
    now: () => Date.now(),
    userIdFor: userIdFromToken(admin.auth),
    async enabled(player) {
      // The settings that apply to this student: their class's, or their school's default.
      const { data, error } = await admin.rpc('settings_of', { player }).maybeSingle();
      if (error || !data) return { ok: false, why: 'busy' };
      return { ok: true, value: (data as { monsters_enabled?: boolean }).monsters_enabled === true };
    },
    async loadSave(player) {
      const loaded = await call<{ world: never; version: number; clientAt: number; playDays?: number; playDay?: string | null } | null>('load_monster_save', { player });
      if (!loaded.ok) return loaded;
      const v = loaded.value;
      // playDays and playDay arrive once the quests migration is applied.
      return { ok: true, value: v ? { world: v.world, at: Number(v.clientAt), version: v.version, playDays: v.playDays ?? 0, playDay: v.playDay ?? null } : null };
    },
    knownSaves: (player, ids) => call('known_monster_saves', { player, ids }),
    // Saved the shared way, so untimed topics and skills and two-step types are timed as in every other game. Times tables,
    // adding and division answers count for a running maths focus too (other topics aren't on the ladder and are skipped).
    recordAnswers: async (player, pack, batchId, answers) => {
      const { saved, error } = await recordPackAnswers((name, args) => admin.rpc(name, args), player, pack, batchId, answers, 'monster');
      return error === null ? { ok: true, value: saved } : failure('record_fact_answers', error);
    },
    recordSave: (player, save) => call('record_monster_save', { player, save }),
    recordRefusal: (player, reason, seq) => call('record_monster_refusal', { player, reason, seq }),
  }),
);
