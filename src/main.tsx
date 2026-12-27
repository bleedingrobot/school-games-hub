import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './Root';
import { startErrorLog } from './lib/errorLog';
import { startAwayLog } from './data/pageAway';
import { startQuestionLog } from './data/questionLog';
import { startFreshLoad } from './freshLoad';
import { startQuietMusic } from './lib/quietMusic';
import './styles.css';

startErrorLog();
startQuietMusic();
startFreshLoad();
startQuestionLog();
startAwayLog();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
