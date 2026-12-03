/**
 * The Potion Shop preview: the whole game with no sign-in. The rules are the shared server rules, run by the trial backend
 * in this page, and the pretend pupil's shop is kept in this browser.
 * Run it: PREVIEW=potion npx vite --config vite.game-preview.config.ts
 */
import { StrictMode } from 'react';
import { RARE_BUBBLES } from '../../shared/potion/config';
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
            <button type="button" onClick={() => { trial.tools.crazy(); h.reload(); }}>Crazy bubble</button>
            <label>Rare bubble <select onChange={(e) => { if (e.target.value) { trial.tools.rare(Number(e.target.value)); h.reload(); } e.target.value = ''; }} defaultValue="">
              <option value="">pick…</option>
              {RARE_BUBBLES.map((b, i) => <option key={b.id} value={i}>{b.name}</option>)}
            </select></label>
            <button type="button" onClick={() => { trial.tools.restart(); h.reload(); }}>Start again as a new pupil</button>
          </details>
        )}
      />
    </SoundProvider>
  </StrictMode>,
);
