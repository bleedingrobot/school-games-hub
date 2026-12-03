/**
 * The server's own database connection, the same for every server function (shared code item 5, Dec 2026; before,
 * each of the 46 entry.ts files carried its own copy). Used only on the server: the key never leaves it.
 */
import { createClient } from '@supabase/supabase-js';

declare const Deno: { env: { get(name: string): string | undefined } };

/** The server's own key. Supabase provides it automatically; it never leaves the server. */
export function serverKey(): string {
  const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (legacy) return legacy;
  const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}') as Record<string, string>;
  return keys.default ?? Object.values(keys)[0] ?? '';
}

export const admin = createClient(Deno.env.get('SUPABASE_URL') ?? '', serverKey(), {
  auth: { persistSession: false, autoRefreshToken: false },
});

/**
 * Calls a database function: its answer, or 'busy'. Logs say which game and function and the error code, never who.
 * `const call = rpcCaller('diamond')` at the top of an entry.ts.
 */
export function rpcCaller(game: string): <T>(name: string, args: Record<string, unknown>) => Promise<T | 'busy'> {
  return async <T>(name: string, args: Record<string, unknown>): Promise<T | 'busy'> => {
    const { data, error } = await admin.rpc(name, args);
    if (!error) return data as T;
    console.error(`${game}: ${name} failed (${error.code ?? 'unknown'})`);
    return 'busy';
  };
}
