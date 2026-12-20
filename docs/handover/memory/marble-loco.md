---
name: marble-loco
description: Marble Rush upgrade from Marble Loco (MIT), L.1-L.5 ALL merged 18 Dec 2026 NZ; tiles, courses, trophy, art
---
18 Dec 2026 NZ: James asked if Ball Fall + Marble Loco could improve Marble Rush; picked "All 5 stages".
- Marble Loco (johnwlockwood/marble-loco, MIT, no asset files) = source; Ball Fall (ohnotnow) copies Marble Madness: nothing taken.
- Plan: docs/plans/marble-loco/PLAN.md. Credit: src/games/marble/CREDITS.md.
- L.1 glass marble shader, sky dome, sparks, adaptive render scale: PR #1437. L.2 tilt to steer (Steer: Stick/Tilt + Level, touch, 1 player): PR #1438 (untested on a real iPad; flip signs in tiltToPush if wrong).
- L.3-L.5 PR #1439: new tile letters x (crumble), R L U V (boost), p (brake), l/d (moving platform lanes), r (turning bridge, plus shape), y (sweeper; 64-entry cos/sin table, no Math.sin). Courses Harbour Cranes + Steampunk Works (scripts/marble-loco-courses.py -> shared/marble/locoCourses.ts). Migration 20261218220807_marble_machines.sql: gold times (courses.test reads THIS file now), achievements Machine rider/Both machines, Machine Master trophy (gold on both), cup wording "8 courses".
- Art painted via RC on JamesGaming (James's gaming PC) (C:\Users\Giant\Games Hub), config docs/marble-machines-art/config.json. RC pushed files to the thread branch (folder tools are blocked while RC runs; stop RC to get them back).
- Marble test budget is full (8): new marble tests must replace old ones.
