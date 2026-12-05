/**
 * The Potion Shop preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial backend
 * in this page, and the pretend pupil's shop is kept in this browser.
 * Run it: PREVIEW=potion npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { ALL_BUBBLES, GAME_BUBBLES } from '../../shared/potion/config';
import { createRoot } from 'react-dom/client';
import { SoundProvider } from '../../src/sound';
import { PotionGame } from '../../src/games/potion/PotionGame';
import { trialBackend } from '../../src/games/potion/trial';
import '../../src/styles.css';
import './preview.css';

const trial = trialBackend({ storageKey: 'potion-preview' });

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <PotionGame
        backend={trial.backend}
        trial
        extra={(h) => (
          <details className="psp-tools">
            <summary>Preview tools</summary>
            <p>Only in this preview. Nothing is saved to the school.</p>
            <button type="button" onClick={() => { trial.tools.addCoins(1e4); h.reload(); }}>+10,000 coins</button>
            <button type="button" onClick={() => { trial.tools.addCoins(1e8); h.reload(); }}>+100 million coins</button>
            <button type="button" onClick={() => { trial.tools.addStones(500); h.reload(); }}>+500 moonstones</button>
            <button type="button" onClick={() => { trial.tools.special('crazy'); h.reload(); }}>Crazy bubble</button>
            <button type="button" onClick={() => { trial.tools.special('lucky'); h.reload(); }}>Lucky bubble</button>
            <button type="button" onClick={() => { trial.tools.special('rush'); h.reload(); }}>Rush bubble</button>
            <button type="button" onClick={() => { trial.tools.special('fast'); h.reload(); }}>Fast fingers bubble</button>
            {GAME_BUBBLES.map((g) => <button key={g.id} type="button" onClick={() => { trial.tools.special(g.id); h.reload(); }}>{g.emoji} {g.name}</button>)}
            <button type="button" onClick={() => { trial.tools.streak(); h.reload(); }}>Streak of 4</button>
            <label>Rare bubble <select onChange={(e) => { if (e.target.value) { const [t, sh] = e.target.value.split(':'); trial.tools.rare(Number(t), sh === 's'); h.reload(); } e.target.value = ''; }} defaultValue="">
              <option value="">pick…</option>
              {ALL_BUBBLES.map((b, i) => <option key={b.id} value={i}>{b.name}</option>)}
              {ALL_BUBBLES.map((b, i) => <option key={`${b.id}-s`} value={`${i}:s`}>Shiny {b.name}</option>)}
            </select></label>
            <button type="button" onClick={() => { trial.tools.restart(); h.reload(); }}>Start again as a new pupil</button>
          </details>
        )}
      />
    </SoundProvider>
  </StrictMode>,
);
