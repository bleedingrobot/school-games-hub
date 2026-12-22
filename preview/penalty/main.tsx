/**
 * Penalty Shootout with no sign-in: the shared rules run in this page and the pretend pupil is kept in this browser.
 *   PREVIEW=penalty npx vite --config vite.game-preview.config.ts
 * Two real browsers: `npm run duo:rooms` too, then open #/penalty?match=1 with ?seat=0 in one and ?seat=1 in the other
 * (`?seat=1&rooms=http://localhost:8788#/penalty?match=1` through the slow pipe). `?restart` starts a new pupil.
 */
import { createRoot } from 'react-dom/client';
import { matchInAddress } from '../../src/duo/useDuoMatch';
import { trialDuo } from '../../src/duo/trial';
import { PenaltyGame } from '../../src/games/penalty/PenaltyGame';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';

const params = new URLSearchParams(location.search);
const match = matchInAddress() ?? undefined;
const seat = params.get('seat') === '1' ? 1 : 0;
const trial = trialDuo('penalty', {
  storageKey: `penalty-preview-${seat}`, match, seat, ...(match ? { rooms: params.get('rooms') ?? 'http://localhost:8787' } : {}), setup: { mode: 'friend', ground: Number(params.get('ground')) || 0 },
});
if (params.has('restart') && !match) trial.restart();

// No router here, so leaving a match starts the page again.
window.addEventListener('hashchange', () => window.location.reload());

createRoot(document.getElementById('root') as HTMLElement).render(<SoundProvider><PenaltyGame backend={trial.backend} trial /></SoundProvider>);
