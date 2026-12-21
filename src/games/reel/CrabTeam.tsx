/**
 * The crab team (docs/plans/reel-crab-team/PLAN.md): pick a crab, then race it in a cup, train it, or dress it up. Training, a
 * hat from the stand and each race ask one question first (the shed's pop-up). The server decides everything that counts; a race
 * is played in BeatRace and sent off as its taps.
 */
import { useEffect, useRef, useState } from 'react';
import { CUPS, RACES_A_CUP, RIVALS, encodeTaps, type Tap } from '../../../shared/reel/beat';
import { CRAB_SPEED, RACE_COINS, RACES_A_DAY } from '../../../shared/reel/extras';
import { FISH, type FishId } from '../../../shared/reel/fish';
import {
  CRAB_NAMES, FEED_COST, FEED_TRAINS, HATS, HAT_IDS, LOAN_CRAB, SKILLS, SKILL_INFO, canRace, crabOf, cupOpen, levelOf, totalLevel, trainsLeft,
  type HatId, type RaceResult,
} from '../../../shared/reel/team';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import type { PublicProgress, ReelBackend, ShopReply } from './api';
import { artUrl } from './art';
import { BeatRace } from './BeatRace';
import { HAT_EMOJI, hatArt, hatSpot } from './crabArt';
import { factText } from './FishingScreen';
import { FishPic } from './FishPic';
import { HubButtons } from './HubButtons';
import { CRAB_HELP } from './words';
import './crab.css';

type Tab = 'race' | 'train' | 'hats';
const PLACE = ['1st', '2nd', '3rd', '4th'];
const TABS: [Tab, string, string][] = [['race', 'Race', '🏁'], ['train', 'Train', '💪'], ['hats', 'Hats', '🎩']];

function HatPic({ hat, size }: { hat: HatId; size: number }) {
  const url = artUrl(hatArt(hat));
  return url ? <img src={url} alt="" aria-hidden="true" style={{ width: size, height: size, objectFit: 'contain' }} /> : <span aria-hidden="true" style={{ fontSize: size * 0.7 }}>{HAT_EMOJI[hat]}</span>;
}

/** A crab with its hat on. */
export function CrabPic({ id, hat, width }: { id: FishId; hat: HatId | ''; width: number }) {
  const [x, y, w] = hatSpot(id);
  const url = hat ? artUrl(hatArt(hat)) : undefined;
  return (
    <span className="crb-pic" style={{ width }}>
      <FishPic id={id} width={width} height={Math.round(width * 0.78)} />
      {url && <img className="crb-pic__hat" src={url} alt="" aria-hidden="true" style={{ left: `${x * 100}%`, width: `${w * 100}%`, ['--hy' as string]: String(y) }} />}
    </span>
  );
}

export function CrabTeam({ progress, backend, today, mathsOn, talk, watch, onProgress, onRaced, onBack }: {
  progress: PublicProgress;
  backend: ReelBackend;
  today: string;
  mathsOn: boolean;
  talk?: (text: string) => void;
  /** Preview only: the rules' bot does the tapping. */
  watch?: boolean;
  onProgress: (p: PublicProgress) => void;
  onRaced: (r: object) => void;
  onBack: () => void;
}) {
  const { team } = progress;
  const crabs = (Object.keys(CRAB_SPEED) as FishId[]).filter((id) => canRace(progress, id));
  const [crab, setCrab] = useState<FishId>(() => crabs.reduce((a, b) => (totalLevel(crabOf(team, b)) > totalLevel(crabOf(team, a)) ? b : a)));
  const [tab, setTab] = useState<Tab>('race');
  const [cup, setCup] = useState<number>(() => team.run?.cup ?? CUPS.reduce((best, _, i) => (cupOpen(team.stars, i) ? i : best), 0));
  const [asked, setAsked] = useState<{ item: string; q: PublicQuestion; title: string; note: string } | null>(null);
  const [racing, setRacing] = useState(false);
  const [sending, setSending] = useState<Tap[] | null>(null);
  const [result, setResult] = useState<RaceResult | null>(null);
  const [msg, setMsg] = useState<{ text: string; good: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const after = useRef<ShopReply | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  useEffect(() => talk?.(CRAB_HELP[tab]), [tab, talk]);

  const mine = crabOf(team, crab);
  const nameOf = (id: FishId): string => CRAB_NAMES[crabOf(team, id).name] ?? FISH[id].name;
  const energy = trainsLeft(mine, today);
  const paid = Math.max(0, RACES_A_DAY - (progress.races.day === today ? progress.races.n : 0));
  const run = team.run?.cup === cup ? team.run : null;
  const fail = (e: unknown) => setMsg({ text: e instanceof Error && e.message ? e.message : 'That didn’t work. Please try again.', good: false });

  /** What a finished training, hat or race question did. */
  const done = (item: string, r: ShopReply) => {
    const [kind, , skill] = item.split(':');
    if (kind === 'race') {
      if (r.progress.team.open) {
        setResult(null);
        setRacing(true);
      }
      return;
    }
    if (!r.bought) {
      setMsg({ text: 'Not quite. Have another go.', good: false });
      return;
    }
    if (kind === 'hat') setMsg({ text: `The ${HATS[item.split(':')[1] as HatId].name} is yours!`, good: true });
    else {
      const s = skill as (typeof SKILLS)[number];
      const now = levelOf(crabOf(r.progress.team, crab)[s]);
      setMsg({ text: now.into === 0 ? `${nameOf(crab)} reached ${SKILL_INFO[s].name} level ${now.level}!` : `Good training! ${nameOf(crab)} is getting better.`, good: true });
    }
  };
  const ask = async (item: string, title: string, note: string) => {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    try {
      const r = await backend.crabAsk(item);
      onProgress(r.progress);
      if (r.ask) setAsked({ item, q: r.ask, title, note });
      else done(item, r);
    } catch (e) {
      fail(e);
    }
    setBusy(false);
  };
  const change = async (what: Parameters<ReelBackend['crabDo']>[0], said?: string) => {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    try {
      onProgress(await backend.crabDo(what));
      if (said) setMsg({ text: said, good: true });
    } catch (e) {
      fail(e);
    }
    setBusy(false);
  };
  const race = () => void ask(`race:${crab}:${cup}`, 'Ready to race?', 'A right answer gives your crab a treat to throw. The race runs either way.');
  const send = async (taps: Tap[]) => {
    setSending(taps);
    setMsg(null);
    try {
      const r = await backend.crabRace(encodeTaps(taps));
      onProgress(r.progress);
      onRaced(r);
      setResult(r.race ?? null);
      setSending(null);
      setRacing(false);
      const opens = r.race?.cupDone?.opens;
      if (opens !== null && opens !== undefined) setCup(opens);
    } catch (e) {
      fail(e);
    }
  };

  if (racing && team.open && !sending) {
    return (
      <BeatRace
        key={team.open.seed} open={team.open} name={nameOf(team.open.crab)} hat={crabOf(team, team.open.crab).hat} race={team.run?.race ?? 0} watch={watch}
        onDone={(taps) => void send(taps)} onQuit={() => { setRacing(false); setMsg({ text: 'No problem. Race again when you are ready.', good: true }); }}
      />
    );
  }
  const backdrop = artUrl('race-team');
  if (sending) {
    return (
      <section className="crb" style={backdrop ? { backgroundImage: `url(${backdrop})` } : undefined}>
        <div className="crb-panel crb-sending" role="status">
          {msg ? <><p>{msg.text}</p><div className="rb-row"><button type="button" className="rb-btn rb-btn--play" onClick={() => void send(sending)}>Try again</button><button type="button" className="rb-btn rb-btn--ghost" onClick={() => { setSending(null); setRacing(false); }}>Leave it</button></div></> : <p>Checking the photo finish…</p>}
        </div>
      </section>
    );
  }

  return (
    <section className="crb" aria-labelledby="crb-h" style={backdrop ? { backgroundImage: `url(${backdrop})` } : undefined}>
      <header className="crb-top">
        <h2 id="crb-h" className="rb-h" tabIndex={-1} ref={heading}>Crab races</h2>
        <span className="rb-wallet"><span><span className="rb-ico rb-ico--coin" aria-hidden="true" />{progress.coins}<span className="rb-sr"> coins</span></span></span>
        <button type="button" className="rb-btn" data-key="esc" onClick={onBack}>Back to the dock</button>
        <HubButtons />
      </header>

      <div className="crb-body">
        <div className="crb-hero">
          <CrabPic id={crab} hat={mine.hat} width={230} />
          <div className="crb-hero__who">
          <strong className="crb-hero__name">{nameOf(crab)}</strong>
          {(mine.name >= 0 || (crab === LOAN_CRAB && progress.log[crab] === undefined)) && <span className="crb-hero__kind">{mine.name >= 0 ? FISH[crab].name : 'On loan from Gus'}</span>}
          <ul className="crb-levels" aria-label="Skills">
            {SKILLS.map((s) => <li key={s}><span>{SKILL_INFO[s].name}</span><Pips n={levelOf(mine[s]).level} /></li>)}
          </ul>
          </div>
          <div className="crb-pick" role="group" aria-label="Pick your crab">
            {crabs.map((id) => (
              <button key={id} type="button" className="crb-pickbtn" aria-pressed={id === crab} aria-label={nameOf(id)} title={nameOf(id)} disabled={busy} onClick={() => { setCrab(id); setMsg(null); }}>
                <CrabPic id={id} hat={crabOf(team, id).hat} width={64} />
              </button>
            ))}
          </div>
          {crabs.length < 3 && <p className="crb-tip">Scoop up more crabs in the Rock Pools to grow your team.</p>}
        </div>

        <div className="crb-panel">
          <div className="crb-tabs" role="tablist">
            {TABS.map(([id, text, icon]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} className="crb-tab" onClick={() => { setTab(id); setMsg(null); }}><span aria-hidden="true">{icon}</span> {text}</button>
            ))}
          </div>
          {msg && <p className={`crb-msg crb-msg--${msg.good ? 'good' : 'bad'}`} role="status">{msg.text}</p>}

          {tab === 'race' && (
            <>
              <ol className="crb-cups">
                {CUPS.map((c, i) => {
                  const isOpen = cupOpen(team.stars, i);
                  const hat = HAT_IDS.find((h) => (HATS[h] as { cup?: number }).cup === i)!;
                  return (
                    <li key={c.name}>
                      <button type="button" className="crb-cup" aria-pressed={cup === i} disabled={!isOpen || busy} onClick={() => setCup(i)}>
                        <HatPic hat={hat} size={44} />
                        <span className="crb-cup__text">
                          <strong>{isOpen ? '' : '🔒 '}{c.name}</strong>
                          <small>{isOpen ? c.what : 'Come 1st or 2nd in the cup before.'}</small>
                        </span>
                        <span className="crb-stars" aria-label={`${team.stars[i]} of 3 stars`}>{[1, 2, 3].map((n) => <i key={n} data-on={team.stars[i] >= n}>★</i>)}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              {run && <p className="crb-note">Race {run.race + 1} of {RACES_A_CUP} is next. You have {run.pts[0]} points; the best rival has {Math.max(...run.pts.slice(1))}.</p>}
              <p className="crb-note">{paid > 0 ? `${paid} more ${paid === 1 ? 'race wins' : 'races win'} coins today: ${RACE_COINS[0]} for 1st.` : 'You have won today’s race coins. Race on for stars and hats!'}</p>
              <button type="button" className="rb-btn rb-btn--play rb-btn--big crb-go" data-key="enter" disabled={busy} onClick={race}>{busy ? '…' : run ? `Start race ${run.race + 1}` : `Race in the ${CUPS[cup].name}`}</button>
              <p className="crb-note crb-note--how">Tap the left or right claw as each shell reaches its ring. {STREAK_WORDS}</p>
            </>
          )}

          {tab === 'train' && (
            <>
              <p className="crb-note">{energy > 0 ? `${nameOf(crab)} has energy for ${energy} more ${energy === 1 ? 'training' : 'trainings'} today.` : `${nameOf(crab)} is tired. Come back tomorrow${mine.day === today && !mine.fed ? ', or give it a snack' : ''}.`}</p>
              <ul className="crb-skills">
                {SKILLS.map((s) => {
                  const l = levelOf(mine[s]);
                  const art = artUrl(SKILL_INFO[s].art);
                  return (
                    <li key={s} className="crb-skill">
                      {art && <img src={art} alt="" aria-hidden="true" />}
                      <span className="crb-skill__text"><strong>{SKILL_INFO[s].name} <Pips n={l.level} /></strong><small>{SKILL_INFO[s].what}</small>
                        {l.level < 5 && <span className="crb-bar" role="img" aria-label={`${l.into} of ${l.need} trainings to level ${l.level + 1}`}><i style={{ width: `${(l.into / l.need) * 100}%` }} /></span>}
                      </span>
                      <button type="button" className="rb-btn rb-btn--play" disabled={busy || energy === 0 || l.level >= 5} onClick={() => void ask(`train:${crab}:${s}`, `${SKILL_INFO[s].name} training`, 'A right answer finishes the training.')}>{l.level >= 5 ? 'Best!' : 'Train'}</button>
                    </li>
                  );
                })}
              </ul>
              <div className="rb-row">
                <button type="button" className="rb-btn" disabled={busy || progress.coins < FEED_COST || (mine.day === today && mine.fed)} onClick={() => void change({ do: 'feed', crab }, `Yum! ${nameOf(crab)} can train ${FEED_TRAINS} more times today.`)}>
                  {mine.day === today && mine.fed ? 'Fed today' : `Snack: ${FEED_COST} coins, ${FEED_TRAINS} more trainings`}
                </button>
              </div>
              <label className="crb-name">Name
                <select value={mine.name} disabled={busy} onChange={(e) => void change({ do: 'name', crab, name: Number(e.target.value) })}>
                  <option value={-1}>{FISH[crab].name}</option>
                  {CRAB_NAMES.map((n, i) => <option key={n} value={i}>{n}</option>)}
                </select>
              </label>
            </>
          )}

          {tab === 'hats' && (
            <ul className="crb-hats">
              {HAT_IDS.map((h) => {
                const own = team.hats.includes(h);
                const on = mine.hat === h;
                const info = HATS[h] as { name: string; cost?: number; cup?: number };
                return (
                  <li key={h}>
                    <button
                      type="button" className="crb-hat" aria-pressed={on} data-own={own} disabled={busy || (!own && (info.cost === undefined || progress.coins < info.cost))}
                      onClick={() => { if (own) void change({ do: 'hat', crab, hat: on ? '' : h }); else void ask(`hat:${h}`, info.name, 'A right answer and the hat is yours.'); }}
                    >
                      <HatPic hat={h} size={56} />
                      <strong>{info.name}</strong>
                      <small>{on ? 'Wearing it' : own ? 'Put it on' : info.cost !== undefined ? `${info.cost} coins` : `Win ${CUPS[info.cup!].name}`}</small>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {result && <Result r={result} name={nameOf(result.crab)} hat={crabOf(team, result.crab).hat} onNext={() => { const last = !!result.cupDone; setResult(null); if (!last) race(); }} onClose={() => setResult(null)} />}

      {asked && (
        <QuestionModal
          question={{ id: asked.q.slot, parts: asked.q.parts, spoken: asked.q.spoken, prompt: asked.q.prompt, choices: asked.q.choices, choiceLabels: asked.q.choiceLabels, maxLength: asked.q.maxLength, input: asked.q.input, figure: asked.q.figure }}
          title={asked.title} note={asked.note} spot="reel" closeLabel="Not now"
          onClose={() => setAsked(null)}
          onSubmit={async (value, ms): Promise<MarkedAnswer> => {
            let r: ShopReply | null = null;
            try {
              r = await backend.shopAnswer(value, ms);
            } catch (e) {
              fail(e);
            }
            after.current = r;
            const answer = r?.answer ?? NaN;
            return { correct: r?.correct === true, fact: factText(asked.q.parts, answer), boxBefore: 0, boxAfter: 0, answer, ...(r?.correct ? { reward: asked.item.startsWith('race') ? 'You start with a treat!' : 'Done!' } : {}) };
          }}
          onDone={() => {
            const { item } = asked;
            const r = after.current;
            after.current = null;
            setAsked(null);
            if (!r) return;
            onProgress(r.progress);
            done(item, r);
          }}
        />
      )}
      {!mathsOn && <span className="rb-sr">Maths questions are off.</span>}
    </section>
  );
}

const STREAK_WORDS = 'Ten hits in a row wins a treat: a snack speeds your crab up, and a splash slows the leader down.';

function Pips({ n }: { n: number }) {
  return <span className="crb-pips" role="img" aria-label={`level ${n} of 5`}>{[1, 2, 3, 4, 5].map((i) => <i key={i} data-on={i <= n} />)}</span>;
}

/** How the race went, the cup table, and after the last race the cup's prize. */
function Result({ r, name, hat, onNext, onClose }: { r: RaceResult; name: string; hat: HatId | ''; onNext: () => void; onClose: () => void }) {
  const go = useRef<HTMLButtonElement>(null);
  useEffect(() => go.current?.focus(), []);
  const rows = [{ who: name, pts: r.pts[0], you: true }, ...RIVALS.map((x, i) => ({ who: x.name, pts: r.pts[i + 1], you: false }))].sort((a, b) => b.pts - a.pts || Number(b.you) - Number(a.you));
  const c = r.cupDone;
  return (
    <div className="rb-pop" role="dialog" aria-modal="true" aria-labelledby="crb-res-h">
      <div className="rb-pop__card crb-result" data-won={c ? c.place === 0 : r.place === 0}>
        <h3 id="crb-res-h" className="rb-pop__h">{c ? (c.place === 0 ? `You won the ${CUPS[r.cup].name}!` : `You came ${PLACE[c.place]} in the ${CUPS[r.cup].name}`) : r.place === 0 ? 'You won the race!' : `You came ${PLACE[r.place]}`}</h3>
        <CrabPic id={r.crab} hat={hat} width={150} />
        {c && <span className="crb-stars crb-stars--big" aria-label={`${c.stars} of 3 stars`}>{[1, 2, 3].map((n) => <i key={n} data-on={c.stars >= n}>★</i>)}</span>}
        <p className="crb-result__line">{r.hits} hits, {r.perfects} perfect. Best run: {r.streak} in a row.</p>
        {c?.hat && <p className="crb-prize"><HatPic hat={c.hat} size={52} /> New hat: {HATS[c.hat].name}!</p>}
        {r.coins > 0 && <p className="crb-result__line"><span className="rb-ico rb-ico--coin" aria-hidden="true" />{r.coins} coins{c?.pearls ? ' and a pearl' : ''}</p>}
        <table className="crb-table">
          <thead><tr><th scope="col">{c ? 'Final cup points' : `Cup points after race ${r.race + 1}`}</th><th scope="col"><span className="rb-sr">Points</span></th></tr></thead>
          <tbody>{rows.map((x) => <tr key={x.who} data-you={x.you}><td>{x.who}</td><td>{x.pts}</td></tr>)}</tbody>
        </table>
        {c && c.opens !== null && <p className="crb-result__line">The {CUPS[c.opens].name} is open!</p>}
        {c && c.stars < 2 && <p className="crb-result__line">Train your crab and try again. 1st or 2nd opens the next cup.</p>}
        <div className="rb-row">
          <button ref={go} type="button" className="rb-btn rb-btn--play rb-btn--big" data-key="enter" onClick={onNext}>{c ? 'Hooray!' : 'Next race'}</button>
          {!c && <button type="button" className="rb-btn rb-btn--ghost" data-key="esc" onClick={onClose}>Take a break</button>}
        </div>
      </div>
    </div>
  );
}
