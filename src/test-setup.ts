import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup, configure } from '@testing-library/react';
import { forgetSettings } from './data/settingsMemory';
import { forgetTrainingLock } from './data/trainingLockMemory';
import { resetSkips, setSkipMode } from './maths/questionLog';
import { clearShortCache } from './teacher/shortCache';

// findBy and waitFor give up after 1 second by default. On a busy machine a screen that loads its code on first use
// (a lazy page) can take longer than that, which was the most common false failure in the PR checks. 5 seconds.
configure({ asyncUtilTimeout: 5000 });

// Tests never talk to the live server. A screen test that doesn't fake a data call used to send it to the real project, which
// refused it (about 41,000 refused requests a day, six times the site's real use: second full review, 24 Dec 2026). The
// same refusal is now made here, so the test sees what it always saw and nothing leaves the machine. A test that fakes
// fetch itself (vi.stubGlobal, vi.spyOn) still gets its own fake.
const LIVE_SERVER = /\.supabase\.co\b/;
const realFetch = globalThis.fetch;
globalThis.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  if (!LIVE_SERVER.test(url)) return realFetch(input, init);
  return Promise.resolve(new Response(JSON.stringify({ message: 'Tests do not call the live server.' }), { status: 401, headers: { 'Content-Type': 'application/json' } }));
};
// The same for live updates: a socket to the live server never opens here.
const RealSocket = globalThis.WebSocket;
if (RealSocket) {
  class QuietSocket extends EventTarget {
    static readonly CONNECTING = 0;
    static readonly OPEN = 1;
    static readonly CLOSING = 2;
    static readonly CLOSED = 3;
    readonly CONNECTING = 0;
    readonly OPEN = 1;
    readonly CLOSING = 2;
    readonly CLOSED = 3;
    readyState = 0;
    binaryType = 'blob';
    bufferedAmount = 0;
    extensions = '';
    protocol = '';
    onopen: unknown = null;
    onclose: unknown = null;
    onerror: unknown = null;
    onmessage: unknown = null;
    constructor(readonly url: string) {
      super();
    }
    send() {}
    close() {
      this.readyState = 3;
    }
  }
  globalThis.WebSocket = new Proxy(RealSocket, {
    construct: (target, args) => (LIVE_SERVER.test(String(args[0])) ? new QuietSocket(String(args[0])) : Reflect.construct(target, args)),
  }) as typeof WebSocket;
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  forgetSettings(); // the game switches are remembered for 5 minutes; each test starts fresh
  forgetTrainingLock(); // so is Training before games, for a minute
  setSkipMode('on'); // the class's skip switch (a test may change it)
  resetSkips();
  clearShortCache(); // Today shares a class report between its parts for a few seconds
});
