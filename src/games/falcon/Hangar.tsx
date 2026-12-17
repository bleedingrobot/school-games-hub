/**
 * The Hangar (docs/FALCON-PLAN.md section 3): spend stars on guns, specials, shield plating, bombs and wingmates. Each buy asks one
 * quick question first (the shared question pop-up): right buys it, wrong shows the answer and offers a new try. Selling
 * (half back, confirmed in the page) and fitting a special need no question. The server checks every buy and sale.
 */
import { useEffect, useRef, useState } from 'react';
import { SHIELD_BY_LEVEL } from '../../../shared/falcon/config';
import { BOSSES } from '../../../shared/falcon/config';
import { GEAR, PAINTS, gearById, levelOf, loadoutFrom, nextLevel, paintById, priceOf, sellValue, type GearId, type GearItem, type SpecialKind } from '../../../shared/falcon/gear';
import { farIslandsOpen, paintsWon, type Progress } from '../../../shared/falcon/collection';
import { waveByN } from '../../../shared/falcon/waves';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import { FirstTimeTip } from '../../kit';
import type { FalconBackend, ShopReply } from './api';
import { screenUrl } from './art';
import { KeaFace } from './Kea';
import { drawFalcon, PAINT_LOOK } from './sprites';
import { factText } from './PlayScreen';
import { KEA } from './words';

type Pub = Omit<Progress, 'ask'>;

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The plane on the Hangar floor, with the guns, wingmates and shield it will fly with. */
function PlanePreview({ progress }: { progress: Pub }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const load = loadoutFrom(progress.gear);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = 300;
    const h = 190;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const still = reducedMotion();
    let raf = 0;
    const draw = (now: number) => {
      const t = still ? 0 : now / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w / 2, h * 0.72, 8, w / 2, h * 0.72, 130);
      g.addColorStop(0, 'rgba(255, 220, 140, 0.5)');
      g.addColorStop(1, 'rgba(255, 220, 140, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      // The pad.
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.84, 100, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
      const bob = still ? 0 : Math.sin(t * 2.5) * 3;
      for (let i = 0; i < load.wingmates; i++) drawFalcon(ctx, w / 2 + (i === 0 ? -86 : 86), h * 0.52 + 14 + bob, 100, { time: t, scale: 0.55, wing: true });
      drawFalcon(ctx, w / 2, h * 0.5 + bob, 100, { time: t, paint: load.paint });
      if (!still) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [load.wingmates, load.paint]);
  return <canvas ref={ref} className="ff-preview" style={{ width: 300, height: 190 }} role="img" aria-label={`Your plane: guns level ${load.guns}${load.special ? `, ${gearById(load.special)?.name} level ${load.specialLevel}` : ''}, shield level ${load.shield}, ${load.wingmates} wingmates, ${load.bombs} bombs${load.magnet ? `, Star magnet level ${load.magnet}` : ''}${load.tail ? `, Tail gun level ${load.tail}` : ''}${load.paint ? `, ${paintById(load.paint)?.name} paint` : ''}`} />;
}

const PAINT_CHIP: Record<string, string> = Object.fromEntries(Object.entries(PAINT_LOOK).map(([k, v]) => [k, v.body]));

const stepWord = (item: GearItem, level: number): string => (item.id === 'bomb' ? `${level}` : `level ${level}`);

export function Hangar({ progress, backend, firstTime, shopTip, unlimited, onProgress, onBack, onTakeOff, takeOffLabel, mathsOn, talk, tipSeen, markTip }: {
  progress: Pub;
  backend: FalconBackend;
  firstTime: boolean;
  shopTip: boolean;
  unlimited?: boolean;
  onProgress: (p: Pub) => void;
  onBack: () => void;
  onTakeOff: () => void;
  takeOffLabel: string;
  mathsOn: boolean;
  talk?: (text: string) => void;
  tipSeen: (kind: string) => boolean;
  markTip: (kinds: string[]) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; tone: 'good' | 'bad' | 'plain'; retry?: string } | null>(null);
  const [asked, setAsked] = useState<{ item: GearId; q: PublicQuestion } | null>(null);
  const [selling, setSelling] = useState<GearId | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const old = useRef<Pub>(progress);
  old.current = progress;
  useEffect(() => heading.current?.focus(), []);
  const back = screenUrl('hangar', true);
  const gear = progress.gear;
  useEffect(() => {
    if (firstTime && !tipSeen('hangar')) {
      markTip(['hangar']);
      talk?.(KEA.hangar);
      setTip(KEA.hangar);
    } else if (shopTip && !tipSeen('shop')) {
      markTip(['shop']);
      talk?.(KEA.hangarShop);
      setTip(KEA.hangarShop);
    }
    // Said once, as the Hangar opens.
  }, []);

  const farOpen = farIslandsOpen(progress as Progress);
  const won = paintsWon(progress as Progress);
  const paint = async (id: string | null) => {
    setBusy(`paint-${id ?? 'none'}`);
    try {
      onProgress(await backend.shopPaint(id));
      setMessage({ text: id ? `${paintById(id)?.name} paint is on.` : 'Plain orange plane.', tone: 'plain' });
    } catch (e) {
      fail(e);
    }
    setBusy(null);
  };

  const fail = (e: unknown) => {
    setMessage({ text: e instanceof Error && e.message ? e.message : 'That didn’t work. Please try again.', tone: 'bad' });
  };

  const buy = async (id: GearId) => {
    const item = gearById(id);
    if (!item) return;
    setBusy(id);
    setMessage(null);
    setSelling(null);
    try {
      const r: ShopReply = await backend.shopAsk(id);
      if (r.ask) setAsked({ item: id, q: r.ask });
      else {
        onProgress(r.progress);
        setMessage({ text: `You got ${item.name}!`, tone: 'good' });
      }
    } catch (e) {
      fail(e);
    }
    setBusy(null);
  };

  const sell = async (id: GearId) => {
    const item = gearById(id);
    setBusy(id);
    setSelling(null);
    try {
      const before = old.current.stars;
      const next = await backend.shopSell(id);
      onProgress(next);
      setMessage({ text: `Sold ${item?.name ?? 'it'}. +${next.stars - before} stars.`, tone: 'plain' });
    } catch (e) {
      fail(e);
    }
    setBusy(null);
  };

  const fit = async (special: string | null) => {
    setBusy(special ?? 'none');
    try {
      onProgress(await backend.shopFit(special as SpecialKind | null));
      setMessage({ text: special ? `${gearById(special)?.name} is fitted.` : 'Special weapon off. You fly with just your guns. Tap Fit it to put it back.', tone: 'plain' });
    } catch (e) {
      fail(e);
    }
    setBusy(null);
  };

  return (
    <section className="ff-hangar" aria-labelledby="ff-hg-h" style={back ? { ['--ff-back' as string]: `url(${back})` } : undefined}>
      <header className="ff-top">
        <div className="ff-top__title">
          <h2 id="ff-hg-h" className="ff-logo" tabIndex={-1} ref={heading}>Hangar</h2>
          <p className="ff-next"><KeaFace size={26} /> Spend your stars. Each buy has one quick question.</p>
        </div>
        <div className="ff-top__buttons">
          <span className="ff-wallet" aria-label={`${progress.stars} stars to spend`}>
            <span><span className="ff-ico ff-ico--star" aria-hidden="true" />{progress.stars}</span>
          </span>
          <button type="button" className="ff-btn ff-btn--play" data-key="enter" onClick={onTakeOff}>Take off: {takeOffLabel}</button>
          <button type="button" className="ff-btn ff-btn--ghost" data-key="esc" onClick={onBack}>Back to the map</button>
        </div>
      </header>

      {tip && (
        <FirstTimeTip prefix="ff" who="Kea" face={<KeaFace size={44} />} say={tip} n={0} of={1} inline nextLabel="Next" lastLabel="Got it" closeLabel="Close the tip" onNext={() => setTip(null)} onClose={() => setTip(null)} />
      )}

      <div className="ff-hg">
        <div className="ff-hg__stage">
          <PlanePreview progress={progress} />
          <ul className="ff-loadout" aria-label="Your plane">
            <li>Guns: level {gear.guns}</li>
            <li>Special: {gear.fitted && (gear.owned[gear.fitted] ?? 0) > 0 ? `${gearById(gear.fitted)?.name} ${gear.owned[gear.fitted]}` : 'none fitted'}</li>
            <li>Shield: {SHIELD_BY_LEVEL[gear.shield - 1]}</li>
            <li>Bombs: {gear.bombs}</li>
            <li>Wingmates: {gear.wingmates}</li>
            {farOpen && <li>Star magnet: {gear.magnet ? `level ${gear.magnet}` : 'none'}</li>}
            {farOpen && <li>Tail gun: {gear.tail ? `level ${gear.tail}` : 'none'}</li>}
            {gear.paint && <li>Paint: {paintById(gear.paint)?.name}</li>}
          </ul>
        </div>
        <div className="ff-hg__shop">
          <div aria-live="polite">
            {message && (
              <p className={`ff-hg__msg ff-hg__msg--${message.tone}`} role="status">
                {message.text}
                {message.retry && <button type="button" className="ff-btn ff-btn--small" onClick={() => void buy(message.retry as GearId)}>Try again</button>}
              </p>
            )}
          </div>
          <ul className="ff-gear">
            {GEAR.map((item) => {
              const level = levelOf(gear, item.id);
              const top = item.id === 'bomb' ? 3 : item.prices.length;
              const next = nextLevel(gear, item.id);
              const price = priceOf(gear, item.id);
              const afford = price !== null && progress.stars >= price;
              const worth = sellValue(gear, item.id);
              const special = item.slot === 'special';
              const locked = item.far === true && !farOpen;
              const fitted = special && gear.fitted === item.id && level > 0;
              return (
                <li key={item.id} className="ff-gearcard" data-fitted={fitted || undefined}>
                  <div className="ff-gearcard__head">
                    <span className="ff-gearcard__name">{item.name}</span>
                    <span className="ff-pips" role="img" aria-label={`${item.id === 'bomb' ? `${level} of ${top} in stock` : `Level ${level} of ${top}`}`}>
                      {Array.from({ length: top }, (_, i) => <span key={i} className={i < level ? 'ff-pip ff-pip--on' : 'ff-pip'} />)}
                    </span>
                  </div>
                  <p className="ff-gearcard__what">{item.what}</p>
                  <div className="ff-gearcard__buttons">
                    {locked ? (
                      <span className="ff-maxed ff-lockedgear">🔒 Opens when you beat the {BOSSES.king.name}</span>
                    ) : next !== null && price !== null ? (
                      <button
                        type="button" className="ff-btn ff-btn--buy" disabled={busy !== null || !afford} onClick={() => void buy(item.id)}
                        aria-label={afford ? `Buy ${item.name} ${stepWord(item, next)} for ${price} stars` : `${item.name} ${stepWord(item, next)} costs ${price} stars: you need ${price - progress.stars} more`}
                      >
                        {busy === item.id ? '…' : afford ? <>Buy {item.id === 'bomb' ? 'one' : `level ${next}`} · <span className="ff-ico ff-ico--star" aria-hidden="true" />{price}</> : <>Costs <span className="ff-ico ff-ico--star" aria-hidden="true" />{price} · need {price - progress.stars} more</>}
                      </button>
                    ) : (
                      <span className="ff-maxed">Best one!</span>
                    )}
                    {special && level > 0 && (
                      <button type="button" className="ff-btn ff-btn--small" aria-pressed={fitted} disabled={busy !== null || fitted} onClick={() => void fit(item.id)}>{fitted ? 'Fitted' : 'Fit it'}</button>
                    )}
                    {worth !== null && worth > 0 && (
                      <button type="button" className="ff-btn ff-btn--small ff-btn--ghost" disabled={busy !== null} onClick={() => setSelling(item.id)} aria-label={`Sell ${item.name} for ${worth} stars`}>Sell</button>
                    )}
                  </div>
                  {selling === item.id && worth !== null && (
                    <div className="ff-sellbox" role="alertdialog" aria-label={`Sell ${item.name}?`}>
                      <p>Sell {item.name} {item.id === 'bomb' ? '(one bomb)' : `level ${level}`} for <strong>{worth}</strong> stars? That’s half.</p>
                      <div className="ff-row">
                        <button type="button" className="ff-btn ff-btn--small ff-btn--play" onClick={() => void sell(item.id)}>Sell</button>
                        <button type="button" className="ff-btn ff-btn--small ff-btn--ghost" autoFocus onClick={() => setSelling(null)}>Keep it</button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          {farOpen && (
            <section className="ff-paints" aria-labelledby="ff-paints-h">
              <h3 id="ff-paints-h" className="ff-h3">Paint jobs</h3>
              <p className="ff-dim">Just for looks. Beat a Far Islands boss to win its paint. Picking one is free.</p>
              <div className="ff-paints__row">
                <button type="button" className="ff-paint" aria-pressed={!gear.paint} disabled={busy !== null} onClick={() => void paint(null)}>
                  <span className="ff-paint__chip" style={{ background: '#ff8f24' }} aria-hidden="true" />Plain
                </button>
                {PAINTS.map((p) => {
                  const has = won.includes(p.id);
                  const boss = waveByN(p.wave)?.boss;
                  return (
                    <button
                      key={p.id} type="button" className="ff-paint" aria-pressed={gear.paint === p.id} disabled={busy !== null || !has} onClick={() => void paint(p.id)}
                      aria-label={has ? `${p.name} paint` : `${p.name} paint: beat the ${boss ? BOSSES[boss.kind].name : 'boss'} to win it`}
                    >
                      <span className="ff-paint__chip" style={{ background: PAINT_CHIP[p.id] }} aria-hidden="true" />
                      {p.name}
                      {!has && <small>🔒 {boss ? BOSSES[boss.kind].name : ''}</small>}
                    </button>
                  );
                })}
              </div>
            </section>
          )}
          {gear.fitted && (
            <div className="ff-unfit">
              <p className="ff-dim">
                Your special weapon is <strong>{gearById(gear.fitted)?.name}</strong>. It fires extra shots on top of your guns.
                Taking it off means you fly with just your guns. You still own it and can fit it again for free.
              </p>
              <button type="button" className="ff-btn ff-btn--small ff-btn--ghost" disabled={busy !== null} onClick={() => void fit(null)}>
                Fly without {gearById(gear.fitted)?.name}
              </button>
            </div>
          )}
          {!mathsOn && <p className="ff-dim">Your teacher has maths off, so buying needs no question.</p>}
          {unlimited && <p className="ff-dim">Unlimited today.</p>}
        </div>
      </div>

      {asked && (
        <QuestionModal
          question={{ id: asked.q.slot, parts: asked.q.parts, spoken: asked.q.spoken, prompt: asked.q.prompt, choices: asked.q.choices, choiceLabels: asked.q.choiceLabels, maxLength: asked.q.maxLength, input: asked.q.input, figure: asked.q.figure }}
          title={`Buy ${gearById(asked.item)?.name ?? 'it'}?`}
          note={`A right answer buys it for ${priceOf(gear, asked.item) ?? ''} stars.`}
          spot="falcon"
          onClose={() => {
            setAsked(null);
            setMessage({ text: 'No problem. Your stars are safe.', tone: 'plain' });
          }}
          closeLabel="Not now"
          onSubmit={async (value, ms): Promise<MarkedAnswer> => {
            let r: ShopReply | null = null;
            try {
              r = await backend.shopAnswer(value, ms);
            } catch (e) {
              fail(e);
            }
            if (r?.progress) onProgress(r.progress);
            const answer = r?.answer ?? NaN;
            return { correct: r?.correct === true, fact: factText(asked.q.parts, answer), boxBefore: 0, boxAfter: 0, answer, ...(r?.correct ? { reward: 'Bought!' } : {}) };
          }}
          onDone={(res) => {
            const item = asked.item;
            setAsked(null);
            if (res.correct) setMessage({ text: `You got ${gearById(item)?.name ?? 'it'}!`, tone: 'good' });
            else setMessage((m) => m ?? { text: `Not quite. ${res.fact ? `${res.fact}. ` : ''}Want to try again?`, tone: 'bad', retry: item });
          }}
        />
      )}
    </section>
  );
}
