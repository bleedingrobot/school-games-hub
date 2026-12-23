// Connects the booster handler to Supabase and the class tables. Edit handler.ts or shared/booster/server.ts for the logic;
// the publish builds index.ts (the single file that gets deployed) from this file.
import type { Rooms } from '../../../shared/booster/server';
import { settingsReader } from '../_shared/settingsOf';
import { userIdFromToken } from '../_shared/signIn';
import { makeHandler } from './handler';
import { admin, rpcCaller } from '../_shared/admin';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

const call = rpcCaller('booster');
const settingsRow = settingsReader('booster', (player) => admin.rpc('settings_of', { player }).maybeSingle());

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    // The two-player rooms' own address and secret (.github/workflows/deploy.yml): the class tables live in the same Worker.
    secret: Deno.env.get('DUO_EDGE_SECRET') ?? '',
    rooms: Deno.env.get('DUO_EDGE_URL') ?? '',
    userIdFor: userIdFromToken(admin.auth),
    async settings(player) {
      const row = await settingsRow(player);
      return row && { enabled: row.booster_enabled === true, friends: row.multiplayer_enabled === true };
    },
    roomsFor: (player) => call<Rooms | null>('booster_rooms', { player }),
    async peek(url) {
      try {
        const r = await fetch(url, { signal: AbortSignal.timeout(2500) });
        return r.ok ? ((await r.json()) as { here: number; playing: boolean }) : null;
      } catch {
        return null;
      }
    },
    finish: (player, e) => call<boolean>('booster_finish', { player, game_key: e.key, won: e.won, add_up: e.add, highest: e.best }),
    async progressChanged(player) {
      const { error } = await admin.rpc('game_progress_changed', { player, game: 'booster' });
      if (error) console.error(`booster: achievements failed (${error.code ?? 'unknown'})`);
    },
  }),
);
