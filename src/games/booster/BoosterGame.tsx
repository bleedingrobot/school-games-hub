/**
 * Booster Draft (docs/BOOSTER-PLAN.md): the front page (the class table, the Tour's next table, the Long Parade, stickers and
 * wrappers) round one game at a time: ClassGame, HomeGame or ParadeGame.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CARDS, cardWords, TEAMS } from '../../../shared/booster/cards';
import { MOST_HELP, TOUR, TOUR_OPEN, WRAPPERS } from '../../../shared/booster/config';
import type { RoomLine } from '../../../shared/booster/server';
import type { Table } from '../../../shared/booster/table';
import { UNLIMITED_LABEL } from '../../../shared/unlimited';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import type { LoadReply } from '../../duo/backend';
import { pollEvery } from '../../lib/calls';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import type { TableBackend } from './backend';
import { CardFace, Creature, Wrapper } from './Card';
import { ClassGame } from './ClassGame';
import { calmFocus, Goals } from './Goals';
import { HomeGame, type Ended } from './HomeGame';
import { ParadeGame } from './ParadeGame';
import { allStars, cleared, Keeper, newToday, nextStop, openStop, readSave, starCount, starsFor, withStickers, type BoosterSave, type Today } from './save';
import { GUIDE, GUIDE_DONE, OPENING, VOICE_FOLDER } from './words';
import '../../duo/duo.css';
import './booster.css';

const garden = Object.values(import.meta.glob<string>('./art/back/garden.webp', { eager: true, import: 'default', query: '?url' }))[0];
function Stars({ got, big }: { got: number; big?: boolean }) {
  return <span className={`bst-stars${big ? ' bst-stars--big' : ''}`} role="img" aria-label={`${starCount(got)} of 3 stars`}>{[1, 2, 4].map((b) => <i key={b} className={got & b ? 'on' : undefined}>★</i>)}</span>;
}

type Now = { kind: 'home'; stop: number; kept: Table | null; key: number } | { kind: 'parade' } | { kind: 'class'; room: string; name: string; watch: boolean };

export function BoosterGame({ backend }: { backend: TableBackend }) {
  const { duo } = backend;
  const [loaded, setLoaded] = useState<LoadReply | null>(null);
  const [problem, setProblem] = useState('');
  const [save, setSave] = useState<BoosterSave | null>(null);
  const keeper = useRef<Keeper | null>(null);
  const [now, setNow] = useState<Now | null>(null);
  const [panel, setPanel] = useState<'goals' | 'album' | 'wrappers' | 'guide' | null>(null);
  const [rooms, setRooms] = useState<{ rooms: RoomLine[]; teacher?: boolean } | null>(null);
  const [won, setWon] = useState<{ fresh: number; looks: string[]; card: number | null } | null>(null);
  const { soundOn, setSoundOn } = useSound();

  const load = useCallback(async () => {
    setProblem('');
    try {
      const r = await duo.load();
      setLoaded(r);
      if (keeper.current) return;
      const s = readSave(r.stash);
      keeper.current = new Keeper(duo, r.version, s, setSave);
      setSave(s);
      if (r.enabled && !s.guided) setPanel('guide');
    } catch (e) {
      if (!keeper.current) setProblem(e instanceof Error ? e.message : 'Booster Draft couldn’t open.');
    }
  }, [duo]);
  useEffect(() => { void load(); }, [load]);

  // How many of my class are at the table, while this page is showing.
  const friends = !!loaded?.enabled && loaded.friends;
  const front = !now;
  useEffect(() => {
    if (!friends || !front) return;
    return pollEvery(10_000, async () => setRooms(await backend.rooms()));
  }, [friends, front, backend]);

  const today: Today = useMemo(() => ({ date: loaded?.today ?? '', unlimited: !!loaded?.unlimited, double: !!loaded?.double }), [loaded]);
  const count = useCallback(() => {
    // Counted for achievements and quests; tried again a couple of times on bad wifi.
    void (async () => {
      for (const pause of [0, 2000, 6000]) {
        await new Promise((ok) => setTimeout(ok, pause));
        try { await duo.finish(); return; } catch { /* once more */ }
      }
    })();
  }, [duo]);
  const leave = () => { setNow(null); setWon(null); void load(); };
  const onSeen = useCallback((seen: readonly number[], gold: readonly number[]) => keeper.current?.put((s) => withStickers(s, seen, gold)), []);

  const sit = (stop: number) => {
    const going = keeper.current?.save.going;
    setWon(null);
    setNow({ kind: 'home', stop, kept: going?.stop === stop ? going.table : null, key: Date.now() });
  };
  const ended = (stop: number, e: Ended) => {
    const k = keeper.current;
    if (!k) return;
    count();
    const s = k.save;
    const got = starsFor(e.place, TOUR[stop].seats);
    const had = s.stars[stop] ?? 0;
    const next = withStickers({ ...s, going: null, stars: { ...s.stars, [stop]: had | got }, misses: { ...s.misses, [stop]: got ? 0 : Math.min(MOST_HELP, (s.misses[stop] ?? 0) + 1) } }, e.seen, e.gold);
    if (got && !(had & 1) && stop >= TOUR_OPEN) next.day = { date: today.date, n: (s.day.date === today.date ? s.day.n : 0) + 1 };
    const [before, after] = [allStars(s), allStars(next)];
    setWon({ fresh: next.got.length - s.got.length, looks: WRAPPERS.filter((w) => w.stars > before && w.stars <= after).map((w) => w.name), card: e.gold.find((c) => !s.gold.includes(c)) ?? null });
    k.put(() => next);
  };

  const window_ = (inside: React.ReactNode, mid = false) => <div className={`bst-window${mid ? ' bst-window--mid' : ''}`} style={garden ? { backgroundImage: `linear-gradient(rgb(6 40 50 / 45%), rgb(6 30 45 / 70%)), url("${garden}")` } : undefined}>{inside}</div>;
  if (problem || !loaded || !save) {
    return window_(
      <div className="bst-panel"><h2>🎁 Booster Draft</h2><p role="status">{problem || OPENING}</p>
        <div className="bst-row"><a className="bst-btn" href="#/">⌂ Hub</a>{problem && <button type="button" className="bst-btn bst-btn--main" onClick={() => void load()}>Try again</button>}</div>
      </div>, true);
  }
  if (!loaded.enabled) return window_(<div className="bst-panel"><h2>🎁 Booster Draft</h2><p>Your teacher has turned this game off for now.</p><a className="bst-btn bst-btn--main" href="#/">⌂ Hub</a></div>, true);

  if (now?.kind === 'class') return window_(<div className="bst-game"><ClassGame backend={backend} room={now.room} title={now.name} watch={now.watch} wrapper={save.wrapper} onSeen={onSeen} onLeave={leave} /></div>);
  if (now?.kind === 'parade') {
    return window_(<div className="bst-game"><ParadeGame duo={duo} kept={save.parade} best={save.far} onKeep={(p) => keeper.current?.put((s) => ({ ...withStickers(s, [...p.line, ...p.bench].map((x) => x.c), [...p.line, ...p.bench].filter((x) => x.l >= 3).map((x) => x.c)), parade: p }))}
      onOver={(far) => { if (far > 0) count(); keeper.current?.put((s) => ({ ...s, parade: null, far: Math.max(s.far, far) })); }} onLeave={leave} /></div>);
  }
  const next = nextStop(save);
  const state = next === null ? null : openStop(save, next, today);
  if (now?.kind === 'home') {
    const more = next !== null && next !== now.stop && state === 'open' ? next : null;
    const ok = cleared(save, now.stop);
    return window_(
      <div className="bst-game" key={now.key}>
        <HomeGame duo={duo} stop={now.stop} misses={save.misses[now.stop] ?? 0} kept={now.kept} wrapper={save.wrapper}
          onRound={(t) => keeper.current?.put((s) => ({ ...s, going: { stop: now.stop, table: structuredClone(t) } }))} onEnd={(e) => ended(now.stop, e)} onLeave={leave}
          after={<>
            {!ok && <p>Top half clears the table. It will be a little easier next time.</p>}
            {won && won.fresh > 0 && <p>🎴 {won.fresh} new {won.fresh === 1 ? 'sticker' : 'stickers'} for your album!</p>}
            {won?.card != null && <p>🥇 Gold sticker: <b>{CARDS[won.card].name}</b>!</p>}
            {won && won.looks.length > 0 && <p className="bst-prize">🎁 New wrapper: <b>{won.looks.join(', ')}</b></p>}
            <div className="bst-row">
              <button type="button" className="bst-btn" onClick={leave}>Menu</button>
              <button type="button" className={`bst-btn${more === null ? ' bst-btn--main' : ''}`} onClick={() => sit(now.stop)}>Play again</button>
              {more !== null && <button type="button" className="bst-btn bst-btn--main" onClick={() => sit(more)}>Next: {TOUR[more].name}</button>}
            </div>
          </>} />
      </div>);
  }

  const stars = allStars(save);
  const nextLook = WRAPPERS.find((w) => w.stars > stars);
  const left = newToday(save, today);
  const going = save.going && openStop(save, save.going.stop, today) !== 'later' ? save.going.stop : null;
  const hero = going ?? (next !== null && state === 'open' ? next : null);
  return window_(
    <>
      <div className="bst-menu">
        <header className="bst-menu__top">
          <a className="bst-chip" href="#/" aria-label="Hub"><span aria-hidden="true">⌂</span><span className="bst-wide">Hub</span></a>
          <h1>Booster Draft</h1>
          <span className="bst-menu__btns">
            <button type="button" className="bst-chip" aria-pressed={soundOn} aria-label="Sound" onClick={() => setSoundOn(!soundOn)}>{soundOn ? '🔊' : '🔇'}</button>
            <PhoneFullScreenButton className="bst-chip" />
            <button type="button" className="bst-chip" aria-label="Goals" onClick={() => setPanel('goals')}>🏅<span className="bst-wide">Goals</span></button>
          </span>
        </header>
        {hero !== null ? (
          <button type="button" className="bst-hero" onClick={() => sit(hero)}>
            <Wrapper n={save.wrapper} />
            <span><small>{going !== null ? `Go on with round ${save.going?.table.round}` : 'Next table'}</small><b>{TOUR[hero].name}</b><em>{TOUR[hero].rule}</em></span>
            <strong>Play ▶</strong>
          </button>
        ) : (
          <div className="bst-hero bst-hero--rest"><Wrapper n={save.wrapper} /><span><b>{next === null ? 'You cleared every table!' : `${TOUR[next].name} opens tomorrow.`}</b><em>{next === null ? 'Can you get every star?' : 'Today: win more stars, march in the Parade or join a class draft.'}</em></span></div>
        )}
        <div className="bst-modes">
          {(rooms?.rooms ?? []).map((r) => (
            <span key={r.id} className="bst-mode bst-mode--class">
              <button type="button" onClick={() => setNow({ kind: 'class', room: r.id, name: rooms?.teacher ? r.name : 'Class draft', watch: false })}>
                <span aria-hidden="true">🙋</span><b>{rooms?.teacher ? `Class draft: ${r.name}` : 'Class draft'}</b>
                <small>{r.here ? `${r.here} ${r.here === 1 ? 'player' : 'players'} there now${r.playing ? ', playing' : ', waiting'}` : 'Everyone plays at once'}</small>
              </button>
              {rooms?.teacher && <button type="button" className="bst-chip" onClick={() => setNow({ kind: 'class', room: r.id, name: r.name, watch: true })}>📺 Big screen</button>}
            </span>
          ))}
          <button type="button" className="bst-mode" onClick={() => setNow({ kind: 'parade' })}><span aria-hidden="true">🥁</span><b>{save.parade ? `Long Parade: line ${save.parade.at}` : 'Long Parade'}</b><small>{save.far ? `Your best: ${save.far}` : 'How far can one team go?'}</small></button>
          <button type="button" className="bst-mode" onClick={() => setPanel('album')}><span aria-hidden="true">📒</span><b>Sticker album</b><small>{save.got.length} of {CARDS.length}{save.gold.length ? `, ${save.gold.length} gold` : ''}</small></button>
          <button type="button" className="bst-mode" onClick={() => setPanel('wrappers')}><span aria-hidden="true">🎨</span><b>My wrapper</b><small>{nextLook ? `${nextLook.name} at ${nextLook.stars} ⭐ (you have ${stars})` : 'You have them all!'}</small></button>
        </div>
        {today.unlimited ? <p className="bst-today">{UNLIMITED_LABEL}</p> : next !== null && next >= TOUR_OPEN && left !== null && left > 0 && <p className="bst-today">{left === 1 ? '1 new table' : `${left} new tables`} today</p>}
        <h2 className="bst-menu__h">The Tour</h2>
        <ol className="bst-tour">
          {TOUR.map((s, i) => {
            const o = openStop(save, i, today);
            const can = o === 'open' || o === 'cleared';
            return (
              <li key={s.name}><button type="button" className={`bst-stop bst-stop--${o}`} disabled={!can} onClick={() => sit(i)} aria-label={`Table ${i + 1}, ${s.name}${can ? '' : o === 'tomorrow' ? ', tomorrow' : ', locked'}`}>
                <span className="bst-stop__face" aria-hidden="true">{s.emoji}</span><b>{s.name}</b>{can ? <Stars got={save.stars[i] ?? 0} /> : <small>{o === 'tomorrow' ? 'Tomorrow' : '🔒'}</small>}
              </button></li>
            );
          })}
        </ol>
      </div>
      {panel === 'goals' && <Goals tallies={loaded.tallies} onClose={() => setPanel(null)} onGuide={() => setPanel('guide')} />}
      {panel === 'album' && <Album save={save} onClose={() => setPanel(null)} />}
      {panel === 'wrappers' && (
        <div className="bst-cover" onClick={() => setPanel(null)}>
          <section className="bst-panel bst-panel--wide" role="dialog" aria-modal="true" aria-labelledby="bst-wraps" onClick={(e) => e.stopPropagation()}>
            <h2 id="bst-wraps">My wrapper</h2>
            <p>You have <b>{stars} ⭐</b>. Stars from the Tour win new wrappers.</p>
            <div className="bst-looks">{WRAPPERS.map((w, i) => <button key={w.name} type="button" className="bst-look" aria-pressed={save.wrapper === i} disabled={stars < w.stars} onClick={() => keeper.current?.put((s) => ({ ...s, wrapper: i }))}><Wrapper n={i} /><b>{w.name}</b>{stars < w.stars && <small>{w.stars} ⭐</small>}</button>)}</div>
            <div className="bst-row"><button type="button" className="bst-btn bst-btn--main" onClick={() => setPanel(null)} ref={calmFocus}>Done</button></div>
          </section>
        </div>
      )}
      {panel === 'guide' && <Guide onDone={() => { setPanel(null); if (!save.guided) keeper.current?.put((s) => ({ ...s, guided: true })); }} />}
    </>);
}

function Album({ save, onClose }: { save: BoosterSave; onClose: () => void }) {
  const [at, setAt] = useState<number | null>(null);
  return (
    <div className="bst-cover" onClick={onClose}>
      <section className="bst-panel bst-panel--wide" role="dialog" aria-modal="true" aria-labelledby="bst-album" onClick={(e) => e.stopPropagation()}>
        <h2 id="bst-album">Sticker album</h2>
        <div className="bst-album__show" role="status">
          {at === null ? <p>Keep a creature in any game to win its sticker. Grow it to level three for gold.</p>
            : save.got.includes(at) ? <><CardFace pal={{ c: at, l: 1, b: 0, h: 0 }} /><p><b>{CARDS[at].name}.</b> {cardWords(at)}</p></> : <p>You haven’t met this one yet. It is one of the {TEAMS[CARDS[at].team].name}.</p>}
        </div>
        {TEAMS.map((t, k) => (
          <div key={t.id}>
            <h3>{t.emoji} {t.name}</h3>
            <div className="bst-album">{CARDS.map((c, n) => ({ c, n })).filter((x) => x.c.team === k).map(({ c, n }) => {
              const got = save.got.includes(n);
              return <button key={c.id} type="button" className={`bst-sticker${got ? '' : ' bst-sticker--no'}${save.gold.includes(n) ? ' bst-sticker--gold' : ''}`} aria-pressed={at === n} onClick={() => setAt(at === n ? null : n)} aria-label={got ? c.name : 'Not met yet'}>{got ? <Creature n={n} /> : <span className="bst-pic"><i>?</i></span>}<small>{got ? c.name : '???'}</small></button>;
            })}</div>
          </div>
        ))}
        <div className="bst-row"><button type="button" className="bst-btn bst-btn--main" onClick={onClose} ref={calmFocus}>Done</button></div>
      </section>
    </div>
  );
}

function Guide({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0);
  const card = GUIDE[n];
  const last = n === GUIDE.length - 1;
  return (
    <div className="bst-cover">
      <section className="bst-panel" role="dialog" aria-modal="true" aria-labelledby="bst-guide">
        <span className="bst-panel__big" aria-hidden="true">{card.emoji}</span>
        <h2 id="bst-guide">{card.title}</h2>
        <p>{card.say}</p>
        <p className="bst-dots" aria-hidden="true">{GUIDE.map((g, i) => <i key={g.title} className={i === n ? 'on' : undefined} />)}</p>
        <div className="bst-row">
          <button type="button" className="bst-say" onClick={() => speak(card.say, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
          {!last && <button type="button" className="bst-btn" onClick={onDone}>Skip</button>}
          <button type="button" className="bst-btn bst-btn--main" autoFocus key={n} onClick={() => (last ? onDone() : setN(n + 1))}>{last ? GUIDE_DONE : 'Next'}</button>
        </div>
      </section>
    </div>
  );
}
