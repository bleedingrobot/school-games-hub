/** A student's way in to their spelling, on the home page: shown while their class has spelling open and a week is set. */
import { Link } from 'react-router';
import './spellingCard.css';

export function SpellingCard() {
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
