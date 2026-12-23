import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { reloadForNewVersion } from './freshLoad';

describe('freshLoad', () => {

  describe('reloading', () => {
    const go = vi.fn();
    beforeEach(() => sessionStorage.clear());

    it('reloads once, then not again within a minute, so it cannot loop, and mends files remembered as missing', async () => {
      expect(reloadForNewVersion(1_000_000, go)).toBe(true);
      expect(reloadForNewVersion(1_030_000, go)).toBe(false);
      expect(go).toHaveBeenCalledTimes(1);
      expect(reloadForNewVersion(1_070_000, go)).toBe(true);
      expect(go).toHaveBeenCalledTimes(2);

      // Before the reload, only the files the browser remembers as missing are asked for again, past its memory.
      const script = /<script>([\s\S]*?)<\/script>/.exec(readFileSync('index.html', 'utf8'))![1];
      const entry = (file: string, responseStatus: number) => ({ name: `https://gameshub.nz/assets/${file}`, responseStatus });
      const fetched = vi.fn(async () => new Response());
      vi.stubGlobal('fetch', fetched);
      vi.stubGlobal('performance', { getEntriesByType: () => [entry('tui-a.js', 404), entry('good-b.js', 200), entry('art-c.webp', 404)] });
      new Function(script)();
      await window.healFiles!();
      delete window.healFiles;
      vi.unstubAllGlobals();
      expect(fetched.mock.calls).toEqual([['https://gameshub.nz/assets/tui-a.js', { cache: 'reload' }]]);
    });
  });
});
