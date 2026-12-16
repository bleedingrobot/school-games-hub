/**
 * Cargo gifts between classmates (A.9, docs/plans/trader-frontier/PLAN.md). Pure rules: the server checks the classmate
 * and reads a waiting gift from the database; the database trigger (migration *_trader_gifts.sql) turns `giftOut` and
 * `giftsOpened` in the saved game into rows, in the same step as the save.
 */

/** The most units of one good in a gift. */
export const GIFT_MAX = 5;
/** How many opened gift ids a game remembers (only new ones matter to the database). */
export const GIFTS_KEPT = 40;

/** The gift sent today: who to, what, how many, and the day (one a day). */
export interface GiftOut { to: string; good: number; qty: number; day: number }

/** A classmate to send to, and a gift waiting to be opened (from the gift box call). */
export interface GiftMate { id: string; name: string }
export interface GiftWaiting { id: number; from: string; good: number; qty: number; day: number }

export const isPlayerId = (s: unknown): s is string => typeof s === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
