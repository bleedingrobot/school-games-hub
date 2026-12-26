/**
 * Weekly spelling for a student (/spelling; docs/plans/spelling-tests/PLAN.md): this week's words to try, practise and be tested
 * on, how they went, and the words to win back. A teacher sees it too, with ?week=…&colour=…, to try a week as a student.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { COLOURS, type Colour } from '../../shared/spelling/weeks';
import { useAuth } from '../auth/AuthContext';
import { fetchMySpelling, startGo, type Go, type GoKind, type MySpelling, type MyWeek, type Trying } from './data';
import { Practice } from './Practice';
import { SpellingGo } from './SpellingGo';
import './spelling.css';

export default function SpellingPage() {
  const { profile } = useAuth();
  const [params] = useSearchParams();
  const weekId = Number(params.get('week')) || null;
  const colour = (COLOURS as string[]).includes(params.get('colour') ?? '') ? (params.get('colour') as Colour) : 'blue';
  const teacher = profile?.role === 'teacher';
  const trying = useMemo((): Trying | null => (teacher && weekId ? { week: weekId, colour } : null), [teacher, weekId, colour]);
  if (!profile) return null;
  if (teacher && !trying) return <Navigate to="/teacher/spelling" replace />;
  return <Mine key={`${weekId}${colour}`} trying={trying} teacherClass={teacher ? params.get('class') : null} />;
}

function Mine({ trying, teacherClass }: { trying: Trying | null; teacherClass: string | null }) {
  const [mine, setMine] = useState<MySpelling | null>(null);
  const [failed, setFailed] = useState('');
  const [go, setGo] = useState<Go | null>(null);
  const [opening, setOpening] = useState(false);
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const practising = Number(params.get('practise')) || null;

  const load = useCallback(() => {
    setFailed('');
    fetchMySpelling(trying).then(setMine, (e: Error) => setFailed(e.message));
  }, [trying]);
  // Practice has its own address (its Back link is a real one), so coming back from it asks again.
  useEffect(load, [load, practising]);

  const start = async (week: number, kind: GoKind) => {
    if (opening) return;
    setOpening(true);
    setFailed('');
    try {
      setGo(await startGo(week, kind, trying));
    } catch (e) {
      setFailed((e as Error).message);
      load();
    } finally {
      setOpening(false);
    }
  };
  const home = () => {
    setGo(null);
    setMine(null); // not the page from before the go
    load();
  };
  const query = (week: number | null) => {
    const next = new URLSearchParams(params);
    if (week) next.set('practise', String(week));
    else next.delete('practise');
    return next;
  };

  if (go) return <SpellingGo go={go} onLeave={home} />;
  const practice = mine?.weeks.find((w) => w.id === practising && w.stage === 'practice' && w.practice.length > 0);
  if (practice) return <Practice week={practice.id} words={practice.practice} back={`/spelling?${query(null)}`} />;

  return (
    <div className="sp">
      <header className="sp-top">
        {trying ? (
          <button type="button" className="sp-link" onClick={() => void navigate(teacherClass ? `/teacher/${teacherClass}/spelling` : '/teacher/spelling')}>← Back to the teacher page</button>
        ) : (
          <Link className="sp-link" to="/"><span aria-hidden="true">⌂</span> Hub</Link>
        )}
      </header>
      <h1 className="page-title">Spelling</h1>
      {trying && <p className="sp-note">You are trying this as a student with the {trying.colour} list. Students never see a colour, and your tries aren’t in the class’s results. Start as often as you like.</p>}
      {failed && <p className="sp-bad" role="alert">{failed} <button type="button" className="sp-again" onClick={load}>Try again</button></p>}
      {!mine && !failed && <p role="status">Loading…</p>}
      {mine && mine.weeks.length === 0 && <p className="sp-note">There are no spelling words for you right now.</p>}
      {mine?.weeks.map((w) => (
        <WeekCard
          key={w.id}
          week={w}
          free={!!trying}
          busy={opening}
          onStart={(kind) => void start(w.id, kind)}
          onPractise={() => setParams(query(w.id))}
        />
      ))}
      {mine && (mine.toWin.length > 0 || mine.won.length > 0) && <Words toWin={mine.toWin} won={mine.won} testOpen={!trying && mine.weeks.some((w) => w.stage === 'test' && !w.testDone)} />}
    </div>
  );
}

function WeekCard({ week: w, free, busy, onStart, onPractise }: { week: MyWeek; free: boolean; busy: boolean; onStart: (kind: GoKind) => void; onPractise: () => void }) {
  const left = w.practice.filter((p) => p.times === 0).length;
  const testReady = free || w.testAgain || (w.stage === 'test' && !w.testDone);
  const tryReady = w.firstTry && !w.firstDone && (w.stage === 'practice' || free);
  const canPractise = w.stage === 'practice' && w.practice.length > 0;
  const allKnown = w.stage === 'practice' && w.firstTry && w.firstDone && w.practice.length === 0;
  return (
    <section className="sp-card" aria-label={w.title}>
      <h2 className="sp-card__title">{w.title}</h2>
      {w.rule && <p className="sp-card__rule">{w.rule}</p>}
      {w.score !== null && (
        <p className="sp-card__score">
          You spelled <strong>{w.score}</strong> of {w.outOf} in the test. <button type="button" className="sp-again" disabled={busy || free || w.testAgain} hidden={free || w.testAgain} onClick={() => onStart('test')}>Look at my words</button>
        </p>
      )}
      {allKnown && <p className="sp-card__say">You spelled every word in your first try. There’s nothing to practise, so you’re ready for the test.</p>}
      <div className="sp-row">
        {tryReady && <button type="button" className="sp-go" disabled={busy} onClick={() => onStart('first')}>{w.first ? 'Carry on with my first try' : 'Start my first try'}</button>}
        {canPractise && <button type="button" className={`sp-go${tryReady ? ' sp-go--plain' : ''}`} onClick={onPractise}>{left > 0 ? `Practise ${Math.min(left, 6)} word${left === 1 ? '' : 's'}` : 'Practise again'}</button>}
        {testReady && <button type="button" className={`sp-go${tryReady || canPractise ? ' sp-go--plain' : ''}`} disabled={busy} onClick={() => onStart('test')}>{w.test && !w.testDone && !w.testAgain ? 'Carry on with my test' : w.testAgain ? 'Do the test again' : 'Start my test'}</button>}
      </div>
      {tryReady && <p className="sp-card__say">Spell each word as well as you can. It shows which words to practise, so it doesn’t matter if some are wrong.</p>}
      {canPractise && left === 0 && <p className="sp-card__say">You’ve practised all of these. The test comes when your teacher opens it.</p>}
      {w.stage === 'practice' && !free && !tryReady && !canPractise && !allKnown && <p className="sp-card__say">Your teacher will open the test soon.</p>}
      {w.stage === 'closed' && w.score === null && !w.testAgain && <p className="sp-card__say">This test has closed. Ask your teacher if you still need to do it.</p>}
    </section>
  );
}

function Words({ toWin, won, testOpen }: { toWin: string[]; won: string[]; testOpen: boolean }) {
  return (
    <section className="sp-card" aria-label="My words">
      {toWin.length > 0 && (
        <>
          <h2 className="sp-card__title">Words to win back</h2>
          <p className="sp-card__say">{testOpen ? `${toWin.length} word${toWin.length === 1 ? ' is' : 's are'} waiting. You can see them again after your test.` : 'These come back in your tests. Spell one right two times and it’s yours.'}</p>
          {!testOpen && <ul className="sp-words">{toWin.map((w) => <li key={w}>{w}</li>)}</ul>}
        </>
      )}
      {won.length > 0 && (
        <>
          <h2 className="sp-card__title">Words I won back</h2>
          <ul className="sp-words sp-words--won">{won.map((w) => <li key={w}><span aria-hidden="true">★ </span>{w}</li>)}</ul>
        </>
      )}
    </section>
  );
}
