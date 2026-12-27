/** Clan Quest, test version: clan creator, the Mines and fights. Nothing is saved; a refresh starts again. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { monsterWeek, suppliesOnSale, type Action, type MonsterOutcome, type RaidOutcome, type ShownFight } from '../../../shared/clans/actions';
import type { RecordedRound } from '../../../shared/clans/battleCry';
import type { FightState } from '../../../shared/clans/fight';
import type { Clan } from '../../../shared/clans/types';
import type { Draft } from '../../../shared/clans/create';
import { YEAR_BANDS, type YearBand } from '../../../shared/maths/practical';
import { CONFIG } from '../../../shared/clans/config';
import { useGameKeys } from '../../kit';
import { Creator } from './Creator';
import { Fight, type BestNote, type CryChecked } from './Fight';
import { MemberCard } from './MemberCard';
import { Church } from './Church';
import { Market } from './Market';
import { MonsterWarning, MonsterWeek, MonsterResult, type MonsterTry } from './MonsterWeek';
import { finishPracticeTry, startPracticeTry } from './monsterPlay';
import { Repick } from './Repick';
import { Mines, Results, depthArt } from './Mines';
import { repickDone, armyToLose, armyToWin, changeLook, questToday, questUsed, barracksAndFill, freshQuest, freshRaid, giveFollowers, giveGold, givePoints, giveSupplies, knockOutSome, pretendRaidFinish, pretendRaidStart } from './places';
import { VillageRaids, type RaidGo } from './VillageRaids';
import { BannerRain } from './RaidStage';
import { DuelArena, DuelAskBanner } from './Duels';
import { useDuels } from './useDuels';
import { useAskFromHub, useOpenFromHub } from '../../multiplayer/useAskFromHub';
import { pretendDuelApi } from './pretendDuels';
import type { DuelApi } from '../../data/clanDuel';
import { News } from './News';
import { MyVillage } from './MyVillage';
import { Raid } from './Raid';
import { Quest } from './Quest';
import { QUESTS } from '../../../shared/clans/quests';
import { Training } from './Training';
import { Scoreboard } from './Scoreboard';
import type { ClanSeasonSummary, HallRow } from '../../data/clans';
import { SeasonCeremony } from './SeasonCeremony';
import { HowToPlay } from './HowToPlay';
import { Achievements, VillageDone } from './Achievements';
import { AchievementPop } from '../../achievements/AchievementPop';
import { pretendNew } from '../../data/newAchievements';
import { SeasonRoad } from './SeasonRoad';
import { TownMap, hasTownMap, type TownPlace } from './TownMap';
import { empireOf, villageComplete } from '../../../shared/clans/empire';
import { awardNext, giveFame, newSeason, type ScoreRow } from './fame';
import { ACHIEVEMENTS, fameFor, type AchievementDef } from '../../../shared/clans/rewards';
import { earn, finishFight, newSession, skipDay, type FightSummary, type Session } from './session';
import { sessionFrom, type ClanServer, type ServerReply } from './remote';
import { bannerArt, questArt, sceneArt, type SceneId } from './art';
import { HubButtons } from './HubButtons';
import { StoryBook } from '../../kit/StoryBook';
import { StoryShelf } from '../../kit/StoryShelf';
import { useStories, useStoryOnce } from '../../kit/useStories';
import { monsterOf } from '../../../shared/clans/monster';
import { OPENING, arrivalStory, clanShelf } from './stories';
import './clans.css';

type Screen = 'home' | 'mines' | 'fight' | 'results' | 'market' | 'training' | 'church' | 'myvillage' | 'raid' | 'quest' | 'news' | 'classraid' | 'duels' | 'scoreboard' | 'achievements' | 'howto' | 'monster' | 'stories';

/** The painting across the top of each screen. Home has the town map instead (TownMap.tsx). The fight has none across the top (its mine zone is painted behind the
 * monsters, to keep the fight on one screen); its results get one from how it went (`afterFight`). */
const SCENE_FOR: Partial<Record<Screen, SceneId>> = {
  market: 'market', training: 'training', church: 'church',
  raid: 'raid', classraid: 'raid-hall', duels: 'duel-gate', quest: 'quests', news: 'news', scoreboard: 'scoreboard',
};

/** A wide painting, the 800 copy on phones. Only decoration, so screen readers skip it. */
function Scene({ name, art: { wide, small }, top }: { name: string; art: { wide?: string; small?: string }; top?: React.ReactNode }) {
  if (!wide) return null;
  const img = <img className="cq-scene" src={wide} srcSet={small && small !== wide ? `${small} 800w, ${wide} 1600w` : undefined} sizes="(max-width: 1100px) 100vw, 1100px" alt="" data-scene={name} />;
  return top ? <div className="cq-scenebox">{top}{img}</div> : img;
}

/** For James's test only: stands in for the Teacher page, which comes later. */
function SettingsStrip({ session, onChange, open }: { session: Session; onChange: (s: Session) => void; open: boolean }) {
  const s = session.settings;
  return (
    <details className="cq-settings" open={open}>
      <summary>Test settings (stand in for the Teacher page)</summary>
      <div className="cq-settings__row">
        <label>
          Year
          <select value={s.yearBand} onChange={(e) => onChange({ ...session, settings: { ...s, yearBand: Number(e.target.value) as YearBand } })}>
            {YEAR_BANDS.map((b) => <option key={b} value={b}>Year {b}</option>)}
          </select>
        </label>
        <label>
          Depth
          <input type="number" min={0} max={CONFIG.maxLevel} value={session.depth} onChange={(e) => onChange({ ...session, depth: Math.max(0, Math.min(CONFIG.maxLevel, Number(e.target.value) || 0)) })} />
        </label>
        <button type="button" className="cq-btn" onClick={() => onChange(skipDay(session))}>Skip a day</button>
        <span className="cq-soft">Day {session.day}</span>
      </div>
      <div className="cq-settings__row" role="group" aria-label="Test shortcuts">
        <button type="button" className="cq-btn" onClick={() => onChange(giveGold(session, 500))}>Give 500 gold (test only)</button>
        <button type="button" className="cq-btn" onClick={() => onChange(givePoints(session, 12))}>Give 12 training points to everyone (test only)</button>
        <button type="button" className="cq-btn" onClick={() => onChange(knockOutSome(session, 2))}>Knock out two members (test only)</button>
        <button type="button" className="cq-btn" onClick={() => onChange(giveFollowers(session, 100))}>Give 100 followers (test only)</button>
        <button type="button" className="cq-btn" onClick={() => onChange(barracksAndFill(session))}>Build the Barracks and fill it (test only)</button>
        <button type="button" className="cq-btn" onClick={() => onChange(armyToWin(session))}>Win the next raid (test only)</button>
        <button type="button" className="cq-btn" onClick={() => onChange(armyToLose(session))}>Lose the next raid (test only)</button>
        <button type="button" className="cq-btn" onClick={() => onChange(freshRaid(session))}>Allow another raid today (test only)</button>
        <button type="button" className="cq-btn" onClick={() => onChange(freshQuest(session))}>Allow another quest today (test only)</button>
        <button type="button" className="cq-btn" onClick={() => onChange(giveFame(session, 10))}>Give 10 fame (test only)</button>
        <button type="button" className="cq-btn" onClick={() => onChange(earn(session, { bosses: 1 }))}>Beat a boss: 5 fame and an achievement (test only)</button>
        <button type="button" className="cq-btn" onClick={() => onChange(awardNext(session))}>Earn the next achievement (test only)</button>
        <button type="button" className="cq-btn" onClick={() => onChange(giveSupplies(session))}>Give a full set of monster supplies (test only)</button>
        <button type="button" className="cq-btn" onClick={() => onChange(newSeason(session))}>Start a new season: fame back to 0 (test only)</button>
        <label>
          Try quest number
          <select value={session.questPick ?? 0} onChange={(e) => onChange({ ...session, questPick: Number(e.target.value) || undefined })}>
            <option value={0}>Today's quest</option>
            {QUESTS.map((q) => <option key={q.id} value={q.id}>{q.id}. {q.title}</option>)}
          </select>
        </label>
      </div>
    </details>
  );
}

/**
 * `initial` starts with a ready-made clan (for tests); normally you make one in the creator.
 * With a `server`, the clan lives on the server: it is loaded when this opens, every change is sent as an action, and
 * what the server answers replaces the browser's copy. With none (the test page), everything stays in the browser.
 */
export function ClanQuest({ seed = Date.now() | 0, initial = null, server, board, hall, typedNames = false, duelApi, pastSeason }: { seed?: number; initial?: Session | null; server?: ClanServer; board?: () => Promise<ScoreRow[]>; hall?: () => Promise<HallRow[] | null>; typedNames?: boolean; duelApi?: DuelApi;
  /** The last finished season, for the new-season ceremony (docs/plans/clans-season-end, stage 3). Left out: no ceremony. */
  pastSeason?: { load: () => Promise<ClanSeasonSummary | null>; seen: (season: number) => Promise<void> } }) {
  const [session, setSession] = useState<Session | null>(initial);
  // Live Clan Duels: the school's server, or pretend classmates' clans on the test page.
  const sessionRef = useRef<Session | null>(initial);
  sessionRef.current = session;
  const pretendDuels = useMemo(() => (server ? undefined : pretendDuelApi(() => sessionRef.current?.clan ?? null, { askMe: true })), [server]);
  const duels = useDuels(session ? duelApi ?? pretendDuels : undefined);
  const [screen, setScreen] = useState<Screen>('home');
  // "Yes" on the hub's challenge banner: say yes here as the banner's Duel! would, and open the Duel Arena.
  useAskFromHub(duels.asks.map((a) => a.duel), (id) => {
    void duels.send({ action: 'duel-answer', duel: id, accept: true });
    setScreen('duels');
  });
  // From the Lobby: the Duel Arena (after a challenge sent there, or "Carry on"), or the Village Raid screen.
  useOpenFromHub(!!session, (what) => {
    if (what === 'live') setScreen('duels');
    else if (what === 'raid') setScreen('classraid');
  });
  const [boss, setBoss] = useState(false);
  const [summary, setSummary] = useState<FightSummary | null>(null);
  const [loading, setLoading] = useState<'loading' | 'failed' | 'off' | null>(server ? 'loading' : null);
  /** With a server: the fight being played, as the server has it. */
  const [activeFight, setActiveFight] = useState<ShownFight | null>(null);
  const [fightKey, setFightKey] = useState(0);
  /** The monster try just finished (for the results screen), and with no server the practice try being played. */
  const [monsterDone, setMonsterDone] = useState<MonsterOutcome | null>(null);
  const [practiceFight, setPracticeFight] = useState<ShownFight | null>(null);
  const monsterOut = useRef<MonsterOutcome | null>(null);
  /** The Village Raid just finished (for the results screen). */
  const [raidDone, setRaidDone] = useState<RaidOutcome | null>(null);
  const raidOut = useRef<RaidOutcome | null>(null);
  /** True while a monster try is starting: the siege is shown before the fight, so the reply must not jump straight to it. */
  const holdFight = useRef(false);
  const activeRef = useRef<ShownFight | null>(null);
  /** What the server said when the last round ended the fight (it has been paid). */
  const outcome = useRef<FightSummary | null>(null);
  const [serverSeed, setServerSeed] = useState(seed);
  const [notice, setNotice] = useState('');
  /** Achievements just earned: a new list starts the shared AchievementPop. The first clan the screen sees is not celebrated: those were earned before. */
  const [celebrate, setCelebrate] = useState<AchievementDef[]>([]);
  const knownAchievements = useRef<string[] | null>(null);
  /** Was the village complete the last time we looked? (null until the first clan is seen: that one is not celebrated.) */
  const knownComplete = useRef<boolean | null>(null);
  const [villageDone, setVillageDone] = useState(false);
  /** The reply said a new season has just begun. */
  const [newSeasonNotice, setNewSeasonNotice] = useState(false);
  /** My last finished season (null until read, or none), and whether its ceremony is showing: by itself once, or again from the Hall. */
  const [past, setPast] = useState<ClanSeasonSummary | null>(null);
  const [ceremony, setCeremony] = useState<'first' | 'again' | null>(null);
  /** The last season has been looked up (or there is none to look up), so the stories know whether the ceremony comes first. */
  const [pastChecked, setPastChecked] = useState(!pastSeason);
  useEffect(() => {
    if (!pastSeason) return;
    let current = true;
    pastSeason.load().then((s) => {
      if (!current) return;
      setPastChecked(true);
      if (!s) return;
      setPast(s);
      if (!s.seen) setCeremony('first');
    }, () => current && setPastChecked(true));
    return () => {
      current = false;
    };
  }, [pastSeason]);
  /** The gold in a quest's Game Coins pouch, opened when the clan loaded (shown once). */
  const [pouchGold, setPouchGold] = useState(0);
  // Stories (docs/plans/stories/PLAN.md): the opening first, then the season monster's arrival when its week comes.
  const stories = useStories();
  // Never on top of the new-season ceremony: it shows first, then the story (both at once hid the ceremony and cut off the narrator).
  const opening = useStoryOnce(OPENING.id, loading === null && pastChecked && !ceremony);
  const monsterKind = monsterOf(session?.clock && session.clock.number > 0 ? session.clock.number : (session?.season ?? 1));
  const monsterHere = !!session && monsterWeek(session.clock);
  const arrival = useStoryOnce(arrivalStory(monsterKind).id, !!server && monsterHere && !opening.open && pastChecked && !ceremony && screen === 'home');
  /** The fame the last fight earned (the server's word), for the results screen. */
  const fameEarned = useRef(0);
  /** The last fight's best hit, for the results screen. */
  const bestNote = useRef<BestNote | undefined>(undefined);
  /** When a new screen opens, focus its heading so a keyboard or screen-reader user starts at the top of it (not on a button that is gone). */
  const root = useRef<HTMLDivElement>(null);
  // The Mines, the fight and the results page have their own keys (Enter, B, C, A, S, G...), so these stay off there.
  useGameKeys(root, screen !== 'mines' && screen !== 'fight' && screen !== 'results');
  const firstScreen = useRef(true);
  useEffect(() => {
    if (firstScreen.current) {
      firstScreen.current = false;
      return;
    }
    if (screen === 'fight') return;
    const heading = root.current?.querySelector<HTMLElement>('section h2, section h1');
    // A screen that has already put focus on its own first button (the quest does) keeps it.
    const now = document.activeElement;
    if (now && now !== document.body && root.current?.querySelector('section')?.contains(now)) return;
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
  }, [screen]);
  /** Actions go to the server one at a time, in the order they were made. */
  const line = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    if (!session) return;
    const now = session.achievements ?? [];
    if (knownAchievements.current === null) {
      knownAchievements.current = now;
      return;
    }
    const before = knownAchievements.current;
    knownAchievements.current = now;
    // The Master Builder badge has its own dialog (below), so it is left out of the small celebration.
    const fresh = ACHIEVEMENTS.filter((a) => now.includes(a.id) && !before.includes(a.id) && a.id !== 'cq-master-builder');
    if (fresh.length) setCelebrate(fresh);
  }, [session]);

  useEffect(() => {
    if (!session) return;
    const complete = villageComplete(empireOf(session.clan));
    const before = knownComplete.current;
    knownComplete.current = complete;
    if (before === false && complete) setVillageDone(true);
  }, [session]);

  /** How many actions have been sent and not answered yet. */
  const waiting = useRef(0);

  /** Take the server's word. While more actions are still on their way, only the last answer is shown, so the screen does not flicker back. */
  const take = (reply: ServerReply) => {
    setServerSeed(reply.seed);
    if (reply.newSeason) setNewSeasonNotice(true);
    if (reply.ok && reply.pouch) setPouchGold(reply.pouch.amount);
    if (waiting.current === 0) {
      setSession((previous) => (reply.state ? sessionFrom(reply.state, previous) : previous));
      // A fight is open on the server (this was opened after a refresh, or on another Chromebook): go straight back to it.
      const open = reply.state?.fight;
      if (open && !activeRef.current && !holdFight.current) {
        activeRef.current = open;
        setActiveFight(open);
        setScreen('fight');
      }
    }
    if (!reply.ok) setNotice(reply.say);
    else if (waiting.current === 0) setNotice('');
  };
  /** The server's copy of the fight is the truth: show the fight again from it, or leave if it is over. */
  const resyncFight = (fight: ShownFight | null | undefined) => {
    activeRef.current = fight ?? null;
    setActiveFight(fight ?? null);
    setFightKey((k) => k + 1);
    if (!fight) setScreen('home');
  };
  const open = () => {
    if (!server) return;
    setLoading('loading');
    server.send({ type: 'load' }).then((reply) => { take(reply); setLoading(null); }, (error) => setLoading((error as { off?: boolean }).off ? 'off' : 'failed'));
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(open, [server]);

  /** A screen changed something. Show it at once, and (with a server) ask the server to do the same: its answer wins. */
  const change = (next: Session, action?: Action) => {
    if (!server || !action) return setSession(next);
    const before = session;
    setSession(next);
    setNotice('');
    waiting.current++;
    line.current = line.current.then(async () => {
      try {
        const reply = await server.send(action);
        waiting.current--;
        take(reply);
      } catch {
        waiting.current--;
        // Not saved. Ask for the clan as the server has it; if even that fails, put things back as they were.
        try {
          const reply = await server.send({ type: 'load' });
          take(reply);
        } catch {
          setSession(before);
        }
        setNotice("We couldn't reach the server, so that didn't happen. Please try again.");
      }
    });
  };
  /** Send an action to the server and give back its answer (for screens that need the answer, like a raid). Same line as every other action. */
  const ask = server
    ? (action: Action) =>
        new Promise<ServerReply>((resolve, reject) => {
          waiting.current++;
          line.current = line.current.then(async () => {
            try {
              const reply = await server.send(action);
              waiting.current--;
              take(reply);
              resolve(reply);
            } catch (error) {
              waiting.current--;
              reject(error);
            }
          });
        })
    : undefined;
  const create = (clan: Clan, choices: { name: string; drafts: Draft[] }) => {
    if (!server) return setSession(newSession(clan, seed));
    server.send({ type: 'create', ...choices }).then(take, () => setNotice("We couldn't reach the server, so your clan wasn't made. Please try again."));
    setScreen('home');
  };

  /** Start a mine fight. With a server it asks for one (the server picks the monsters and takes a fight off today's count). */
  const startFight = (b: boolean) => {
    if (!server || !session) {
      setBoss(b);
      setMonsterDone(null);
      setRaidDone(null);
      setPracticeFight(null);
      setScreen('fight');
      return;
    }
    setMonsterDone(null);
    setRaidDone(null);
    waiting.current++;
    line.current = line.current.then(async () => {
      try {
        // `ladder`: this screen can show Battle Cry questions from the child's own maths.
        const reply = await server.send({ type: 'fightStart', depth: session.depth, boss: b, ladder: true });
        waiting.current--;
        take(reply);
        if (reply.ok && reply.state?.fight) {
          activeRef.current = reply.state.fight;
          setActiveFight(reply.state.fight);
          setScreen('fight');
        }
      } catch {
        waiting.current--;
        setNotice("We couldn't reach the server, so the fight didn't start. Please try again.");
      }
    });
  };
  /** Each round played is sent as it happens, so the server keeps the fight. Its answer says when the fight is over and paid. */
  const sendRound = (round: number, played: RecordedRound) => {
    if (!server) return;
    waiting.current++;
    line.current = line.current.then(async () => {
      try {
        const reply = await server.send({ type: 'fightRound', round, orders: played.orders, cry: played.cry });
        waiting.current--;
        take(reply);
        if (reply.ok && reply.result.type === 'fightRound' && reply.result.over) {
          outcome.current = reply.result.summary;
          fameEarned.current = reply.result.earned ? fameFor(reply.result.earned) : 0;
          monsterOut.current = reply.result.monster ?? null;
          raidOut.current = reply.result.raid ?? null;
          activeRef.current = null;
        } else if (reply.ok && reply.state?.fight) {
          // The server's copy, with this round in it, in case the fight has to be shown again.
          activeRef.current = reply.state.fight;
        } else if (!reply.ok) {
          resyncFight(reply.state?.fight);
        }
      } catch {
        waiting.current--;
        try {
          const reply = await server.send({ type: 'load' });
          take(reply);
          resyncFight(reply.state?.fight);
        } catch {
          // Nothing more to do: the fight is safe on the server and is shown again when the connection is back.
        }
        setNotice("We couldn't reach the server, so that round wasn't saved. Please try again.");
      }
    });
  };
  /** A ladder fight's Battle Cry answer, marked by the server (in the same line as the rounds, so they stay in order). */
  const checkCry = async (round: number, answer: number, ms: number): Promise<CryChecked> => {
    const reply = await ask!({ type: 'cryCheck', round, answer, ms }).catch(() => {
      throw new Error('We couldn’t reach the server to check that. Try again.');
    });
    if (!reply.ok || reply.result.type !== 'cryCheck') throw new Error(reply.ok ? 'We couldn’t check that one. Try again.' : reply.say);
    // Keep the server's copy with this mark, so showing the fight again replays it the same way.
    if (reply.state?.fight) activeRef.current = reply.state.fight;
    return { correct: reply.result.correct, answer: reply.result.answer, given: reply.result.given, end: reply.result.end };
  };
  /** The fight screen is done. With a server, wait for the answer to the last round, then show how it went. */
  const finishServer = () => {
    line.current = line.current.then(() => {
      const summary = outcome.current;
      outcome.current = null;
      if (summary) {
        setMonsterDone(monsterOut.current);
        monsterOut.current = null;
        setRaidDone(raidOut.current);
        raidOut.current = null;
        setSummary(summary);
        setActiveFight(null);
        setScreen('results');
      } else if (activeRef.current) {
        setNotice('The server has not finished that fight yet. Here it is again.');
        resyncFight(activeRef.current);
      }
    });
  };

  /** Today's monster try. With a server it sends monsterStart (the siege answer) and gives back how the siege went; without one it is Practice. */
  const startMonster = async (answer: number | null): Promise<MonsterTry> => {
    if (!server || !session) {
      const out = startPracticeTry(session!, answer);
      setSession(out.session);
      return { ok: true, resumed: false, right: out.right, answer: out.answer, siege: out.siege, open: out.open };
    }
    holdFight.current = true;
    let reply: ServerReply;
    try {
      reply = await ask!({ type: 'monsterStart', siege: answer });
    } finally {
      holdFight.current = false;
    }
    const open = reply.state?.fight;
    if (!reply.ok || reply.result.type !== 'monsterStart' || !open?.monster) {
      // The screen shows the words itself, so the banner at the top stays quiet.
      setNotice('');
      return { ok: false, say: reply.ok ? 'The monster try did not start. Please try again.' : reply.say };
    }
    return { ok: true, resumed: reply.result.resumed, right: reply.result.right, answer: reply.result.answer, siege: open.monster.siege, open };
  };
  /** A Village Raid on a classmate. With a server it sends raidStart (the siege question was marked by `ask`); without one it is Practice. */
  const startRaid = async (target: string): Promise<RaidGo> => {
    if (!server || !session) {
      const out = pretendRaidStart(session!, target);
      if (!out.ok) return { ok: false, say: out.say };
      setSession(out.session);
      return { ok: true, resumed: false, open: out.open, breach: out.breach, tower: out.tower, right: null };
    }
    holdFight.current = true;
    let reply: ServerReply;
    try {
      reply = await ask!({ type: 'raidStart', target });
    } finally {
      holdFight.current = false;
    }
    const open = reply.state?.fight;
    if (!reply.ok || reply.result.type !== 'raidStart' || !open?.raid) {
      setNotice('');
      return { ok: false, say: reply.ok ? 'The raid did not start. Please try again.' : reply.say };
    }
    return { ok: true, resumed: reply.result.resumed, open, breach: reply.result.breach, tower: reply.result.tower, right: reply.result.right };
  };
  /** The siege is over: on to the clan fight (a monster try's or a raid's). */
  const enterMonsterFight = (open: ShownFight) => {
    setMonsterDone(null);
    setRaidDone(null);
    if (!server) setPracticeFight(open);
    else {
      activeRef.current = open;
      setActiveFight(open);
      setFightKey((k) => k + 1);
    }
    setScreen('fight');
  };

  const finish = (fight: FightState) => {
    if (!session) return;
    if (practiceFight?.raid) {
      const done = pretendRaidFinish(session, practiceFight.raid, fight);
      setSession(done.session);
      fameEarned.current = 0;
      setSummary({ result: fight.result, gold: done.outcome.gold, followers: 0, xp: session.clan.members.map(() => 0), levels: session.clan.members.map(() => 0) });
      setMonsterDone(null);
      setRaidDone(done.outcome);
      setPracticeFight(null);
      setScreen('results');
      return;
    }
    if (practiceFight) {
      const done = finishPracticeTry(session, practiceFight, fight);
      setSession(done.session);
      fameEarned.current = 0;
      setSummary(done.summary);
      setMonsterDone(done.monster);
      setPracticeFight(null);
      setScreen('results');
      return;
    }
    setMonsterDone(null);
    const done = finishFight(session, fight, boss);
    setSession(done.session);
    fameEarned.current = done.fame;
    setSummary(done.summary);
    setScreen('results');
  };

  // After a fight: the victory painting for a win, the rest painting when the clan was knocked out, the Mines otherwise.
  const afterFight: SceneId | undefined = screen === 'results' && summary ? (summary.result === 'won' ? 'victory' : summary.result === 'lost' ? 'rest' : 'mines') : undefined;
  const scene = loading !== null ? undefined : session ? afterFight ?? SCENE_FOR[screen] : 'creator';
  // Today's quest has its own painting (all day, done or not); the general one is only for a day with no quest.
  const quest = screen === 'quest' && session ? questToday(session) : null;
  // A new season has reset the clan and it has not said "keep going" yet: it may pick its members' races and classes again first.
  // The same painting, dimmed, behind the whole screen (the town on the home screen).
  const backdrop = quest ? questArt(quest.title).small : scene ? sceneArt(scene).small : session && screen === 'home' ? sceneArt('town').small : undefined;
  const repicking = !!session && session.clan.repick !== undefined && session.clan.repick === session.clan.season;
  // The title sits on the top left of the screen's painting and the gold, followers and fame on its top right (James, 17 Nov 2026).
  // Screens with no painting keep it as a plain line above.
  const onPicture = loading === null && screen !== 'fight' && (session && (screen === 'quest' || screen === 'results' || screen === 'myvillage' || screen === 'mines') ? true : session && screen === 'home' ? !repicking && hasTownMap() : !!scene && !!sceneArt(scene).wide);
  const top = (over: boolean) => (
    <header className={over ? 'cq-top cq-top--over' : 'cq-top'}>
      <div className="cq-top__title"><HubButtons /><h1>Clan Quest</h1></div>
      <span className="cq-soft">{session ? `${session.clan.gold} gold · ${session.clan.followers} followers · ${session.fame ?? 0} fame` : 'Test version: nothing is saved'}</span>
    </header>
  );

  return (
    // The whole window, over the hub's bar, like Star Trader and Dragon Maths (James, 18 Nov 2026).
    <div className="cq-window">
    <div className="cq" ref={root}>
      {backdrop && <div className="cq-backdrop" style={{ '--cq-backdrop': `url("${backdrop}")` } as React.CSSProperties} />}
      {/* In a fight the picture gets the room: no title, gold, followers or fame (the fight names itself for screen readers). */}
      {screen !== 'fight' && !onPicture && top(false)}
      {/* The quest is one painted stage of its own (Quest.tsx), so no painting across the top. */}
      {screen !== 'quest' && screen !== 'results' && scene && <Scene key={scene} name={scene} art={sceneArt(scene)} top={onPicture ? top(true) : undefined} />}
      {/* The shared earn moment: the server's new Clan Quest achievements (on the test page, the ones just seen here). */}
      <AchievementPop games={['clan-quest']} watch={celebrate.length ? celebrate : null} off={!server} pretend={pretendNew('clan-quest', celebrate)} />
      {villageDone && <VillageDone onClose={() => setVillageDone(false)} />}
      {opening.open && <StoryBook story={OPENING} blanks={{ clan: session?.clan.name ?? 'your clan' }} endLabel="Let's go!" onClose={opening.close} className="cq-storybook" />}
      {!opening.open && arrival.open && session && (
        <StoryBook story={arrivalStory(monsterKind)} blanks={{ clan: session.clan.name }} endLabel="To the walls!" onClose={arrival.close} className="cq-storybook" />
      )}
      <TrophyWonLine games={['clan-quest']} watch={monsterDone ?? (villageDone ? 'village' : null)} off={!server} />
      {ceremony && past && loading === null && (
        <SeasonCeremony
          summary={past}
          canRepick={ceremony === 'first' && repicking}
          onDone={(next) => {
            if (ceremony === 'first') void pastSeason?.seen(past.season);
            setPast({ ...past, seen: true });
            setCeremony(null);
            setNewSeasonNotice(false);
            if (next === 'keep' && session && repicking) change(repickDone(session), { type: 'repickDone' });
            // Watched again from the Hall: back to the Hall, which is still open underneath.
            if (ceremony === 'first') setScreen('home');
          }}
        />
      )}
      {newSeasonNotice && !ceremony && (
        <div className="cq-celebrate" role="status">
          <p>A new season has begun! Your clan starts fresh. Your badges and the Hall of Legends stay forever.</p>
          <button data-key="enter" type="button" className="cq-btn" onClick={() => setNewSeasonNotice(false)}>OK</button>
        </div>
      )}
      {pouchGold > 0 && (
        <div className="cq-celebrate" role="status">
          <p>💰 Quest pouch: +{pouchGold.toLocaleString()} gold!</p>
          <button data-key="enter" type="button" className="cq-btn" onClick={() => setPouchGold(0)}>OK</button>
        </div>
      )}
      {notice && <p className="cq-note" role="alert">{notice}</p>}
      {loading === 'loading' ? (
        <p role="status">Opening your clan…</p>
      ) : loading === 'failed' ? (
        <div className="cq-panel" role="alert">
          <p>We couldn't reach your clan just now.</p>
          <button data-key="enter" type="button" className="cq-btn cq-btn--hot" onClick={open}>Try again</button>
        </div>
      ) : loading === 'off' ? (
        <p className="cq-panel" role="status">Clan Quest isn't switched on yet. Ask your teacher when it will be ready!</p>
      ) : !session ? (
        <Creator seed={serverSeed} typedNames={typedNames} onDone={(clan, choices) => { create(clan, choices); setScreen('home'); }} />
      ) : (
        <>
          {screen === 'home' && repicking && <Repick session={session} typedNames={typedNames} onChange={change} />}
          {screen === 'home' && !repicking && (
            <section aria-label="Your clan">
              {hasTownMap() && (
                <TownMap
                  top={onPicture ? top(true) : undefined}
                  onGo={(place: TownPlace) => setScreen(place)}
                  shown={['mines', 'market', 'news', 'myvillage', 'training', 'church', 'scoreboard', 'quest', ...((monsterWeek(session.clock) || !server) ? ['monster' as const] : [])]}
                  hot={[...(monsterWeek(session.clock) ? ['monster' as const] : []), ...(questUsed(session) ? [] : ['quest' as const]), ...(session.fightsLeft > 0 ? ['mines' as const] : [])]}
                  notes={{
                    mines: session.unlimitedToday ? undefined : session.fightsLeft > 0 ? `${session.fightsLeft} fight${session.fightsLeft === 1 ? '' : 's'} left` : 'no fights left',
                    quest: questUsed(session) ? 'done today' : undefined,
                    monster: monsterWeek(session.clock) ? 'is here!' : 'practice',
                  }}
                />
              )}
              <div className="cq-clanhead">
                {bannerArt(session.clan.name) && <img className="cq-clanbanner" src={bannerArt(session.clan.name)} alt="" />}
                <div>
                  <h2>{session.clan.name}</h2>
                </div>
              </div>
              <div className="cq-cards cq-cards--lineup">
                {session.clan.members.map((m, i) => (
                  <MemberCard key={m.name} member={m} leader={i === 0} portrait={8} onLook={(look) => { const next = changeLook(session, i, look); if (next) change(next, { type: 'look', member: i, look }); }} />
                ))}
              </div>
              <SeasonRoad clock={session.clock} clan={session.clan} />
              {session.notes && session.notes.length > 0 && (
                <div className="cq-panel" role="group" aria-label="While you were away">
                  <h3>While you were away</h3>
                  <ul>{session.notes.map((n) => <li key={n}>{n}</li>)}</ul>
                </div>
              )}
              {suppliesOnSale(session.clock) && !monsterWeek(session.clock) && <MonsterWarning clock={session.clock} />}
              <div className="cq-actions">
                {/* The town map above is the way to every place; this list is only for when the map can't be shown. */}
                {!hasTownMap() && (
                  <>
                  <button data-key="enter" type="button" className="cq-btn cq-btn--hot" onClick={() => setScreen('mines')}>Go to the Mines</button>
                  {(monsterWeek(session.clock) || !server) && (
                    <button type="button" className="cq-btn cq-btn--hot" onClick={() => setScreen('monster')}>{monsterWeek(session.clock) ? 'The Monster' : 'The Monster (practice)'}</button>
                  )}
                  <button type="button" className="cq-btn" onClick={() => setScreen('market')}>The Market</button>
                  <button type="button" className="cq-btn" onClick={() => setScreen('training')}>The Training Hall</button>
                  <button type="button" className="cq-btn" onClick={() => setScreen('church')}>The Church</button>
                  <button type="button" className="cq-btn cq-btn--hot" onClick={() => setScreen('myvillage')}>My Village</button>
                  <button type="button" className="cq-btn" onClick={() => setScreen('quest')}>{questUsed(session) ? 'Quest (done for today)' : 'Quest'}</button>
                  <button type="button" className="cq-btn" onClick={() => setScreen('news')}>News</button>
                  <button type="button" className="cq-btn" onClick={() => setScreen('scoreboard')}>Scoreboard</button>
                  </>
                )}
                <button type="button" className="cq-btn" onClick={() => setScreen('howto')}>How to play</button>
                <button type="button" className="cq-btn" onClick={() => setScreen('stories')}>📖 Stories</button>
                <button type="button" className="cq-btn" onClick={() => setScreen('achievements')}>Achievements ({(session.achievements ?? []).length} of {ACHIEVEMENTS.length})</button>
              </div>
            </section>
          )}
          {screen === 'mines' && (
            <Mines top={onPicture ? top(true) : undefined} session={session} onDepth={(depth) => setSession({ ...session, depth })} onBack={() => setScreen('home')} onGo={startFight} />
          )}
          {screen === 'monster' && <MonsterWeek session={session} practice={!server} ask={ask} onTry={startMonster} onFight={enterMonsterFight} onBack={() => setScreen('home')} />}
          {screen === 'market' && <Market session={session} ask={ask} onChange={change} onBack={() => setScreen('home')} />}
          {screen === 'training' && <Training session={session} onChange={change} onBack={() => setScreen('home')} />}
          {screen === 'church' && <Church session={session} onChange={change} onBack={() => setScreen('home')} />}
          {screen === 'myvillage' && <MyVillage top={onPicture ? top(true) : undefined} session={session} onChange={change} onBack={() => setScreen('home')} onRaid={() => setScreen('raid')} onClassRaid={() => setScreen('classraid')} onDuels={() => setScreen('duels')} />}
          {screen === 'duels' && <DuelArena session={session} duels={duels} ask={ask} onBack={() => setScreen('myvillage')} />}
          {screen !== 'duels' && screen !== 'fight' && <DuelAskBanner duels={duels} onYes={(id) => { void duels.send({ action: 'duel-answer', duel: id, accept: true }); setScreen('duels'); }} />}
          {screen === 'raid' && <Raid session={session} onChange={change} onBack={() => setScreen('myvillage')} />}
          {screen === 'news' && <News session={session} onBack={() => setScreen('home')} />}
          {screen === 'scoreboard' && <Scoreboard session={session} load={board} hall={hall} past={past ?? undefined} onWatch={past ? () => setCeremony('again') : undefined} onBack={() => setScreen('home')} />}
          {screen === 'stories' && (
            <section className="cq-panel" aria-label="Stories">
              <h2>📖 Stories</h2>
              <StoryShelf stories={clanShelf(monsterKind, monsterHere, stories.hasSeen)} book={{ blanks: { clan: session.clan.name }, className: 'cq-storybook' }} />
              <button data-key="esc" type="button" className="cq-btn" onClick={() => setScreen('home')}>Back</button>
            </section>
          )}
          {screen === 'howto' && <HowToPlay fightsPerDay={session.fightsPerDay} onBack={() => setScreen('home')} />}
          {screen === 'achievements' && <Achievements session={session} onBack={() => setScreen('home')} />}
          {screen === 'classraid' && <VillageRaids session={session} ask={ask} onStart={startRaid} onFight={enterMonsterFight} onBack={() => setScreen('myvillage')} onDuels={() => setScreen('duels')} />}
          {screen === 'quest' && <Quest key={`${session.day}-${session.questPick ?? 0}`} top={onPicture ? top(true) : undefined} session={session} ask={ask} onChange={change} onBack={() => setScreen('home')} />}
          {screen === 'fight' && !server && <Fight key={`${session.fightNo}-${practiceFight ? 'monster' : 'mines'}`} session={session} boss={boss} open={practiceFight ?? undefined} onFinish={(f, b) => { bestNote.current = b; finish(f); }} />}
          {screen === 'fight' && server && activeFight && (
            <Fight key={`${activeFight.no}-${fightKey}`} session={session} open={activeFight} boss={activeFight.boss} onRound={sendRound} onCheck={checkCry} onFinish={(_f, b) => { bestNote.current = b; finishServer(); }} />
          )}
          {screen === 'results' && summary && raidDone && (
            <Results
              summary={summary} members={session.clan.members} fame={fameEarned.current} onDone={() => setScreen('home')}
              best={bestNote.current} top={top(true)} art={sceneArt(raidDone.won ? 'victory' : 'raid-camp').wide ? sceneArt(raidDone.won ? 'victory' : 'raid-camp') : sceneArt('raid')}
              raid={{ title: raidDone.won ? 'Raid won!' : summary.result === 'fled' ? 'Back safe' : 'Good try!', banners: raidDone.banners, rain: raidDone.banners > 0 && <BannerRain clan={session.clan.name} count={raidDone.banners} /> }}
              extra={(
                <div className="cq-panel" role="status">
                  <p>{raidDone.won ? `Your heroes beat the ${raidDone.name} clan's defenders!` : `The ${raidDone.name} clan's village held this time.`} Nothing was lost on either side.</p>
                  <button type="button" className="cq-btn" onClick={() => setScreen('classraid')}>More Village Raids</button>
                </div>
              )}
            />
          )}
          {screen === 'results' && summary && !raidDone && (
            <Results
              summary={summary} members={session.clan.members} fame={fameEarned.current} onDone={() => setScreen('home')}
              best={bestNote.current} top={top(true)} art={monsterDone && afterFight ? sceneArt(afterFight) : depthArt(session.depth)}
              extra={monsterDone && <MonsterResult outcome={monsterDone} session={session} />}
              onMines={!monsterDone && (session.fightsLeft > 0 || session.unlimitedToday === true) && session.clan.members.some((m) => !m.knockedOut) ? () => setScreen('mines') : undefined}
            />
          )}
          {/* Test only: at the bottom, so each place's name and Back button can sit on its painting. */}
          {!server && <SettingsStrip session={session} onChange={setSession} open={screen === 'home'} />}
        </>
      )}
    </div>
    </div>
  );
}
