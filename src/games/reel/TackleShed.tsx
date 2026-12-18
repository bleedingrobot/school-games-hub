/**
 * Tama's tackle shed (docs/REEL-PLAN.md section 2): spend coins on line, reel, rod, bait box, boat, lantern and fish finder. Each buy
 * asks one quick question first (the shared question pop-up): right buys it, wrong shows the answer and offers a new try. The
 * server checks every buy. With maths off a buy goes straight through.
 */
import { useEffect, useRef, useState } from 'react';
import { GEAR, GEAR_IDS, gearById, nextLevel, pearlsOf, priceOf, shelfOf, type GearId, type Shelf } from '../../../shared/reel/gear';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import { FirstTimeTip } from '../../kit';
import { ReelError, type PublicProgress, type ReelBackend, type ShopReply } from './api';
import { factText } from './FishingScreen';
import { TamaFace } from './Folk';
import { GusFace } from './Gus';
import { HubButtons } from './HubButtons';
import { GUS } from './words';

type Pub = PublicProgress;

const SHELVES: { id: Shelf; name: string }[] = [
  { id: 'tackle', name: 'Tackle' },
  { id: 'bait', name: 'Baits and lures' },
  { id: 'pools', name: 'Rock pools' },
  { id: 'tank', name: 'Aquarium' },
  { id: 'look', name: 'Boat looks' },
];
/** Things you own once: the card says "Owned" after. */
const ONCE: Shelf[] = ['bait', 'pools', 'tank', 'look'];

const stepWord = (id: GearId, level: number): string => GEAR[id].levels[level]?.label ?? `level ${level}`;

export function TackleShed({ progress, backend, firstTime, onProgress, onBack, onGo, mathsOn, talk, tipSeen, markTip }: {
  progress: Pub;
  backend: ReelBackend;
  firstTime: boolean;
  onProgress: (p: Pub) => void;
  onBack: () => void;
  onGo: () => void;
  mathsOn: boolean;
  talk?: (text: string) => void;
  tipSeen: (kind: string) => boolean;
  markTip: (kinds: string[]) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; tone: 'good' | 'bad' | 'plain'; retry?: string } | null>(null);
  const [asked, setAsked] = useState<{ item: GearId; q: PublicQuestion } | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const [shelf, setShelf] = useState<Shelf>('tackle');
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const gear = progress.gear;
  /** The level just bought (from the server's reply), so the message names the new step, not the next one. */
  const boughtLevel = useRef<number | null>(null);
  useEffect(() => {
    if (!tipSeen('shed')) {
      markTip(['shed']);
      talk?.(firstTime ? GUS.shed : GUS.shedBuy);
      setTip(firstTime ? GUS.shed : GUS.shedBuy);
    }
    // Said once, as the shed opens.
  }, []);

  const fail = (e: unknown) => {
    const text = e instanceof ReelError && e.code === 'pearls' ? 'Not enough pearls yet. Marina, finished sets and Aunty Moana give pearls.' : e instanceof Error && e.message ? e.message : 'That didn’t work. Please try again.';
    setMessage({ text, tone: 'bad' });
  };

  const buy = async (id: GearId) => {
    const item = gearById(id);
    if (!item) return;
    setBusy(id);
    setMessage(null);
    try {
      const r: ShopReply = await backend.shopAsk(id);
      if (r.ask) setAsked({ item: id, q: r.ask });
      else {
        onProgress(r.progress);
        setMessage({ text: `You got the ${stepWord(id, r.progress.gear[id])}!`, tone: 'good' });
      }
    } catch (e) {
      fail(e);
    }
    setBusy(null);
  };

  return (
    <section className="rb-shed" aria-labelledby="rb-shed-h">
      <header className="rb-top">
        <div className="rb-top__title">
          <h2 id="rb-shed-h" className="rb-logo" tabIndex={-1} ref={heading}>Tackle <span>shed</span></h2>
          <p className="rb-next"><TamaFace size={34} /> Tama: Better tackle catches bigger fish. Each buy has one quick question.</p>
        </div>
        <div className="rb-top__buttons">
          <span className="rb-wallet" aria-label={`${progress.coins} coins and ${progress.pearls} pearls to spend`}>
            <span><span className="rb-ico rb-ico--coin" aria-hidden="true" />{progress.coins}</span>
            <span className="rb-pearl" aria-label={`${progress.pearls} pearls`}><span aria-hidden="true">🦪</span> {progress.pearls}</span>
          </span>
          <button type="button" className="rb-btn rb-btn--play" data-key="enter" onClick={onGo}>Back to the bay</button>
          <button type="button" className="rb-btn rb-btn--ghost" data-key="esc" onClick={onBack}>Dock</button>
          <HubButtons />
        </div>
      </header>

      {tip && (
        <FirstTimeTip prefix="rb" who="Gus" face={<GusFace size={44} />} say={tip} n={0} of={1} inline nextLabel="Next" lastLabel="Got it" closeLabel="Close the tip" onNext={() => setTip(null)} onClose={() => setTip(null)} />
      )}

      <div aria-live="polite">
        {message && (
          <p className={`rb-shed__msg rb-shed__msg--${message.tone}`} role="status">
            {message.text}
            {message.retry && <button type="button" className="rb-btn rb-btn--small" onClick={() => void buy(message.retry as GearId)}>Try again</button>}
          </p>
        )}
      </div>

      <div className="rb-tabs" role="tablist" aria-label="Shelves">
        {SHELVES.map((sh) => (
          <button key={sh.id} type="button" role="tab" className="rb-tab" aria-selected={shelf === sh.id} onClick={() => setShelf(sh.id)}>{sh.name}</button>
        ))}
      </div>

      <ul className="rb-gear" role="tabpanel" aria-label={SHELVES.find((x) => x.id === shelf)?.name}>
        {GEAR_IDS.filter((id) => shelfOf(id) === shelf).map((id) => {
          const item = GEAR[id];
          const level = gear[id] | 0;
          const top = item.levels.length - 1;
          const next = nextLevel(gear, id);
          const price = priceOf(gear, id);
          const pearls = pearlsOf(gear, id);
          const coinsOk = price !== null && progress.coins >= price;
          const pearlsOk = progress.pearls >= pearls;
          const afford = coinsOk && pearlsOk;
          const once = ONCE.includes(shelfOf(id));
          const costWords = [price ? `${price} coins` : '', pearls ? `${pearls} pearls` : ''].filter(Boolean).join(' and ');
          const needWords = [!coinsOk && price !== null ? `${price - progress.coins} more coins` : '', !pearlsOk ? `${pearls - progress.pearls} more pearls` : ''].filter(Boolean).join(' and ');
          const cost = <>{price ? <><span className="rb-ico rb-ico--coin" aria-hidden="true" />{price}</> : null}{pearls > 0 && <> <span aria-hidden="true">🦪</span>{pearls}</>}</>;
          return (
            <li key={id} className="rb-gearcard">
              <div className="rb-gearcard__head">
                <span className="rb-gearcard__name">{item.name}</span>
                <span className="rb-pips" role="img" aria-label={`Level ${level} of ${top}`}>
                  {Array.from({ length: top }, (_, i) => <span key={i} className={i < level ? 'rb-pip rb-pip--on' : 'rb-pip'} />)}
                </span>
              </div>
              <p className="rb-gearcard__have">You have: <strong>{once ? (level > 0 ? 'Owned' : 'Not yet') : item.levels[level].label}</strong></p>
              <p className="rb-gearcard__what">{item.what}</p>
              {next !== null && price !== null ? (
                <button
                  type="button" className="rb-btn rb-btn--buy" disabled={busy !== null || !afford} onClick={() => void buy(id)}
                  aria-label={afford ? `Buy ${next.label} for ${costWords}` : `${next.label} costs ${costWords}: you need ${needWords}`}
                >
                  {busy === id ? '…' : afford ? (
                    <><span>Buy {next.label}</span><span className="rb-buy__price">{cost}</span></>
                  ) : (
                    <><span>{next.label}</span><span className="rb-buy__price">{cost} · need {needWords}</span></>
                  )}
                </button>
              ) : (
                <span className="rb-maxed">{once ? 'Owned' : 'Best one!'}</span>
              )}
            </li>
          );
        })}
      </ul>
      {!mathsOn && <p className="rb-dim">Your teacher has maths off, so buying needs no question.</p>}

      {asked && (
        <QuestionModal
          question={{ id: asked.q.slot, parts: asked.q.parts, spoken: asked.q.spoken, prompt: asked.q.prompt, choices: asked.q.choices, choiceLabels: asked.q.choiceLabels, maxLength: asked.q.maxLength, input: asked.q.input, figure: asked.q.figure }}
          title={`Buy ${nextLevel(gear, asked.item)?.label ?? gearById(asked.item)?.name ?? 'it'}?`}
          note={`A right answer buys it for ${[priceOf(gear, asked.item) ? `${priceOf(gear, asked.item)} coins` : '', pearlsOf(gear, asked.item) ? `${pearlsOf(gear, asked.item)} pearls` : ''].filter(Boolean).join(' and ')}.`}
          spot="reel"
          onClose={() => {
            setAsked(null);
            setMessage({ text: 'No problem. Your coins are safe.', tone: 'plain' });
          }}
          closeLabel="Not now"
          onSubmit={async (value, ms): Promise<MarkedAnswer> => {
            let r: ShopReply | null = null;
            try {
              r = await backend.shopAnswer(value, ms);
            } catch (e) {
              fail(e);
            }
            if (r?.progress) {
              onProgress(r.progress);
              if (r.correct) boughtLevel.current = r.progress.gear[asked.item];
            }
            const answer = r?.answer ?? NaN;
            return { correct: r?.correct === true, fact: factText(asked.q.parts, answer), boxBefore: 0, boxAfter: 0, answer, ...(r?.correct ? { reward: 'Bought!' } : {}) };
          }}
          onDone={(res) => {
            const item = asked.item;
            setAsked(null);
            if (res.correct) setMessage({ text: `You got the ${stepWord(item, boughtLevel.current ?? (gear[item] | 0))}!`, tone: 'good' });
            else setMessage((m) => m ?? { text: `Not quite. ${res.fact ? `${res.fact}. ` : ''}Want to try again?`, tone: 'bad', retry: item });
          }}
        />
      )}
    </section>
  );
}
