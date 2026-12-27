// Connects the literacy handler to Supabase. Edit handler.ts for the logic; the publish builds and deploys the bundle (never commit it).
import { admin, rpcCaller, serverKey } from '../_shared/admin';
import { receipts, sealer } from '../_shared/literacyTokens';
import { recordMathsAnswers } from '../_shared/recordAnswers';
import { userIdFromToken } from '../_shared/signIn';
import { subjectContext } from '../_shared/subject';
import { makeHandler } from './handler';

declare const Deno: { serve(handler: (request: Request) => Response | Promise<Response>): void };

const call = rpcCaller('literacy');

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32,
    randomHex: (bytes) => Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, '0')).join(''),
    userIdFor: userIdFromToken(admin.auth),
    context: (player) => subjectContext(call, player),
    record: async (player, once, answers) => (await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'literacy')).failed === 0,
    ...sealer(serverKey(), 'literacy-question'),
    receipt: receipts(serverKey()).make,
  }),
);
