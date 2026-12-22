<!-- Template for docs/<ID>-PLAN.md. Sections follow docs/game-guide/1-design.md and 2-steps-and-progress.md; compare
     with docs/LIZARD-PLAN.md (junior) or docs/TOON-FLAP-PLAN.md (older). Delete these comments. -->
# <Game name>: plan

**Status: <what is built, what is live, which PR merged it>.** (Update this line after every merge.)

## The short version
<5 to 8 bullets: what pupils do, where the maths is, what makes it fun, what the teacher sees.>

## Decisions (James's choices on question cards, and my recommendations)
| Question | Recommendation | James chose |
|---|---|---|

## Design (docs/game-guide/1-design.md)
1. **Big goal:**
2. **Season game?**
3. **Play a day** (allowance / one new level a day / no limit; unlimited turns):
4. **Progress bars:**
5. **Achievements:**

   | Name | For (pupil words) | Measure | Number | Who gets it | Kept at New Season |
   |---|---|---|---|---|---|

6. **Home card scene and prompt:**
7. **Guide for new players:** walk-through table, guided first go, next-step line, tips.

   | Moment | What the game does | Why a child gets stuck | Fix |
   |---|---|---|---|

8. **Learning design** (LEARNING-DESIGN.md section 6): the maths is the move; model and help ladder; help that follows results; pacing; progression; mistakes table; evidence.

   | Mistake | Its choice | "Why" line | What the picture does |
   |---|---|---|---|

Also: lesson fit, who plays with whom, what the teacher needs, rewards and coins.

## Steps and the Progress tab (docs/game-guide/2-steps-and-progress.md)
| Step | Name | Moves up when |
|---|---|---|
What is saved per round and on the progress row; Foundational entry or `progressColumns`.

## Server, data and cost
Function `<id>`; tables; migration number `<number>`; requests per class per lesson.

## Class quests

| Quest | Rule | Amount | Counted from |
|---|---|---|---|
| **<Name> Day** (`<id>-daily`) | days | <n goes>, 5 of 7 days | `<id>_saves.finishes` going up |
| **<Name> Week** (`<id>-total`) | total | <n goes> this week | same |

## Stages
| Stage | What | Live? |
|---|---|---|

## Stage <X> results
Built · decisions made · tests · not tested yet · go-live list.

## Went live
What was applied, deployed and checked, and when. Next prompt on the Games Hub Prompts board.
