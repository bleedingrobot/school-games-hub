/**
 * The safety headers gameshub.nz sends (public/_headers, read by Cloudflare from the built site). A frame from another
 * website, or a feature such as the camera switched off by mistake, would only show on the live site, so check the file.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';

it('the site sends its safety headers, and keeps the camera for badge scanning', () => {
  const lines = readFileSync(resolve(__dirname, '../public/_headers'), 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#'));
  expect(lines[0]).toBe('/*');
  const assets = lines.indexOf('/assets/*');
  expect(lines[assets + 1].trim()).toBe('Cache-Control: public, max-age=31536000, immutable');
  const headers = new Map(lines.slice(1, assets).map((l) => [l.slice(0, l.indexOf(':')).trim().toLowerCase(), l.slice(l.indexOf(':') + 1).trim()] as const));
  expect(headers.get('x-content-type-options')).toBe('nosniff');
  expect(headers.get('x-frame-options')).toBe('SAMEORIGIN');
  expect(headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
  expect(headers.get('strict-transport-security')).toMatch(/^max-age=\d{7,}$/);
  const policy = headers.get('permissions-policy') ?? '';
  expect(policy).toContain('camera=(self)');
  for (const kept of ['fullscreen', 'accelerometer', 'gyroscope', 'gamepad', 'autoplay']) expect(policy).not.toContain(kept);
  // Cloudflare ignores a header line over 2,000 characters and a file with more than 100 rules.
  expect(Math.max(...lines.map((l) => l.length))).toBeLessThan(2000);
});
