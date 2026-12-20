---
name: training-excused
description: per-pupil "No Training" tick (excused from Training before games) on Students tab, LIVE 30 Nov 2026 NZ (PR #1046); who is excused
metadata:
  type: project
  modified: 2026-11-30T01:26:19.708Z
---

James, 30 Nov 2026 NZ: "I need a group of kids who don't have to do training". Built a per-pupil switch (not a group): "No Training" tick under each pupil's Year on the teacher Students tab. Table `training_excused`, `teacher_set_training_excused(student, excused)`, `my_training_lock()` returns on:false for them. Migration 20261130141317. Pupils can still open Training themselves.

Excused 30 Nov 2026: a pupil (class Starter) and a pupil (class Riley).

Related: [[training-on-ladder]], [[facts-check]].
