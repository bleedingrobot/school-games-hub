import { CHECKPOINTS, DAILY_GOAL } from '../../shared/century/config';

/**
 * The 100 ring: fills as the day's counted answers go up, with a star at 25, 50, 75 and 100 that lights once passed.
 * Past 100 it keeps a gold glow and shows the extra-mile count.
 */
export function Ring({ answered, size = 200, label = true }: { answered: number; size?: number; label?: boolean }) {
  const r = 42;
  const around = 2 * Math.PI * r;
  const share = Math.min(answered, DAILY_GOAL) / DAILY_GOAL;
  const done = answered >= DAILY_GOAL;
  return (
    <div className="cc-ring" data-done={done || undefined} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="cc-ring-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--cc-ring-a)" />
            <stop offset="1" stopColor="var(--cc-ring-b)" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r={r} className="cc-ring__track" />
        <circle
          cx="50"
          cy="50"
          r={r}
          className="cc-ring__fill"
          strokeDasharray={`${around * share} ${around}`}
          transform="rotate(-90 50 50)"
        />
        {CHECKPOINTS.map((c) => {
          const angle = (c / DAILY_GOAL) * 2 * Math.PI - Math.PI / 2;
          const x = 50 + r * Math.cos(angle);
          const y = 50 + r * Math.sin(angle);
          return (
            <text key={c} x={x} y={y + 3.2} textAnchor="middle" className="cc-ring__star" data-lit={answered >= c || undefined}>
              ★
            </text>
          );
        })}
      </svg>
      {label && (
        <div className="cc-ring__label">
          <strong>{answered}</strong>
          <span>{done ? (answered > DAILY_GOAL ? `+${answered - DAILY_GOAL} extra!` : 'Century!') : `of ${DAILY_GOAL}`}</span>
        </div>
      )}
    </div>
  );
}
