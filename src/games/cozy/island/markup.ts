/* The island's on-screen parts, adapted from Cozy Island's index.html (Juwen Lie, MIT). Every id and class starts with
   "ci-" so nothing clashes with the rest of the site (styles: ../island.css). Removed: the start card, the village and
   invite panels, the focus timer, desk mode and the season / time / weather / sound tool buttons. */
export const ISLAND_MARKUP = `
<svg class="ci-icon-sprite" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <symbol id="ci-i-fish" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12c2.6-3.4 6-5 9.5-5 2.3 0 4.2.9 5.6 2.4L21.5 7v10l-2.9-2.4C17.2 16.1 15.3 17 13 17c-3.5 0-6.9-1.6-9.5-5z"/><circle cx="8" cy="11" r=".9" fill="currentColor" stroke="none"/></symbol>
    <symbol id="ci-i-sprout" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-9"/><path d="M12 12C12 8.5 9.5 6 5 6c0 4 2.7 6 7 6z"/><path d="M12 10c0-3.6 2.5-6 7-6 0 4.2-2.8 6-7 6z"/><path d="M7.5 21h9"/></symbol>
    <symbol id="ci-i-cup" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h13v3a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8.5 3.5c-.8 1 .8 2 0 3.5"/><path d="M12.5 3.5c-.8 1 .8 2 0 3.5"/></symbol>
    <symbol id="ci-i-bird" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15c2.2 0 4.2-1.2 5.2-3.4C9.4 8.4 11.6 6.5 14.5 6.5c2 0 3.5 1.1 4.1 2.6L21.5 10l-2.7 1.1C18.4 15.3 15 18 10.5 18H4l2.6-2.2C5.3 15.7 4 15.5 3 15z"/><circle cx="15.5" cy="9.2" r=".85" fill="currentColor" stroke="none"/></symbol>
    <symbol id="ci-i-sunset" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17h18"/><path d="M7 17a5 5 0 0 1 10 0"/><path d="M12 6.5v2"/><path d="M5.8 9.8l1.4 1.4"/><path d="M18.2 9.8l-1.4 1.4"/><path d="M8 20.5h8"/></symbol>
    <symbol id="ci-i-flame" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c1 3.6 5 5.4 5 10a5 5 0 0 1-10 0c0-2.6 1.4-4.2 2.6-5.2.3 1.6 1 2.6 2 3.1-.1-3.1-1-5.4.4-7.9z"/></symbol>
    <symbol id="ci-i-book" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10.5 5 8 4.5 4 5v13c4-.5 6.5 0 8 1.5 1.5-1.5 4-2 8-1.5V5c-4-.5-6.5 0-8 1.5z"/><path d="M12 6.5v13"/></symbol>
    <symbol id="ci-i-back" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12h-14"/><path d="M11 6l-6 6 6 6"/></symbol>
    <symbol id="ci-i-chev-left" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6l-6 6 6 6"/></symbol>
    <symbol id="ci-i-chev-right" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 6l6 6-6 6"/></symbol>
    <symbol id="ci-i-chev-down" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></symbol>
    <symbol id="ci-i-island" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 16.5a7 7 0 0 1 14 0"/><path d="M2.5 19.5c1.6 0 1.6-1 3.2-1s1.6 1 3.2 1 1.6-1 3.2-1 1.6 1 3.2 1 1.6-1 3.2-1 1.6 1 3 1"/><circle cx="17.5" cy="6" r="2"/></symbol>
  </svg>
<div id="ci-app" class="ci-app"></div>

<div id="ci-explore" class="ci-panel">
  <div class="ci-explore-head">
    <h2><svg class="ci-ico ci-brand-mark" aria-hidden="true"><use href="#ci-i-island"/></svg>Cozy Island</h2>
    <span class="ci-head-hint ci-only-touch">Tap a glowing spot · drag to look</span>
    <button type="button" class="ci-ui-btn ci-explore-toggle" id="ci-explore-toggle" aria-expanded="true" aria-controls="ci-explore-body" aria-label="Hide menu"><span class="ci-toggle-text">Hide</span><svg class="ci-ico ci-toggle-arrow" aria-hidden="true"><use href="#ci-i-chev-down"/></svg></button>
  </div>
  <div id="ci-explore-body">
    <p class="ci-explore-sub ci-only-mouse">Click a glowing spot or press 1 to 6. Right-drag to look around.</p>
    <div id="ci-explore-list" role="group" aria-label="Activities"></div>
    <div class="ci-controls ci-small">
      <div class="ci-hint-line ci-only-touch">Tap a glowing spot · drag to look · pinch to zoom</div>
      <div class="ci-island-status" id="ci-island-status" aria-live="off"></div>
    </div>
  </div>
</div>
<div id="ci-activity-title" class="ci-panel" style="display:none"></div>
<nav id="ci-mode-rail" class="ci-panel" style="display:none" aria-label="Activities">
  <button type="button" class="ci-ui-btn ci-rail-btn ci-rail-back" id="ci-back-button" aria-label="Back to the island">
    <span class="ci-rail-icon" aria-hidden="true"><svg class="ci-ico" aria-hidden="true"><use href="#ci-i-back"/></svg></span><span class="ci-rail-label">Island</span><span class="ci-key">Esc</span>
  </button>
  <div id="ci-mode-list" role="group" aria-label="Switch activity"></div>
</nav>
<div id="ci-act-tools" class="ci-act-tools" style="display:none">
  <button type="button" class="ci-ui-btn ci-chip ci-act-back" id="ci-act-back" aria-label="Back to the island"><svg class="ci-ico" aria-hidden="true"><use href="#ci-i-back"/></svg><span class="ci-chip-text">Island</span></button>
  <button type="button" class="ci-ui-btn ci-chip" id="ci-act-prev" data-key="KeyQ" aria-label="Previous"><span class="ci-key">Q</span><svg class="ci-ico" aria-hidden="true"><use href="#ci-i-chev-left"/></svg><span class="ci-chip-text">Previous</span></button>
  <button type="button" class="ci-ui-btn ci-chip" id="ci-act-next" data-key="KeyE" aria-label="Next"><span class="ci-chip-text">Next</span><svg class="ci-ico ci-ico-after" aria-hidden="true"><use href="#ci-i-chev-right"/></svg><span class="ci-key">E</span></button>
  <button type="button" class="ci-ui-btn ci-chip" id="ci-act-journal" data-key="KeyJ" aria-label="Journal"><svg class="ci-ico" aria-hidden="true"><use href="#ci-i-book"/></svg><span class="ci-chip-text">Journal</span><span class="ci-key">J</span></button>
</div>
<div id="ci-toast" class="ci-panel" role="status" aria-live="polite"></div>
<div id="ci-tooltip" class="ci-panel" style="display:none"></div>

<div id="ci-hud-fishing" class="ci-panel ci-hud" style="display:none">
  <div class="ci-hud-title" id="ci-fish-hint"></div>
  <div class="ci-bars" id="ci-fish-bars" style="display:none">
    <div class="ci-bar"><div class="ci-fill ci-sage" id="ci-fish-progress"></div></div>
    <div class="ci-bar"><div class="ci-fill ci-warm" id="ci-fish-tension"></div></div>
  </div>
  <div class="ci-hud-sub" id="ci-fish-count"></div>
</div>
<div id="ci-fish-journal" class="ci-panel" style="display:none">
  <h2 id="ci-fish-journal-title">Fish journal</h2>
  <div id="ci-fish-journal-sub"></div>
  <div id="ci-fish-list"></div>
</div>

<div id="ci-hud-cooking" class="ci-panel ci-hud" style="display:none">
  <div class="ci-hud-title" id="ci-cook-title"></div>
  <div class="ci-hud-sub" id="ci-cook-sub"></div>
  <div class="ci-bars" id="ci-cook-bars" style="display:none">
    <div class="ci-bar ci-heat-bar"><div class="ci-heat-zone" id="ci-cook-zone"></div><div class="ci-heat-marker" id="ci-cook-marker"></div></div>
    <div class="ci-bar"><div class="ci-fill ci-sage" id="ci-cook-progress"></div></div>
  </div>
</div>
<div id="ci-cook-book" class="ci-panel" style="display:none">
  <h2 id="ci-cook-book-title">Cookbook</h2>
  <div id="ci-cook-list"></div>
</div>

<div id="ci-hud-garden" class="ci-panel ci-hud" style="display:none">
  <div class="ci-hud-title" id="ci-garden-seed"></div>
  <div class="ci-hud-sub" id="ci-garden-sub"></div>
  <div class="ci-hud-sub" id="ci-garden-thirsty"></div>
  <div class="ci-bars"><div class="ci-bar" style="display:none"><div class="ci-fill ci-sage" id="ci-garden-water"></div></div></div>
</div>

<div id="ci-hud-tea" style="display:none">
  <div id="ci-tea-panel" class="ci-panel ci-hud">
    <div class="ci-hud-title" id="ci-tea-title"></div>
    <div class="ci-hud-sub" id="ci-tea-sub"></div>
    <div class="ci-bars"><div class="ci-bar" style="display:none"><div class="ci-fill ci-warm" id="ci-tea-heat"></div></div></div>
  </div>
  <div id="ci-breath" style="display:none">
    <div id="ci-breath-ring"></div>
    <div id="ci-breath-circle"></div>
    <div id="ci-breath-text"><div id="ci-breath-label"></div><div id="ci-breath-count"></div></div>
    <div id="ci-breath-cycle"></div>
  </div>
</div>

<div id="ci-hud-birds" class="ci-panel ci-hud" style="display:none">
  <div class="ci-hud-title" id="ci-bird-hint"></div>
</div>
<div id="ci-bird-journal" class="ci-panel" style="display:none">
  <h2 id="ci-bird-journal-title">Bird journal</h2>
  <div id="ci-bird-list"></div>
</div>

<div id="ci-hud-viewpoint" class="ci-panel ci-hud" style="display:none">
  <div class="ci-hud-title" id="ci-view-title"></div>
  <div class="ci-hud-sub" id="ci-view-sub"></div>
  <div class="ci-bars"><div class="ci-bar"><div class="ci-fill ci-warm" id="ci-view-bar"></div></div></div>
</div>

<div id="ci-journal" class="ci-panel" style="display:none" role="region" aria-label="Island journal">
  <h2>Island journal</h2>
  <div id="ci-journal-rows"></div>
  <div class="ci-journal-foot">
    <button type="button" class="ci-close-btn" id="ci-journal-close">Close</button>
  </div>
  <p class="ci-credit">Made with Cozy Island by Juwen Lie (MIT)</p>
</div>

<div id="ci-flash"></div>
`;
