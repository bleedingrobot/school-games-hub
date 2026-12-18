/**
 * Aunty Moana's fish stand, at the end of a trip: each fish in the chilly bin slides onto the counter, coins fly to the purse and
 * count up, new kinds and records are called out, and the points show. Everything here is the server's: it replayed the fights.
 * A trip the server could not check says so kindly.
 */
import { useEffect, useRef, useState } from 'react';
import { FISH } from '../../../shared/reel/fish';
import { NOTES, VARIANTS, type Variant } from '../../../shared/reel/extras';
import { MOANA_REWARD, CHEST_REWARD } from '../../../shared/reel/extras';
import { fishLengthCm, type FishId } from '../../../shared/reel/fish';
import type { TripResult } from '../../../shared/reel/server';
import { useSound } from '../../sound';
import type { FinishReply } from './api';
import { FishPic } from './FishPic';
import { MoanaFace } from './Folk';
import { HubButtons } from './HubButtons';
import { playSlice } from './sounds';
import './pools.css';
import { STAND } from './words';

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The badge for a catch's special look: "✨ Shiny!", "Monster size!", or its name. */
export const variantBadge = (v: Variant): string => (v === 'shiny' ? '✨ Shiny!' : v === 'monster' ? 'Monster size!' : v === 'golden' ? '🌟 Golden!' : VARIANTS[v].name);

/** The extras a trip found, as cheerful lines (notes are shown separately so a riddle's answer can be tapped). */
function FoundList({ reply }: { reply: FinishReply }) {
  const f = reply.found;
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const lines: string[] = [];
  if (f.pools) lines.push('🌊 The Rock Pools are open! Find them on the dock.');
  if (f.chest) lines.push(`🧰 You found the treasure chest! +${CHEST_REWARD.coins} coins and +${CHEST_REWARD.pearls} ${CHEST_REWARD.pearls === 1 ? 'pearl' : 'pearls'}`);
  if (f.pearls > 0 && !f.chest) lines.push(`🦪 ${f.pearls} ${f.pearls === 1 ? 'pearl' : 'pearls'} gained`);
  else if (f.pearls > 0) lines.push(`🦪 ${f.pearls} ${f.pearls === 1 ? 'pearl' : 'pearls'} gained in all`);
  for (const s of f.sets) lines.push(`🏅 Set finished: ${s}`);
  if (f.moana) lines.push(`🐚 Aunty Moana’s request is done! +${MOANA_REWARD.coins} coins and +${MOANA_REWARD.pearls} pearl`);
  if (f.trash > 0) lines.push(`♻️ ${f.trash} bits of rubbish recycled, +${f.recycleCoins} coins. That helps the Clean Bay meter!`);
  if (f.serpent) lines.push('🐉 You saw the friendly sea serpent!');
  if (f.potSet) lines.push('🦀 Your crab pot is in the water. Check it another day!');
  if (f.notes.length === 0 && lines.length === 0) return null;
  return (
    <div className="rb-extras" aria-label="Found on this trip">
      <h3 className="rb-extras__h">Found on this trip</h3>
      <ul className="rb-extras__list">
        {lines.map((l) => <li key={l}>{l}</li>)}
        {f.notes.map((id, i) => {
          const n = NOTES.find((x) => x.id === id);
          if (!n) return null;
          const map = n.kind === 'map' || n.kind === 'tidemap';
          return (
            <li key={`${id}-${i}`}>
              <span aria-hidden="true">{map ? '🗺️' : '📜'}</span> {map ? '' : 'A note in a bottle: '}{n.text}
              {n.answer && (
                <> <button type="button" className="rb-btn rb-btn--small rb-btn--ghost" aria-expanded={!!open[i]} onClick={() => setOpen((o) => ({ ...o, [i]: !o[i] }))}>{open[i] ? n.answer : 'Tap for the answer'}</button></>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const WHY: Record<Exclude<TripResult['outcome'], 'caught'>, string> = { missed: 'stole the bait', snapped: 'snapped the line', escaped: 'got away' };

/** "2 got away, 1 stole the bait": each reason once, with how many (not the same words over and over). */
const whyLost = (outcomes: (keyof typeof WHY)[]): string => {
  const n = new Map<keyof typeof WHY, number>();
  for (const o of outcomes) n.set(o, (n.get(o) ?? 0) + 1);
  const parts = [...n].map(([o, k]) => (n.size === 1 && k === outcomes.length ? WHY[o] : `${k} ${WHY[o]}`));
  return parts.join(', ');
};

export function ResultsScreen({ reply, onAgain, onDock, onShed, talk }: {
  reply: FinishReply | null;
  onAgain: () => void;
  onDock: () => void;
  onShed: () => void;
  talk?: (text: string) => void;
}) {
  const { soundOn } = useSound();
  const heading = useRef<HTMLHeadingElement>(null);
  const caught = reply?.results.filter((r) => r.outcome === 'caught') ?? [];
  const lost = reply?.results.filter((r) => r.outcome !== 'caught') ?? [];
  const [count, setCount] = useState(() => (reducedMotion() ? caught.length : 0));
  const [coins, setCoins] = useState(() => (reducedMotion() ? (reply?.coins ?? 0) : 0));
  const [flying, setFlying] = useState(0);
  useEffect(() => {
    heading.current?.focus();
    talk?.(!reply ? STAND.notChecked : caught.length === 0 ? STAND.noFish : STAND.hello);
    if (!reply || reducedMotion()) return;
    let i = 0;
    const id = setInterval(() => {
      if (i >= caught.length) {
        clearInterval(id);
        return;
      }
      const r = caught[i++];
      setCount(i);
      setCoins((c) => c + r.coins);
      setFlying((n) => n + 1);
      if (soundOn) playSlice(r.coins > 0 ? 'coins' : 'fish-flop', { vol: 0.7 });
    }, 750);
    return () => clearInterval(id);
    // The stand plays once as it opens.
  }, []);

  if (!reply) {
    return (
      <section className="rb-stand" aria-labelledby="rb-stand-h">
        <div className="rb-stand__card">
          <h2 id="rb-stand-h" className="rb-h" tabIndex={-1} ref={heading}>Aunty Moana’s fish stand</h2>
          <p>{STAND.notChecked}</p>
          <div className="rb-row">
            <button type="button" className="rb-btn rb-btn--play rb-btn--big" data-key="enter" onClick={onAgain}>Try again</button>
            <button type="button" className="rb-btn rb-btn--ghost" data-key="esc" onClick={onDock}>Dock</button>
          </div>
        </div>
      </section>
    );
  }
  const shown = caught.slice(0, count);
  // A kind caught twice gets its "New fish!" or "New record!" on the heaviest one only.
  const heaviest = (r: TripResult) => caught.every((c) => c.fish !== r.fish || c.grams < r.grams || (c.grams === r.grams && c.slot >= r.slot));
  return (
    <section className="rb-stand" aria-labelledby="rb-stand-h">
      <div className="rb-awning" aria-hidden="true" />
      <header className="rb-top">
        <div className="rb-top__title">
          <h2 id="rb-stand-h" className="rb-logo" tabIndex={-1} ref={heading}>Aunty Moana’s <span>fish stand</span></h2>
          <p className="rb-next" role="status"><MoanaFace size={38} /> {caught.length === 0 ? STAND.noFish : STAND.hello}</p>
        </div>
        <div className="rb-top__buttons">
          <span className="rb-wallet rb-wallet--big" aria-label={`${coins} coins from this trip`}>
            <span><span className="rb-ico rb-ico--coin" aria-hidden="true" />+{coins}</span>
          </span>
          <HubButtons />
        </div>
      </header>

      <div className="rb-stand__counter">
        {shown.length === 0 && caught.length > 0 && <p className="rb-dim rb-stand__wait">Aunty Moana is looking in your chilly bin…</p>}
        <ul className="rb-stand__list" aria-label="Fish sold">
          {shown.map((r) => (
            <li key={r.slot} className="rb-sold">
              <FishPic id={r.fish} width={120} height={72} label={FISH[r.fish].name} />
              <p className="rb-sold__name">{FISH[r.fish].name}</p>
              <p className="rb-sold__line">{r.fish === 'gumboot' ? 'Old boot!' : `${fishLengthCm(r.fish, r.grams)} cm · ${(r.grams / 1000).toFixed(r.grams < 1000 ? 2 : 1)} kg`}</p>
              <p className="rb-sold__coins"><span className="rb-ico rb-ico--coin" aria-hidden="true" />{r.coins}</p>
              {r.v && <span className="rb-pill rb-pill--new">{variantBadge(r.v)}</span>}
              {heaviest(r) && reply.newSpecies.includes(r.fish as FishId) && <span className="rb-pill rb-pill--new">New fish!</span>}
              {heaviest(r) && reply.records.includes(r.fish as FishId) && <span className="rb-pill rb-pill--record">New record!</span>}
            </li>
          ))}
        </ul>
        {Array.from({ length: flying }, (_, i) => (
          <span key={i} className="rb-flycoins" aria-hidden="true">{[0, 1, 2].map((k) => <span key={k} className="rb-flycoin" style={{ ['--d' as string]: `${k * 90}ms`, ['--x' as string]: `${(k - 1) * 28}px` }} />)}</span>
        ))}
      </div>

      <div className="rb-stand__foot">
        {count >= caught.length && <FoundList reply={reply} />}
        {lost.length > 0 && (
          <p className="rb-lost">
            {lost.length === 1 ? '1 cast' : `${lost.length} casts`} didn’t make it into the bin: {whyLost(lost.map((r) => r.outcome as keyof typeof WHY))}.
          </p>
        )}
        <p className="rb-found">
          {count >= caught.length && <>
            <span className="rb-ico rb-ico--coin" aria-hidden="true" /> You have <strong>{reply.progress.coins}</strong> coins to spend
            {reply.points > 0 && <> · <strong>+{reply.points}</strong> {reply.points === 1 ? 'point' : 'points'}</>}
          </>}
        </p>
        <div className="rb-row rb-row--end">
          <button type="button" className="rb-btn rb-btn--play rb-btn--big" data-key="enter" onClick={onAgain}>Fish again</button>
          <button type="button" className="rb-btn" data-key="s" onClick={onShed}>Tackle shed</button>
          <button type="button" className="rb-btn rb-btn--ghost" data-key="esc" onClick={onDock}>Dock</button>
        </div>
      </div>
    </section>
  );
}
