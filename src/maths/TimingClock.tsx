/**
 * Timed or not (James, 2 Dec 2026): a clock, crossed out when a question isn't timed. The question box shows it on every
 * ladder question, and Admin > Ladder timing beside each skill. Styles in maths.css (.qclock).
 */
export type Timing = 'timed' | 'untimed';

/** The hand sweeps on a timed clock; an untimed one gets a red line through it. */
export function TimingClock({ timing }: { timing: Timing }) {
  return (
    <svg className="qclock__icon" data-timing={timing} viewBox="0 0 32 32" aria-hidden="true">
      <rect className="qclock__knob" x="13" y="1.5" width="6" height="4" rx="1.5" />
      <circle className="qclock__face" cx="16" cy="18" r="11.5" />
      <line className="qclock__hour" x1="16" y1="18" x2="16" y2="12" />
      <line className="qclock__hand" x1="16" y1="18" x2="22" y2="18" />
      <circle className="qclock__pin" cx="16" cy="18" r="1.6" />
      {timing === 'untimed' && <line className="qclock__cross" x1="5" y1="29" x2="27" y2="7" />}
    </svg>
  );
}
