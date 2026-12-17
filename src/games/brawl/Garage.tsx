/**
 * The Garage (docs/BRAWL-PLAN.md section 3): spend bolts on new specials, armour, a power core, a Super charger, paint jobs and
 * head tops. Each buy asks one quick question first (the shared question pop-up): right buys it, wrong shows the answer and
 * offers a new try. Selling (half back, confirmed in the page) and fitting a paint or top need no question. The server checks
 * every buy and sale.
 */
import { useEffect, useRef, useState } from 'react';
import { ARMOUR_HP, CHARGER_GAIN, CORE_DAMAGE } from '../../../shared/brawl/config';
import { levelOf, loadoutFrom, nextLevel, PARTS, PAINTS, ORANGE, RIVAL_PAINTS, TOPS, partById, priceOf, sellValue, specialsOwned, type Part } from '../../../shared/brawl/garage';
import type { Progress } from '../../../shared/brawl/collection';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import { FirstTimeTip } from '../../kit';
import type { BrawlBackend, ShopReply } from './api';
import { screenUrl } from './art';
import { factText } from './FightScreen';
import { HubButtons } from './HubButtons';
import { RobotCanvas } from './RobotCanvas';
import { sfx } from './sfx';
import { pupilLook } from './sprites';
import { useSound } from '../../sound';
import { SueFace } from './Sue';
import { CHAMPION_WORDS, SUE } from './words';

type Pub = Omit<Progress, 'ask'>;

const SPECIAL_IDS = ['spark', 'uppercut', 'spin', 'armour', 'core', 'charger'];
const MACHINES = SPECIAL_IDS.map((id) => PARTS.find((p) => p.id === id) as Part);

export function Garage({ progress, backend, firstTime, shopTip, unlimited, onProgress, onBack, onFight, fightLabel, mathsOn, talk, tipSeen, markTip }: {
  progress: Pub;
  backend: BrawlBackend;
  firstTime: boolean;
  shopTip: boolean;
  unlimited?: boolean;
  onProgress: (p: Pub) => void;
  onBack: () => void;
  onFight: () => void;
  fightLabel: string;
  mathsOn: boolean;
  talk?: (text: string) => void;
  tipSeen: (kind: string) => boolean;
  markTip: (kinds: string[]) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; tone: 'good' | 'bad' | 'plain'; retry?: string } | null>(null);
  const [asked, setAsked] = useState<{ item: string; q: PublicQuestion } | null>(null);
  const [selling, setSelling] = useState<string | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const old = useRef<Pub>(progress);
  old.current = progress;
  const { soundOn } = useSound();
  const play = (name: 'buy' | 'sell' | 'wrong') => soundOn && sfx(name);
  useEffect(() => heading.current?.focus(), []);
  const back = screenUrl('garage', true);
  const gear = progress.gear;
  const load = loadoutFrom(gear);
  useEffect(() => {
    if (firstTime && !tipSeen('garage')) {
      markTip(['garage']);
      talk?.(SUE.garage);
      setTip(SUE.garage);
    } else if (shopTip && !tipSeen('shop')) {
      markTip(['shop']);
      talk?.(SUE.garageShop);
      setTip(SUE.garageShop);
    }
    // Said once, as the Garage opens.
  }, []);

  const fail = (e: unknown) => {
    setMessage({ text: e instanceof Error && e.message ? e.message : 'That didn’t work. Please try again.', tone: 'bad' });
  };
  const nameOf = (id: string) => partById(id)?.name ?? id;

  const buy = async (id: string) => {
    setBusy(id);
    setMessage(null);
    setSelling(null);
    try {
      const r: ShopReply = await backend.shopAsk(id);
      if (r.ask) setAsked({ item: id, q: r.ask });
      else {
        onProgress(r.progress);
        play('buy');
        setMessage({ text: `You got ${nameOf(id)}!`, tone: 'good' });
      }
    } catch (e) {
      fail(e);
    }
    setBusy(null);
  };

  const sell = async (id: string) => {
    setBusy(id);
    setSelling(null);
    try {
      const before = old.current.bolts;
      const next = await backend.shopSell(id);
      onProgress(next);
      play('sell');
      setMessage({ text: `Sold ${nameOf(id)}. +${next.bolts - before} bolts.`, tone: 'plain' });
    } catch (e) {
      fail(e);
    }
    setBusy(null);
  };

  const fit = async (look: { paint?: string; top?: string | null }, say: string) => {
    setBusy(`fit-${look.paint ?? look.top ?? 'none'}`);
    try {
      onProgress(await backend.shopFit(look));
      setMessage({ text: say, tone: 'plain' });
    } catch (e) {
      fail(e);
    }
    setBusy(null);
  };

  const levelLabel = (p: Part, level: number): string => {
    if (p.id === 'armour') return `Power ${ARMOUR_HP[level - 1]}`;
    if (p.id === 'core') return `Damage ×${CORE_DAMAGE[level - 1]}`;
    if (p.id === 'charger') return `Super bar ×${CHARGER_GAIN[level - 1]}`;
    return `level ${level}`;
  };

  const buyButton = (p: Part) => {
    const next = nextLevel(gear, p.id);
    const price = priceOf(gear, p.id);
    if (next === null || price === null) return <span className="bb-maxed">{p.kind === 'special' && p.id === 'spark' ? 'You have it' : 'Best one!'}</span>;
    const afford = progress.bolts >= price;
    const single = p.prices.length === 1;
    return (
      <button
        type="button" className="bb-btn bb-btn--buy" disabled={busy !== null || !afford} onClick={() => void buy(p.id)}
        aria-label={afford ? `Buy ${p.name}${single ? '' : ` ${levelLabel(p, next)}`} for ${price} bolts` : `${p.name} costs ${price} bolts: you need ${price - progress.bolts} more`}
      >
        {busy === p.id ? '…' : afford
          ? <>Buy{single ? '' : ` ${levelLabel(p, next)}`} · <span className="bb-ico bb-ico--bolt" aria-hidden="true" />{price}</>
          : <>Costs <span className="bb-ico bb-ico--bolt" aria-hidden="true" />{price} · need {price - progress.bolts} more</>}
      </button>
    );
  };

  const sellBox = (p: Part) => {
    const worth = sellValue(gear, p.id);
    if (worth === null || worth <= 0) return null;
    return (
      <>
        <button type="button" className="bb-btn bb-btn--small bb-btn--ghost" disabled={busy !== null} onClick={() => setSelling(p.id)} aria-label={`Sell ${p.name} for ${worth} bolts`}>Sell</button>
        {selling === p.id && (
          <div className="bb-sellbox" role="alertdialog" aria-label={`Sell ${p.name}?`}>
            <p>Sell {p.name} for <strong>{worth}</strong> bolts? That’s half.</p>
            <div className="bb-row">
              <button type="button" className="bb-btn bb-btn--small bb-btn--play" onClick={() => void sell(p.id)}>Sell</button>
              <button type="button" className="bb-btn bb-btn--small bb-btn--ghost" autoFocus onClick={() => setSelling(null)}>Keep it</button>
            </div>
          </div>
        )}
      </>
    );
  };

  const paintsAll = [{ ...ORANGE }, ...PAINTS];
  const paintNames = [...paintsAll, ...RIVAL_PAINTS];
  return (
    <section className="bb-garage" aria-labelledby="bb-gar-h" style={back ? { ['--bb-back' as string]: `url(${back})` } : undefined}>
      <header className="bb-top">
        <div className="bb-top__title">
          <h2 id="bb-gar-h" className="bb-logo" tabIndex={-1} ref={heading}>Garage</h2>
          <p className="bb-next"><SueFace size={26} /> Spend your bolts. Each buy has one quick question.</p>
        </div>
        <div className="bb-top__buttons">
          <span className="bb-wallet" aria-label={`${progress.bolts} bolts to spend`}>
            <span><span className="bb-ico bb-ico--bolt" aria-hidden="true" />{progress.bolts}</span>
          </span>
          <button type="button" className="bb-btn bb-btn--play" data-key="enter" onClick={onFight}>Fight: {fightLabel}</button>
          <button type="button" className="bb-btn bb-btn--ghost" data-key="esc" onClick={onBack}>Back to the ladder</button>
          <HubButtons />
        </div>
      </header>

      {tip && (
        <FirstTimeTip prefix="bb" who="Sue" face={<SueFace size={44} />} say={tip} n={0} of={1} inline nextLabel="Next" lastLabel="Got it" closeLabel="Close the tip" onNext={() => setTip(null)} onClose={() => setTip(null)} />
      )}

      <div className="bb-gar">
        <div className="bb-gar__stage">
          <RobotCanvas
            look={pupilLook(load.paint, load.top)} width={230} height={260} glow="rgba(255,140,60,0.4)" className="bb-preview"
            label={`Your robot: armour level ${load.armour}, power core level ${load.core}, Super charger level ${load.charger}, ${specialsOwned(gear)} specials, ${paintNames.find((p) => p.id === load.paint)?.name ?? 'Orange'} paint${load.top ? `, ${TOPS.find((t) => t.id === load.top)?.name} on top` : ''}`}
          />
          <ul className="bb-loadout" aria-label="Your robot">
            <li>Power: {ARMOUR_HP[gear.armour - 1]}</li>
            <li>Damage: ×{CORE_DAMAGE[gear.core - 1]}</li>
            <li>Super bar: ×{CHARGER_GAIN[gear.charger - 1]}</li>
            <li>Specials: {specialsOwned(gear)} of 3</li>
          </ul>
        </div>
        <div className="bb-gar__shop">
          <div aria-live="polite">
            {message && (
              <p className={`bb-gar__msg bb-gar__msg--${message.tone}`} role="status">
                {message.text}
                {message.retry && <button type="button" className="bb-btn bb-btn--small" onClick={() => void buy(message.retry as string)}>Try again</button>}
              </p>
            )}
          </div>
          <ul className="bb-parts">
            {MACHINES.map((p) => {
              const level = levelOf(gear, p.id);
              const top = p.prices.length;
              return (
                <li key={p.id} className="bb-partcard" data-owned={p.kind === 'special' && level > 0 ? true : undefined}>
                  <div className="bb-partcard__head">
                    <span className="bb-partcard__name">{p.name}</span>
                    {top > 1 && (
                      <span className="bb-pips" role="img" aria-label={`Level ${level} of ${top}`}>
                        {Array.from({ length: top }, (_, i) => <span key={i} className={i < level ? 'bb-pip bb-pip--on' : 'bb-pip'} />)}
                      </span>
                    )}
                  </div>
                  <p className="bb-partcard__what">{p.what}</p>
                  <div className="bb-partcard__buttons">
                    {buyButton(p)}
                    {sellBox(p)}
                  </div>
                </li>
              );
            })}
          </ul>

          <section className="bb-looks" aria-labelledby="bb-paints-h">
            <h3 id="bb-paints-h" className="bb-h3">Paint jobs</h3>
            <p className="bb-dim">Just for looks. Buy a colour once, then switch for free.</p>
            <div className="bb-looks__row">
              {paintsAll.map((p) => {
                const owned = gear.paints.includes(p.id);
                const part = partById(`paint-${p.id}`);
                const price = part ? part.prices[0] : 0;
                const sellable = owned && p.id !== ORANGE.id ? part : undefined;
                return (
                  <span key={p.id} className="bb-look">
                    <button
                      type="button" className="bb-swatch" aria-pressed={gear.paint === p.id} disabled={busy !== null || (!owned && progress.bolts < price)}
                      onClick={() => (owned ? void fit({ paint: p.id }, `${p.name} paint is on.`) : void buy(`paint-${p.id}`))}
                      aria-label={owned ? `${p.name} paint${gear.paint === p.id ? ', on' : ''}` : `Buy ${p.name} paint for ${price} bolts`}
                    >
                      <span className="bb-swatch__chip" style={{ background: p.colour }} aria-hidden="true" />
                      <span className="bb-swatch__name">{p.name}</span>
                      {!owned && <small><span className="bb-ico bb-ico--bolt" aria-hidden="true" />{price}</small>}
                    </button>
                    {sellable && sellBox(sellable)}
                  </span>
                );
              })}
            </div>
          </section>

          {(progress.paintsRival ?? []).length > 0 && (
            <section className="bb-looks bb-looks--rival" aria-labelledby="bb-rpaints-h">
              <h3 id="bb-rpaints-h" className="bb-h3">Rival paints 👑</h3>
              <p className="bb-dim">{CHAMPION_WORDS.paints} {(progress.paintsRival ?? []).length} of {RIVAL_PAINTS.length} unlocked.</p>
              <div className="bb-looks__row">
                {RIVAL_PAINTS.filter((p) => gear.paints.includes(p.id)).map((p) => (
                  <span key={p.id} className="bb-look">
                    <button
                      type="button" className="bb-swatch" aria-pressed={gear.paint === p.id} disabled={busy !== null}
                      onClick={() => void fit({ paint: p.id }, `${p.name} paint is on.`)} aria-label={`${p.name} paint${gear.paint === p.id ? ', on' : ''}`}
                    >
                      <span className="bb-swatch__chip" style={{ background: p.colour }} aria-hidden="true" />
                      <span className="bb-swatch__name">{p.name}</span>
                    </button>
                  </span>
                ))}
              </div>
            </section>
          )}

          <section className="bb-looks" aria-labelledby="bb-tops-h">
            <h3 id="bb-tops-h" className="bb-h3">Head tops</h3>
            <div className="bb-looks__row">
              <button type="button" className="bb-swatch" aria-pressed={gear.top === null} disabled={busy !== null} onClick={() => void fit({ top: null }, 'Plain head.')}>
                <span className="bb-swatch__chip bb-swatch__chip--none" aria-hidden="true">–</span><span className="bb-swatch__name">Plain</span>
              </button>
              {TOPS.map((t) => {
                const owned = gear.tops.includes(t.id);
                const part = partById(`top-${t.id}`);
                const price = part ? part.prices[0] : 0;
                return (
                  <span key={t.id} className="bb-look">
                    <button
                      type="button" className="bb-swatch" aria-pressed={gear.top === t.id} disabled={busy !== null || (!owned && progress.bolts < price)}
                      onClick={() => (owned ? void fit({ top: t.id }, `${t.name} is on.`) : void buy(`top-${t.id}`))}
                      aria-label={owned ? `${t.name}${gear.top === t.id ? ', on' : ''}` : `Buy ${t.name} for ${price} bolts`}
                    >
                      <span className="bb-swatch__chip bb-swatch__chip--none" aria-hidden="true">{TOP_ICON[t.id]}</span>
                      <span className="bb-swatch__name">{t.name}</span>
                      {!owned && <small><span className="bb-ico bb-ico--bolt" aria-hidden="true" />{price}</small>}
                    </button>
                    {owned && part && sellBox(part)}
                  </span>
                );
              })}
            </div>
          </section>
          {!mathsOn && <p className="bb-dim">Your teacher has maths off, so buying needs no question.</p>}
          {unlimited && <p className="bb-dim">Unlimited today.</p>}
        </div>
      </div>

      {asked && (
        <QuestionModal
          question={{ id: asked.q.slot, parts: asked.q.parts, spoken: asked.q.spoken, prompt: asked.q.prompt, choices: asked.q.choices, choiceLabels: asked.q.choiceLabels, maxLength: asked.q.maxLength, input: asked.q.input, figure: asked.q.figure }}
          title={`Buy ${nameOf(asked.item)}?`}
          note={`A right answer buys it for ${priceOf(gear, asked.item) ?? ''} bolts.`}
          spot="brawl"
          onClose={() => {
            setAsked(null);
            setMessage({ text: 'No problem. Your bolts are safe.', tone: 'plain' });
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
            if (res.correct) {
              play('buy');
              setMessage({ text: `You got ${nameOf(item)}!`, tone: 'good' });
            } else {
              play('wrong');
              setMessage((m) => m ?? { text: `Not quite. ${res.fact ? `${res.fact}. ` : ''}Want to try again?`, tone: 'bad', retry: item });
            }
          }}
        />
      )}
    </section>
  );
}

const TOP_ICON: Record<string, string> = { antenna: '📡', mohawk: '🦔', cap: '🧢', crown: '👑', horns: '🐂', propeller: '🚁' };
