// Scoring and rules: points, the CAT multiplier, the DUCK extra ball,
// the pond bonus for all five targets, and the message banner.

export const MULTIPLIER_SECONDS = 30;
export const DUCK_LETTERS = ['D', 'U', 'C', 'K'];

/** Games Hub: `layout` is the table (tables.js): its rollover word, ramp word and bonus name. */
export function makeScore(layout) {
  const word = (layout && layout.word) || 'CAT';
  return {
    word,
    rampWord: ((layout && layout.ramps) || 'DUCK').split(''),
    bonusName: (layout && layout.bonus) || 'POND',
    score: 0,
    best: 0,
    ballsLeft: 3,
    multiplier: 1,
    multTimer: 0,
    cat: word.split('').map(() => false), // which rollovers are lit, by place
    duckIndex: 0,
    duckDone: false,
    extraBallGiven: false,
    fishLit: 0,
    messages: [], // {text, until} shown in the banner
    events: [], // transient sound/effect requests, drained each step
  };
}

/** Add points, honouring the multiplier, and note why. */
export function addScore(s, base, why) {
  const gained = base * s.multiplier;
  s.score += gained;
  s.events.push({ type: 'score', gained, why });
  return gained;
}

/** Show a banner message for a few seconds. */
export function pushMessage(s, text, seconds, now) {
  s.messages.push({ text, until: now + (seconds || 2.2) });
}

/** A rollover lit its letter (by place); all lit doubles the score. */
export function lightRollover(s, place, now) {
  if (s.cat[place]) return false;
  s.cat[place] = true;
  addScore(s, 150, 'rollover');
  s.events.push({ type: 'rollover', letter: s.word[place] });
  if (s.cat.every(Boolean)) {
    s.multiplier = 2;
    s.multTimer = MULTIPLIER_SECONDS;
    addScore(s, 2000, 'cat-bonus');
    pushMessage(s, `${s.word} BONUS! SCORE x2`, 2.5, now);
    s.events.push({ type: 'fanfare' });
  }
  return true;
}

/** A standup target was hit; all five lit is the pond bonus. */
export function lightTarget(s, target, now) {
  if (target.lit) return false;
  target.lit = true;
  s.fishLit += 1;
  addScore(s, 250, 'target');
  s.events.push({ type: 'target', id: target.id });
  if (s.fishLit >= 5) {
    addScore(s, 5000, 'pond-bonus');
    pushMessage(s, `${s.bonusName} BONUS! +5000`, 2.5, now);
    s.events.push({ type: 'fanfare' });
    // The caller resets the targets' lit flags and the count.
  }
  return true;
}

/** A ramp was completed; each one lights the next DUCK letter. */
export function rampDone(s, now) {
  addScore(s, 1000, 'ramp');
  if (s.duckIndex < s.rampWord.length) {
    s.duckIndex += 1;
    s.events.push({ type: 'ramp', letter: s.rampWord[s.duckIndex - 1] });
    if (s.duckIndex === s.rampWord.length && !s.extraBallGiven) {
      s.extraBallGiven = true;
      s.ballsLeft += 1;
      addScore(s, 5000, 'duck-bonus');
      pushMessage(s, `${s.rampWord.join('')}! EXTRA BALL +5000`, 3, now);
      s.events.push({ type: 'fanfare' });
    } else {
      pushMessage(s, s.rampWord.slice(0, s.duckIndex).join(''), 1.4, now);
    }
  }
}

/** Countdowns: multiplier expiry, message expiry. */
export function tickScore(s, dt, now) {
  if (s.multTimer > 0) {
    s.multTimer -= dt;
    if (s.multTimer <= 0) {
      s.multiplier = 1;
      s.cat = s.cat.map(() => false);
      pushMessage(s, 'Multiplier over', 1.4, now);
    }
  }
  s.messages = s.messages.filter((m) => m.until > now);
}
