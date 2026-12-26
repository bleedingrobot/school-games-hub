// Connects the barrelwing (Barrelwing) handler to Supabase. Edit handler.ts (or shared/barrelwing/server.ts) for the logic; the
// publish builds index.ts (the single file that gets deployed) from this file.
import { turnDay } from '../../../shared/unlimited';
import type { Claimed, KeptVisit, Saved } from '../../../shared/barrelwing/server';
import { recordMathsAnswers } from '../_shared/recordAnswers';
import { settingsReader } from '../_shared/settingsOf';
import { userIdFromToken } from '../_shared/signIn';
import { openForSubject, subjectContext } from '../_shared/subject';
import { makeHandler } from './handler';
import { admin, rpcCaller } from '../_shared/admin';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

const call = rpcCaller('barrelwing');
const settingsRow = settingsReader('barrelwing', (player) => admin.rpc('settings_of', { player }).maybeSingle());

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296,
    userIdFor: userIdFromToken(admin.auth),
    async settings(player) {
      // The switches of this pupil's class (or their school's default if they have no class), read once a request.
      const row = await settingsRow(player);
      return row ? { enabled: row.barrelwing_enabled === true, ...turnDay(row, 'barrelwing') } : null;
    },
    load: (player) => call<Saved | null>('barrelwing_load', { player }),
    maths: (player) => subjectContext(call, player),
    openVisit: (player) => openForSubject<KeptVisit>(call, player, 'barrelwing_open_visit'),
    startVisit: (player, seed, questions) => call<boolean>('barrelwing_start', { player, seed, questions }),
    claim: (player, seed, slot, right, activity) => call<Claimed | null>('barrelwing_claim', { player, seed, slot, right_answer: right, activity }),
    saveStash: (player, version, stash) => call<boolean>('barrelwing_save', { player, version, stash }),
    finishRun: (player, gapMs) => call<boolean>('barrelwing_finish', { player, gap_ms: gapMs }),
    async recordAnswers(player, once, answers) {
      // Saved the one approved way: per pack, each pack's own quick time, and counted for the teacher's focus results.
      await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'barrelwing');
    },
    async awardPoints(player, points, once) {
      const { error } = await admin.rpc('add_game_points', { player, game: 'barrelwing', points, once });
      if (error) console.error(`barrelwing: points failed (${error.code ?? 'unknown'})`);
    },
    async progressChanged(player) {
      const { error } = await admin.rpc('game_progress_changed', { player, game: 'barrelwing' });
      if (error) console.error(`barrelwing: achievements failed (${error.code ?? 'unknown'})`);
    },
  }),
);
