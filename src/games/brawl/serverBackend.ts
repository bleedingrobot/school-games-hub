/**
 * The `brawl` function's replies, turned into a BrawlBackend, for the preview's trial backend (the school's server is
 * ./backend.ts, which has the same shape and the same words), so errors and "busy" look the same to the screens: a refusal
 * becomes a BrawlError with the server's own kind words (and its `code`, e.g. 'busy', 'locked', 'turns').
 */
export { fromServer, BrawlError } from './backend';
export type { Send, BrawlBackend, PublicProgress, Look } from './backend';
