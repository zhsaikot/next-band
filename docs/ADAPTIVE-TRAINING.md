# NextBand: Adaptive Training, Phase 1
This phase keeps GitHub Pages/local-first PWA and does not require an API key or a paid service.

## Bank
- 9 Reading drill sets, 45 questions (5 Academic, 4 GT)
- 8 Listening drill sets, 40 questions (shared tracks; 4 new AI-narrated tracks)
- 6 **independent mini mocks**, 10 questions each (2 Academic Reading, 2 GT Reading, 2 shared Listening); reserved stimuli never appear in ordinary practice
- 20 lessons (one original short retrieval quiz or more), 40 vocabulary cards, 17 writing tasks, 12 Speaking topic sets (Parts 1–3)
- 145 total objective items. A track sees 4 mini mocks, not 6; the four Reading mini mocks are split by track.
- Audio is synthetic training material; models/datasets credited in public/listening/CREDITS.txt. All 10 MP3s are cached by the scoped PWA. Authoring script uses local Piper and ffmpeg.

## Progress design
- A content-family ID remains the same when editing punctuation or revising a minor question. Version and original prompt/passage snapshot are stored on each result. Do not replace a material family with a new ID merely to mark it fresh.
- Opening the material marks it seen before submission. Separate unfinished reading drafts remain available. A revisited Listening assessment is a seen attempt even if a previous recording was abandoned.
- First completed results and revision attempts are separate. Retakes cannot replace first-attempt accuracy. Historical legacy attempts without a version retain their stored score/evidence but are not independently verified first-look results.
- New daily recommendations respect Academic/GT track, exam date, time budget, target band, unseen material, and recent first-attempt error profiles. New material runs out explicitly; the app offers revision.
- Writing and Speaking use self-review only; no fake AI scores. The recording lives temporarily in the current app session; navigating away releases the mic and object URL.
- Existing localStorage schema is migrated additively; study history and vocabulary review schedule retained.

## Verification
Run `npm test`, all three workspace typechecks, and the Vite build with the GitHub Pages base. Browser acceptance covers opened/abandoned sets, parallel drafts, retake exclusion, mini-mock separation, offline MP3 decoding, interruption recovery, actual question prompts in Mistake Notebook, writing draft persistence, speaking topic progression, and 320/390/1440 widths.

## Next phase (not included)
A proper 10-form full mock bank requires at least 800 objective items before separate Academic+GT reading variants, new Writing/Speaking material, independent question/audio review, full-length pacing, robust time/session restoration, accessibility QA and scoring calibration. Do not describe 10-question mini mocks as full IELTS simulations. A genuine diagnostic should have more items per skill; examiner-aligned AI feedback needs a consented backend and validation. Add content in reviewed batches with stable IDs and an explicit assessment-only flag.
