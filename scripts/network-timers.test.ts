/**
 * No bare timer may call the server (26 Nov 2026: iPads sending a new call before the last had answered crashed the
 * database). A repeating network call uses `pollEvery` or `gated` from src/lib/calls.ts. A setInterval whose callback
 * looks like a network call fails here unless the line (or the one above) says `// gated:` and why it is safe.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { pollEvery } from '../src/lib/calls';

const ROOT = join(__dirname, '..');
// `save` + a capital (saveAnswer, saveProgress): the sitting heartbeat called saveAnswer on a bare timer until 4 Dec 2026.
const NETWORK = /\b(supabase|fetch|rpc|send|invoke|read|look|reload|refresh|load|lookElsewhere|link|save[A-Z]\w*)\b|\.from\(/;

function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) sourceFiles(p, out);
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

/** The text of the call starting at `open` (the index of its "("), up to the matching ")". */
function callText(src: string, open: number): string {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    if (src[i] === '(') depth++;
    else if (src[i] === ')' && --depth === 0) return src.slice(open, i + 1);
  }
  return src.slice(open);
}

function unguardedTimers(src: string): number[] {
  const lines: number[] = [];
  for (const m of src.matchAll(/setInterval\(/g)) {
    const at = m.index ?? 0;
    const line = src.slice(0, at).split('\n').length;
    const near = src.split('\n').slice(Math.max(0, line - 2), line).join('\n');
    if (/\/\/ gated:/.test(near)) continue;
    const text = callText(src, at + 'setInterval'.length).replace(/\/\/.*$/gm, '');
    if (NETWORK.test(text)) lines.push(line);
  }
  return lines;
}

describe('repeating network calls', () => {
  it('every setInterval that calls the server goes through pollEvery or gated', () => {
    const found: string[] = [];
    for (const dir of ['src', 'shared']) {
      for (const file of sourceFiles(join(ROOT, dir))) {
        for (const line of unguardedTimers(readFileSync(file, 'utf8'))) found.push(`${relative(ROOT, file)}:${line}`);
      }
    }
    expect(found, 'use pollEvery from src/lib/calls.ts (or mark a gated call with "// gated: why")').toEqual([]);
  });

  it('spots a bare network timer and lets a screen timer or a marked one through', () => {
    expect(unguardedTimers("const t = setInterval(() => void supabase.rpc('x'), 5000);")).toEqual([1]);
    expect(unguardedTimers('const t = setInterval(() => setNow(Date.now()), 500);')).toEqual([]);
    expect(unguardedTimers('// gated: link.positions is one at a time\nconst t = setInterval(read, 300);')).toEqual([]);
  });

  it('pollEvery never has two calls out at once, and rests longer after a failure', async () => {
    vi.useFakeTimers();
    try {
      let out = 0;
      let most = 0;
      let calls = 0;
      let answer: () => void = () => {};
      const stop = pollEvery(1000, () => {
        calls++;
        out++;
        most = Math.max(most, out);
        return new Promise<boolean>((done) => { answer = () => { out--; done(calls !== 2); }; });
      }, { onlyWhenShowing: false });
      await vi.advanceTimersByTimeAsync(5000); // the first call is still waiting for the server
      expect(calls).toBe(1);
      answer();
      await vi.advanceTimersByTimeAsync(1000);
      expect(calls).toBe(2);
      answer(); // the second one fails
      await vi.advanceTimersByTimeAsync(4999);
      expect(calls).toBe(2);
      await vi.advanceTimersByTimeAsync(4001);
      expect(calls).toBe(3);
      expect(most).toBe(1);
      stop();
    } finally {
      vi.useRealTimers();
    }
  });
});
