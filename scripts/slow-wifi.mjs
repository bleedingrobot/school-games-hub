#!/usr/bin/env node
// Bad school wifi, for trying a live game between two browsers on one computer (docs/game-guide/12-two-player-live.md).
// Chrome's own throttling doesn't slow WebSockets, so this sits between the browser and the server as a plain pipe that is
// slow, uneven and narrow, and can lose the connection.
//
//   node scripts/slow-wifi.mjs [listen=8788] [to=8787] [delay=250] [jitter=200] [kbps=150]
//
// delay and jitter are ms each way. POST /__wifi?off=8000 to its control port (listen + 1000) cuts every connection and
// refuses new ones for 8 seconds; ?stall=8000 goes silent without closing (the kind a browser doesn't notice).
import http from 'node:http';
import net from 'node:net';

const [listen = 8788, to = 8787, delay = 250, jitter = 200, kbps = 150] = process.argv.slice(2).map(Number);
let offUntil = 0;
let stallUntil = 0;
const open = new Set();

function pipe(from, into) {
  let last = 0;
  // One queue, sent in order: two timers a moment apart can fire the wrong way round, and a real connection never does that.
  const queue = [];
  const next = () => {
    const [due, chunk] = queue[0];
    setTimeout(() => {
      queue.shift();
      if (into.writable) into.write(chunk);
      if (queue.length) next();
    }, Math.max(0, due - Date.now()));
  };
  from.on('data', (chunk) => {
    const now = Date.now();
    // Never faster than the pipe is wide.
    last = Math.max(last + (chunk.length * 8) / kbps, now + delay + Math.random() * jitter, stallUntil);
    queue.push([last, chunk]);
    if (queue.length === 1) next();
  });
  from.on('close', () => setTimeout(() => into.destroy(), Math.max(0, last - Date.now()) + 50));
  from.on('error', () => into.destroy());
}

net.createServer((a) => {
  if (Date.now() < offUntil) return a.destroy();
  const b = net.connect(to, 'localhost');
  open.add(a);
  a.on('close', () => open.delete(a));
  pipe(a, b);
  pipe(b, a);
}).listen(listen);

http.createServer((req, res) => {
  const q = new URL(req.url ?? '/', 'http://x').searchParams;
  if (q.get('off')) {
    offUntil = Date.now() + Number(q.get('off'));
    for (const s of open) s.destroy();
  }
  if (q.get('stall')) stallUntil = Date.now() + Number(q.get('stall'));
  res.end('ok\n');
}).listen(listen + 1000);
console.log(`Slow wifi on ${listen} to ${to}: ${delay} to ${delay + jitter} ms each way, ${kbps} kbps`);
