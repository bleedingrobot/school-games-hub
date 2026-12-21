/**
 * Loaded into vitest by scripts/ci-tests.sh (node --import). When a test worker dies, Node sends 'error' (the real reason)
 * and then 'exit'. Vitest stops listening after the first, so the second crashes it with only "Worker exited
 * unexpectedly with exit code 1" and the reason is never printed (22 Dec 2026). This prints the reason first, and the
 * most memory a website test worker used at the end (vmMemoryLimit in vite.config.ts keeps it down).
 */
import { writeSync } from 'node:fs';
import os from 'node:os';
import { getHeapStatistics } from 'node:v8';
import { Worker, isMainThread } from 'node:worker_threads';

const mb = (bytes) => `${Math.round(bytes / 1e6)}MB`;
if (isMainThread) {
  const emit = Worker.prototype.emit;
  let recent = [];
  let biggest = 0;
  const workers = new Set();
  Worker.prototype.emit = function (event, ...args) {
    const message = args[0];
    if (event === 'message' && message?.type === 'testfileFinished') {
      workers.add(this.threadId);
      biggest = Math.max(biggest, message.usedMemory ?? 0);
      recent = [...recent.slice(-11), `#${this.threadId} heap ${mb(message.usedMemory ?? 0)} all ${mb(process.memoryUsage().rss)} free ${mb(os.freemem())}`];
    }
    if (event === 'error') {
      const e = args[0];
      writeSync(2, `\nTest worker #${this.threadId} died: ${e?.code ?? ''} ${e?.stack ?? e}\nHeap limit ${mb(getHeapStatistics().heap_size_limit)}, ${os.availableParallelism()} cores, ${mb(os.totalmem())} in all. Last files finished:\n${recent.join('\n')}\n`);
    }
    return emit.call(this, event, ...args);
  };
  process.on('exit', () => {
    if (biggest) writeSync(2, `Test workers used: ${workers.size}, biggest memory ${mb(biggest)} of ${mb(getHeapStatistics().heap_size_limit)} each.\n`);
  });
}
