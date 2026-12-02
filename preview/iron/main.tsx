/**
 * The Iron Thunder preview (docs/IRON-PLAN.md): the whole game with no sign-in. The real `iron` server handler runs in
 * this page on a pretend database (src/games/iron/pretend.ts), so it asks and marks every crate's question, replays every
 * finish and counts the 8 races a day exactly as live, and never talks to the school's server.
 * Run it: npx vite --config vite.iron-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CUPS, cupById } from '../../shared/iron/cups';
import { IronGame } from '../../src/games/iron/IronGame';
import { pretendIron } from '../../src/games/iron/pretend';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';

const params = new URLSearchParams(location.search);
// ?races=7: that many of today's 8 races already used. ?unlimited=1: Unlimited today. ?slow=1: a slow network (answers
// take 2 s, so crates give plain rolls). ?auto=1: a computer driver steers your car.
// ?cups=scrap:3,dust:1: cups already won (1 Bronze, 2 Silver, 3 Gold; ?cups=all = the Iron Crown). ?guide=1: start with
// Chief's guided first go (otherwise the preview counts it as seen).
const today = Math.max(0, Math.floor(Number(params.get('races')) || 0));
const cupsParam = params.get('cups') ?? '';
const cups: Record<string, number> = cupsParam === 'all'
  ? Object.fromEntries(CUPS.map((c) => [c.id, 3]))
  : Object.fromEntries(cupsParam.split(',').map((x) => x.split(':')).filter(([id, n]) => cupById(id) && Number(n) >= 1 && Number(n) <= 3).map(([id, n]) => [id, Number(n)]));
// Each tab is its own pretend pupil, and live races are kept where every tab of this page can see them, so two tabs can
// race each other (the opener's tab runs the race's room; see src/games/iron/liveLink.ts).
let me = '';
try {
  me = sessionStorage.getItem('iron-preview-me') ?? '';
  if (!me) sessionStorage.setItem('iron-preview-me', (me = `tab${Math.floor(Math.random() * 1000)}`));
} catch {
  me = `tab${Math.floor(Math.random() * 1000)}`;
}
const LIVES = 'iron-preview-lives';
const backend = pretendIron({
  today, coins: Math.max(0, Math.floor(Number(params.get('coins')) || 0)), unlimited: params.get('unlimited') === '1', delayMs: params.get('slow') === '1' ? 2000 : 0, cups, guide: params.get('guide') !== '1',
  player: me,
  liveStore: {
    read: () => {
      try {
        return JSON.parse(localStorage.getItem(LIVES) ?? '[]') as unknown;
      } catch {
        return [];
      }
    },
    write: (lives) => {
      try {
        localStorage.setItem(LIVES, JSON.stringify(lives));
      } catch {
        /* not kept */
      }
    },
  },
});

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <IronGame
        backend={backend}
        trial
        autoDrive={params.get('auto') === '1'}
        extra={<p>Preview only: nothing is saved to the school. Live races: open the preview in a second tab, start a live race in one and join with its code in the other. Add ?races=7 to start with one race left today, ?unlimited=1 for Unlimited today, ?slow=1 for a slow network, ?auto=1 to watch a computer drive your car, ?cups=scrap:1 (or ?cups=all) for cups already won, ?guide=1 for Chief's guided first go. The maths uses a pretend focus (7 times table, fractions, decimals).</p>}
      />
    </SoundProvider>
  </StrictMode>,
);
