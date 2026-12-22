import { globSync, readFileSync } from 'node:fs';
import type { Plugin } from 'vite';

/**
 * Puts every licence file in the repo into one page beside the built site (licences.txt, linked from "How points work").
 * The open source games ask for their notice to travel with the game; a new game's own LICENSE file is picked up by itself.
 */
export function licencesPage(): Plugin {
  return {
    name: 'licences-page',
    apply: 'build',
    generateBundle() {
      const files = ['shared', 'src', 'vendor'].flatMap((dir) => globSync(`${dir}/**/*{LICENSE,LICENCE}*`)).filter((f) => /\.(md|txt)$|\/[^./]*$/.test(f));
      const parts = files.sort().map((f) => `${'='.repeat(70)}\n${f}\n${'='.repeat(70)}\n\n${readFileSync(f, 'utf8').trim()}\n`);
      this.emitFile({
        type: 'asset',
        fileName: 'licences.txt',
        source: `School Games Hub uses these open source projects. Thank you to everyone who made them.\n\n${parts.join('\n')}`,
      });
    },
  };
}
