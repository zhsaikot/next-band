import { describe, expect, it } from 'vitest';
import {
  countWords,
  estimateObjectiveBand,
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
});
