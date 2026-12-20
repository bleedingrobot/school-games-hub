---
name: clans-battle-cry
description: Clans Battle Cry pace: one question per mine fight at every depth (James 26 Nov 2026, PR #903); monster fight keeps every round
metadata:
  type: project
  modified: 2026-11-26T06:28:27.506Z
---

James, 26 Nov 2026 NZ: Clans mine fights ask ONE Battle Cry question before round 1 at every depth; don't add more questions as depth rises. A right answer picks damage (x1.25) or heal (20% HP/round) for the whole fight. Season monster fight keeps a question every round (James chose this). LIVE via PR #903 (shared/clans/battleCry.ts `cryAskRounds`).

Same PR: strength added to Assassin and Martial Artist recommended (R) stats (CLASS_FOCUS in shared/clans/items.ts, display only), since all plain attack damage is strength/2 and dexterity only decides hit chance.

Superseded same day by PR #906 (LIVE): each class now has one ★ Main stat (`CLASS_MAIN`) and 1-2 "Also good" (`CLASS_ALSO`), James asked for primary/secondary so not too many are marked. Main: strength for Barbarian, Warrior, Martial Artist, Assassin, Pirate, Samurai; armour Knight; SP Healer (heals grow with level, not wisdom); wisdom Sorcerer/Necromancer/Wizard. Charisma no longer marked (quests only). Badge: src/games/clans/RecBadge.tsx.
