/**
 * The whole of Gem Keep: the campaign map, and a level once one is picked.
 *
 * It doesn't save anything itself: it reports levels, Level Keys and maths records through
 * the `on…` props (GemKeepPlay saves them to the student's account). Without those props
 * (the stand-alone preview, tests), progress is kept in this browser as in the class trial.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { CAMPAIGN } from '../../../../shared/gem-keep/levels';
import { WORLD_SIZE, worldOf } from '../../../../shared/gem-keep/config';
import { trackUrl, useMusic } from '../../classlive/music';
import { NO_LADDER } from '../../../../shared/maths/place';
import { AUTO_FOCUS, currentFocus as anyFocus, focusKey, focusNote, hasFocus, makeFocusPack, type MathsFocus } from '../../../../shared/maths/focus';
import { showingPack, type ShowingPack, type ShownAnswer } from '../../../../shared/maths/claim';
import type { FactStats } from '../../../../shared/maths/leitner';
import type { SkillPack } from '../../../../shared/maths/skillPack';
import { asksOf, type LiteracyAsks } from '../../../literacy/asks';
import { StoryBook, StoryShelf, useGameKeys, useStories, useStoryOnce } from '../../../kit';
import type { Story } from '../../../../shared/kit/stories';
import { TALE_GOALS, taleMet, taleWords } from '../../../../shared/gem-keep/tale';
import { ENDING, ENDING_2, OPENING, THIEF, chapterStory, taleId, taleShelf, taleStory, worldWon } from '../stories';
import { boardUrl, campaignUrl } from '../art';
import type { GameEngine } from '../engine/GameEngine';
import { isUnlocked, keyPassedToday, loadProgress, saveProgress, withKey, withWin, type CampaignProgress } from '../progress';
import { DEFAULT_SETTINGS, type GemKeepSettings } from '../settings';
import { TEXT } from '../strings';
import { CampaignMap } from './CampaignMap';
import { GemBook } from './GemBook';
import { BOOK_KEYS, ENDLESS, ENDLESS_LEVEL, heroicLevel, NO_EXTRAS, type GemKeepExtras } from '../../../../shared/gem-keep/modes';
import type { ExtraItem } from '../../../../shared/gem-keep/save';
import { GemKeepGame, type LevelEnd } from './GemKeepGame';

/** A finished level, with the maths answered during it. */
export interface FinishedLevel extends LevelEnd {
  levelId: string;
  asked: number;
  right: number;
}

/**
 * Gem Keep always asks from the maths ladder (James, 17 Dec 2026), whatever the class's auto switch says: a teacher's or the
 * pupil's own focus still picks ladder skills, as in every game; with none, the pupil's place on the ladder.
 */
function currentFocus(focus: MathsFocus | null | undefined): MathsFocus {
  const now: MathsFocus = anyFocus(focus);
  const ladder = now.ladder ?? NO_LADDER;
  if (hasFocus(now) || ladder.on) return now;
  return { ...anyFocus(focus), ladder: { ...ladder, on: true } };
}

/** Answers and right answers in all the records so far. */
function totals(pack: SkillPack) {
  const asks = asksOf(pack);
  if (asks) return { asked: asks.asked, right: asks.right };
  let asked = 0;
  let right = 0;
  for (const s of pack.stats()) {
    asked += s.attempts;
    right += s.correct;
  }
  return { asked, right };
}

export function GemKeepCampaign({
  settings = DEFAULT_SETTINGS,
  initialProgress,
  initialFacts = [],
  note = TEXT.savedHere,
  onProgress = saveProgress,
  onLevelEnd,
  onKey,
  onAnswers,
  onEngine,
  focus = AUTO_FOCUS,
  loadFocus,
  literacy,
  after,
  initialExtras = NO_EXTRAS,
  onExtra,
  onExtras,
}: {
  /** World 2 extras when Gem Keep opened: Gem Book, Keep look, best Endless wave, Heroic wins. */
  initialExtras?: GemKeepExtras;
  /** Something to save to the account (new Gem Book pages, a look, an Endless go, a Heroic win). */
  onExtra?: (item: ExtraItem) => void;
  /** The extras changed (to keep the offline copy). */
  onExtras?: (extras: GemKeepExtras) => void;
  settings?: GemKeepSettings;
  /** The maths focus when Gem Keep opened. Auto (the default) is the campaign's own tables, as always. */
  focus?: MathsFocus;
  /**
   * Asks for the focus again. It is asked when a level is about to start, so a change (a teacher sets or ends a focus) shows up
   * in the next level, never halfway through one.
   */
  loadFocus?: () => Promise<MathsFocus>;
  /** While Literacy is picked: its questions, in place of the maths ones. The server saves each answer as it marks it. */
  literacy?: LiteracyAsks;
  /** Saved progress. Default: what this browser kept. */
  initialProgress?: CampaignProgress;
  /** Saved maths records. */
  initialFacts?: FactStats[];
  /** The line under the map (about saving). */
  note?: string;
  /** The progress changed (stars or a Level Key). */
  onProgress?: (progress: CampaignProgress) => void;
  onLevelEnd?: (level: FinishedLevel) => void;
  /** A Level Key round finished: right answers out of 5. */
  onKey?: (levelId: string, right: number) => void;
  /**
   * The answers given since the last report (oldest first), and the records they make.
   * Called after each level, Level Key and when leaving.
   */
  onAnswers?: (answers: ShownAnswer[], facts: FactStats[]) => void;
  onEngine?: (engine: GameEngine) => void;
  /** Shown under the map or level, inside the full-window layer (the trophy line). */
  after?: ReactNode;
}) {
  const [progress, setProgress] = useState<CampaignProgress>(() => initialProgress ?? loadProgress());
  const [playing, setPlaying] = useState<number | null>(null);
  // Heroic (a 3-star level again, tougher) or Endless Depths (played on level 12's cave); null = the level itself.
  const [mode, setMode] = useState<'heroic' | 'endless' | null>(null);
  const [extras, setExtras] = useState<GemKeepExtras>(initialExtras);
  const [bookOpen, setBookOpen] = useState(false);
  function changeExtras(change: (x: GemKeepExtras) => GemKeepExtras, item?: ExtraItem) {
    setExtras((x) => {
      const next = change(x);
      onExtras?.(next);
      return next;
    });
    if (item) onExtra?.(item);
  }
  // One set of maths records for the whole visit, so mastery carries from level to level. The pack follows the maths focus:
  // the pupil's ladder place with no focus (always on in Gem Keep), the focus with one. It changes only between levels.
  const packOptions = { enabledTables: settings.enabledTables, division: settings.division };
  const [packFocus, setPackFocus] = useState<MathsFocus>(() => currentFocus(focus));
  // Answers carry the question as shown, so the server marks them itself.
  const [pack, setPack] = useState<ShowingPack>(() => showingPack(makeFocusPack(initialFacts, packFocus, packOptions)));
  // The answer totals when this attempt at the level began, to count the answers in it.
  const asking: SkillPack = literacy ?? pack;
  const startTotals = useRef(totals(asking));
  const begin = useCallback((from: SkillPack = asking) => {
    startTotals.current = totals(from);
  }, [asking]);

  function update(change: (p: CampaignProgress) => CampaignProgress) {
    setProgress(change);
  }

  // Tell the page after the change has happened (never while drawing).
  const shown = useRef(progress);
  useEffect(() => {
    if (shown.current === progress) return;
    shown.current = progress;
    onProgress(progress);
  }, [progress, onProgress]);

  // Every answer, kept until it's reported.
  const unreported = useRef<ShownAnswer[]>([]);
  useEffect(() => pack.onAnswer((answer) => unreported.current.push(answer)), [pack]);
  const reportFacts = useCallback(() => {
    if (unreported.current.length === 0) return;
    const answers = unreported.current;
    unreported.current = [];
    onAnswers?.(answers, pack.stats());
  }, [onAnswers, pack]);

  // Leaving the game (or the tab going to the background) saves the maths records too.
  useEffect(() => {
    const hidden = () => document.visibilityState === 'hidden' && reportFacts();
    document.addEventListener('visibilitychange', hidden);
    return () => {
      document.removeEventListener('visibilitychange', hidden);
      reportFacts();
    };
  }, [reportFacts]);

  /** The focus for the level about to start. A slow or failed lookup never holds up a level: the last one is kept. */
  async function freshFocus(): Promise<MathsFocus> {
    if (!loadFocus) return currentFocus(focus);
    const answer = await Promise.race([loadFocus().catch(() => null), new Promise<null>((done) => window.setTimeout(() => done(null), 1500))]);
    return currentFocus(answer ?? packFocus);
  }

  // The Keeper's Tale (docs/plans/stories/PLAN.md, ST.4): the opening on the map once, a chapter page before each level the
  // first time, a Tale page for winning a level's Tale challenge (seen = the Tale star), the ending once all ten are won.
  const stories = useStories();
  const taleWon = CAMPAIGN.map((_, i) => stories.hasSeen(taleId(i)));
  const opening = useStoryOnce(OPENING.id, playing === null);
  const won = (i: number) => !!taleWon[i];
  const ending = useStoryOnce(ENDING.id, playing === null && !opening.open && worldWon(won, 1));
  // World 2 (docs/plans/gem-keep-world2/PLAN.md): the Gem Thief strikes once level 10's Level Key opens level 11.
  const world2 = isUnlocked(progress, CAMPAIGN.map((l) => l.id), WORLD_SIZE);
  const thief = useStoryOnce(THIEF.id, playing === null && !opening.open && !ending.open && world2);
  const ending2 = useStoryOnce(ENDING_2.id, playing === null && !opening.open && !ending.open && !thief.open && worldWon(won, 2));
  const [book, setBook] = useState<{ story: Story; then?: () => void } | null>(null);
  const [shelf, setShelf] = useState(false);
  const storyOpen = opening.open || ending.open || thief.open || ending2.open || book !== null || shelf || bookOpen;
  useEffect(() => {
    if (!shelf || book) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('.kit-story')) setShelf(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [shelf, book]);

  /** Starts a level, after its chapter page the first time (Heroic and Endless go straight in). */
  function start(index: number | null, how: 'heroic' | 'endless' | null = null) {
    setMode(how);
    if (how) {
      void play(index);
      return;
    }
    const chapter = index === null ? null : chapterStory(index);
    if (chapter && stories.shouldShow(chapter.id)) setBook({ story: chapter, then: () => void play(index) });
    else void play(index);
  }

  async function play(index: number | null) {
    let next = asking;
    if (index !== null && !literacy) {
      const latest = await freshFocus();
      if (focusKey(latest) !== focusKey(packFocus)) {
        // The answers so far are reported before the pack changes; its records carry over to the new one.
        reportFacts();
        // The old pack may hold only some of the records (times tables), so the records Gem Keep opened with fill the rest.
        const records = new Map(initialFacts.map((f) => [f.key, f]));
        for (const s of pack.stats()) records.set(s.key, s);
        const changed = showingPack(makeFocusPack([...records.values()], latest, packOptions));
        next = changed;
        setPackFocus(latest);
        setPack(changed);
      }
    }
    begin(next);
    if (playing !== null) reportFacts();
    setPlaying(index);
  }

  // Gem Keep fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader). The painting of the map or
  // level shows blurred behind everything, so no hub colour shows round the edges.
  const level = playing === null ? null : mode === 'endless' ? ENDLESS_LEVEL : mode === 'heroic' ? heroicLevel(CAMPAIGN[playing]) : CAMPAIGN[playing];
  const campaignLevel = playing === null ? null : CAMPAIGN[playing];
  // The Underdeep's own music in World 2 levels and the Endless Depths, once it's made (World 1 keeps the game's track).
  const deep = mode === 'endless' || (playing !== null && worldOf(playing) === 2);
  useMusic(deep && trackUrl('game-gem-keep-deep') ? 'game-gem-keep-deep' : null, true);
  const root = useRef<HTMLDivElement>(null);
  useGameKeys(root, !storyOpen);
  const backdrop = campaignLevel ? boardUrl(mode === 'endless' ? ENDLESS.opensAfter : campaignLevel.id, true) : campaignUrl(true);
  const windowStyle = backdrop ? ({ '--gk-backdrop': `url(${backdrop})` } as CSSProperties) : undefined;
  return (
    <div ref={root} className="gk-window" style={windowStyle}>
      {playing === null || !level ? (
        <CampaignMap
          progress={progress} note={note} focusNote={literacy ? null : focusNote(packFocus)} onPlay={start}
          taleWon={taleWon} taleWords={(i) => taleWords(TALE_GOALS[i])}
          taleButton={<>
            <button type="button" className="button gk-tale-button" onClick={() => setShelf(true)}>📜 The Keeper's Tale {taleWon.filter(Boolean).length}/{CAMPAIGN.length}</button>
            <button type="button" className="button gk-tale-button" onClick={() => setBookOpen(true)}>📖 {TEXT.bookButton(extras.book.length, BOOK_KEYS.length)}</button>
          </>}
          heroic={extras.heroic}
          onHeroic={(i) => start(i, 'heroic')}
          endless={progress[ENDLESS.opensAfter] && (progress[ENDLESS.opensAfter].stars > 0) ? { best: extras.endlessBest, onPlay: () => start(CAMPAIGN.findIndex((l) => l.id === ENDLESS.opensAfter), 'endless') } : undefined}
          look={extras.look}
          onLook={(look) => changeExtras((x) => ({ ...x, look }), { type: 'look', look })}
        />
      ) : (
        <GemKeepGame
          key={`${level.id}:${mode ?? ''}`}
          level={level}
          levelNumber={playing + 1}
          extras={world2}
          look={extras.look}
          settings={settings}
          pack={asking}
          onEngine={onEngine}
          keyDone={mode !== null || !!progress[level.id]?.keyPassed}
          keyWaits={mode === null && !progress[level.id]?.keyPassed && keyPassedToday(progress)}
          tale={mode ? undefined : { words: taleWords(TALE_GOALS[playing]), won: taleWon[playing] }}
          onWin={(stars, state) => {
            if (mode === 'heroic') {
              const id = CAMPAIGN[playing].id;
              changeExtras((x) => ({ ...x, heroic: x.heroic.includes(id) ? x.heroic : [...x.heroic, id] }),
                { type: 'heroic', levelId: id, gameSeconds: Math.round(state.time) });
              return;
            }
            if (mode) return;
            update((p) => withWin(p, level.id, stars));
            const tale = taleStory(playing);
            if (taleMet(TALE_GOALS[playing], state) && stories.shouldShow(tale.id)) setBook({ story: tale });
          }}
          onEnd={({ made = [], ...end }) => {
            const now = totals(asking);
            const fresh = made.filter((k) => !extras.book.includes(k));
            if (fresh.length) changeExtras((x) => ({ ...x, book: [...x.book, ...fresh.filter((k) => !x.book.includes(k))] }), { type: 'book', keys: fresh });
            if (mode === 'endless') {
              const wave = end.result === 'won' ? ENDLESS_LEVEL.waves.length : Math.max(1, end.waves);
              changeExtras((x) => ({ ...x, endlessBest: Math.max(x.endlessBest, wave) }), { type: 'endless', wave, gameSeconds: end.gameSeconds });
            }
            if (mode === null) onLevelEnd?.({
              ...end,
              levelId: level.id,
              asked: now.asked - startTotals.current.asked,
              right: now.right - startTotals.current.right,
            });
            begin();
            reportFacts();
          }}
          onKeyResult={(right) => {
            onKey?.(level.id, right);
            begin();
            reportFacts();
          }}
          onKeyPassed={() => update((p) => withKey(p, level.id))}
          onNext={mode === null && playing + 1 < CAMPAIGN.length ? () => start(playing + 1) : undefined}
          onMap={() => void play(null)}
        />
      )}
      {opening.open && <StoryBook story={OPENING} onClose={opening.close} endLabel="Let's go!" className="gk-storybook" />}
      {ending.open && <StoryBook story={ENDING} onClose={ending.close} className="gk-storybook" />}
      {thief.open && <StoryBook story={THIEF} onClose={thief.close} endLabel="Down we go!" className="gk-storybook" />}
      {ending2.open && <StoryBook story={ENDING_2} onClose={ending2.close} className="gk-storybook" />}
      {book && (
        <StoryBook
          story={book.story}
          endLabel={book.then ? "Let's go!" : 'The end'}
          className="gk-storybook"
          onClose={() => { const then = book.then; setBook(null); then?.(); }}
        />
      )}
      {bookOpen && <GemBook book={extras.book} world2={world2} onClose={() => setBookOpen(false)} />}
      {shelf && (
        <div className="gk-tale-shelf" role="dialog" aria-modal="true" aria-label="The Keeper's Tale">
          <div className="gk-tale-shelf__box">
            <h2>📜 The Keeper's Tale</h2>
            <p>Win a level's Tale challenge to read what happens next. Win all ten in a world to finish its story.</p>
            <StoryShelf
              stories={taleShelf((i) => isUnlocked(progress, CAMPAIGN.map((l) => l.id), i), (i) => taleWon[i])}
              book={{ className: 'gk-storybook' }}
            />
            <button type="button" className="button" data-key="esc" onClick={() => setShelf(false)}>Close</button>
          </div>
        </div>
      )}
      {after}
    </div>
  );
}
