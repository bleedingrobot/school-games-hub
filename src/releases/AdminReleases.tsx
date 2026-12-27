/**
 * Admin > Game releases (/teacher/admin/releases, James, 28 Dec 2026): which games pupils can't see yet and the week each comes
 * out. Changes wait on the page until Save. docs/plans/game-releases/PLAN.md.
 */
import { useEffect, useMemo, useState } from 'react';
import { switchColumnOf } from '../data/games';
import { gameCardArt } from '../components/gameCardArt';
import { nzToday } from '../factscheck/terms';
import { gameLabel, GAMES } from '../games/registry';
import { advertFor, shortDay } from './advert';
import { addDays, addGame, bannerOn, fetchReleasePlan, makeStar, moveGame, oneAWeek, saveReleasePlan, startOn, weeksOf, type PlannedGame, type ReleasePlan } from './plan';
import { ReleaseBanner } from './ReleaseBanner';
import './releases.css';

const errorText = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Please try again.');
const nameOf = (id: string) => gameLabel(id) ?? id;
const mondayFrom = (day: string) => addDays(day, (8 - new Date(`${day}T00:00:00Z`).getUTCDay()) % 7);
/** How many weeks the list shows before "Show all". */
const WEEKS_SHOWN = 12;

export function AdminReleases() {
  const today = nzToday();
  const [saved, setSaved] = useState<ReleasePlan | null>(null);
  const [plan, setPlan] = useState<ReleasePlan | null>(null);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [all, setAll] = useState(false);
  const [find, setFind] = useState('');
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    fetchReleasePlan().then(
      (p) => {
        setSaved(p);
        setPlan(p);
      },
      (e: unknown) => setStatus(errorText(e)),
    );
  }, []);

  const weeks = useMemo(() => weeksOf(plan?.games ?? []), [plan]);
  const changed = JSON.stringify(plan) !== JSON.stringify(saved);
  useEffect(() => {
    if (!changed) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [changed]);

  if (!plan) {
    return (
      <section className="panel">
        <h2 className="panel__title">Game releases</h2>
        <p className="panel__empty" role="status">{status || 'Loading…'}</p>
      </section>
    );
  }

  const { games } = plan;
  const setGames = (next: PlannedGame[]) => {
    setStatus('');
    setPlan({ ...plan, games: next });
  };
  const edit = (change: Partial<ReleasePlan>) => {
    setStatus('');
    setPlan({ ...plan, ...change });
  };
  const next = weeks.find((w) => w.on > today);
  const last = weeks.at(-1);
  const undated = games.filter((g) => !g.on);
  const others = GAMES.filter((g) => switchColumnOf(g) && g.group !== 'no-maths' && !games.some((p) => p.game === g.id)).sort((a, b) => a.name.localeCompare(b.name));
  const wanted = find.trim().toLowerCase();
  const matching = wanted ? weeks.filter((w) => w.games.some((g) => nameOf(g.game).toLowerCase().includes(wanted))) : weeks;
  const upcoming = matching.filter((w) => w.on > today);
  const past = matching.filter((w) => w.on <= today);
  // The newest one out stays with the coming weeks; older ones are under "Show all".
  const listed = all || wanted ? matching : [...past.slice(-1), ...upcoming.slice(0, WEEKS_SHOWN)];
  const hidden = plan.running && plan.hideFrom && plan.hideFrom <= today;
  const waiting = games.filter((g) => !g.on || g.on > today).length;
  const previewDay = preview ?? (next ? next.on : today);
  const banner = bannerOn(games, previewDay);

  async function save() {
    if (!plan) return;
    if (!plan.hideFrom) return setStatus('Pick the day the games go away.');
    setBusy(true);
    setStatus('Saving…');
    try {
      await saveReleasePlan(plan);
      setSaved(plan);
      setStatus('Saved.');
    } catch (e) {
      setStatus(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  const tile = (g: PlannedGame) => {
    const art = gameCardArt(g.game);
    const name = nameOf(g.game);
    return (
      <li key={g.game} className={g.star ? 'rel-game' : 'rel-game rel-game--quiet'}>
        {art ? <img className="rel-game__pic" src={art.small} alt="" loading="lazy" decoding="async" /> : <span className="rel-game__pic" aria-hidden="true" />}
        <span className="rel-game__text">
          <strong>{name}</strong>
          <span className="rel-game__about">{g.star || !g.on ? advertFor(g.game)?.tagline : 'Not advertised: another game has this week’s advert'}</span>
        </span>
        <span className="rel-game__do">
          {g.on && !g.star && (
            <button type="button" className="button button--light-outline" onClick={() => setGames(makeStar(games, g.game))}>
              Advertise this one
            </button>
          )}
          <label className="rel-game__move">
            <span className="sr-only">Move {name}</span>
            <select
              value=""
              onChange={(e) => {
                const to = e.target.value;
                if (to === 'off') setGames(games.filter((x) => x.game !== g.game));
                else setGames(moveGame(games, g.game, to === 'none' ? null : to, to !== today));
              }}
            >
              <option value="" disabled>Move…</option>
              {g.on !== today && <option value={today}>Out today</option>}
              {g.on && <option value="none">Hide it, no date yet</option>}
              <option value="off">Take off this list (always on)</option>
              <optgroup label={g.star ? 'Swap with' : 'Come out on'}>
                {weeks.filter((w) => w.on > today && w.on !== g.on).map((w) => (
                  <option key={w.on} value={w.on}>
                    {shortDay(w.on)}: {nameOf(w.games[0].game)}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>
        </span>
      </li>
    );
  };

  return (
    <>
      <section className="panel" aria-labelledby="releases-title">
        <h2 id="releases-title" className="panel__title">Game releases</h2>
        <p className="this-week__line">
          {!plan.running
            ? 'The rollout is off, so pupils see every game their class has on.'
            : hidden
              ? `Pupils are waiting for ${waiting} game${waiting === 1 ? '' : 's'}.`
              : `Pupils still see every game. On ${plan.hideFrom ? shortDay(plan.hideFrom) : '…'}, ${waiting} games go away until their week.`}{' '}
          {next && <>Next out: <strong>{nameOf(next.games[0].game)}</strong> on {shortDay(next.on)}. </>}
          {last && <>The last one is {shortDay(last.on)}.</>}
        </p>
        <p className="this-week__line">Teachers can always open every game. Pupils’ saved progress is kept while a game is hidden.</p>
        <div className="rel-settings">
          <label className="rel-settings__switch">
            <input type="checkbox" checked={plan.running} onChange={(e) => edit({ running: e.target.checked })} />
            Rollout on
          </label>
          <label>
            Games go away on
            <input type="date" value={plan.hideFrom ?? ''} onChange={(e) => edit({ hideFrom: e.target.value || null })} />
          </label>
          <label>
            {past.length > 0 ? 'Next game comes out on' : 'First game comes out on'}
            <input
              type="date"
              min={addDays(today, 1)}
              value={next?.on ?? ''}
              disabled={!next}
              onChange={(e) => e.target.value > today && setGames(startOn(games, e.target.value, today))}
            />
          </label>
          <button type="button" className="button button--light-outline" onClick={() => setGames(oneAWeek(games, next?.on ?? mondayFrom(addDays(today, 1)), today))}>
            Tidy to one a week
          </button>
        </div>
        <p className="rel-hint">Changing the first day moves every later game with it. A game comes out just after midnight on its day.</p>
      </section>

      <section className="panel" aria-labelledby="releases-preview-title">
        <div className="rel-head">
          <h2 id="releases-preview-title" className="panel__title">Top of the home page</h2>
          <label>
            on <input type="date" value={previewDay} onChange={(e) => e.target.value && setPreview(e.target.value)} />
          </label>
        </div>
        {banner.now || banner.next ? (
          <div className="rel-preview" inert>
            <ReleaseBanner now={banner.now} next={banner.next} today={previewDay} />
          </div>
        ) : (
          <p className="panel__empty">No game is advertised that day.</p>
        )}
      </section>

      <section className="panel" aria-labelledby="releases-weeks-title">
        <div className="rel-head">
          <h2 id="releases-weeks-title" className="panel__title">Week by week</h2>
          <label>
            Find a game <input type="search" value={find} onChange={(e) => setFind(e.target.value)} />
          </label>
        </div>
        {listed.length === 0 && <p className="panel__empty">{wanted ? 'No planned game has that in its name.' : 'No games are planned.'}</p>}
        <ol className="rel-weeks">
          {listed.map((w) => (
            <li key={w.on} className="rel-week">
              <h3 className="rel-week__day">
                {shortDay(w.on)}
                {w.on <= today && <span className="rel-week__tag">Out</span>}
                {w === next && <span className="rel-week__tag rel-week__tag--next">Next</span>}
              </h3>
              <ul className="rel-week__games">{w.games.map(tile)}</ul>
            </li>
          ))}
        </ol>
        {!wanted && weeks.length > listed.length && (
          <button type="button" className="button button--light-outline" onClick={() => setAll(true)}>Show all {weeks.length} weeks</button>
        )}
        {!wanted && all && <button type="button" className="button button--light-outline" onClick={() => setAll(false)}>Show fewer</button>}
      </section>

      {undated.length > 0 && (
        <section className="panel" aria-labelledby="releases-undated-title">
          <h2 id="releases-undated-title" className="panel__title">Hidden, no date yet</h2>
          <ul className="rel-week__games">{undated.map(tile)}</ul>
        </section>
      )}

      <section className="panel" aria-labelledby="releases-add-title">
        <h2 id="releases-add-title" className="panel__title">Add a game to the list</h2>
        <p className="this-week__line">These {others.length} games are always on. One you add is hidden until its week, at the end of the list.</p>
        <select
          className="rel-add"
          aria-label="Add a game to the list"
          value=""
          onChange={(e) => {
            setGames(addGame(games, e.target.value, mondayFrom(addDays(today, 1))));
            setStatus(`${nameOf(e.target.value)} is at the end of the list.`);
          }}
        >
          <option value="" disabled>Pick a game…</option>
          {others.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      </section>

      <div className={changed ? 'rel-save rel-save--on' : 'rel-save'}>
        <span role="status">{status || (changed ? 'You have changes that aren’t saved.' : '')}</span>
        {changed && (
          <>
            <button type="button" className="button button--light" disabled={busy} onClick={() => { setPlan(saved); setStatus(''); }}>Undo</button>
            <button type="button" className="button button--primary" disabled={busy} onClick={() => void save()}>Save</button>
          </>
        )}
      </div>
    </>
  );
}
