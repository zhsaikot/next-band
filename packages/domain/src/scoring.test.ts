import { describe, expect, it } from 'vitest';
import {
  buildDailyPlan,
  computeDhakaStreak,
  computeLifetimeMinutes,
  countWords,
  daysUntilDhakaDate,
  estimateObjectiveBand,
  getDhakaDateKey,
  getRecentDhakaDateKeys,
  gradeQuestion,
  isWithinWordLimit,
  nextSrsInterval,
} from './index.ts';

describe('@nextband/domain scoring & SRS', () => {
  it('normalizes case, punctuation and extra spaces for short answers', () => {
    const result = gradeQuestion(
      {
        id: 'q1',
        position: 1,
        type: 'short_answer',
        prompt: 'What cools pavements?',
        instruction: 'NO MORE THAN TWO WORDS',
        maxWords: 2,
        difficulty: 'standard',
        tags: ['completion'],
      },
      {
        questionId: 'q1',
        acceptedAnswers: ['reflective coatings'],
        evidenceParagraph: 'B',
        evidenceQuote: 'Reflective coatings lowered roof surface heat.',
        rationaleEn: 'Direct match.',
        rationaleBn: 'সরাসরি মিল রয়েছে।',
        suggestedErrorTag: 'spelling_or_number',
      },
      '  Reflective   Coatings. ',
    );

    expect(result.isCorrect).toBe(true);
    expect(result.isSkipped).toBe(false);
  });

  it('flags word limit violations explicitly instead of marking correct', () => {
    expect(countWords('one two three')).toBe(3);
    expect(isWithinWordLimit('one two three', 2)).toBe(false);

    const result = gradeQuestion(
      {
        id: 'q2',
        position: 2,
        type: 'short_answer',
        prompt: 'Name the feature.',
        instruction: 'NO MORE THAN TWO WORDS',
        maxWords: 2,
        difficulty: 'standard',
        tags: ['completion'],
      },
      {
        questionId: 'q2',
        acceptedAnswers: ['shaded corridors'],
        evidenceParagraph: 'C',
        evidenceQuote: 'Shaded corridors reduce heat.',
        rationaleEn: 'Limit 2 words.',
        rationaleBn: 'সর্বোচ্চ ২ শব্দ।',
        suggestedErrorTag: 'spelling_or_number',
      },
      'wide shaded corridors',
    );

    expect(result.isCorrect).toBe(false);
    expect(result.errorTag).toBe('word_limit');
  });

  it('never fabricates a band score for short practice sets', () => {
    expect(estimateObjectiveBand(5, 5, 'practice', 'academic', 'reading')).toBeNull();
    expect(estimateObjectiveBand(30, 40, 'strict_mock', 'academic', 'reading')).toBe(7.0);
    expect(estimateObjectiveBand(30, 40, 'strict_mock', 'general_training', 'reading')).toBe(6.0);
  });

  it('progresses and resets SRS intervals properly', () => {
    expect(nextSrsInterval(1, 'good')).toBe(3);
    expect(nextSrsInterval(3, 'good')).toBe(7);
    expect(nextSrsInterval(7, 'again')).toBe(1);
    expect(nextSrsInterval(1, 'easy')).toBe(7);
  });

  it('computes calendar date keys accurately in Asia/Dhaka (UTC+6)', () => {
    // 2026-12-28T17:59:59Z is 2026-12-28 23:59:59 in Dhaka
    expect(getDhakaDateKey(new Date('2026-12-28T17:59:59Z'))).toBe('2026-12-28');
    // 2026-12-28T18:00:00Z is 2026-12-29 00:00:00 in Dhaka (next day!)
    expect(getDhakaDateKey(new Date('2026-12-28T18:00:00Z'))).toBe('2026-12-29');

    const recent = getRecentDhakaDateKeys(3, new Date('2026-12-29T06:00:00Z'));
    expect(recent).toEqual(['2026-12-27', '2026-12-28', '2026-12-29']);
  });

  it('resets daily task completion when completedTaskIdsToday is empty on a new day', () => {
    const freshPlan = buildDailyPlan({
      dailyMinutes: 30,
      dueReviewCount: 2,
      completedTaskIdsToday: [],
    });
    expect(freshPlan.every((t) => !t.completed)).toBe(true);
    expect(freshPlan.find((t) => t.id === 'task-review')?.route).toBe('/review');

    const partialPlan = buildDailyPlan({
      dailyMinutes: 30,
      dueReviewCount: 0,
      completedTaskIdsToday: ['task-lesson'],
    });
    expect(partialPlan.find((t) => t.id === 'task-lesson')?.completed).toBe(true);
    expect(partialPlan.find((t) => t.id === 'task-practice')?.completed).toBe(false);
    expect(partialPlan.find((t) => t.id === 'task-review')?.route).toBe('/review?tab=vocab');
  });

  it('computes honest consecutive Asia/Dhaka streaks and lifetime minutes', () => {
    const now = new Date('2026-12-29T06:00:00Z'); // 2026-12-29 12:00 in Dhaka
    expect(computeDhakaStreak({}, now)).toBe(0);
    expect(computeLifetimeMinutes({})).toBe(0);

    const logs = {
      '2026-12-26': { minutes: 15 },
      '2026-12-27': { minutes: 20 },
      '2026-12-28': { minutes: 10 },
      '2026-12-29': { minutes: 5 },
    };
    expect(computeDhakaStreak(logs, now)).toBe(4);
    expect(computeLifetimeMinutes(logs)).toBe(50);

    // Gap on Dec 28 breaks streak to 1 (today only)
    const gapped = {
      '2026-12-27': { minutes: 20 },
      '2026-12-29': { minutes: 5 },
    };
    expect(computeDhakaStreak(gapped, now)).toBe(1);
    expect(computeLifetimeMinutes(gapped)).toBe(25);
  });

  it('calculates Asia/Dhaka exam date countdown accurately', () => {
    const now = new Date('2026-12-29T06:00:00Z'); // 2026-12-29 Dhaka
    expect(daysUntilDhakaDate(null, now)).toBeNull();
    expect(daysUntilDhakaDate('2026-12-29', now)).toBe(0);
    expect(daysUntilDhakaDate('2027-01-08', now)).toBe(10);
    expect(daysUntilDhakaDate('2026-12-20', now)).toBe(-9);
  });
});
