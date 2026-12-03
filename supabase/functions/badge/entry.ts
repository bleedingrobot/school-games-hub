// Connects the badge handler to Supabase. Edit handler.ts for the logic, then run
// `npm run build:functions -- badge` to rebuild index.ts, the single file that actually gets deployed.
import { makeHandler } from './handler';
import { admin } from '../_shared/admin';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    async emailForBadge(code) {
      const { data, error } = await admin.rpc('badge_sign_in', { badge_code: code });
      if (error) {
        console.error(`badge: lookup failed (${error.code ?? 'unknown'})`);
        return 'busy';
      }
      return typeof data === 'string' && data ? data : null;
    },
    async signInKeyFor(email) {
      // A magic-link key made on the server and handed straight back: no email is sent.
      const { data, error } = await admin.auth.admin.generateLink({ type: 'magiclink', email });
      const key = data?.properties?.hashed_token;
      if (error || !key) {
        console.error(`badge: sign-in key failed (${error?.code ?? error?.status ?? 'none'})`);
        return 'busy';
      }
      return key;
    },
  }),
);
