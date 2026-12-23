/**
 * Runs only when a file asked for isn't on the site (Cloudflare serves every file that exists by itself, for free).
 * public/_headers lets browsers keep /assets/* for a year, and Cloudflare sends that header with "404 not found" too: a pupil who
 * opened the site in the seconds while a new version was going up had "missing" remembered for a year, and those games
 * kept saying "something went wrong" (found 24 Dec 2026). So a missing file is never remembered.
 */
export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    if (response.status !== 404) return response;
    const headers = new Headers(response.headers);
    headers.set('Cache-Control', 'no-store');
    return new Response(response.body, { status: 404, headers });
  },
};
