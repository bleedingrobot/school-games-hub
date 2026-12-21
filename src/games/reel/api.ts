/**
 * What Reel Bay's screens ask of the server. The interface, the error class and the reply types live in ./backend.ts (the
 * school's `reel` function) and ./serverBackend.ts (the same calls over the preview's trial rules); the screens import them from
 * here so they depend on one name.
 */
export { ReelError } from './backend';
export type { AnswerReply, CrabReply, FinishReply, GuideReply, LoadReply, PublicProgress, ReelBackend, ShopReply, StartReply } from './backend';
