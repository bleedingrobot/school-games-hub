/**
 * Doodle Dash (docs/DOODLEDASH-PLAN.md): two pupils draw the same word at the same moment, and the first drawing Nib the robot
 * can guess wins it. This page is the menu: Doodle Street's 24 rivals, a friend's challenge, the Marathon, the word album, pens,
 * hats and goals. A match is DashMatch.tsx. The shared `duo` server function asks and marks the maths, keeps the save and counts
 * matches.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useInRouterContext, useLocation, useNavigate } from 'react-router';
import { HATS, HAT_NAMES, MARATHON, PAGES, PENS, PEN_COLOURS, RIVALS, WORDS_IN, pageOf, type PageId } from '../../../shared/doodledash/config';
import { afterMarathon, afterRival, afterWord, canPlay, hatsWon, mergeSaves, newSave, openRivals, pensWon, readSave, starsOf, type DashSave } from '../../../shared/doodledash/road';
import { WORDS } from '../../../shared/doodledash/words';
import { SET_QUESTIONS, type LoadReply } from '../../../shared/duo/server';
import type { DuoEnd } from '../../../shared/duo/types';
import { AchievementPop } from '../../achievements/AchievementPop';
import { DuoError, type DuoBackend } from '../../duo/backend';
import { DuoFriends } from '../../duo/DuoFriends';
import { matchInAddress } from '../../duo/useDuoMatch';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { Critter } from './Critter';
import { DashMatch, type Solo } from './DashMatch';
import { Goals } from './Goals';
import { Nib } from './Nib';
import { CALLS, GUIDE, GUIDE_DONE, OPENING, VOICE_FOLDER, drawIt, soClose } from './words';
import './doodledash.css';

const COVER = Object.values(import.meta.glob<string>('../../assets/home/doodledash.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };
type Panel = null | 'goals' | 'looks' | 'album' | 'pages' | 'marathon' | { friends: PageId } | { rival: number };
/** What a finished match on my own gave. */
interface Result { rival: number | null; gift: boolean; words: number; best: boolean; fresh: number }

/** The address as this page needs it: `?match=` (a friend's match) and `?open=friends` (the Lobby's tile). Previews have no router. */
function useAddress() {
  const router = useInRouterContext();
  // Whether there is a router never changes for a page, so this is the same hooks for its whole life.
  const search = router ? useLocation().search : `?${window.location.hash.split('?')[1] ?? ''}`;
  const go = router ? useNavigate() : null;
  const match = matchInAddress(`#${search}`) ?? (router ? null : matchInAddress(`#${window.location.search}`));
  return { match, friends: new URLSearchParams(search).get('open') === 'friends', clear: () => go?.('/doodledash', { replace: true }) };
}

const STAR_NAMES = ['won', 'Nib got every word', 'a word in 5 seconds'];
function Stars({ mark, big = false }: { mark: number; big?: boolean }) {
  const s = starsOf(mark);
  return (
    <span className={big ? 'dda-stars dda-stars--big' : 'dda-stars'} role="img" aria-label={`${s.filter(Boolean).length} of 3 stars${s.some(Boolean) ? `: ${STAR_NAMES.filter((_, i) => s[i]).join(', ')}` : ''}`}>
      {s.map((on, i) => <i key={i} className={on ? 'dda-star dda-star--on' : 'dda-star'}>★</i>)}
    </span>
  );
}

const inkOf = (pen: (typeof PENS)[number]) => {
  const c = PEN_COLOURS[pen];
  return c.length === 1 ? c[0] : `linear-gradient(90deg, ${c.join(', ')})`;
};

/** A card over the menu. */
function Card({ title, onClose, wide = false, children }: { title: string; onClose: () => void; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className="dda-cover dda-cover--soft" onClick={onClose}>
      <div className={wide ? 'dda-card dda-card--wide' : 'dda-card'} role="dialog" aria-modal="true" aria-labelledby="dda-card-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="dda-card-title">{title}</h2>
        {children}
      </div>
    </div>
  );
}

/** `trial`: the preview's own pretend server, so nothing is asked of the real one. */
export function DashGame({ backend, trial = false }: { backend: DuoBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [save, setSave] = useState<DashSave>(newSave);
  const [panel, setPanel] = useState<Panel>(null);
  const [playing, setPlaying] = useState<Solo | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [guide, setGuide] = useState<number | null>(null);
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const [visit, setVisit] = useState(0);
  const { soundOn, setSoundOn } = useSound();
  const address = useAddress();
  const saveRef = useRef(save);
  const version = useRef(0);
  const saving = useRef<Promise<void>>(Promise.resolve());
  const day = useRef({ today: '', unlimited: false, double: false });
  const fresh = useRef(0);

  const say = useCallback((line: string) => { if (soundOn) speak(line, VOICE_FOLDER); }, [soundOn]);

  /** Keeps a change on the screen and on the server: one save at a time, and a clash with another device keeps the best of both. */
  const keep = useCallback((next: DashSave) => {
    saveRef.current = next;
    setSave(next);
    saving.current = saving.current.then(async () => {
      for (const pause of [0, 1500, 5000]) {
        if (pause) await new Promise((r) => setTimeout(r, pause));
        try {
          const r = await backend.save(version.current, saveRef.current as unknown as Record<string, unknown>);
          version.current = r.version;
          if (r.ok) return;
          saveRef.current = mergeSaves(saveRef.current, readSave(r.stash));
          setSave(saveRef.current);
        } catch {
          // Tried again, and the next change saves it too.
        }
      }
    });
  }, [backend]);

  const load = useCallback(async () => {
    setStatus({ kind: 'loading' });
    try {
      const data = await backend.load();
      if (!data.enabled) return setStatus({ kind: 'off' });
      version.current = data.version;
      day.current = { today: data.today, unlimited: data.unlimited, double: data.double };
      const kept = readSave(data.stash);
      const opened = openRivals(kept, day.current);
      saveRef.current = opened;
      setSave(opened);
      if (JSON.stringify(opened) !== JSON.stringify(kept)) keep(opened);
      setVisit(data.set?.answered ?? 0);
      setStatus({ kind: 'ready', data });
      if (!opened.guided) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof DuoError ? e.message : 'Doodle Dash couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend, keep]);
  useEffect(() => void load(), [load]);
  useEffect(() => () => stopSpeaking(), []);

  const loadTallies = useCallback(async () => (await backend.load()).tallies, [backend]);
  const ready = status.kind === 'ready';
  useEffect(() => {
    if (ready && address.friends && !address.match) setPanel('pages');
  }, [ready, address.friends, address.match]);
  useEffect(() => {
    if (guide !== null && ready && !address.match) say(GUIDE[guide].say);
  }, [guide, ready, say, address.match]);

  const next = useMemo(() => save.stars.findIndex((m, i) => !(m & 1) && canPlay(save, i)), [save]);
  const beaten = save.board.rivals;

  const endGuide = () => {
    setGuide(null);
    if (!saveRef.current.guided) keep({ ...saveRef.current, guided: true });
  };
  const start = (what: Solo) => {
    stopSpeaking();
    setPanel(null);
    setResult(null);
    fresh.current = 0;
    setPlaying(what);
  };
  const race = (rival: number) => start({ rival, ease: saveRef.current.lost.rival === rival ? saveRef.current.lost.times : 0 });
  const onWord = useCallback((word: number, ms: number) => {
    const r = afterWord(saveRef.current, word, ms);
    if (r.isNew) fresh.current++;
    // Kept on the screen now, and on the server with the match's end, or now for a friend's match.
    if (r.save !== saveRef.current) keep(r.save);
  }, [keep]);
  const soloEnd = (end: DuoEnd) => {
    if (!playing) return;
    const was = saveRef.current;
    const got = end.add?.[0].words ?? 0;
    if ('marathon' in playing) {
      setResult({ rival: null, gift: false, words: got, best: got > was.board.marathon, fresh: fresh.current });
      keep(afterMarathon(was, got));
      return;
    }
    const r = afterRival(was, playing.rival, { won: end.winner === 0, all: got >= WORDS_IN.solo, quick: (end.add?.[0].quick ?? 0) > 0 });
    setResult({ rival: playing.rival, gift: r.gift, words: got, best: false, fresh: fresh.current });
    keep(day.current.unlimited ? openRivals(r.save, day.current) : r.save);
    if (r.gift) setTimeout(() => say(CALLS.gift), 2200);
  };
  const home = () => {
    setPlaying(null);
    setResult(null);
    stopSpeaking();
    address.clear();
    void backend.load().then((d) => setVisit(d.set?.answered ?? 0), () => undefined);
  };
  const counted = useCallback(() => setEarnKey(Date.now()), []);
  const close = () => setPanel(null);

  if (!ready) {
    return (
      <div className="dda-window">
        <div className="dda-cover dda-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="dda-card" role="status">
            <h1 className="dda-logo">Doodle Dash</h1>
            {!COVER && <Nib face={status.kind === 'loading' ? 'think' : 'sad'} size={110} />}
            {status.kind === 'loading' && <p>{OPENING}</p>}
            {status.kind === 'off' && <p>Your teacher has turned Doodle Dash off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="dda-btn dda-btn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="dda-btn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      </div>
    );
  }

  const pens = pensWon(save);
  const hats = hatsWon(save);
  const chosen = panel && typeof panel === 'object' && 'rival' in panel ? panel.rival : null;
  const inMatch = address.match !== null || playing !== null;
  const giftOf = (i: number) => {
    const g = RIVALS[i].gift;
    return 'hat' in g ? HAT_NAMES[g.hat] : `${g.pen[0].toUpperCase()}${g.pen.slice(1)} pen`;
  };
  const wearing = (i: number) => ({ ...save.look, ...RIVALS[i].gift });
  const wears = (i: number) => JSON.stringify(save.look) === JSON.stringify(wearing(i));

  return (
    <div className="dda-window">
      {inMatch ? (
        <DashMatch
          key={address.match ?? JSON.stringify(playing)}
          backend={backend} friend={address.match} solo={address.match === null ? playing : null} look={save.look} tip={beaten < 1}
          onWord={onWord} onSoloEnd={soloEnd} onCounted={counted} onLeave={home}
        >
          {(end, gallery, again) => result && (
            <div className="dda-cover dda-cover--soft">
              <div className="dda-card dda-card--wide dda-end" role="dialog" aria-modal="true" aria-labelledby="dda-end-title">
                {result.rival === null ? (
                  <>
                    <h2 id="dda-end-title">Nib guessed {result.words} {result.words === 1 ? 'word' : 'words'}!</h2>
                    <p>{result.best ? 'That’s your best Marathon yet!' : `Your best Marathon is ${save.board.marathon}.`}</p>
                  </>
                ) : (
                  <>
                    <h2 id="dda-end-title">{end.winner === 0 ? `You beat ${RIVALS[result.rival].name}!` : end.winner === null ? CALLS.draw : `${RIVALS[result.rival].name} wins this time`}</h2>
                    <p className="dda-end__score">{end.add?.[0].points ?? 0} – {end.add?.[1].points ?? 0}</p>
                    {end.winner === 0 && <Stars mark={save.stars[result.rival]} big />}
                    {end.winner === 0 && save.stars[result.rival] !== 7 && (
                      <p>{!(save.stars[result.rival] & 2) ? 'Next star: win with every word guessed.' : 'Next star: win with a word guessed in 5 seconds.'}</p>
                    )}
                    {end.winner !== 0 && <p>{soClose(end.add?.[0].points ?? 0, end.add?.[1].points ?? 0) ? 'So close!' : 'Have another go!'} Right answers fill your ink pots for tricks.</p>}
                  </>
                )}
                {result.fresh > 0 && <p><b>{result.fresh} new in your album!</b> {save.board.words} of {WORDS.length} found.</p>}
                {result.gift && result.rival !== null && (
                  <div className="dda-gift">
                    <GiftPicture rival={result.rival} />
                    <div>
                      <b>You won: {giftOf(result.rival)}!</b>
                      <button type="button" className="dda-btn" disabled={wears(result.rival)} onClick={() => keep({ ...saveRef.current, look: wearing(result.rival as number) })}>{wears(result.rival) ? 'Using it' : 'Use it'}</button>
                    </div>
                  </div>
                )}
                {gallery}
                {result.gift && next === -1 && beaten < RIVALS.length && <p>A new rival comes to the street tomorrow!</p>}
                <div className="dda-row dda-row--stay">
                  <button type="button" className="dda-btn" onClick={home}>Back to the street</button>
                  {result.rival !== null && end.winner === 0 && next !== -1
                    ? <button type="button" className="dda-btn dda-btn--main" onClick={() => { setPlaying(null); setResult(null); setPanel({ rival: next }); }}>Next: {RIVALS[next].name}</button>
                    : <button type="button" className="dda-btn dda-btn--main" onClick={() => { if (result.rival !== null && saveRef.current.lost.times) race(result.rival); else { fresh.current = 0; setResult(null); again(); } }}>Play again</button>}
                </div>
              </div>
            </div>
          )}
        </DashMatch>
      ) : (
        <div className="dda-home">
          <header className="dda-top">
            <a className="dda-btn" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
            <h1 className="dda-logo">Doodle Dash</h1>
            <span className="dda-visit" role="img" aria-label={`Maths set: ${visit} of ${SET_QUESTIONS}`}>Maths {Array.from({ length: SET_QUESTIONS }, (_, i) => <i key={i} className={i < visit ? 'dda-dot dda-dot--on' : 'dda-dot'} />)}</span>
            <button type="button" className="dda-btn" onClick={() => setPanel('goals')}>Goals</button>
            <button type="button" className="dda-btn" onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}>{soundOn ? '🔊' : '🔇'}</button>
          </header>
          <div className="dda-main">
            <section className="dda-you" aria-label="Play">
              <Nib face="happy" hat={save.look.hat} size={130} />
              {next !== -1
                ? <button type="button" className="dda-btn dda-btn--main dda-btn--big" onClick={() => setPanel({ rival: next })}>Race {RIVALS[next].name}!</button>
                : <p className="dda-you__done">{beaten === RIVALS.length ? 'You beat the whole street! Go for every star.' : 'A new rival comes tomorrow. Win more stars today!'}</p>}
              <button type="button" className="dda-btn dda-btn--friend dda-btn--big" onClick={() => setPanel('pages')} disabled={!status.data.friends && !trial}>Play a friend</button>
              {!status.data.friends && !trial && <p className="dda-you__done">Friends’ games are off just now.</p>}
              <button type="button" className="dda-btn dda-btn--run dda-btn--big" onClick={() => setPanel('marathon')}>Marathon{save.board.marathon ? ` · best ${save.board.marathon}` : ''}</button>
              <div className="dda-pairbtn">
                <button type="button" className="dda-btn" onClick={() => setPanel('album')}>Album {save.board.words}/{WORDS.length}</button>
                <button type="button" className="dda-btn" onClick={() => setPanel('looks')}><i className="dda-penline" style={{ background: inkOf(save.look.pen) }} /> Pens and hats</button>
              </div>
            </section>
            <section className="dda-street" aria-label="Doodle Street">
              <h2>Doodle Street <small>{save.board.stars} of {RIVALS.length * 3} stars</small></h2>
              {PAGES.map((page) => (
                <div key={page.id} className="dda-block" style={{ '--dda-paper': page.paper, '--dda-desk': page.desk } as React.CSSProperties}>
                  <p><b>{page.name}</b> {page.about}</p>
                  <ul>
                    {RIVALS.map((r, i) => r.page === page.id && (
                      <li key={r.name}>
                        <button type="button" className={i === next ? 'dda-rival dda-rival--next' : 'dda-rival'} disabled={!canPlay(save, i)} onClick={() => setPanel({ rival: i })}
                          aria-label={canPlay(save, i) ? `${r.name}, rival ${i + 1}` : `Rival ${i + 1}, not here yet`}>
                          <Critter rival={i} size={78} dark={!canPlay(save, i)} />
                          <b>{canPlay(save, i) ? r.name : 'Soon'}</b>
                          <Stars mark={save.stars[i]} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          </div>
        </div>
      )}

      {!inMatch && chosen !== null && (
        <Card title={RIVALS[chosen].name} onClose={close}>
          <div className="dda-meet">
            <Critter rival={chosen} size={140} />
            <div>
              <p className="dda-says">“{RIVALS[chosen].says}” <button type="button" className="dda-say" onClick={() => speak(RIVALS[chosen].says, VOICE_FOLDER)} aria-label="Hear it">🔈</button></p>
              <p><b>{pageOf(RIVALS[chosen].page).name}.</b> {pageOf(RIVALS[chosen].page).about}</p>
              {!(save.stars[chosen] & 1) && <p>Win to get: <b>{giftOf(chosen)}</b></p>}
            </div>
          </div>
          <div className="dda-row">
            <button type="button" className="dda-btn" onClick={close}>Back</button>
            <button type="button" className="dda-btn dda-btn--main" onClick={() => race(chosen)} autoFocus>Draw!</button>
          </div>
        </Card>
      )}
      {!inMatch && panel === 'marathon' && (
        <Card title="Marathon" onClose={close}>
          <Nib face="wow" hat={save.look.hat} size={110} />
          <p>Draw word after word. Each one gives you a little less time. Miss {MARATHON.hearts} and it’s over!</p>
          {save.board.marathon > 0 && <p>Your best: <b>{save.board.marathon} words</b></p>}
          <div className="dda-row">
            <button type="button" className="dda-btn" onClick={close}>Back</button>
            <button type="button" className="dda-btn dda-btn--main" onClick={() => start({ marathon: true })} autoFocus>Start!</button>
          </div>
        </Card>
      )}
      {!inMatch && panel === 'pages' && (
        <Card title="Pick a page to draw on" wide onClose={() => { close(); address.clear(); }}>
          <div className="dda-pages">
            {PAGES.map((page) => (
              <button key={page.id} type="button" style={{ '--dda-paper': page.paper, '--dda-desk': page.desk } as React.CSSProperties} onClick={() => setPanel({ friends: page.id })}>
                <b>{page.name}</b>
                <span>{page.about}</span>
              </button>
            ))}
          </div>
          <div className="dda-row"><button type="button" className="dda-btn" onClick={() => { close(); address.clear(); }}>Back</button></div>
        </Card>
      )}
      {!inMatch && panel && typeof panel === 'object' && 'friends' in panel && (trial
        ? <Card title="Play a friend" onClose={close}><p>Friends need the real hub. This is the preview.</p><button type="button" className="dda-btn" onClick={close}>Close</button></Card>
        : <DuoFriends game="doodledash" setup={{ page: panel.friends }} onClose={() => { close(); address.clear(); }} />)}
      {!inMatch && panel === 'looks' && (
        <Card title="Pens and hats" wide onClose={close}>
          <div className="dda-looks">
            <Nib face="happy" hat={save.look.hat} size={110} />
            <div className="dda-pens" role="group" aria-label="Pens">
              {PENS.map((pen) => (
                <button key={pen} type="button" className={save.look.pen === pen ? 'dda-pen dda-pen--on' : 'dda-pen'} disabled={!pens.includes(pen)} aria-label={pens.includes(pen) ? pen : `${pen}, not won yet`} aria-pressed={save.look.pen === pen}
                  onClick={() => keep({ ...saveRef.current, look: { ...saveRef.current.look, pen } })}><i style={{ background: inkOf(pen) }} />{pens.includes(pen) ? '' : '🔒'}</button>
              ))}
            </div>
          </div>
          <div className="dda-hats" role="group" aria-label="Hats for Nib">
            {HATS.map((h) => (
              <button key={h} type="button" className={save.look.hat === h ? 'dda-hat dda-hat--on' : 'dda-hat'} disabled={!hats.includes(h)} aria-pressed={save.look.hat === h} onClick={() => keep({ ...saveRef.current, look: { ...saveRef.current.look, hat: h } })}>
                <Nib hat={h} size={58} />
                <span>{hats.includes(h) ? HAT_NAMES[h] : '🔒'}</span>
              </button>
            ))}
          </div>
          <p>Beat rivals on Doodle Street to win more.</p>
          <div className="dda-row dda-row--stay"><button type="button" className="dda-btn dda-btn--main" onClick={close} autoFocus>Done</button></div>
        </Card>
      )}
      {!inMatch && panel === 'album' && (
        <Card title={`Word album: ${save.board.words} of ${WORDS.length}`} wide onClose={close}>
          <p>Every word Nib has guessed from you, with your quickest time.</p>
          <ul className="dda-album">
            {WORDS.map((w, i) => (
              <li key={w.name}>
                {save.album[i]
                  ? <button type="button" onClick={() => speak(drawIt(i), VOICE_FOLDER)}><span aria-hidden="true">{w.emoji}</span><b>{w.name}</b><small>{(save.album[i] / 10).toFixed(1)}s</small></button>
                  : <span className="dda-album__no"><span aria-hidden="true">❔</span><b>Not yet</b></span>}
              </li>
            ))}
          </ul>
          <div className="dda-row dda-row--stay"><button type="button" className="dda-btn dda-btn--main" onClick={close} autoFocus>Close</button></div>
        </Card>
      )}
      {panel === 'goals' && <Goals load={loadTallies} onClose={close} onGuide={() => { close(); setGuide(0); }} />}

      {guide !== null && !address.match && !inMatch && (
        <div className="dda-cover dda-cover--soft">
          <div className="dda-card" role="dialog" aria-modal="true" aria-labelledby="dda-guide-title">
            <p>{guide + 1} of {GUIDE.length}</p>
            <h2 id="dda-guide-title">{GUIDE[guide].title}</h2>
            <Nib face={(['happy', 'wow', 'think', 'happy'] as const)[guide % 4]} hat={save.look.hat} size={120} />
            <p>{GUIDE[guide].say}</p>
            <div className="dda-row">
              <button type="button" className="dda-btn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="dda-btn" onClick={endGuide}>Skip</button>
              <button type="button" className="dda-btn dda-btn--main" autoFocus onClick={() => {
                if (guide < GUIDE.length - 1) return setGuide(guide + 1);
                endGuide();
                say(GUIDE_DONE);
                if (next !== -1 && !panel) setPanel({ rival: next });
              }}>{guide >= GUIDE.length - 1 ? GUIDE_DONE : 'Next'}</button>
            </div>
          </div>
        </div>
      )}
      {earnKey !== null && (
        <div className="dda-earn">
          <AchievementPop games={['doodledash']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['doodledash']} watch={earnKey} off={trial} />
        </div>
      )}
    </div>
  );
}

function GiftPicture({ rival }: { rival: number }) {
  const g = RIVALS[rival].gift;
  return 'hat' in g ? <Nib hat={g.hat} size={90} face="happy" /> : <span className="dda-giftpen" style={{ background: inkOf(g.pen) }} aria-hidden="true" />;
}
