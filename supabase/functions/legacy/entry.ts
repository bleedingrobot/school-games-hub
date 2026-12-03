// Connects the legacy handler to Supabase. Edit handler.ts for the logic, then run
// `npm run build:functions -- legacy` to rebuild index.ts, the single file that actually gets deployed.
import { userIdFromToken } from '../_shared/signIn';
import { makeHandler, type AskResult } from './handler';
import { admin } from '../_shared/admin';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    userIdFromToken: userIdFromToken(admin.auth),
    async ask(oldEmail, newEmail): Promise<AskResult> {
      const { data, error } = await admin.rpc('legacy_request', { old_email: oldEmail, new_email: newEmail });
      // Messages we wrote ourselves (22023) are safe to show.
      if (error?.code === '22023' && error.message) return { problem: error.message };
      if (error || !data) {
        console.error(`legacy: ask failed (${error?.code ?? 'none'})`);
        return 'busy';
      }
      return data as AskResult;
    },
    async oldEmailFor(account) {
      const { data, error } = await admin.rpc('legacy_account_for', { account });
      if (error) {
        console.error(`legacy: lookup failed (${error.code ?? 'unknown'})`);
        return 'busy';
      }
      return typeof data === 'string' && data ? data : null;
    },
    async signInKeyFor(email) {
      // A magic-link key made on the server and handed straight back: no email is sent.
      const { data, error } = await admin.auth.admin.generateLink({ type: 'magiclink', email });
      const key = data?.properties?.hashed_token;
      if (error || !key) {
        console.error(`legacy: sign-in key failed (${error?.code ?? error?.status ?? 'none'})`);
        return 'busy';
      }
      return key;
    },
  }),
);
