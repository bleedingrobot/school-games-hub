/** The preview's server: the real `iron` handler on a pretend database, all in this page. It never calls the live site. */
import { memoryServices, type MemoryOptions } from '../../../shared/iron/memoryServices';
import { makeHandler } from '../../../supabase/functions/iron/handler';
import { fromPost, type IronBackend } from './backend';

/** The real handler on a pretend database, all in this page (the preview and tests). `delayMs` pretends the network is slow. */
export function pretendIron(opts: MemoryOptions & { delayMs?: number; player?: string } = {}): IronBackend & { db: ReturnType<typeof memoryServices> } {
  const db = memoryServices(opts);
  const handler = makeHandler(db);
  const backend = fromPost(async (body) => {
    if (opts.delayMs) await new Promise((r) => setTimeout(r, opts.delayMs));
    const r = await handler(new Request('http://preview/iron', {
      method: 'POST', headers: { Authorization: `Bearer pupil:${opts.player ?? 'preview'}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    }));
    return { status: r.status, body: (await r.json()) as Record<string, unknown> };
  });
  return { ...backend, db };
}
