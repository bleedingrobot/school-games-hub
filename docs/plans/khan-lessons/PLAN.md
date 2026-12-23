# Khan Academy lessons on the maths ladder

James, 24 Dec 2026 (NZ): "Plan and complete a full integration", after looking at ten matched videos.

## What it does

- **Watch a lesson:** a ladder skill with a good Khan Academy video has a button that plays it inside our page. It is in Help me (just above the
  help cards), on "You are here" and every skill of the pupil's maths path, and on the teacher's Videos page.
- **Set as follow-up:** Teacher page, Maths, Videos. A teacher sets a skill's video for the class, a group or some pupils. It waits on the
  pupil's home page for two weeks or until it is watched. The teacher sees who watched, opened or hasn't opened it, and can take it back. "Who needs
  maths help" and a student's page link there with the pupil (and skill) ticked.
- **Credit:** Khan's name and note show under every video, on the Videos page and on the sign-in page.

Not possible: sending progress to or from Khan Academy. Its public connection for that closed in 2020.

## The videos

`shared/maths/lessons.ts` lists 157 skills and their videos (one or two each, best first). How each was picked:

1. Take the id from Khan's own page (khanacademy.org), never a YouTube search: "Khan Academy India" and other channels upload the same titles.
2. Read the transcript against the skill's questions. Leave out ones about American money or units, over 10 minutes, or only half on the skill.
3. Check it plays inside other sites and is on the "Khan Academy" channel. (Three on Khan's pages belonged to an unclear channel and were left out.)

**Checked again on 24 Dec 2026** (James asked for a careful review): transcripts read against the skills' real questions. Swapped for closer ones:
naming shapes, adding and taking away to 1000, metric units, time changes, adding across zero, brackets in algebra, putting a number in a letter. Taken off:
"what fraction of the group" and "time facts" (nothing on Khan answers them). Many videos teach the main idea of a skill, not every kind of question in it.

Titles are ours, in New Zealand words. `note` explains an American word the pupil will hear (PEMDAS, trapezoid, fourths).

No good video was found for te reo numbers, days and months, NZ coins, compass, scales, divisibility rules, times by 11 and some others: those
skills have no button. To add one, add a line to the list; the ladder tests check it.

`ladder.ts` is untouched, so nothing here moves a pupil on the ladder. Opening Help me already means that answer doesn't count.

## The player

`src/maths/LessonButton.tsx`. YouTube's no-cookies player in a sandboxed frame with no pop-ups and no way to leave our page. English captions
are on. When the video ends the frame is taken away, so YouTube's suggestions never show. "Watched" means 80% was really played; skipping ahead doesn't
count. If the player says nothing for 10 seconds, or says the video can't play, the pupil is told it may be blocked or taken down. The game's
sound waits while a lesson is open (`holdSound` in `src/lib/audio.ts`); the games that play a music file keep it at their quiet question level. The button is hidden while a question has a clock.

## Database

`lesson_videos`: one row for each pupil and skill a teacher set (set, opened, watched). Videos pupils open by themselves are not saved.
`my_home_page` carries the pupil's list, so the home page makes no extra request.

## With Pip ("Watch it")

One video button per question: where Pip has an animated lesson for a question it shows Pip's button and Khan's stays away. Whichever of the two merges
second makes that one line in `QuestionModal.tsx` choose. The maths path and the teacher's Videos page keep Khan's.

## Khan Academy's rules

Free, non-commercial use under CC BY-NC-SA, credit without suggesting they endorse us, and, because the site needs a sign-in, their note before
it: "Note: All Khan Academy content is available for free at www.khanacademy.org".

## To watch

The school's internet filter may block YouTube on pupils' devices. Try one on a school iPad.
