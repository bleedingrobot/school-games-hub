/**
 * Admin → School quests (/teacher/admin/quests): a school admin starts or stops Christmas Spirit for the whole school (James,
 * 4 Dec 2026 NZ: only admins start whole-school quests). docs/plans/xmas-spirit/PLAN.md.
 */
import { useCallback, useEffect, useState } from 'react';
import { XMAS_CHALLENGES, XMAS_ENDS, XMAS_REWARDS } from '../../shared/xmas/challenges';
import { fetchAdminXmas, setXmasRunning, type AdminXmas as Data } from '../data/xmas';
import { FriendlyError } from '../data/profile';
import { XMAS_BANNER } from './art';
import './xmas.css';

export function AdminXmas() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    fetchAdminXmas()
      .then((d) => {
        setData(d);
        setError(null);
      })
      .catch((e) => setError(e instanceof FriendlyError ? e.message : 'Something went wrong.'));
  }, []);
  useEffect(load, [load]);

  async function turn(on: boolean) {
    if (!on && !window.confirm('Stop Christmas Spirit for the whole school? Challenges stop counting. Wins and rewards are kept.')) return;
    setBusy(true);
    try {
      await setXmasRunning(on);
      load();
    } catch (e) {
      setError(e instanceof FriendlyError ? e.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }

  const over = !!data && data.today > XMAS_ENDS;
  return (
    <section className="panel xmas-admin" aria-labelledby="xmas-admin-title">
      {XMAS_BANNER && <img className="xmas-admin__banner" src={XMAS_BANNER} alt="" />}
      <h2 id="xmas-admin-title" className="panel__title">🎄 Christmas Spirit: whole-school quest</h2>
      <p>
        For Years 4 to 6 (teachers can play along). One easy challenge in each of {XMAS_CHALLENGES.length} games until 31 December. Every
        challenge finished adds to one school Spirit meter that lights up a big Christmas tree on everyone’s home page.
      </p>
      {error && <p className="form-error" role="alert">{error}</p>}
      {data && (
        <>
          <p className="xmas-admin__state">
            {data.running
              ? `✅ Running since ${data.startedOn}.`
              : over
                ? 'Finished for this year.'
                : data.stoppedAt
                  ? '⏸️ Stopped. Pupils don’t see it and nothing counts.'
                  : '⭕ Not started. Pupils don’t see it yet.'}
          </p>
          <p>
            School Spirit: <strong>{data.school}</strong> challenges finished by <strong>{data.players}</strong> players ·{' '}
            {data.legends} Christmas Legend{data.legends === 1 ? '' : 's'}
          </p>
          {!over &&
            (data.running ? (
              <button type="button" className="button" disabled={busy} onClick={() => void turn(false)}>
                Stop Christmas Spirit
              </button>
            ) : (
              <button type="button" className="button button--primary" disabled={busy} onClick={() => void turn(true)}>
                🎅 Start Christmas Spirit for the whole school
              </button>
            ))}
        </>
      )}
      <h3>The challenges</h3>
      <ul className="xmas-admin__list">
        {XMAS_CHALLENGES.map((c) => (
          <li key={c.id}>
            {c.emoji} <strong>{c.game}</strong>: {c.goal}
          </li>
        ))}
      </ul>
      <h3>Rewards</h3>
      <ul className="xmas-admin__list">
        {XMAS_REWARDS.map((r) => (
          <li key={r.at}>
            {r.emoji} <strong>{r.at}</strong> done: {r.text}
          </li>
        ))}
      </ul>
    </section>
  );
}
