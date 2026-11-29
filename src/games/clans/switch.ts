/**
 * Is Clan Quest on the dashboard? The card still hides itself while the teacher's switch (the Clan Quest panel on the
 * teacher page) is off, and the database starts with that switch off. Turn this off to remove the card completely.
 * Needs the clans migrations applied and the `clans` function deployed first (docs/CLANS-PLAN.md).
 */
export const CLAN_QUEST_ON = true;
