/** A student's way in to their spelling, on the home page. Shown only while their class has spelling open and a week is set. */
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { isSpellingWaiting } from './data';
import './spellingCard.css';

/** The home page opens many times a lesson, so the answer is kept for a few minutes. */
const KEEP_MS = 5 * 60_000;
let kept: { who: string; at: number; waiting: boolean } | null = null;

export function SpellingCard({ me }: { me: string }) {
  const [waiting, setWaiting] = useState(kept?.who === me && kept.waiting);
  useEffect(() => {
    if (kept?.who === me && Date.now() - kept.at < KEEP_MS) return;
    let live = true;
    isSpellingWaiting().then(
      (yes) => {
        kept = { who: me, at: Date.now(), waiting: yes === true };
        if (live) setWaiting(yes === true);
      },
      () => {}, // The home page is fine without it.
    );
    return () => {
      live = false;
    };
  }, [me]);
  if (!waiting) return null;
  return (
    <Link className="spelling-card" to="/spelling">
      <span className="spelling-card__icon" aria-hidden="true">✏️</span>
      <span>
        <strong>Spelling</strong>
        <span>Your words, practice and tests</span>
      </span>
    </Link>
  );
}
