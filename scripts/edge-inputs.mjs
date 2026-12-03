#!/usr/bin/env node
// The files the Cloudflare Worker (cloudflare/classlive-edge) is built from: its own folder plus every file its code
// imports, followed through relative imports. The publish ("edge" job in .github/workflows/deploy.yml) redeploys the
// Worker only when one of these changed, so a change to e.g. shared/classlive/clash.ts reaches the rooms too.
// Type-only imports (`import type`) are skipped: they aren't in the Worker. Prints repo-relative paths, one per line.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';

const root = resolve(dirname(new URL(import.meta.url).pathname), '..');
const seen = new Set();
const todo = [resolve(root, 'cloudflare/classlive-edge/src/index.ts')];
const IMPORT = /(?:^|\n)\s*(?:import|export)\s+(?!type\s)[^'";]*?from\s+['"](\.[^'"]+)['"]/g;
while (todo.length) {
  const file = todo.pop();
  if (seen.has(file)) continue;
  seen.add(file);
  for (const m of readFileSync(file, 'utf8').matchAll(IMPORT)) {
    const base = resolve(dirname(file), m[1]);
    const found = [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find((f) => existsSync(f) && statSync(f).isFile());
    if (found && !found.endsWith('.json') && !seen.has(found)) todo.push(found);
  }
}
const out = ['cloudflare', ...[...seen].map((f) => relative(root, f)).filter((f) => !f.startsWith('cloudflare/'))].sort();
console.log(out.join('\n'));
