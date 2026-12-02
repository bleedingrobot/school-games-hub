/** The choices a pupil can change, remembered on this device: flight, goal arrow, motion, mouse and touch. */
import { MINE_POINTS_BEST, MINE_POINTS_FIRST, WRONG_ANSWER_DAMAGE, WRONG_ANSWER_STEPS, STEPS_PER_SECOND, REBUILD_PENALTY_STEPS, REACTOR_LOCK_ANSWERS } from '../../../shared/mine/config';
import { hasUnlock } from '../../../shared/century/unlocks';
import { CenturyLock, useCenturyDays } from '../../century/unlocks';
import type { MinePrefs } from './prefs';

export function SettingsPanel({
  prefs, onChange, inRun = false,
}: {
  prefs: MinePrefs;
  onChange: (p: MinePrefs) => void;
  inRun?: boolean;
}) {
  const days = useCenturyDays();
  const lampOpen = hasUnlock('mine-lamp', days ?? 0);
  const set = <K extends keyof MinePrefs>(key: K, value: MinePrefs[K]) => onChange({ ...prefs, [key]: value });
  return (
    <div className="mn-settings">
      <h3>Settings</h3>
      <label className="mn-field">
        <span>Controls {inRun ? <small>(changes the next time you start a mine)</small> : null}</span>
        <select value={prefs.scheme} onChange={(e) => set('scheme', e.target.value as MinePrefs['scheme'])}>
          <option value="easy">Easy: hold Go to fly, let go to stop, you steer</option>
          <option value="classic">Classic: move every way yourself</option>
        </select>
      </label>
      {prefs.scheme === 'classic' && (
        <label className="mn-check">
          <input type="checkbox" checked={prefs.steady} onChange={(e) => set('steady', e.target.checked)} />
          <span>Steady flight <small>Keeps your ship level, so up is always up. Best for most pilots. {inRun ? 'Changes the next time you start a mine.' : ''}</small></span>
        </label>
      )}
      <label className="mn-check">
        <input type="checkbox" disabled={!lampOpen} checked={lampOpen && prefs.lamp === 'gold'} onChange={(e) => set('lamp', e.target.checked ? 'gold' : 'normal')} />
        <span>Golden helmet lamp <small>A golden lamp and a warm gold glow. Looks only: you see just the same.</small>{!lampOpen && <CenturyLock unlock="mine-lamp" />}</span>
      </label>
      <label className="mn-field">
        <span>Camera</span>
        <select value={prefs.view} onChange={(e) => set('view', e.target.value as MinePrefs['view'])}>
          <option value="behind">Behind the ship: see your ship and the walls round it</option>
          <option value="cockpit">From the cockpit</option>
        </select>
      </label>
      <label className="mn-check">
        <input type="checkbox" checked={prefs.arrow} onChange={(e) => set('arrow', e.target.checked)} />
        <span>Arrow to the next goal <small>Points the way to the next key, door, reactor or exit.</small></span>
      </label>
      <label className="mn-field">
        <span>Less motion</span>
        <select value={prefs.lessMotion === null ? 'auto' : prefs.lessMotion ? 'on' : 'off'} onChange={(e) => set('lessMotion', e.target.value === 'auto' ? null : e.target.value === 'on')}>
          <option value="auto">Same as my device</option>
          <option value="on">On: no spinning or bobbing, fewer sparks</option>
          <option value="off">Off</option>
        </select>
      </label>
      <label className="mn-field">
        <span>Turning speed: {prefs.sensitivity.toFixed(1)}</span>
        <input type="range" min="0.4" max="2.5" step="0.1" value={prefs.sensitivity} onChange={(e) => set('sensitivity', Number(e.target.value))} />
      </label>
      <label className="mn-check">
        <input type="checkbox" checked={prefs.invertY} onChange={(e) => set('invertY', e.target.checked)} />
        <span>Flip looking up and down</span>
      </label>
      <label className="mn-check">
        <input type="checkbox" checked={prefs.lock} onChange={(e) => set('lock', e.target.checked)} />
        <span>Capture the mouse <small>Move the mouse to look, click to fire. Press Esc to let go. If it does not work on your computer, leave it off and drag to look.</small></span>
      </label>
      <label className="mn-field">
        <span>On-screen sticks and buttons</span>
        <select value={prefs.touch} onChange={(e) => set('touch', e.target.value as MinePrefs['touch'])}>
          <option value="auto">Only on a touch screen</option>
          <option value="on">Always show them</option>
          <option value="off">Never</option>
        </select>
      </label>
      <label className="mn-field">
        <span>Which hand steers?</span>
        <select value={prefs.hand} onChange={(e) => set('hand', e.target.value as MinePrefs['hand'])}>
          <option value="right">Right hand looks, left hand moves</option>
          <option value="left">Left hand looks, right hand moves</option>
        </select>
      </label>
    </div>
  );
}

export function ControlsHelp({ easy = true }: { easy?: boolean }) {
  if (easy) {
    return (
      <div className="mn-controls">
        <h3>Controls (Easy)</h3>
        <p>Hold Go to fly forward. Let go and your ship stops. Steer, and shoot.</p>
        <dl className="mn-keys-list">
          <div><dt>Mouse</dt><dd>Point where you want to go: the ship turns towards it. Click to fire.</dd></div>
          <div><dt>W or Shift</dt><dd>Go (hold it to fly forward, let go to stop)</dd></div>
          <div><dt>Arrow keys, or A and D</dt><dd>Steer</dd></div>
          <div><dt>Space</dt><dd>Fire the laser (it bends towards a robot near the middle)</dd></div>
                    <div><dt>X or right-click</dt><dd>Launch a missile</dd></div>
          <div><dt>Enter</dt><dd>Use a question door, pad or the reactor lock</dd></div>
          <div><dt>M</dt><dd>Map</dd></div>
          <div><dt>Esc or P</dt><dd>Pause</dd></div>
          <div><dt>Touch</dt><dd>The stick steers, hold GO to fly, the big red button fires</dd></div>
        </dl>
        <p><small>Want to move every way yourself? Pick Classic controls in Settings.</small></p>
      </div>
    );
  }
  return (
    <div className="mn-controls">
      <h3>Controls (Classic)</h3>
      <dl className="mn-keys-list">
        <div><dt>W / S</dt><dd>Forward and back</dd></div>
        <div><dt>A / D</dt><dd>Slide left and right</dd></div>
        <div><dt>R / F</dt><dd>Rise and sink</dd></div>
        <div><dt>Arrow keys</dt><dd>Turn and look up or down</dd></div>
        <div><dt>Q / E</dt><dd>Roll (only if steady flight is off)</dd></div>
        <div><dt>Space</dt><dd>Fire the laser</dd></div>
        <div><dt>Shift or X</dt><dd>Launch a missile</dd></div>
        <div><dt>Enter</dt><dd>Use a question door, pad or the reactor lock</dd></div>
        <div><dt>M</dt><dd>Map</dd></div>
        <div><dt>Esc or P</dt><dd>Pause</dd></div>
        <div><dt>Mouse</dt><dd>Drag to look, quick tap to fire (or capture the mouse in Settings)</dd></div>
        <div><dt>Touch</dt><dd>Left stick moves, right stick looks, big buttons fire</dd></div>
      </dl>
    </div>
  );
}

export function HowToPlayBody({ questions }: { questions: boolean }) {
  return (
    <div className="mn-howto">
      <p>You fly a little ship through a mine. The tunnels twist up, down and round the corner, so use the map and the arrow.</p>
      <ol>
        <li><strong>Find the keys.</strong> A coloured key opens the door of the same colour. Fly near the door with the key and it opens by itself.</li>
        {questions && (
          <li>
            <strong>Answer the question doors.</strong> Fly up to a purple door and press Enter. A right answer opens it. A wrong answer costs {WRONG_ANSWER_DAMAGE} shield and
            adds {Math.round(WRONG_ANSWER_STEPS / STEPS_PER_SECOND)} seconds, and you try again with a new question.
          </li>
        )}
        {questions && <li><strong>Number gates</strong> are question doors with numbers floating in front of them. Fly into the number that answers the question. You can still press Enter to answer in a pop-up instead.</li>}
        {questions && <li><strong>Glowing pads</strong> give you a big refill when you answer two questions right. A wrong answer costs nothing, and you get five tries.</li>}
        <li><strong>Shoot the robots</strong> with lasers (they use energy) and missiles. They are only machines.</li>
        <li>
          <strong>Destroy the reactor.</strong> It is the glowing orange ball in a cage, in the furthest room. {questions && `It is locked inside a blue shell until you answer ${REACTOR_LOCK_ANSWERS} questions right (fly close and press Enter). `}Keep shooting it until it breaks (missiles hit hardest). Then an escape timer starts.
        </li>
        <li><strong>Race back to the exit</strong> before the timer runs out.</li>
      </ol>
      <p>If your shield runs out, your ship is rebuilt in the last room you were in and {Math.round(REBUILD_PENALTY_STEPS / STEPS_PER_SECOND)} seconds are added to your time. You never lose your keys.</p>
      <p>
        Your best time on each mine goes on your school’s board (names and avatars only). Finish a mine for the first time for {MINE_POINTS_FIRST} points, and beat your own best for {MINE_POINTS_BEST}{' '}
        point (once a day for each mine). Right answers earn no points, so there is no need to rush them.
      </p>
      <p>Feeling dizzy? Turn on Less motion in Settings, and slow down (in Easy, just let go of Go).</p>
    </div>
  );
}
