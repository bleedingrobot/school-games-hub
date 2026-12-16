// Connects the trader handler to Supabase. Edit handler.ts for the logic, then run
// `npm run build:functions -- trader` to rebuild index.ts, the single file that actually gets deployed.
import { parseFocus } from '../../../shared/maths/focus';
import type { FactAnswer } from '../../../shared/maths/leitner';
import type { Question } from '../../../shared/maths/skillPack';
import type { MathsContext } from '../../../shared/trader/questions';
import { parseMathsSwitch } from '../../../shared/space/mathsSwitch';
import { MARKET_DEPTH_DAYS } from '../../../shared/trader/config';
import { MARKET_RULES, type SchoolView } from '../../../shared/trader/schoolMarket';
import { turnDay } from '../../../shared/unlimited';
import { openCoinPouches } from '../_shared/coinPouch';
import { recordMathsAnswers } from '../_shared/recordAnswers';
import { userIdFromToken } from '../_shared/signIn';
import { PICTURE_GAP_MINUTES } from '../../../shared/trader/gallery';
import { makeHandler, type ClassSettings, type GalleryRow, type Saved, type SeasonSystem, type StoredDay } from './handler';
import { admin } from '../_shared/admin';

declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (request: Request) => Response | Promise<Response>): void;
};

/** The private bucket for gallery pictures (20261103000300_trader_forge.sql): only the server key reaches it. */
const GALLERY_BUCKET = 'trader-gallery';

/** Logs say which database function failed and the error code, never who. */
const fail = (name: string, code: string | undefined) => console.error(`trader: ${name} failed (${code ?? 'unknown'})`);

Deno.serve(
  makeHandler({
    now: () => Date.now(),
    random: () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32,
    randomHex: (bytes) => Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, '0')).join(''),
    userIdFor: userIdFromToken(admin.auth),
    async settings(player): Promise<ClassSettings | null> {
      const [{ data, error }, who] = await Promise.all([admin.rpc('settings_of', { player }).maybeSingle(), admin.from('profiles').select('role').eq('id', player).maybeSingle()]);
      if (error || !data) {
        fail('settings', error?.code);
        return null;
      }
      const row = data as { trader_enabled?: boolean; trader_jumps?: number; trader_loans?: boolean; trader_maths?: string; trader_forge?: boolean; trader_forge_typing?: boolean; unlimited_days?: unknown; double_days?: unknown };
      return {
        enabled: row.trader_enabled === true,
        jumpsPerDay: Number.isInteger(row.trader_jumps) ? (row.trader_jumps as number) : 10,
        loans: row.trader_loans !== false,
        // 'choose' counts as on until pupils get a switch of their own (stage T.5).
        maths: parseMathsSwitch(row.trader_maths) !== 'off',
        forge: row.trader_forge === true,
        forgeTyping: row.trader_forge_typing !== false,
        // Unlimited today or a Century Chest Double Turns Day (twice the jumps; an unlimited day beats it). A teacher's own
        // game never runs out of jumps, for trying things out (Star Trader gives no hub points).
        ...turnDay(row, 'trader', { teacher: (who.data as { role?: string } | null)?.role === 'teacher' }),
        // A teacher's own game can take every quest to try them out (if the role can't be read, it's a pupil's game).
        allQuests: (who.data as { role?: string } | null)?.role === 'teacher',
      };
    },
    async schoolSeed(player) {
      const { data, error } = await admin.rpc('trader_school_seed', { player });
      if (error || !data) {
        fail('trader_school_seed', error?.code);
        return null;
      }
      const row = data as { seed: string; season: number };
      return { seed: row.seed, season: row.season };
    },
    async loadGame(player): Promise<Saved | null | 'busy'> {
      const { data, error } = await admin.rpc('trader_load', { player });
      if (error) {
        fail('trader_load', error.code);
        return 'busy';
      }
      if (!data) return null;
      const row = data as { game: Saved['game']; version: number; season: number };
      return { game: row.game, version: row.version, season: row.season };
    },
    async seasonSystem(player): Promise<SeasonSystem | null | 'busy'> {
      const { data, error } = await admin.rpc('trader_season_system', { player });
      if (error) {
        fail('trader_season_system', error.code);
        return 'busy';
      }
      if (!data) return null;
      const row = data as SeasonSystem;
      return { design: row.design, carry: row.carry };
    },
    async chooseSeason(player, choice, picture, name) {
      const { error } = await admin.rpc('trader_choose_season', { player, choice, picture_path: picture, picture_name: name });
      if (error) fail('trader_choose_season', error.code);
      return !error;
    },
    async request(player, requestId) {
      const { data, error } = await admin.rpc('trader_request', { player, request_id: requestId });
      if (error) {
        fail('trader_request', error.code);
        return 'busy';
      }
      return data ?? null;
    },
    async loadDay(player, day): Promise<StoredDay | null | 'busy'> {
      const { data, error } = await admin.rpc('trader_load_day', { player, day });
      if (error) {
        fail('trader_load_day', error.code);
        return 'busy';
      }
      if (!data) return null;
      const row = data as { questions: Question[]; answered: StoredDay['answered'] };
      return { questions: row.questions, answered: row.answered ?? {} };
    },
    async storeDay(player, day, questions) {
      const { error } = await admin.rpc('trader_store_day', { player, day, questions });
      if (error) fail('trader_store_day', error.code);
      return !error;
    },
    async mathsContext(player): Promise<MathsContext | null> {
      const { data, error } = await admin.rpc('space_maths_context', { player });
      if (error || !data) {
        fail('space_maths_context', error?.code);
        return null;
      }
      const context = data as {
        facts: MathsContext['facts'];
        settings: { enabledTables?: number[]; division?: boolean; missingFactor?: boolean | null; multipleChoice?: boolean };
        focus?: unknown;
      };
      const { enabledTables, division, missingFactor, multipleChoice } = context.settings;
      return {
        facts: context.facts,
        focus: parseFocus(context.focus),
        settings: { enabledTables, division, multipleChoice, ...(typeof missingFactor === 'boolean' ? { missingFactor } : {}) },
      };
    },
    async market(player, day): Promise<SchoolView | null> {
      const { data, error } = await admin.rpc('trader_market', { player, today: day, keep_pct: MARKET_RULES.keep });
      if (error || !data) {
        fail('trader_market', error?.code);
        return null;
      }
      const row = data as Partial<SchoolView>;
      return { pushes: Array.isArray(row.pushes) ? row.pushes : [], news: Array.isArray(row.news) ? row.news : [] };
    },
    openPouches: (player, version) => openCoinPouches((name, args) => admin.rpc(name, args), player, 'trader', version),
    async questLog(player) {
      const { data, error } = await admin.rpc('trader_quest_log_of', { player });
      if (error) {
        fail('trader_quest_log_of', error.code);
        return [];
      }
      return Array.isArray(data) ? data.filter((q): q is string => typeof q === 'string') : [];
    },
    async save(player, a) {
      const { data, error } = await admin.rpc('trader_save', {
        player,
        expected_version: a.expectedVersion,
        new_game: a.game,
        new_day: a.day,
        new_net_worth: Math.max(-2_000_000_000, Math.min(2_000_000_000, Math.round(a.netWorth))),
        // "On the Star Makers list": owns the old moon, or has built a sun in the Star Forge (the first one adds them to trader_moons).
        new_moon: a.game.t.moon || a.game.system?.sun?.built === true,
        new_season: a.season,
        request_id: a.requestId,
        reply: a.reply,
        claims: a.claims,
        market: a.market.length ? { pushes: a.market, ...MARKET_RULES, days: MARKET_DEPTH_DAYS } : null,
      });
      if (error) {
        fail('trader_save', error.code);
        return 'busy';
      }
      return typeof data === 'number' ? data : null;
    },
    async recordAnswers(player, once, answers: FactAnswer[]) {
      await recordMathsAnswers((name, args) => admin.rpc(name, args), player, answers, once, 'trader');
    },
    async gallery(player): Promise<GalleryRow[] | 'busy'> {
      const { data, error } = await admin.rpc('trader_gallery_list', { player });
      if (error) {
        fail('trader_gallery_list', error.code);
        return 'busy';
      }
      return Array.isArray(data) ? (data as GalleryRow[]) : [];
    },
    async pictureLinks(players) {
      if (!players.length) return {};
      const { data, error } = await admin.storage.from(GALLERY_BUCKET).createSignedUrls(players.map((p) => `${p}.webp`), 60 * 60);
      if (error || !data) {
        fail('gallery links', error?.name);
        return {};
      }
      const links: Record<string, string> = {};
      for (const row of data) if (row.path && row.signedUrl && !row.error) links[row.path.replace(/\.webp$/, '')] = row.signedUrl;
      return links;
    },
    async giftBox(player) {
      const { data, error } = await admin.rpc('trader_gift_box', { player });
      if (error || !data || typeof data !== 'object') {
        if (error) fail('trader_gift_box', error.code);
        return 'busy';
      }
      const box = data as { classmates?: unknown; waiting?: unknown };
      return { classmates: Array.isArray(box.classmates) ? box.classmates : [], waiting: Array.isArray(box.waiting) ? box.waiting : [] };
    },
    async giftOf(player, id) {
      const { data, error } = await admin.rpc('trader_gift_of', { player, gift: id });
      if (error) {
        fail('trader_gift_of', error.code);
        return 'busy';
      }
      const g = data as { good?: unknown; qty?: unknown } | null;
      return g && typeof g.good === 'number' && typeof g.qty === 'number' ? { good: g.good, qty: g.qty } : null;
    },
    async giveSticker(visitor, owner, sticker) {
      const { data, error } = await admin.rpc('trader_give_sticker', { visitor, owner, sticker });
      if (error) {
        fail('trader_give_sticker', error.code);
        return 'busy';
      }
      return data === 'own' || data === 'class' || data === 'none' ? data : 'ok';
    },
    async mayDraw(player) {
      const { data, error } = await admin.rpc('trader_gallery_drawn', { player, gap: `${PICTURE_GAP_MINUTES} minutes` });
      if (error) {
        fail('trader_gallery_drawn', error.code);
        return 'busy';
      }
      return data === true;
    },
    async storePicture(player, webp) {
      const { error } = await admin.storage.from(GALLERY_BUCKET).upload(`${player}.webp`, webp, { contentType: 'image/webp', upsert: true, cacheControl: '300' });
      if (error) fail('gallery picture', error.name);
      return !error;
    },
  }),
);
