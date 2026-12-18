# Bolt Brawlers combat feel plan (18 Dec 2026)

James: "the combat in bolt brawlers is still very lame, carefully plan a proper fix, how does stuff like the original street fighter etc do it?"

## What classic 2D fighters do (genre techniques, nothing copied)

1. **Frame data.** Every attack has startup (wind-up), active (can hit) and recovery (open to a counter) frames.
2. **Hitboxes and hurtboxes.** Only the striking limb hits, only the body is hit.
3. **Pose frames.** Each move is a few hand-drawn key poses (wind-up, strike, recover) that snap from one to the next. They are not one picture slid around. The strike pose is held, and that hold is what makes a hit read.
4. **Hit stop.** Both fighters freeze for a few frames on contact (longer for heavier hits), and the one hit shakes. This is the single biggest "punchy" effect.
5. **Hit stun, block stun, push back.** A hit robot can't act for a while and slides back. Blocked hits push both apart.
6. **Knockdowns.** Sweeps, uppercuts and big combo enders knock the robot down. It lies down safely, then gets up. This gives a breather and a big moment.
7. **Combos and cancels.** A light hit can chain into a heavier one or a special. Combo damage scales down.
8. **Counter hits.** Hitting a robot during its wind-up does extra stun with a "COUNTER!" flash.
9. **Readable telegraphs.** Big attacks have a clear wind-up pose so players can react and block.
10. **Spacing ("footsies").** Good AI hovers just outside reach, steps in to attack and steps back out. It does not stand on top of you.
11. **Feedback stack.** Hit sparks sized by strength, screen shake on heavy hits, a distinct sound for light, heavy, block and knockdown hits, and a flash.

## Where Bolt Brawlers stands

The engine (shared/brawl/engine.ts, moves.ts) already has frame data, hitboxes and hurtboxes, hit stop, hit stun, block stun, push back, combo scaling, cancels and launchers. What is missing is mostly what the player sees and feels:

- Each robot is one picture that slides and tilts. Arms and legs never strike, so a punch doesn't look like a punch.
- The robot that gets hit doesn't shake during hit stop, and there's no real recoil pose.
- There are no knockdowns and no counter hits.
- Rivals stand on top of you. On easy rivals, attacks come out too fast for kids to see.

## The fix (stages, all to live)

- **C1 Pose frames.** For each robot (hero + 12 rivals), 12 painted side-view poses, painted as 3 sprite sheets of 4 (docs/brawl-poses-art) and sliced by scripts/brawl-poses.py into src/games/brawl/art/paint/poses/<robot>/<pose>.webp. Poses: guard, punch, kick, hit, crouch, sweep, jump, flykick, block, throw, down, win. The renderer picks the pose from the move's frame data: guard with a lean-back wind-up during startup, the strike pose during active (held through hit stop), and back to guard through recovery. Uppercut = punch pose rising; spin kick = kick pose spinning. The hero's orange is recoloured to the pupil's paint. The whole portrait remains the fallback.
- **C2 Hit feel.** The hit robot shakes during hit stop. Hit sparks and screen shake are sized by hit weight. Light, heavy, block and knockdown hits each get their own sound. The attacker's strike pose holds a beat.
- **C3 Knockdowns and counter hits (engine).** Sweeps, uppercuts, the Super and the 3rd+ hit of a combo when it's a kick knock down: the robot falls, lies for 40 steps (can't be hit), then gets up. A hit during the other robot's startup is a COUNTER (1.5x hit stun, bigger spark, banner). Deterministic, so the server replay still matches.
- **C4 Rival spacing and telegraphs.** Rivals hover just outside reach, step in to attack, then step back. League 1 rivals get +6 steps of wind-up and league 2 get +3, so kids can see attacks coming. They don't attack a robot that's knocked down.
- **C5 Check and ship.** The brawl sim (npm run brawl:sim) for balance, the brawl tests, fights checked at laptop and iPad sizes, then merge and check the publish run.

Fights that started before the deploy and finish after it may fail to replay. That is a few fights at most, and the next fight is fine.

## Status (18 Dec 2026)

All of C1 to C5 are built. 144 of 156 poses are painted. Sheets of 4 kept coming out with 3 robots, so the missing poses were painted one per picture. The painter can't do kicks, sweeps, jumps, lying down or crossed-arm blocks for a few robots. For those, `STAND_IN` in sprites.ts uses the nearest pose and tilts it (for example a tipped-over hit pose for "down"). The raw sheets stay in the gaming PC inbox (~/dragon-art-inbox/brawl-poses) and are not in the repo. To re-slice, put them back in docs/brawl-poses-art/raw/ and run scripts/brawl-poses.py.
