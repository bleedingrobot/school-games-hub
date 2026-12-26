// Connects the claw (Claw Machine) handler to Supabase. Edit handler.ts (or shared/claw/server.ts) for the logic;
// the publish builds index.ts (the single file that gets deployed) from this file.
import type { Claimed, KeptVisit, Tallies } from '../../../shared/claw/server';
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

const call = rpcCaller('claw');
const settingsRow = settingsReader('claw', (player) => admin.rpc('settings_of', { player }).maybeSingle());

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296,
    userIdFor: userIdFromToken(admin.auth),
    async settings(player) {
      // The switches of this pupil's class (or their school's default if they have no class), read once a request.
      const row = await settingsRow(player);
      return row ? { enabled: row.claw_enabled === true } : null;
    },
    async load(player) {
      const t = await call<Tallies | null>('claw_load', { player });
      return t === null ? 'busy' : t;
    },
    async spend(player) {
      const left = await call<number>('claw_spend', { player });
      return left === 'busy' ? 'busy' : left < 0 ? null : left;
    },
    caught: (player, toy, stars) => call<Tallies | null>('claw_catch', { player, toy, star_count: stars }),
    maths: (player) => subjectContext(call, player),
    openVisit: (player) => openForSubject<KeptVisit>(call, player, 'claw_open_visit'),
    startVisit: (player, seed, questions) => call<boolean>('claw_start', { player, seed, questions }),
    claim: (player, seed, slot, right, activity) => call<Claimed | null>('claw_claim', { player, seed, slot, right_answer: right, activity }),
    async recordAnswers(player, once, answers) {
      // Saved the one approved way: per pack, each pack's own quick time, and counted for the teacher's focus results.
      await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'claw');
    },
    async awardPoints(player, points, once) {
      const { error } = await admin.rpc('add_game_points', { player, game: 'claw', points, once });
      if (error) console.error(`claw: points failed (${error.code ?? 'unknown'})`);
    },
    async progressChanged(player) {
      const { error } = await admin.rpc('game_progress_changed', { player, game: 'claw' });
      if (error) console.error(`claw: achievements failed (${error.code ?? 'unknown'})`);
    },
  }),
);
