/**
 * Potion Shop's screen (docs/POTION-PLAN.md sections 4 and 5). Full window: the shop's coins and magic, the question card
 * (always there), and the list of things to buy. The server is the boss: every reply replaces the shop; between replies
 * the same rules (shared/potion/engine.ts) animate it from the server's clock. Buys go with the next answer, or on their
 * own a moment later.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { MAGIC_CAP, MAGIC_PER_RIGHT, MAKERS, MAX_OWNED, RIGHT_PER_DAY, STONE_BONUS } from '../../../shared/potion/config';
import {
  advance,
  applyActions,
  bulkCost,
  burstOf,
  canOpenNewShop,
  coinsForNewShop,
  coinWords,
  costOf,
  kindOpen,
  maxAfford,
  newShopGain,
  nextBrew,
  nextStep,
  rateWords,
  speed,
  wizardHere,
  wizardLeft,
  wizardPrize,
  type Shop,
  type ShopAction,
} from '../../../shared/potion/engine';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import { AchievementPop } from '../../achievements/AchievementPop';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { playSound } from '../sounds';
import { MakerArt, MoonstoneArt, PipArt, SHOP_BACK } from './art';
import { PotionError, type ActReply, type PotionBackend, type ShopView } from './backend';
import { FloaterLayer, useFloaters } from './Floaters';
import { HowToPlay } from './HowToPlay';
import { HubButtons } from './HubButtons';
import { factText } from './factText';
import { VOICE_FOLDER } from './voiceLines';
import { GUIDE, GUIDE_DONE, magicLine, nextStepLine, SAY_NEW_KIND, SAY_NEW_SHOP, SAY_SLOW, SAY_WIZARD, type GuideStep } from './words';
import './potion.css';

/** Buys wait this long for an answer to travel with, then go on their own. */
const BUY_SEND_MS = 1500;

/** The bubbles rising from the cauldron: where each starts, how big, and how long it takes to float up. */
const BUBBLES = [
  { x: 22, size: 58, secs: 6.5, delay: 0, hue: 0 },
  { x: 58, size: 70, secs: 7.5, delay: -2.4, hue: 170 },
  { x: 38, size: 50, secs: 6, delay: -4.1, hue: 260 },
  { x: 70, size: 54, secs: 7, delay: -5.6, hue: 300 },
  { x: 12, size: 46, secs: 8, delay: -3.2, hue: 60 },
];

export interface PotionGameProps {
  backend: PotionBackend;
  /** Extra tools under the shop (the preview's). */
  extra?: (h: { reload(): void }) => ReactNode;
  /** The preview: no school server, so no achievements or trophies to ask about. */
  trial?: boolean;
}

/** Which guide step the pupil is on, from their shop. */
function guideStepOf(shop: Shop): GuideStep {
  if (shop.kinds > 0) return 'magic';
  if (shop.coins >= MAKERS[0].cost) return 'buy';
  if (shop.right > 0) return 'save';
  return 'answer';
}

export function PotionGame({ backend, extra, trial = false }: PotionGameProps) {
  const { soundOn } = useSound();
  // Music: the hub's game page plays game-potion.mp3 with its own 🎵 corner button (src/games/GameMusic.tsx).
  const [view, setView] = useState<ShopView | null>(null);
  const [problem, setProblem] = useState('');
  const [awayCoins, setAwayCoins] = useState(0);
  const [howTo, setHowTo] = useState(false);
  const [confirmShop, setConfirmShop] = useState(false);
  const [toast, setToast] = useState('');
  const [replayGuide, setReplayGuide] = useState<number | null>(null);
  const [guideSkipped, setGuideSkipped] = useState(false);
  const [questionKey, setQuestionKey] = useState(0);
  /** The pupil took the wizard's challenge: the question on screen is his. */
  const [wizardOn, setWizardOn] = useState(false);
  /** A bubble was popped: its question is up (James, 29 Nov 2026: pop bubbles from the cauldron for questions). */
  const [asking, setAsking] = useState(false);
  const [, setTick] = useState(0);

  // The server's shop at its reply, and how far the server's clock is from this one.
  const base = useRef<Shop | null>(null);
  const offset = useRef(0);
  // Buys not yet sent, and the one request that may be on its way (requests go one at a time, in order).
  const queued = useRef<ShopAction[]>([]);
  const chain = useRef<Promise<unknown>>(Promise.resolve());
  const version = useRef(0);
  const sendTimer = useRef<number | null>(null);
  const nextQuestion = useRef<ShopView['question'] | null>(null);

  const say = useCallback((text: string) => { if (soundOn) speak(text, VOICE_FOLDER); }, [soundOn]);

  const take = useCallback((reply: ShopView, sent: number) => {
    base.current = reply.shop;
    offset.current = reply.serverNow - Date.now();
    version.current = reply.version;
    queued.current = queued.current.slice(sent);
  }, []);

  const load = useCallback(async () => {
    setProblem('');
    try {
      const r = await backend.load();
      queued.current = [];
      take(r, 0);
      setView(r);
      setAwayCoins(r.awayCoins);
      setQuestionKey((k) => k + 1);
    } catch (e) {
      setProblem(e instanceof Error ? e.message : 'The potion shop couldn’t open just now.');
    }
  }, [backend, take]);

  useEffect(() => { void load(); }, [load]);

  /** Sends the queued buys (and an answer, if given), after any request already on its way. */
  const send = useCallback((answer?: { slot: number; value: number; wizard?: boolean }, open = false): Promise<ActReply> => {
    if (sendTimer.current !== null) {
      window.clearTimeout(sendTimer.current);
      sendTimer.current = null;
    }
    const run = chain.current.catch(() => undefined).then(async () => {
      const actions = [...queued.current];
      try {
        const reply = await backend.act(version.current, actions, answer, open);
        take(reply, actions.length);
        setView((v) => (v ? { ...reply, question: answer ? v.question : reply.question } : reply));
        return reply;
      } catch (e) {
        if (e instanceof PotionError && e.code === 'moved') void load();
        throw e;
      }
    });
    chain.current = run;
    return run;
  }, [backend, load, take]);

  const sendSoon = useCallback(() => {
    if (sendTimer.current !== null) window.clearTimeout(sendTimer.current);
    sendTimer.current = window.setTimeout(() => {
      sendTimer.current = null;
      send().catch(() => setProblem('Your shop couldn’t be saved just now. It will try again with your next answer.'));
    }, BUY_SEND_MS);
  }, [send]);

  // Anything bought but not yet sent goes when the pupil leaves.
  useEffect(() => () => { if (queued.current.length) void send().catch(() => undefined); }, [send]);

  // The shop moves on four times a second.
  useEffect(() => {
    const t = window.setInterval(() => setTick((n) => n + 1), 250);
    return () => window.clearInterval(t);
  }, []);

  const shop = base.current ? applyActions(advance(base.current, Date.now() + offset.current), queued.current).shop : null;
  const { floaters, burst } = useFloaters(shop, asking);
  /** A right answer's coins, shown as a burst when its question closes. */
  const pendingBurst = useRef(0);
  const [bump, setBump] = useState(0);

  // Celebrations when a new kind or a new shop arrives.
  const seen = useRef<{ kinds: number; shops: number } | null>(null);
  useEffect(() => {
    if (!shop) return;
    const was = seen.current;
    seen.current = { kinds: shop.kinds, shops: shop.shops };
    if (!was) return;
    if (shop.shops > was.shops) {
      setToast(`A new shop! ${shop.stones} moonstones make everything ${Math.round(shop.stones * STONE_BONUS * 100)}% faster.`);
      say(SAY_NEW_SHOP);
      playSound('win');
    } else if (shop.kinds > was.kinds && shop.kinds > 1) {
      setToast(`New! ${MAKERS[shop.kinds - 1].name}`);
      say(SAY_NEW_KIND);
      playSound('badge');
    }
  });
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(''), 3500);
    return () => window.clearTimeout(t);
  }, [toast]);

  // The guided first go: one thing lit up at a time, read aloud.
  const guideOn = !!view && !!shop && ((!view.guideSeen && !guideSkipped) || replayGuide !== null);
  /** Changes only when a saved count an achievement or the trophy uses moves (kinds, new shops, a million in one shop). */
  const earnKey = view ? `${view.shop.kinds}|${view.shop.shops}|${view.shop.best >= 1e6}` : null;
  // The wizard's challenge: he pops in now and then (by the server's clock) and waits a little while.
  const now = Date.now() + offset.current;
  /** 100 right answers today: no more bubbles until tomorrow (James, 29 Nov 2026). The shop keeps selling. */
  const dayFull = !!view && view.rightToday >= RIGHT_PER_DAY;
  const wizardIn = !!shop && !guideOn && !dayFull && wizardHere(shop, now);
  const saidWizard = useRef(0);
  useEffect(() => {
    if (!wizardIn || !shop || saidWizard.current === shop.wizardAt) return;
    saidWizard.current = shop.wizardAt;
    say(SAY_WIZARD);
  }, [wizardIn, shop?.wizardAt, say]);
  const guideStep: GuideStep | null = !guideOn || !shop ? null : replayGuide !== null ? GUIDE[replayGuide].id : guideStepOf(shop);
  const guideLine = guideStep ? GUIDE.find((g) => g.id === guideStep)!.say : '';
  useEffect(() => { if (guideLine) say(guideLine); }, [guideLine, say]);
  const finishGuide = () => {
    setReplayGuide(null);
    setGuideSkipped(true);
    if (view && !view.guideSeen) {
      chain.current = chain.current.catch(() => undefined).then(async () => {
        try {
          const r = await backend.guideSeen();
          take(r, 0);
          setView((v) => (v ? { ...v, guideSeen: true, version: r.version } : v));
        } catch {
          // The guide just shows again next time.
        }
      });
    }
    say(GUIDE_DONE);
  };

  // Slow speed: say so once each time the magic runs out.
  const slow = !!shop && shop.magic <= 0 && shop.kinds > 0;
  const saidSlow = useRef(false);
  useEffect(() => {
    if (slow && !saidSlow.current && !guideOn) say(SAY_SLOW);
    saidSlow.current = slow;
  }, [slow, guideOn, say]);

  const buy = (action: ShopAction) => {
    if (!shop) return;
    const next = applyActions(shop, [action]);
    if (!next.done) return;
    queued.current = [...queued.current, action];
    playSound('chest');
    setTick((n) => n + 1);
    sendSoon();
  };

  const onSubmit = (value: number): Promise<MarkedAnswer> => {
    const q = view!.question;
    return send({ slot: q.slot, value, wizard: wizardOn }).then((r) => {
      nextQuestion.current = r.question;
      const m = r.marked!;
      if (m.correct && !m.quick) {
        playSound(m.wizard ? 'win' : 'item');
        pendingBurst.current += burstOf(r.shop) + (m.wizard ?? 0);
      }
      const fromWizard = m.wizard ? ` and +${coinWords(m.wizard)} from the wizard!` : '';
      const reward = m.correct ? (m.quick ? 'A little too quick to count: take your time.' : `+${coinWords(burstOf(r.shop))} coins and ${MAGIC_PER_RIGHT} s of magic${fromWizard}`) : undefined;
      return { correct: m.correct, fact: factText(q, m.answer), boxBefore: 0, boxAfter: 0, answer: m.answer, ...(reward ? { reward } : {}) };
    });
  };
  /** Pops a bubble: the question comes up, and the server starts its clock now (with any buys waiting). */
  const popBubble = (wizard: boolean) => {
    playSound('blip');
    setWizardOn(wizard);
    setAsking(true);
    send(undefined, true).catch(() => setProblem('Your shop couldn’t be saved just now. It will try again with your next answer.'));
  };
  const showBurst = () => {
    if (pendingBurst.current <= 0) return;
    burst(pendingBurst.current);
    setBump((n) => n + 1);
    pendingBurst.current = 0;
  };
  const closeQuestion = () => {
    showBurst();
    setAsking(false);
    setWizardOn(false);
  };
  const onDone = () => {
    showBurst();
    setAsking(false);
    setWizardOn(false);
    const q = nextQuestion.current;
    nextQuestion.current = null;
    if (q) setView((v) => (v ? { ...v, question: q } : v));
    setQuestionKey((k) => k + 1);
  };

  const step = useMemo(() => (shop ? nextStep(shop) : null), [shop?.coins, shop?.owned.join(','), shop?.brew, shop?.allTime]);

  if (howTo) {
    return (
      <div className="ps-window">
        <HowToPlay onBack={() => setHowTo(false)} onReplayGuide={() => { setHowTo(false); setReplayGuide(0); }} />
      </div>
    );
  }

  if (!view || !shop) {
    return (
      <div className="ps-window">
        <div className="ps-top"><HubButtons /></div>
        <div className="ps-loading" role="status">
          {problem ? (
            <>
              <p>{problem}</p>
              <button type="button" className="ps-btn" onClick={() => void load()}>Try again</button>
            </>
          ) : (
            <p>Opening the potion shop…</p>
          )}
        </div>
      </div>
    );
  }

  const perSecond = speed(shop);
  const shown = perSecond * (shop.magic > 0 ? 1 : 0.01);
  const stonesNext = coinsForNewShop(shop);
  const lit = (spot: string) => (guideStep && GUIDE.find((g) => g.id === guideStep)?.spot === spot ? ' ps-lit' : '');

  return (
    <div className="ps-window">
      <header className="ps-top">
        <HubButtons />
        <h1 className="ps-title">Potion Shop</h1>
        <button type="button" className="ps-btn ps-btn--glass" onClick={() => setHowTo(true)}>How to play</button>
      </header>

      {/* On a phone the shop sits below the cauldron, so its coins also show in a bar that stays at the top (James, 29 Nov 2026). */}
      <div className="ps-coinbar" aria-hidden="true">
        <b key={bump} className={bump ? 'ps-coins__n--bump' : undefined}>{coinWords(shop.coins)}</b> coins
        <span>{rateWords(shown)} a second</span>
      </div>
      {problem && <p className="ps-problem" role="alert">{problem} <button type="button" className="ps-link" onClick={() => setProblem('')}>OK</button></p>}
      {awayCoins >= 1 && (
        <p className="ps-away" role="status">
          While you were away your shop made <b>{coinWords(awayCoins)} coins</b>. <button type="button" className="ps-link" onClick={() => setAwayCoins(0)}>Nice!</button>
        </p>
      )}

      {guideStep && (
        <aside className="ps-guide" aria-live="polite">
          <PipArt size={56} />
          <p>{guideLine}</p>
          <span className="ps-guide__buttons">
            {replayGuide !== null ? (
              replayGuide < GUIDE.length - 1
                ? <button type="button" className="ps-btn" onClick={() => setReplayGuide(replayGuide + 1)}>Next</button>
                : <button type="button" className="ps-btn ps-btn--buy" onClick={finishGuide}>Got it</button>
            ) : guideStep === 'magic' ? (
              <button type="button" className="ps-btn ps-btn--buy" onClick={finishGuide}>Got it</button>
            ) : (
              <button type="button" className="ps-link" onClick={finishGuide}>Skip the guide</button>
            )}
          </span>
        </aside>
      )}

      <div className="ps-main">
        <section className="ps-stage" aria-label="Your shop" data-painted={SHOP_BACK ? true : undefined} style={SHOP_BACK ? { backgroundImage: `linear-gradient(rgba(20, 12, 36, 0.55), rgba(20, 12, 36, 0.7)), url(${SHOP_BACK})` } : undefined}>
          <FloaterLayer floaters={floaters} />
          <div className="ps-coins">
            <span key={bump} className={`ps-coins__n${bump ? ' ps-coins__n--bump' : ''}`} aria-live="off">{coinWords(shop.coins)}</span>
            <span className="ps-coins__w">coins</span>
          </div>
          <p className="ps-rate">{rateWords(shown)} coins a second{shop.magic > 0 || perSecond === 0 ? '' : ' (slow speed)'}</p>
          <div className={`ps-magic${lit('magic')}`} data-slow={(shop.magic <= 0 && perSecond > 0) || undefined}>
            <div className="ps-magic__bottle" aria-hidden="true"><span style={{ height: `${(shop.magic / MAGIC_CAP) * 100}%` }} /></div>
            <p className="ps-magic__line">{perSecond === 0 ? 'Right answers fill this with magic.' : magicLine(shop.magic)}</p>
          </div>
          <div className="ps-scene" aria-hidden="true">
            {MAKERS.map((m, i) => (shop.owned[i] > 0 ? (
              <span key={m.id} className="ps-scene__kind" data-busy={shop.magic > 0 || undefined}>
                <MakerArt kind={i} size={48} />
                <FloaterLayer floaters={floaters} maker={i} />
                <span className="ps-scene__count">{shop.owned[i]}</span>
              </span>
            ) : null))}
            {shop.kinds === 0 && <span className="ps-scene__empty">An empty shop, ready for its first cauldron.</span>}
          </div>
          {wizardIn && !asking && (
            <button type="button" className="ps-wizard" onClick={() => popBubble(true)}>
              <span className="ps-wizard__hat" aria-hidden="true">🧙</span>
              <span><b>The wizard is here!</b> Tap for his challenge: +{coinWords(wizardPrize(shop))} coins. He leaves in {Math.ceil(wizardLeft(shop, now))} s.</span>
            </button>
          )}
          {step && <p className="ps-next">{nextStepLine(step)}</p>}
          {toast && <p className="ps-toast" role="status">{toast}</p>}
        </section>

        <section className={`ps-ask${lit('question')}`} aria-label="Brew with maths">
          <h2 className="ps-h2 ps-cauldron__title">Brew with maths</h2>
          {dayFull ? (
            <p className="ps-cauldron__note ps-dayfull">That’s {RIGHT_PER_DAY} right answers today, the most for one day! Your shop keeps selling. New bubbles come tomorrow.</p>
          ) : <p className="ps-cauldron__note">Pop a bubble for a question. A right answer: +{coinWords(burstOf(shop))} coins and {MAGIC_PER_RIGHT} seconds of full speed.</p>}
          <div className="ps-cauldron">
            {!dayFull && BUBBLES.map((b, i) => (
              <button
                key={i} type="button" className="ps-bubble" style={{ left: `${b.x}%`, animationDelay: `${b.delay}s`, animationDuration: `${b.secs}s`, width: b.size, height: b.size, filter: `hue-rotate(${b.hue}deg) saturate(1.6)` }}
                aria-label="Pop a bubble for a maths question" onClick={() => popBubble(false)} disabled={asking}
              />
            ))}
            {wizardIn && (
              <button type="button" className="ps-bubble ps-bubble--wizard" aria-label="The wizard's bubble: take his challenge" onClick={() => popBubble(true)} disabled={asking}>
                <span aria-hidden="true">🧙</span>
              </button>
            )}
            <span className="ps-cauldron__pot"><MakerArt kind={0} size={190} /></span>
          </div>
          {asking && (
            <QuestionModal
              key={questionKey}
              question={{ ...view.question, id: view.question.slot }}
              title={wizardOn ? 'Wizard’s challenge' : 'Brew with maths'}
              note={wizardOn
                ? `Get it right for +${coinWords(burstOf(shop) + wizardPrize(shop))} coins. A miss costs nothing.`
                : `A right answer: +${coinWords(burstOf(shop))} coins and ${MAGIC_PER_RIGHT} seconds of full speed.`}
              onSubmit={onSubmit}
              onDone={onDone}
              onClose={closeQuestion}
              closeLabel="Back to the shop"
              spot="Potion Shop"
            />
          )}
          <p className="ps-today">Right answers today: {view.rightToday} of {RIGHT_PER_DAY}</p>
          {/* Achievements and the trophy come from what the server saved: ask only when a count they use moves. */}
          <AchievementPop games={['potion']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['potion']} watch={earnKey} off={trial} />
        </section>

        <section className={`ps-list${lit('shop')}`} aria-label="Buy potion-makers">
          <h2 className="ps-h2">Potion-makers</h2>
          <ul className="ps-makers">
            {MAKERS.map((m, i) => {
              const open = kindOpen(shop, i);
              if (!open && !(i > 0 && kindOpen(shop, i - 1))) return null;
              const owned = shop.owned[i];
              const price = costOf(i, owned);
              const ten = bulkCost(i, owned, 10);
              const most = maxAfford(i, owned, shop.coins);
              return (
                <li key={m.id} className="ps-maker" data-locked={!open || undefined}>
                  <span className="ps-maker__art"><MakerArt kind={i} size={40} /></span>
                  <span className="ps-maker__text">
                    <b>{open ? m.name : 'A new kind'}</b> {open && <span className="ps-maker__owned">× {owned}</span>}
                    <small>{open ? `${m.blurb} Each makes ${rateWords(m.rate * (1 + shop.stones * STONE_BONUS))} a second.` : `Own a ${MAKERS[i - 1].name.toLowerCase()} first.`}</small>
                  </span>
                  {open && (
                    <span className="ps-maker__buy">
                      <button type="button" className="ps-btn ps-btn--buy" disabled={price > shop.coins || owned >= MAX_OWNED} onClick={() => buy({ buy: i, n: 1 })}>
                        Buy · {coinWords(Math.ceil(price))}
                      </button>
                      {owned >= 1 && <button type="button" className="ps-btn ps-btn--small" disabled={ten > shop.coins || owned + 10 > MAX_OWNED} onClick={() => buy({ buy: i, n: 10 })}>×10 · {coinWords(Math.ceil(ten))}</button>}
                      {most > 1 && <button type="button" className="ps-btn ps-btn--small" onClick={() => buy({ buy: i, n: most })}>Max ({most})</button>}
                      {price > shop.coins && <small className="ps-need">Need {coinWords(Math.ceil(price - shop.coins))} more</small>}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>

          {nextBrew(shop) && shop.kinds > 0 && (
            <div className="ps-brew">
              <b>Quick brew {shop.brew + 1}</b>
              <small>Every right answer brings more coins.</small>
              <button type="button" className="ps-btn ps-btn--buy" disabled={nextBrew(shop)!.cost > shop.coins} onClick={() => buy({ brew: true })}>
                Buy · {coinWords(nextBrew(shop)!.cost)}
              </button>
            </div>
          )}

          <div className="ps-stones">
            <p><MoonstoneArt /> <b>{shop.stones}</b> moonstones{shop.stones > 0 ? `: everything ${Math.round(shop.stones * STONE_BONUS * 100)}% faster` : ''}</p>
            {canOpenNewShop(shop) ? (
              confirmShop ? (
                <div className="ps-confirm">
                  <p>Open a new shop with <b>{newShopGain(shop)} more moonstones</b>? Your coins, makers and quick brews go. Your moonstones stay, and the new shop grows faster.</p>
                  <button type="button" className="ps-btn ps-btn--buy" onClick={() => { setConfirmShop(false); buy({ newShop: true }); }}>Yes, open it</button>
                  <button type="button" className="ps-btn" onClick={() => setConfirmShop(false)}>Not yet</button>
                </div>
              ) : (
                <button type="button" className="ps-btn ps-btn--buy" onClick={() => setConfirmShop(true)}>Open a new shop (+{newShopGain(shop)} moonstones)</button>
              )
            ) : (
              <>
                <div className="ps-bar" role="progressbar" aria-label="Towards a new shop" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(Math.min(100, (shop.allTime / stonesNext) * 100))}>
                  <span style={{ width: `${Math.min(100, (shop.allTime / stonesNext) * 100)}%` }} />
                </div>
                <small>A new shop opens at {coinWords(stonesNext)} coins made in all ({coinWords(shop.allTime)} so far).</small>
              </>
            )}
          </div>
          {extra?.({ reload: () => void load() })}
        </section>
      </div>

    </div>
  );
}
