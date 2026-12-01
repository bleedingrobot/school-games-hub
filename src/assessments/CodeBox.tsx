/**
 * The Lobby's code box for a pupil who can't open the Lobby yet ("Training first", or the placement check first): an
 * assessment is not a game, so its code still works. Same code, same join as the Lobby (assessment_join); only
 * assessment and basic facts check codes, so the games stay closed.
 */
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { joinAssessment } from './data';
import { joinFactsCheck } from '../factscheck/data';

export function AssessmentCodeBox() {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async (e: FormEvent) => {
    e.preventDefault();
    const digits = code.replace(/\s/g, '');
    if (!/^\d{4}$/.test(digits)) {
      setProblem('The code is 4 numbers, on your teacher’s screen.');
      return;
    }
    setBusy(true);
    setProblem('');
    try {
      const joined = await joinAssessment(digits);
      const check = joined ? null : await joinFactsCheck(digits);
      if (joined) navigate(`/assessment/${joined.id}`);
      else if (check) navigate(`/training?check=${check.id}`);
      else setProblem('That code didn’t work. Check your teacher’s screen.');
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'That didn’t work. Try again.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="panel lobby-code" aria-labelledby="assess-code-title">
      <h2 id="assess-code-title" className="panel__title">
        Got a code from your teacher?
      </h2>
      <form className="code-form" onSubmit={(e) => void go(e)}>
        <label htmlFor="assess-code">Type the code on your teacher’s screen</label>
        <input
          id="assess-code"
          className="code-form__input"
          value={code}
          inputMode="numeric"
          onChange={(e) => setCode(e.target.value.slice(0, 6))}
          placeholder="1234"
          autoComplete="off"
          maxLength={6}
        />
        <button type="submit" className="button button--primary" disabled={busy || code.trim() === ''}>
          Join
        </button>
      </form>
      {problem && (
        <p className="chess-note" role="alert">
          {problem}
        </p>
      )}
    </section>
  );
}
