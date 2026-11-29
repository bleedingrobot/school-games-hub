/**
 * Class Live's code switch (docs/CLASSLIVE-PLAN.md): while false, no teacher or pupil sees it. The server, tables and join
 * pop-up are live behind it; the test page is the preview (`PREVIEW=classlive npx vite --config vite.game-preview.config.ts`).
 */
export const CLASSLIVE_ON = true;
export const classliveOn = () => CLASSLIVE_ON;
