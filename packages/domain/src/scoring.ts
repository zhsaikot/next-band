import type {
  AnswerKeyEntry,
  AttemptResult,
  GradedItem,
  PracticeSet,
  PublicQuestion,
} from './types.ts';

export function normalizeObjectiveAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[.,;:'"!?]+$/g, '');
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function isWithinWordLimit(answer: string, maxWords?: number): boolean {
  if (!maxWords) return true;
  return countWords(answer) <= maxWords;
}

export function gradeQuestion(
  question: PublicQuestion,
  key: AnswerKeyEntry,
  rawUserAnswer: string,
): GradedItem {
  const trimmed = rawUserAnswer.trim();
  const isSkipped = trimmed.length === 0;
  const normalizedUser = normalizeObjectiveAnswer(trimmed);
  const withinLimit = isWithinWordLimit(trimmed, question.maxWords);

  let isCorrect = false;
  if (!isSkipped && withinLimit) {
    isCorrect = key.acceptedAnswers.some(
      (accepted) => normalizeObjectiveAnswer(accepted) === normalizedUser,
    );
  }

  return {
    questionId: question.id,
    position: question.position,
    userAnswer: trimmed,
    isCorrect,
    isSkipped,
    acceptedAnswers: key.acceptedAnswers,
    evidenceParagraph: key.evidenceParagraph,
    evidenceQuote: key.evidenceQuote,
    rationaleEn: key.rationaleEn,
    rationaleBn: key.rationaleBn,
    distractorNoteBn: key.distractorNoteBn,
    errorTag: isCorrect
      ? undefined
      : !withinLimit && !isSkipped
        ? 'word_limit'
        : key.suggestedErrorTag,
  };
}

/**
 * Only returns an indicative band for complete 40-question objective mock sets.
 * Short practice sets return null so we never fabricate a band score.
 */
export function estimateObjectiveBand(
  rawScore: number,
  totalQuestions: number,
  mode: 'practice' | 'strict_mock',
  track: 'academic' | 'general_training',
  skill: 'listening' | 'reading' | 'writing' | 'speaking',
): number | null {
  if (mode !== 'strict_mock' || totalQuestions !== 40) return null;
  if (skill !== 'listening' && skill !== 'reading') return null;

  // Indicative published-average bands (official versions vary slightly)
  if (skill === 'reading' && track === 'general_training') {
    if (rawScore >= 39) return 8.5;
    if (rawScore >= 37) return 8.0;
    if (rawScore >= 34) return 7.0;
    if (rawScore >= 30) return 6.0;
    if (rawScore >= 23) return 5.0;
    return 4.0;
  }

  if (rawScore >= 39) return 9.0;
  if (rawScore >= 37) return 8.5;
  if (rawScore >= 35) return 8.0;
  if (rawScore >= 30) return 7.0;
  if (rawScore >= 23) return 6.0;
  if (rawScore >= 16) return 5.0;
  return 4.0;
}

export function gradeAttempt(
  set: PracticeSet,
  responses: Record<string, string>,
  elapsedSeconds: number,
  attemptId: string,
): AttemptResult {
  const keyMap = new Map(set.answerKeys.map((k) => [k.questionId, k]));

  const items: GradedItem[] = set.questions.map((question) => {
    const key = keyMap.get(question.id);
    if (!key) {
      throw new Error(`Missing answer key for question ${question.id}`);
    }
    return gradeQuestion(question, key, responses[question.id] ?? '');
  });

  const rawScore = items.filter((item) => item.isCorrect).length;
  const totalQuestions = items.length;
  const accuracyPercent =
    totalQuestions === 0 ? 0 : Math.round((rawScore / totalQuestions) * 100);

  return {
    attemptId,
    setId: set.id,
    setTitle: set.title,
    contentFamilyId: set.id,
    setVersion: set.version,
    questionPrompts: Object.fromEntries(set.questions.map(q=>[q.id,q.prompt])),
    passageSnapshot: set.passage,
    skill: set.skill,
    track: set.track,
    mode: set.mode,
    submittedAt: new Date().toISOString(),
    elapsedSeconds,
    rawScore,
    totalQuestions,
    accuracyPercent,
    estimatedBand: estimateObjectiveBand(
      rawScore,
      totalQuestions,
      set.mode,
      set.track,
      set.skill,
    ),
    items,
  };
}
