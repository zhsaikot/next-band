# Vocabulary Studio
- Retains the original 40 stable vocabulary IDs. All first-time learners get all 40 due; existing learner intervals, due dates and local account IDs are preserved. Static meanings and examples refresh from the catalog.
- Each word has part of speech, a UK IPA guide, Bangla meaning, English definition, an original English sentence, its Bangla translation and a collocation with a Bangla gloss.
- The eight MP3 sprites contain 80 AI-narrated clips. Word and example audio plays through Web Audio from a full cached asset rather than a range request. Audio is generated offline using the British Piper cori medium voice; attribution in public/vocabulary/CREDITS.txt. No API credential, service subscription or learner information required.
- Study words mode leads through due cards; reveal/hide supports recall. Again/Good/Easy show actual next interval (1/3/7/14 days). Early revision is permitted without creating duplicate activity or extending the next due date.
- Quick quiz is a 5-word, due-first randomized recognition exercise with feedback; correct/incorrect due cards schedule Good/Again respectively. Quiz-only revisions of scheduled cards do not modify their history. Quiz scores are session feedback, not IELTS band estimates.
- Today's word goal is five or the smaller available due queue. A due review is logged once; the existing estimated one-minute vocabulary activity is retained. The adaptive warm-up completes on reaching the goal or exhausting the due queue; no due vocabulary and no other due review means no warm-up assigned.
- Word bank can search by English word, meaning, topic and collocation, filter by topic or due status, and open any card for study.
- JSON export remains an archive, not a restore function; settings copy is explicit. Supabase is still not configured.

> Superseded by [Vocabulary Studio 2.0](VOCABULARY-DICTIONARY-V2.md). Daily 5 now counts new study cards, not due reviews.
