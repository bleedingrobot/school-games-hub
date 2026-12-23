/**
 * Admin → Leaving pupils (/teacher/admin/leavers; docs/plans/legacy-players/PLAN.md). Year 6 leavers ask on the sign-in
 * screen to link a new Google email to their account. Only a school admin approves: approving moves the pupil into
 * "Legacy class of <year>" and lets them sign in with the new email. Every decision is kept, with who made it.
 */
import { useCallback, useEffect, useState } from 'react';
import { decideLegacyRequest, fetchLegacyRequests, type LegacyRequest, type LegacyStatus } from '../data/legacy';
import { FriendlyError } from '../data/profile';
import '../pages/teacher-page.css';
import './students.css';
import './admin.css';

const errorText = (error: unknown) => (error instanceof FriendlyError ? error.message : 'Something went wrong. Please try again.');
const day = (iso: string) => new Date(iso).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' });
const STATUS_WORDS: Record<LegacyStatus, string> = {
  pending: 'Waiting',
  approved: 'Approved',
  declined: 'Declined',
  removed: 'Link removed',
};

function Row({ r, onDone }: { r: LegacyRequest; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [trouble, setTrouble] = useState('');
  const [sure, setSure] = useState(false);
  // Declining can't be taken back from here either, so it asks first, as Remove link does.
  const [sureDecline, setSureDecline] = useState(false);
  const decide = async (approve: boolean) => {
    setBusy(true);
    setTrouble('');
    try {
      await decideLegacyRequest(r.id, approve);
      onDone();
      setSure(false);
      setSureDecline(false);
    } catch (error) {
      setTrouble(errorText(error));
    } finally {
      // The row stays on the page with its new status, so its next button has to work.
      setBusy(false);
    }
  };
  return (
    <tr>
      <th scope="row">
        {r.realName ?? r.name}
        <br />
        <small>{r.name}</small>
      </th>
      <td data-label="Class">{r.className ?? '–'}</td>
      <td data-label="Year">{r.year === null ? '–' : `Year ${r.year}`}</td>
      <td data-label="School email" className="admin-leavers__email">{r.oldEmail}</td>
      <td data-label="New email" className="admin-leavers__email">{r.newEmail}</td>
      <td data-label="Asked">{day(r.requestedAt)}</td>
      <td data-label="Status">
        <strong>{STATUS_WORDS[r.status]}</strong>
        {r.decidedAt && (
          <>
            <br />
            <small>
              {day(r.decidedAt)}
              {r.decidedBy ? ` by ${r.decidedBy}` : ''}
            </small>
          </>
        )}
        {r.status === 'approved' && (
          <>
            <br />
            <small>{r.claimedAt ? `Signed in ${day(r.claimedAt)}` : 'Not signed in yet'}</small>
          </>
        )}
      </td>
      <td className="admin-leavers__buttons">
        <div className="admin__actions">
          {r.status === 'pending' &&
            (sureDecline ? (
              <>
                <button type="button" className="button button--danger admin__small" disabled={busy} onClick={() => void decide(false)}>
                  Yes, decline
                </button>
                <button type="button" className="button button--light-outline admin__small" disabled={busy} onClick={() => setSureDecline(false)}>
                  Keep
                </button>
              </>
            ) : (
              <>
                <button type="button" className="button button--primary admin__small" disabled={busy} onClick={() => void decide(true)}>
                  Approve
                </button>
                <button type="button" className="button button--light-outline admin__small" disabled={busy} onClick={() => setSureDecline(true)}>
                  Decline
                </button>
              </>
            ))}
          {r.status === 'approved' &&
            (sure ? (
              <>
                <button type="button" className="button button--danger admin__small" disabled={busy} onClick={() => void decide(false)}>
                  Yes, remove link
                </button>
                <button type="button" className="button button--light-outline admin__small" disabled={busy} onClick={() => setSure(false)}>
                  Keep
                </button>
              </>
            ) : (
              <button type="button" className="button button--light-outline admin__small" onClick={() => setSure(true)}>
                Remove link
              </button>
            ))}
        </div>
        {trouble && (
          <p className="signin__message" role="alert">
            {trouble}
          </p>
        )}
      </td>
    </tr>
  );
}

export function AdminLeavers() {
  const [rows, setRows] = useState<LegacyRequest[] | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const reload = useCallback(async () => {
    try {
      setRows(await fetchLegacyRequests());
      setFailed(null);
    } catch (error) {
      setFailed(errorText(error));
    }
  }, []);
  useEffect(() => {
    void reload();
  }, [reload]);

  const waiting = rows?.filter((r) => r.status === 'pending').length ?? 0;
  return (
    <section className="panel" aria-labelledby="admin-leavers-title">
      <h2 id="admin-leavers-title" className="panel__title">
        Leaving pupils
        {rows && <span className="panel__count">{waiting} waiting</span>}
      </h2>
      <p className="students__note">
        Year 6 pupils going to a new school can keep their account. They ask on the sign-in screen (“Leaving the school? Keep my
        account”) with their school email and a new Google email. Check the pupil really owns the new email before you approve.
        Approving moves them into “Legacy class of {'<year they left>'}”, out of their class, and lets them sign in with the new
        email. Their points, trophies and games stay. Remove link stops the new email working; the account stays.
      </p>
      {failed ? (
        <p className="panel__empty">{failed}</p>
      ) : !rows ? (
        <p className="panel__empty">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="panel__empty">No requests yet.</p>
      ) : (
        <div className="roster__scroll">
          <table className="stats-table roster admin__table admin__table--wide admin-leavers__table">
            <caption className="sr-only">Requests from leaving pupils to keep their account.</caption>
            <thead>
              <tr>
                <th scope="col">Pupil</th>
                <th scope="col">Class</th>
                <th scope="col">Year</th>
                <th scope="col">School email</th>
                <th scope="col">New email</th>
                <th scope="col">Asked</th>
                <th scope="col">Status</th>
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <Row key={r.id} r={r} onDone={() => void reload()} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
