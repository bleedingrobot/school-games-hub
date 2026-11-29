/**
 * Today's challenge at Robin’s Berry Basket: ten goes of counting out a set (docs/ROBIN-PLAN.md).
 *
 *  - Give me N: a pile of berries and a basket. Each tap on a pile berry puts it in the basket; the child presses
 *    "That's all" when there are N. The game never stops them: stopping is the maths. The pick sent is the count in the basket.
 *  - How many: a group of berries (in rows, scattered or in a ring). The child touches each berry (it dims, and the count
 *    shows or is said, by help level), then taps the number on one of four cards.
 *  - One more: a plate under a cloth shows how many are under it; one more berry comes; how many now? Four cards.
 *
 * Each go comes with its help level from the server: 5 numbered slots in the basket and Bella says each number; 4 numbered
 * slots; 3 a plain basket and Bella says each number; 2 the number above the basket; 1 nothing, but a Peek; 0 a free pile.
 * A first wrong tap lifts that go's level by one, a second takes it to the top (levelFor), and three goes in a row with a
 * wrong first tap keep the top level for the round. The answer is never shown or said before a right tap.
 *
 * Mistakes that teach: the first wrong tap says what went wrong, with a small picture; the second is "Let's count again"
 * (Robin counts along), then "Now you try!" (a give go shows the lit space to stop at, other goes two cards). Only a go's
 * first tap is scored (play.ts). Only the picks are sent; the server replays them.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { STRUGGLE_GOES } from '../../../shared/kit/help';
import { NEW_GO, stepGo } from '../../../shared/kit/mistakes';
import { helpShows, type Friend as FriendName } from '../../../shared/robin/config';
import type { Tap } from '../../../shared/robin/play';
import { GOES_PER_ROUND, levelFor, redoCards, showRound, sisterGo, type Go, type Round, type Slip } from '../../../shared/robin/round';
import { HearAgain } from '../../kit/HearAgain';
import { PointingHand } from '../../kit/PointingHand';
import { DemoBar } from '../../kit/DemoBar';
import { useSeenKinds } from '../../kit/useSeenKinds';
import { useKindDemo } from '../../kit/useKindDemo';
import { DEMO_STEPS, DemoScene, isDemoKind, type DemoKind } from './demo';
import { LookTogether, NowYouTry, ShowWhy, useLookTogether } from '../../kit/ShowWhy';
import { useGuidedFirstGo } from '../../kit/useGuidedFirstGo';
import { noteQuestion } from '../../maths/questionLog';
import { playSound } from '../sounds';
import { Basket, Berry, BerrySvg, Friend, Plate, sceneStyle, type Pose } from './art';
import { askLine, countLine, modelLine, ownCountLine, PART_BREAK, whyLine } from './voiceLines';
import { WORDS } from './words';

const RIGHT_MS = 3200;
const WOBBLE_MS = 600;
const LAUGH_MS = 1400;
/** The guided first go: after this pause the hand points at the next berry, then at That's all. */
const GUIDE_MS = 3000;
/** A How many go: after this pause with no touch, the hand points at the next berry nobody has touched. */
const COUNT_HAND_MS = 3000;
/** "Count with me": one berry every so often, in the order the group sits. */
const COUNT_WITH_ME_MS = 1500;

type Phase = 'ask' | 'right' | 'done';

interface Props {
  round: Round;
  friend: FriendName;
  /** The child's very first challenge: a hand shows them the way on the first go. */
  guide?: boolean;
  sound: boolean;
  say: (text: string, onEnd?: () => void) => void;
  onDone: (taps: Tap[]) => void;
  /** The kinds of go the child has seen: a demo plays once for a kind they have not. `mark` remembers them. */
  seenKinds: readonly string[];
  saveSeen: (kinds: string[]) => Promise<unknown>;
}

/** At most this many demos in one round; any others wait for the next. */
const MAX_DEMOS = 2;
/** The kind whose demo plays before this go, if it has not been seen and the round has room for it. */
const demoBefore = (go: Go, seen: { has(kind: string): boolean }, shown: readonly string[]): DemoKind | null =>
  isDemoKind(go.kind) && !seen.has(go.kind) && shown.length < MAX_DEMOS ? go.kind : null;

/** After a wrong tap: the berries that were counted (or given), as a small row, so the slip can be seen. */
function WhyPicture({ pick, kind }: { pick: number; kind: Slip }) {
  const shown = Math.min(pick, 24);
  return (
    <div className={`rb-whypic rb-whypic--${kind}`} aria-hidden="true">
      {Array.from({ length: shown }, (_, i) => <BerrySvg key={i} />)}
    </div>
  );
}

/** After a wrong card on a How many go: the child's own numbered berries, the count, and the wrong card crossed out. */
function OwnCount({ go, marked, pick }: { go: Go; marked: number[]; pick: number }) {
  return (
    <div className="rb-owncount" aria-hidden="true">
      <div className="rb-whypic rb-whypic--own">
        {go.points.map((_, i) => {
          const k = marked.indexOf(i);
          return (
            <span key={i} className={`rb-own${k === marked.length - 1 && k >= 0 ? ' rb-own--last' : ''}`}>
              <BerrySvg />
              {k >= 0 && <span className="rb-berry__mark">{k + 1}</span>}
            </span>
          );
        })}
      </div>
      <span className="rb-owncount__badge" aria-label={WORDS.countBadge(go.answer)}>{go.answer} <span className="rb-owncount__tick">✓</span></span>
      <span className="rb-owncount__card" aria-label={WORDS.tappedCard(pick)}>{pick}</span>
    </div>
  );
}

/** "Let's count again": the berries count up one at a time (in the basket for a give go, marked in the group otherwise). */
function CountingPicture({ go, filled }: { go: Go; filled: number }) {
  const shown = Math.min(filled, go.answer);
  if (go.kind === 'give') return <Basket placed={shown} slots above={false} lit={null} label={WORDS.basketLabel(shown)} />;
  return (
    <div className="rb-group" role="img" aria-label={WORDS.groupLabel}>
      {go.points.map((p, i) => (
        <span key={i} className="rb-berrybtn" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
          <Berry mark={i < shown && go.kind === 'howmany' ? i + 1 : null} dim={false} />
        </span>
      ))}
    </div>
  );
}

export function Goes({ round, friend, guide = false, sound, say, onDone, seenKinds, saveSeen }: Props) {
  const goes = useMemo(() => showRound(round), [round]);
  const { has, mark } = useSeenKinds(seenKinds, saveSeen);
  const seen = { has };
  const [taps, setTaps] = useState<Tap[]>([]);
  const [at, setAt] = useState(0);
  /** The demo before the current go (null: none), and the kinds already demoed this round. */
  const [demo, setDemo] = useState<{ kind: DemoKind | null; shown: string[] }>(() => {
    const kind = demoBefore(goes[0], seen, []);
    return { kind, shown: kind ? [kind] : [] };
  });
  const [phase, setPhase] = useState<Phase>('ask');
  /** The go's place in the two-tap flow (shared/kit/mistakes.ts). */
  const [flow, setFlow] = useState(NEW_GO);
  /** The last wrong pick's mistake, shown with its line until the next tap. */
  const [why, setWhy] = useState<{ pick: number; kind: Slip; go?: Go; marked?: number[] } | null>(null);
  const { look, start: startLook, skip: skipLook } = useLookTogether(say);
  const [tapped, setTapped] = useState<number[]>([]);
  /** The two cards of "Now you try" when no sister go could be made, the right one among them. */
  const [redo, setRedo] = useState<number[] | null>(null);
  /** The sister go of "Now you try one like it": local only, never sent or saved, and nothing on it is marked. */
  const [sister, setSister] = useState<Go | null>(null);
  /** Which pile berries are in the basket (give goes), in order; which group berries are counted (the others). */
  const [taken, setTaken] = useState<number[]>([]);
  const [marked, setMarked] = useState<number[]>([]);
  const [wobble, setWobble] = useState<number | null>(null);
  const [needOne, setNeedOne] = useState(false);
  const [peek, setPeek] = useState(false);
  /** "Count with me" has started (true) for this go, and whether it is still counting. */
  const [withMe, setWithMe] = useState(false);
  const [counting, setCounting] = useState(false);
  const saidWait = useRef(false);
  /** Three goes in a row wrong at the first tap: the top level for the rest of the round. */
  const [struggle, setStruggle] = useState(false);
  const run = useRef(0);
  const [pose, setPose] = useState<Pose>('sit');
  const since = useRef(Date.now());
  /** When this go appeared, for the question note. */
  const goAt = useRef(Date.now());
  const tappedYet = useRef(false);
  const timers = useRef<number[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const later = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));
  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  const base: Go = goes[Math.min(at, goes.length - 1)];
  const go: Go = sister ?? base;
  const guided = guide && at === 0;
  const guideHand = useGuidedFirstGo(guided, GUIDE_MS);
  const kindDemo = useKindDemo({ kind: demo.kind, seen, mark, steps: demo.kind ? DEMO_STEPS[demo.kind] : [], say });
  /** True from the go's start until its demo has ended or been skipped: the real go waits, and nothing is tappable. */
  const demoing = demo.kind !== null && !seen.has(demo.kind);
  const inRedo = flow.phase === 'redo';
  const countedAll = go.kind !== 'howmany' || inRedo || flow.phase === 'look' || marked.length >= go.n;
  const countHand = useGuidedFirstGo(go.kind === 'howmany' && phase === 'ask' && !countedAll, COUNT_HAND_MS);
  const { level, peek: canPeekHere } = levelFor(go.l, flow.wrong, struggle, round.help);
  const shows = helpShows(level);
  const peekOpen = peek || (flow.wrong >= 1 && level <= 1);
  const slots = shows.slots || peekOpen || inRedo;
  const asking = phase === 'ask';
  const placed = taken.length;

  // Each new go is read aloud once.
  useEffect(() => {
    if (at === 0) heading.current?.focus();
    // The clock starts now (a tap during the voice is still timed) and again once the question has been heard.
    let live_ = true;
    tappedYet.current = false;
    since.current = Date.now();
    goAt.current = Date.now();
    setPose('sit');
    setPeek(false);
    // A demo goes first (the question is read once it has ended).
    if (!demoing) {
      say(askLine(go), () => {
        if (live_ && !tappedYet.current) since.current = Date.now();
      });
    }
    saidWait.current = false;
    setWithMe(false);
    setCounting(false);
    guideHand.stop();
    guideHand.start();
    countHand.stop();
    countHand.start();
    return () => {
      live_ = false;
    };
    // Read again only when the go changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, goes, demoing]);

  // A help panel (why, or counting together) is brought into view as it appears, so it is not left below the fold.
  const helpKey = look ? 'look' : why && asking ? `why${taps.length}` : '';
  useEffect(() => {
    if (helpKey) document.querySelector('.rb-why')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [helpKey]);

  function nextGo(all: Tap[]) {
    clearTimers();
    // One go answered: note it so the teacher's Students tab counts it (the right-answer pause is not the child's time).
    noteQuestion({ spot: 'Robin go', skipped: false, ms: Math.max(0, Date.now() - goAt.current - RIGHT_MS) });
    guideHand.stop();
    countHand.stop();
    if (at + 1 < goes.length) {
      setAt(at + 1);
      setPhase('ask');
      setFlow(NEW_GO);
      setWhy(null);
      setTapped([]);
      setRedo(null);
      setSister(null);
      setTaken([]);
      setMarked([]);
      setNeedOne(false);
      setDemo((d) => {
        const kind = demoBefore(goes[at + 1], seen, d.shown);
        return { kind, shown: kind ? [...d.shown, kind] : d.shown };
      });
      return;
    }
    setPhase('done');
    later(400, () => onDone(all));
  }

  function pick(n: number) {
    if (phase !== 'ask' || look || tapped.includes(n)) return;
    if (!countedAll) {
      // A How many card waits until every berry is touched: no pick is sent, and the reason is said once.
      if (!saidWait.current) {
        saidWait.current = true;
        say(WORDS.touchFirstSay);
      }
      return;
    }
    tappedYet.current = true;
    guideHand.stop();
    setNeedOne(false);
    const now = Date.now();
    if (sister && n !== sister.answer) {
      // A wrong tap on the sister: the why line once, then the original go's right answer is marked. Nothing is saved.
      const kind: Slip = sister.kind === 'give' ? (n > sister.answer ? 'over' : 'under') : sister.wrongs.find((w) => w.n === n)?.kind ?? 'near';
      setWhy({ pick: n, kind, go: sister, marked });
      setSister(null);
      setRedo(base.kind === 'give' ? null : redoCards(base, []));
      setTapped([]);
      setTaken([]);
      setMarked([]);
      setPose('laugh');
      if (sound) playSound('tap');
      later(LAUGH_MS, () => setPose('sit'));
      since.current = now;
      say(sister.kind === 'howmany' ? ownCountLine(sister.answer) : whyLine(kind));
      return;
    }
    // A right tap on the sister sends the original go's right pick instead, so the saved taps end the go the usual way.
    const next = [...taps, { pick: sister ? base.answer : n, ms: now - since.current }];
    since.current = now;
    setTaps(next);
    if (n !== go.answer) {
      const after = stepGo(flow, 'wrong');
      const nowTapped = [...tapped, n];
      setFlow(after);
      setTapped(nowTapped);
      setWobble(n);
      setPose('laugh');
      if (sound) playSound('tap');
      later(WOBBLE_MS, () => setWobble(null));
      later(LAUGH_MS, () => setPose('sit'));
      if (after.phase === 'look') {
        // The second wrong tap: Robin counts along, then the same go is asked again.
        setWhy(null);
        const sis = sisterGo(round, at, go);
        const two = sis || go.kind === 'give' ? null : redoCards(go, nowTapped);
        startLook({
          anchor: 0,
          steps: Math.max(1, go.answer),
          openingLine: WORDS.lookTogether,
          fillLine: WORDS.lookFill,
          stepLine: countLine,
          onEnd: () => {
            setFlow((f) => stepGo(f, 'lookDone'));
            setTapped([]);
            setRedo(two);
            setSister(sis);
            setTaken([]);
            setMarked([]);
            since.current = Date.now();
            say(WORDS.nowTry, sis ? () => say(askLine(sis)) : undefined);
          },
        });
        return;
      }
      const kind: Slip = go.kind === 'give' ? (n > go.answer ? 'over' : 'under') : go.wrongs.find((w) => w.n === n)?.kind ?? 'near';
      setWhy({ pick: n, kind });
      say(go.kind === 'howmany' ? ownCountLine(go.answer) : whyLine(kind));
      return;
    }
    clearTimers();
    mark([go.kind]);
    setWhy(null);
    setPhase('right');
    setPose('cheer');
    if (go.kind === 'give') setTaken(Array.from({ length: go.answer }, (_, i) => i));
    else setMarked(go.points.map((_, i) => i));
    // Three goes in a row wrong at the first tap keep the top level for the round.
    run.current = flow.wrong > 0 ? run.current + 1 : 0;
    if (run.current >= STRUGGLE_GOES) setStruggle(true);
    say(modelLine(go));
    if (sound) playSound('badge');
    later(RIGHT_MS, () => nextGo(next));
  }

  /** A pile berry goes into the basket. */
  function takeBerry(i: number) {
    if (!asking || look || taken.includes(i)) return;
    tappedYet.current = true;
    guideHand.stop();
    setNeedOne(false);
    setTaken([...taken, i]);
    if (shows.says) say(countLine(placed + 1));
    if (guided) guideHand.start();
  }
  const putBack = () => asking && !look && placed > 0 && setTaken(taken.slice(0, -1));

  /** A group berry is counted (when the help lets it be marked). */
  function markBerry(i: number) {
    if (!asking || look || counting || marked.includes(i)) return;
    tappedYet.current = true;
    setMarked([...marked, i]);
    countHand.stop();
    // The last touch after "Count with me" is silent: the total is never said before the child answers.
    if ((shows.says || inRedo) && !withMe) say(countLine(marked.length + 1));
    countHand.start();
  }

  /** "Count with me": Bella counts the berries one at a time, stops one short, and the child touches the last one. */
  function countWithMe() {
    if (!asking || look || counting || marked.length > 0 || go.kind !== 'howmany') return;
    tappedYet.current = true;
    countHand.stop();
    setWithMe(true);
    const upTo = Math.max(0, go.n - 1);
    if (upTo === 0) return;
    setCounting(true);
    for (let k = 0; k < upTo; k++) {
      later(k * COUNT_WITH_ME_MS, () => {
        setMarked((m) => [...m, k]);
        say(countLine(k + 1));
      });
    }
    later(upTo * COUNT_WITH_ME_MS, () => setCounting(false));
  }

  function thatsAll() {
    if (!asking || look) return;
    if (placed === 0) {
      // Nothing in the basket yet: say why with a picture (a berry going into the basket), no pick is sent.
      setNeedOne(true);
      say(WORDS.putOneFirst);
      return;
    }
    if (tapped.includes(placed) || (guided && placed !== go.answer)) return;
    pick(placed);
  }

  const made = at + (phase === 'ask' ? 0 : 1);
  const cards = inRedo && redo ? redo : go.choices;
  const nextBerry = go.kind === 'give' ? go.points.findIndex((_, i) => !taken.includes(i)) : -1;
  const guideOnAll = guided && go.kind === 'give' && placed === go.answer;
  const pointing = guideHand.pointing && asking;
  const guidedBlock = guided && go.kind === 'give' && placed !== go.answer;
  const countedNow = marked.length;
  const helpOpen = (why !== null && asking) || look !== null;
  const waiting = go.kind === 'howmany' && !countedAll;
  const nextToTouch = go.kind === 'howmany' ? go.points.findIndex((_, i) => !marked.includes(i)) : -1;
  const handOnBerry = waiting && !counting && (countHand.pointing || (withMe && marked.length === go.n - 1));

  if (demoing && demo.kind) {
    return (
      <div className="rb-play rb-scene" style={sceneStyle()}>
        <h2 className="rb-sr" tabIndex={-1} ref={heading}>{WORDS.demoTitle}</h2>
        <div className="rb-top">
          <div className="rb-progress" aria-label={WORDS.goesDone(made, GOES_PER_ROUND)}>
            {Array.from({ length: GOES_PER_ROUND }, (_, i) => (
              <span key={i} className={i < made ? 'rb-pip rb-pip--done' : 'rb-pip'} />
            ))}
          </div>
        </div>
        <p className="rb-ask" aria-live="polite">{DEMO_STEPS[demo.kind][kindDemo.step]?.line}</p>
        <div className="rb-stage">
          <span className="rb-stage__friend" aria-hidden="true"><Friend friend={friend} pose="sit" /></span>
          <DemoScene kind={demo.kind} step={kindDemo.step} />
        </div>
        <DemoBar prefix="rb" skipLabel={WORDS.skipDemo} canSkip={kindDemo.canSkip} onSkip={kindDemo.skip} />
      </div>
    );
  }

  return (
    <div className="rb-play rb-scene" style={sceneStyle()}>
      <h2 className="rb-sr" tabIndex={-1} ref={heading}>{go.kind === 'give' ? WORDS.pickGive : WORDS.pickCard}</h2>
      <div className="rb-top">
        <div className="rb-progress" aria-label={WORDS.goesDone(made, GOES_PER_ROUND)}>
          {Array.from({ length: GOES_PER_ROUND }, (_, i) => (
            <span key={i} className={i < made ? 'rb-pip rb-pip--done' : 'rb-pip'} />
          ))}
        </div>
        <HearAgain prefix="rb" label={WORDS.hearAgain} onHear={() => say(askLine(go))} />
      </div>

      {go.kind === 'give' && <p className="rb-ask" aria-hidden="true">Give me <strong>{go.n}</strong></p>}
      {go.kind === 'howmany' && <p className="rb-ask" aria-hidden="true">{WORDS.promptHowMany}</p>}
      {go.kind === 'counton' && <p className="rb-ask" aria-hidden="true">{WORDS.promptCountOn}</p>}

      <div className={`rb-stage${helpOpen ? ' rb-stage--help' : ''}`} key={at}>
        <span className="rb-stage__friend" aria-hidden="true"><Friend friend={friend} pose={pose} /></span>

        {go.kind === 'give' && (
          <div className="rb-give">
            <div className="rb-pile" role="group" aria-label={WORDS.pileLabel}>
              {go.points.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  className={`rb-berrybtn${taken.includes(i) ? ' rb-berrybtn--gone' : ''}`}
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}
                  disabled={!asking || look !== null || taken.includes(i)}
                  onClick={() => takeBerry(i)}
                  aria-label={`${WORDS.pileLabel}, ${i + 1}`}
                >
                  <Berry />
                  {pointing && guided && i === nextBerry && placed < go.answer && <PointingHand prefix="rb" />}
                </button>
              ))}
            </div>
            <Basket placed={placed} slots={slots} above={shows.numberAbove} lit={inRedo && !sister && asking ? go.answer : null} label={WORDS.basketLabel(placed)} />
            <div className="rb-give__row">
              <button type="button" className="rb-button rb-takeback" onClick={putBack} disabled={!asking || look !== null || placed === 0}>
                <span aria-hidden="true">↩</span> {WORDS.takeBack}
              </button>
              <button
                type="button"
                className="button button--play rb-thatsall"
                onClick={thatsAll}
                aria-disabled={!asking || look !== null || placed === 0 || guidedBlock || tapped.includes(placed)}
                aria-label={guideOnAll && pointing ? `${WORDS.thatsAll}, ${WORDS.guideHere}` : WORDS.thatsAll}
              >
                <span aria-hidden="true">✓</span> {WORDS.thatsAll}
                {pointing && guideOnAll && <PointingHand prefix="rb" />}
              </button>
              {needOne && <span className="rb-needone" aria-hidden="true"><BerrySvg />→🧺</span>}
            </div>
          </div>
        )}

        {go.kind === 'howmany' && (
          <>
            <div className="rb-group" role="group" aria-label={WORDS.groupLabel}>
              {go.points.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  className={`rb-berrybtn${peekOpen && !shows.dims ? ' rb-berrybtn--peek' : ''}`}
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}
                  disabled={!asking || look !== null || counting || marked.includes(i)}
                  onClick={() => markBerry(i)}
                  aria-label={`${WORDS.groupLabel}, ${i + 1}`}
                >
                  <Berry dim={marked.includes(i)} mark={marked.includes(i) && (shows.says || shows.dims || inRedo) ? marked.indexOf(i) + 1 : null} />
                  {handOnBerry && i === nextToTouch && <PointingHand prefix="rb" />}
                </button>
              ))}
            </div>
            {(shows.numberAbove || peekOpen) && <p className="rb-count" aria-live="polite">{countedNow}</p>}
            {waiting && !withMe && marked.length === 0 && (
              <button type="button" className="rb-button rb-countwithme" onClick={countWithMe}>
                <span aria-hidden="true">🙋</span> {WORDS.countWithMe}
              </button>
            )}
            {counting && <span className="rb-button rb-countwithme rb-countwithme--busy" aria-live="polite">{WORDS.countingNow}</span>}
            {asking && canPeekHere && level <= 1 && !peekOpen && (
              <button type="button" className="rb-button rb-peek" onClick={() => setPeek(true)}>
                <span aria-hidden="true">👀</span> {WORDS.peek}
              </button>
            )}
          </>
        )}

        {go.kind === 'counton' && <Plate n={go.n} more />}
      </div>

      {why && asking && <ShowWhy prefix="rb" tapKey={taps.length} picture={(why.go ?? go).kind === 'howmany' ? <OwnCount go={why.go ?? go} marked={why.marked ?? marked} pick={why.pick} /> : <WhyPicture pick={why.pick} kind={why.kind} />} line={(why.go ?? go).kind === 'howmany' ? ownCountLine((why.go ?? go).answer).split(PART_BREAK).join(' ') : WORDS.why(why.kind)} />}
      {look && (
        <LookTogether prefix="rb" title={WORDS.lookTogether} picture={<CountingPicture go={go} filled={look.filled} />} line={WORDS.lookFill} skipLabel={WORDS.goOn} canSkip={look.canSkip} onSkip={skipLook} />
      )}
      {inRedo && !why && asking && <NowYouTry prefix="rb" line={WORDS.nowTry} />}

      {go.kind !== 'give' && (
        <div className="rb-cards" role="group" aria-label={WORDS.pickCard}>
          {cards.map((n) => {
            const off = (asking && tapped.includes(n)) || (!asking && n !== go.answer);
            const hint = inRedo && !sister && asking && n === go.answer;
            return (
              <button
                key={`${at}-${n}`}
                type="button"
                disabled={asking && (look !== null || tapped.includes(n))}
                aria-disabled={waiting && asking ? true : undefined}
                className={`rb-choice${waiting && asking ? ' rb-choice--wait' : ''}${off ? ' rb-choice--off' : ''}${wobble === n ? ' rb-choice--wobble' : ''}${hint ? ' rb-choice--hint' : ''}${!asking && n === go.answer ? ' rb-choice--right' : ''}`}
                onClick={() => pick(n)}
                aria-label={hint ? `${n}, ${WORDS.guideHere}` : String(n)}
              >
                <span className="rb-choice__value">{n}</span>
                {hint && <PointingHand prefix="rb" />}
              </button>
            );
          })}
        </div>
      )}
      {waiting && asking && <p className="rb-wait" aria-live="polite">{WORDS.touchFirstWrite}</p>}
    </div>
  );
}
