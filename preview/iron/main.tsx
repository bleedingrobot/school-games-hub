/**
 * The Iron Thunder preview (Stage 2, docs/IRON-PLAN.md): the car engine on Test Yard with no sign-in and no server. Pick
 * a car, race 7 computer cars over 3 laps; at the finish the race is replayed from the seed and your keys, as the server
 * will in Stage 3. ?auto=1 lets a computer driver steer your car. Run it: npx vite --config vite.iron-preview.config.ts
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { IronGame } from '../../src/games/iron/IronGame';
import { SoundProvider } from '../../src/sound';
import '../../src/styles.css';

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <SoundProvider>
      <IronGame
        trial
        autoDrive={new URLSearchParams(location.search).get('auto') === '1'}
        extra={<p>Preview of the engine (Stage 2): nothing is saved. Weapons, crates and maths come next; the paintings, music and the four real tracks after that.</p>}
      />
    </SoundProvider>
  </StrictMode>,
);
