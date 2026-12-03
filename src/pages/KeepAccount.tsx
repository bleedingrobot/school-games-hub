/**
 * Sign-in screen → "Keep my account" (docs/plans/legacy-players/PLAN.md). A Year 6 leaver types their old school email and
 * the new Google email they'll use. A school admin approves it; then signing in with Google using the new email opens the
 * old account. Pressing Send again with the same two emails shows how the request stands.
 */
import { useState, type FormEvent } from 'react';
import { askToKeepAccount, type LegacyAskStatus } from '../data/legacy';
import { FriendlyError } from '../data/profile';
import './keep-account.css';

export function KeepAccount({ onSignIn }: { onSignIn: () => void }) {
  const [open, setOpen] = useState(false);
  const [oldEmail, setOldEmail] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [result, setResult] = useState<{ status: LegacyAskStatus; newEmail: string } | null>(null);

  if (!open) {
    return (
      <button type="button" className="button button--light-outline keep-account__open" onClick={() => setOpen(true)}>
        <span aria-hidden="true">🎒</span> Leaving the school? Keep my account
      </button>
    );
  }

  const send = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setProblem('');
    try {
      setResult(await askToKeepAccount(oldEmail, newEmail));
    } catch (error) {
      setResult(null);
      setProblem(error instanceof FriendlyError ? error.message : 'That didn’t send. Try again in a minute.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="keep-account" aria-labelledby="keep-account-title">
      <h3 id="keep-account-title">Keep my account</h3>
      <p>
        For Year 6 players going to a new school. Link a new Google email to your account and keep your points, trophies and
        games. The school checks it first.
      </p>
      <form className="keep-account__form" onSubmit={(event) => void send(event)}>
        <label>
          Your Douglas Park school email
          <input type="email" autoComplete="off" required value={oldEmail} onChange={(e) => setOldEmail(e.target.value)} />
        </label>
        <label>
          The new Google email you’ll sign in with
          <input type="email" autoComplete="email" required value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
        </label>
        <button type="submit" className="button button--primary" disabled={busy}>
          {busy ? 'Sending…' : 'Send to the school'}
        </button>
      </form>
      {problem && (
        <p className="signin__message" role="alert">
          {problem}
        </p>
      )}
      {result?.status === 'pending' && (
        <p className="keep-account__result" role="status">
          ✅ Request sent. The school will check it soon. Come back, type the same two emails and press Send to see if it’s
          approved.
        </p>
      )}
      {result?.status === 'approved' && (
        <div className="keep-account__result keep-account__result--yes" role="status">
          <p>🎉 Approved! Sign in with Google using <strong>{result.newEmail}</strong> to play as you.</p>
          <button type="button" className="button button--google" onClick={onSignIn}>
            Sign in with {result.newEmail}
          </button>
        </div>
      )}
      {result?.status === 'declined' && (
        <p className="signin__message" role="alert">
          The school didn’t approve this one. Ask the school office for help.
        </p>
      )}
    </section>
  );
}
