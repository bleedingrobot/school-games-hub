/**
 * Camp (docs/DEEPGLOW-PLAN.md section 3; Falcon Flight's Hangar): the Smith's upgrades (each buy asks one quick question in
 * the shared pop-up: right buys it, wrong shows the answer and offers a new try), the bag of loot in rarity colours and shapes
 * (equip, take off, salvage for gems: no question), hero swap, and Go down. `HeroPick` is the first-time hero choice. The server
 * checks every buy, swap and salvage.
 */
import { useEffect, useRef, useState } from 'react';
import { fixCamp, levelOf, loadoutFrom, nextLevel, priceOf, statsOf, UPGRADES, type Upgrade } from '../../../shared/deepglow/camp';
import { betterItem } from '../../../shared/deepglow/collection';
import { BAG_SIZE } from '../../../shared/deepglow/config';
import { HERO_IDS, HEROES, type HeroId } from '../../../shared/deepglow/heroes';
import { salvageValue, SLOTS, type Item, type Slot } from '../../../shared/deepglow/loot';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import { FirstTimeTip } from '../../kit';
import type { DeepglowBackend, PublicProgress, ShopReply } from './api';
import { screenUrl } from './art';
import { type RarityName } from './items';
import { factText } from './PlayScreen';
import { PipFace } from './Pip';
import { CampScene, HeroPortrait, ItemIcon, rarityLabel } from './Portraits';
import { HERO_WORDS, PIP, SKILL_WORDS } from './words';

const SLOT_WORD: Record<Slot, string> = { weapon: 'Weapon', armour: 'Armour', charm: 'Charm' };
const UP_ICON: Record<Upgrade, string> = { power: '⚔️', health: '❤️', lantern: '🏮', potion: '🧪' };

/** What an item adds, in words: "+6 attack, +10 hearts". */
export function itemStats(i: Pick<Item, 'power' | 'health' | 'speed' | 'luck'>): string {
  const parts: string[] = [];
  if (i.power) parts.push(`+${i.power} attack`);
  if (i.health) parts.push(`+${i.health} hearts`);
  if (i.speed) parts.push(`+${i.speed}% speed`);
  if (i.luck) parts.push(`+${i.luck}% gems`);
  return parts.join(', ') || 'Just for looks';
}

/** The first-time hero choice: three cards. Any can be swapped at camp later. */
export function HeroPick({ onPick, busy, talk }: { onPick: (hero: HeroId) => void; busy: boolean; talk?: (text: string) => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
    talk?.(PIP.pick);
    // Said once, as the cards show.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const back = screenUrl('title', true);
  return (
    <section className="dg-heropick" aria-labelledby="dg-pick-h" style={back ? { ['--dg-back' as string]: `url(${back})` } : undefined}>
      <div className="dg-heropick__body">
        <header className="dg-top">
          <div className="dg-top__title">
            <h2 id="dg-pick-h" className="dg-logo" tabIndex={-1} ref={heading}>Pick your hero</h2>
            <p className="dg-next"><PipFace size={28} /> {PIP.pick}</p>
          </div>
        </header>
        <div className="dg-heroes">
          {HERO_IDS.map((id, i) => {
            const h = HEROES[id];
            return (
              <button key={id} type="button" className="dg-herocard" disabled={busy} data-key={String(i + 1)} onClick={() => onPick(id)} aria-label={`${h.name}. ${HERO_WORDS[id].what} Skills: ${h.skills.map((s) => SKILL_WORDS[s.kind].name).join(' and ')}.`}>
                <HeroPortrait hero={id} size={150} />
                <span className="dg-herocard__text">
                  <span className="dg-herocard__name">{HERO_WORDS[id].icon} {h.name}</span>
                  <p className="dg-herocard__what">{HERO_WORDS[id].what}</p>
                  <ul className="dg-herocard__skills" aria-hidden="true">
                    {h.skills.map((s) => <li key={s.id}>{SKILL_WORDS[s.kind].icon} {SKILL_WORDS[s.kind].name}</li>)}
                  </ul>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Camp({ progress, backend, firstTime, onProgress, onBack, onGoDown, goDownLabel, mathsOn, nextLine, talk, tipSeen, markTip }: {
  progress: PublicProgress;
  backend: DeepglowBackend;
  /** Before the first run: Pip says "You're ready". */
  firstTime: boolean;
  onProgress: (p: PublicProgress) => void;
  onBack: () => void;
  onGoDown: () => void;
  goDownLabel: string;
  mathsOn: boolean;
  nextLine: string;
  talk?: (text: string) => void;
  tipSeen: (kind: string) => boolean;
  markTip: (kinds: string[]) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; tone: 'good' | 'bad' | 'plain'; retry?: Upgrade } | null>(null);
  const [asked, setAsked] = useState<{ upgrade: Upgrade; q: PublicQuestion } | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [salvaging, setSalvaging] = useState<string | null>(null);
  const [salvagingAll, setSalvagingAll] = useState(false);
  const [tip, setTip] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const camp = fixCamp(progress.camp);
  const stats = statsOf(loadoutFrom(camp, progress.bag));
  useEffect(() => heading.current?.focus(), []);
  useEffect(() => {
    const say = (kind: string, text: string) => {
      markTip([kind]);
      talk?.(text);
      setTip(text);
    };
    if (firstTime && !tipSeen('camp')) say('camp', PIP.camp);
    // Only when something in the bag beats what is worn (or fills an empty slot), not just because the bag has things in it.
    else if (betterItem(progress) && !tipSeen('loot')) say('loot', PIP.loot);
    else if (progress.runs > 0 && progress.gems >= 120 && !tipSeen('shop')) say('shop', PIP.campShop);
    // Said once, as camp opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fail = (e: unknown) => setMessage({ text: e instanceof Error && e.message ? e.message : 'That didn’t work. Please try again.', tone: 'bad' });
  const run = async (key: string, fn: () => Promise<PublicProgress>, said: string) => {
    setBusy(key);
    setMessage(null);
    try {
      onProgress(await fn());
      setMessage({ text: said, tone: 'plain' });
    } catch (e) {
      fail(e);
    }
    setBusy(null);
  };

  const buy = async (id: Upgrade) => {
    const def = UPGRADES.find((u) => u.id === id);
    setBusy(id);
    setMessage(null);
    try {
      const r: ShopReply = await backend.shopAsk(id);
      if (r.ask) setAsked({ upgrade: id, q: r.ask });
      else {
        onProgress(r.progress);
        setMessage({ text: `You got ${def?.name ?? 'it'}!`, tone: 'good' });
      }
    } catch (e) {
      fail(e);
    }
    setBusy(null);
  };

  const pickedItem = progress.bag.find((i) => i.id === picked) ?? null;
  const worn = (slot: Slot) => progress.bag.find((i) => i.id === camp.equipped[slot]) ?? null;
  const isWorn = (i: Item) => camp.equipped[i.slot] === i.id;
  /** Everything in the bag not being worn: what "Salvage all unworn" would turn into gems. */
  const spare = progress.bag.filter((i) => !isWorn(i));
  const spareGems = spare.reduce((t, i) => t + salvageValue(i), 0);
  const back = screenUrl('camp', true);

  return (
    <section className="dg-camp" aria-labelledby="dg-camp-h" style={back ? { ['--dg-back' as string]: `url(${back})` } : undefined}>
      <header className="dg-top">
        <div className="dg-top__title">
          <h2 id="dg-camp-h" className="dg-logo" tabIndex={-1} ref={heading}>Camp</h2>
          <p className="dg-next"><PipFace size={28} /> {nextLine}</p>
        </div>
        <div className="dg-top__buttons">
          <span className="dg-wallet" aria-label={`${progress.gems} gems to spend`}>
            <span><span className="dg-ico dg-ico--gem" aria-hidden="true" />{progress.gems}</span>
          </span>
          <button type="button" className="dg-btn dg-btn--play dg-btn--big" data-key="enter" onClick={onGoDown}>Go down: {goDownLabel}</button>
          <button type="button" className="dg-btn dg-btn--ghost" data-key="esc" onClick={onBack}>Map</button>
        </div>
      </header>

      {tip && (
        <FirstTimeTip prefix="dg" who="Pip" face={<PipFace size={44} />} say={tip} n={0} of={1} inline nextLabel="Next" lastLabel="Got it" closeLabel="Close the tip" onNext={() => setTip(null)} onClose={() => setTip(null)} />
      )}

      <div className="dg-campgrid">
        <div className="dg-campstage">
          <CampScene hero={camp.hero} width={340} height={210} label={`Your ${HEROES[camp.hero].name} at camp, with the Smith`} />
          <ul className="dg-stats" aria-label="Your hero">
            <li>❤️ {stats.maxHp} hearts</li>
            <li>⚔️ {stats.power} attack</li>
            {stats.speed > 0 && <li>💨 +{stats.speed}% speed</li>}
            {stats.luck > 0 && <li>🍀 +{stats.luck}% gems</li>}
            <li>🏮 Lantern {camp.lantern}</li>
            <li>🧪 {camp.potions} {camp.potions === 1 ? 'potion' : 'potions'}</li>
          </ul>
          <div className="dg-heroswap" role="group" aria-label="Swap hero (free)">
            {HERO_IDS.map((id) => (
              <button key={id} type="button" className="dg-btn dg-btn--small dg-btn--ghost" aria-pressed={camp.hero === id} disabled={busy !== null || camp.hero === id}
                onClick={() => void run(`hero-${id}`, () => backend.shopHero(id), `${HEROES[id].name} is ready.`)}>
                {HERO_WORDS[id].icon} {HEROES[id].name}
              </button>
            ))}
          </div>
        </div>

        <div className="dg-campside">
          <div aria-live="polite">
            {message && (
              <p className={`dg-msg dg-msg--${message.tone}`} role="status">
                {message.text}
                {message.retry && <button type="button" className="dg-btn dg-btn--small" onClick={() => void buy(message.retry as Upgrade)}>Try again</button>}
              </p>
            )}
          </div>

          <section className="dg-panel" aria-labelledby="dg-smith-h">
            <h3 id="dg-smith-h" className="dg-h3">The Smith</h3>
            <ul className="dg-upgrades">
              {UPGRADES.map((u) => {
                const level = levelOf(camp, u.id);
                const next = nextLevel(camp, u.id);
                const price = priceOf(camp, u.id);
                const afford = price !== null && progress.gems >= price;
                const word = u.id === 'potion' ? 'one' : `level ${next}`;
                return (
                  <li key={u.id} className="dg-upcard">
                    <div className="dg-upcard__head">
                      <span className="dg-upcard__name">{UP_ICON[u.id]} {u.name}</span>
                      <span className="dg-pips" role="img" aria-label={u.id === 'potion' ? `${level} of ${u.max} in stock` : `Level ${level} of ${u.max}`}>
                        {Array.from({ length: u.max }, (_, i) => <span key={i} className={i < level ? 'dg-pip-dot dg-pip-dot--on' : 'dg-pip-dot'} />)}
                      </span>
                    </div>
                    <p className="dg-upcard__what">{u.what}</p>
                    {next !== null && price !== null ? (
                      <button type="button" className="dg-btn dg-btn--buy" disabled={busy !== null || !afford} onClick={() => void buy(u.id)}
                        aria-label={afford ? `Buy ${u.name} ${word} for ${price} gems` : `${u.name} ${word} costs ${price} gems: you need ${price - progress.gems} more`}>
                        {busy === u.id ? '…' : afford ? <>Buy {word} · <span className="dg-ico dg-ico--gem" aria-hidden="true" />{price}</> : <>Costs <span className="dg-ico dg-ico--gem" aria-hidden="true" />{price} · need {price - progress.gems} more</>}
                      </button>
                    ) : (
                      <span className="dg-maxed">{u.id === 'potion' ? 'Bag of potions full!' : 'Best one!'}</span>
                    )}
                  </li>
                );
              })}
            </ul>
            {!mathsOn && <p className="dg-dim">Your teacher has maths off, so buying needs no question.</p>}
          </section>

          <section className="dg-panel" aria-labelledby="dg-bag-h">
            <div className="dg-bag__head">
              <h3 id="dg-bag-h" className="dg-h3">Treasure <span className="dg-dim">({progress.bag.length} of {BAG_SIZE} in the bag)</span></h3>
              {spare.length > 0 && (salvagingAll ? (
                <span className="dg-row dg-bag__all">
                  <span>Salvage {spare.length} {spare.length === 1 ? 'item' : 'items'} you aren’t wearing for {spareGems} gems?</span>
                  <button type="button" className="dg-btn dg-btn--small dg-btn--glow" disabled={busy !== null}
                    onClick={() => { setSalvagingAll(false); setPicked(null); void run('salvage-all', () => backend.shopSalvageAll(), `Salvaged ${spare.length} ${spare.length === 1 ? 'item' : 'items'}. +${spareGems} gems.`); }}>Salvage all</button>
                  <button type="button" className="dg-btn dg-btn--small dg-btn--ghost" onClick={() => setSalvagingAll(false)}>Keep them</button>
                </span>
              ) : (
                <button type="button" className="dg-btn dg-btn--small dg-btn--ghost" disabled={busy !== null} onClick={() => setSalvagingAll(true)}>
                  Salvage all unworn · {spareGems} gems
                </button>
              ))}
            </div>
            <div className="dg-equipped" role="group" aria-label="Worn">
              {SLOTS.map((slot) => {
                const w = worn(slot);
                return w ? (
                  <button key={slot} type="button" className="dg-slot" data-rarity={w.rarity} aria-pressed={picked === w.id} onClick={() => setPicked(picked === w.id ? null : w.id)}
                    aria-label={`${SLOT_WORD[slot]}: ${w.name}, ${rarityLabel(w.rarity as RarityName)}. ${itemStats(w)}`}>
                    <span className="dg-slot__on" aria-hidden="true">On</span>
                    <ItemIcon slot={w.slot} tier={w.tier} rarity={w.rarity as RarityName} size={44} />
                    <span className="dg-slot__word" aria-hidden="true">{rarityLabel(w.rarity as RarityName)}</span>
                    <span>{w.name}</span>
                  </button>
                ) : (
                  <span key={slot} className="dg-slot" data-empty>{SLOT_WORD[slot]}: none</span>
                );
              })}
            </div>
            {pickedItem && (
              <div className="dg-iteminfo" data-rarity={pickedItem.rarity}>
                <p className="dg-iteminfo__name">{pickedItem.name}</p>
                <p>{SLOT_WORD[pickedItem.slot]} · {rarityLabel(pickedItem.rarity as RarityName)} · {itemStats(pickedItem)}</p>
                <div className="dg-row">
                  {isWorn(pickedItem) ? (
                    <button type="button" className="dg-btn dg-btn--small" disabled={busy !== null}
                      onClick={() => void run('unequip', () => backend.shopUnequip(pickedItem.slot), `Took off ${pickedItem.name}.`)}>Take off</button>
                  ) : (
                    <button type="button" className="dg-btn dg-btn--small dg-btn--glow" disabled={busy !== null}
                      onClick={() => void run('equip', () => backend.shopEquip(pickedItem.id), `${pickedItem.name} is on!`)}>Put it on</button>
                  )}
                  {!isWorn(pickedItem) && (salvaging === pickedItem.id ? (
                    <>
                      <span>Salvage for {salvageValue(pickedItem)} gems?</span>
                      <button type="button" className="dg-btn dg-btn--small dg-btn--play" disabled={busy !== null}
                        onClick={() => { setSalvaging(null); setPicked(null); void run('salvage', () => backend.shopSalvage(pickedItem.id), `Salvaged ${pickedItem.name}. +${salvageValue(pickedItem)} gems.`); }}>Salvage</button>
                      <button type="button" className="dg-btn dg-btn--small dg-btn--ghost" autoFocus onClick={() => setSalvaging(null)}>Keep it</button>
                    </>
                  ) : (
                    <button type="button" className="dg-btn dg-btn--small dg-btn--ghost" disabled={busy !== null} onClick={() => setSalvaging(pickedItem.id)}>Salvage · {salvageValue(pickedItem)} gems</button>
                  ))}
                </div>
              </div>
            )}
            {progress.bag.length === 0 ? (
              <p className="dg-dim">No treasure yet. Open chests in the caves to find some!</p>
            ) : spare.length === 0 ? (
              <p className="dg-dim">You’re wearing everything you have. Open chests to find more!</p>
            ) : (
              /* Worn things sit in the "Worn" row above, so the grid shows only what is spare (never the same item twice). */
              <ul className="dg-bag" aria-label="Your bag">
                {spare.map((i) => (
                  <li key={i.id}>
                    <button type="button" className="dg-slot" data-rarity={i.rarity} aria-pressed={picked === i.id} onClick={() => { setPicked(picked === i.id ? null : i.id); setSalvaging(null); }}
                      aria-label={`${i.name}, ${rarityLabel(i.rarity as RarityName)}. ${itemStats(i)}`}>
                      <ItemIcon slot={i.slot} tier={i.tier} rarity={i.rarity as RarityName} size={40} />
                      <span className="dg-slot__word" aria-hidden="true">{rarityLabel(i.rarity as RarityName)}</span>
                      <span aria-hidden="true">{i.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {asked && (
        <QuestionModal
          question={{ id: asked.q.slot, parts: asked.q.parts, spoken: asked.q.spoken, prompt: asked.q.prompt, choices: asked.q.choices, choiceLabels: asked.q.choiceLabels, maxLength: asked.q.maxLength, input: asked.q.input, figure: asked.q.figure }}
          title={`Buy ${UPGRADES.find((u) => u.id === asked.upgrade)?.name ?? 'it'}?`}
          note={`A right answer buys it for ${priceOf(camp, asked.upgrade) ?? ''} gems.`}
          spot="deepglow"
          onClose={() => {
            setAsked(null);
            setMessage({ text: 'No problem. Your gems are safe.', tone: 'plain' });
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
            const id = asked.upgrade;
            setAsked(null);
            if (res.correct) setMessage({ text: `You got ${UPGRADES.find((u) => u.id === id)?.name ?? 'it'}!`, tone: 'good' });
            else setMessage((m) => m ?? { text: `Not quite. ${res.fact ? `${res.fact}. ` : ''}Want to try again?`, tone: 'bad', retry: id });
          }}
        />
      )}
    </section>
  );
}
