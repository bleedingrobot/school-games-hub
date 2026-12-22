import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The ids the migrations leave in a shared table (`insert into public.<table> … values ('<id>', …)`, less any later
 * `delete from public.<table> where id = / in (…)`). Tests check the site against this instead of a typed count, so a game
 * lost in a merge shows up by name. For tests only.
 */
export function migrationIds(table: string): string[] {
  const dir = join(__dirname, '../supabase/migrations');
  const ids = new Set<string>();
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()) {
    const sql = readFileSync(join(dir, file), 'utf8').replace(/^\s*--.*$/gm, '');
    for (const [, rows] of sql.matchAll(new RegExp(`insert into public\\.${table}\\b([\\s\\S]*?);[^\\S\\n]*\\n`, 'g')))
      for (const [, id] of rows.matchAll(/\(\s*'([a-z0-9-]+)'\s*[,)]/g)) ids.add(id);
    for (const [, gone] of sql.matchAll(new RegExp(`^delete from public\\.${table} where id (?:=|in) ([^;]*);`, 'gm')))
      for (const [, id] of gone.matchAll(/'([a-z0-9-]+)'/g)) ids.delete(id);
  }
  return [...ids].sort();
}
