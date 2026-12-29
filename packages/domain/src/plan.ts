import type { ReviewItem, StudyTask } from './types.ts';

const SRS_STEPS_DAYS = [1, 3, 7, 14];

/**
 * Returns the calendar date key (YYYY-MM-DD) in Asia/Dhaka timezone (UTC+6).
 * Used to reset daily study minutes and daily task completion accurately
 * while preserving lifetime history.
 */
export function getDhakaDateKey(date: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date);
}

/**
 * Returns the last N calendar date keys ending today in Asia/Dhaka timezone.
 */
export function getRecentDhakaDateKeys(days: number, now: Date = new Date()): string[] {
  const keys: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86_400_000);
    keys.push(getDhakaDateKey(d));
  }
  return keys;
}

export function nextSrsInterval(
  currentIntervalDays: number,
  outcome: 'again' | 'good' | 'easy',
): number {
  if (outcome === 'again') return 1;
  const currentIndex = SRS_STEPS_DAYS.findIndex((step) => step >= currentIntervalDays);
  if (outcome === 'easy') {
    const nextIdx = Math.min(
      SRS_STEPS_DAYS.length - 1,
      (currentIndex === -1 ? 0 : currentIndex) + 2,
    );
    return SRS_STEPS_DAYS[nextIdx];
  }
  const nextIdx = Math.min(
    SRS_STEPS_DAYS.length - 1,
    (currentIndex === -1 ? 0 : currentIndex) + 1,
  );
  return SRS_STEPS_DAYS[nextIdx];
}

export function addDaysIso(days: number, from: Date = new Date()): string {
  const next = new Date(from);
  next.setDate(next.getDate() + days);
  return next.toISOString();
}

export function buildDailyPlan(params: {
  dailyMinutes: 15 | 30 | 45 | 60;
  dueReviewCount: number;
  completedTaskIdsToday: string[];
}): StudyTask[] {
  const { dailyMinutes, dueReviewCount, completedTaskIdsToday } = params;
  const doneSet = new Set(completedTaskIdsToday);
  const scale = dailyMinutes === 15 ? 0.5 : dailyMinutes === 45 ? 1.5 : dailyMinutes === 60 ? 2 : 1;
  const mins = (base: number) => Math.max(3, Math.round(base * scale));

  return [
    {
      id: 'task-review',
      labelEn:
        dueReviewCount > 0
          ? `Review ${dueReviewCount} due mistake${dueReviewCount > 1 ? 's' : ''}`
          : 'Vocabulary warm-up (SRS)',
      labelBn:
        dueReviewCount > 0
          ? `${dueReviewCount}টি ভুল প্রশ্ন রিভিশন করুন`
          : 'ভোকাবুলারি ফ্ল্যাশকার্ড দিয়ে ওয়ার্ম-আপ করুন',
      minutes: mins(5),
      kind: 'review',
      skill: 'foundation',
      completed: doneSet.has('task-review'),
      route: '/review',
      reasonBn: 'স্পেসড রিপিটিশন (১→৩→৭→১৪ দিন) মনে রাখার সবচেয়ে কার্যকর উপায়।',
    },
    {
      id: 'task-lesson',
      labelEn: 'Reading Lesson: Finding Evidence & T/F/NG',
      labelBn: 'রিডিং লেসন: তথ্য খোঁজা ও True / False / Not Given',
      minutes: mins(10),
      kind: 'lesson',
      skill: 'reading',
      completed: doneSet.has('task-lesson'),
      route: '/learn/lesson-r-tfng-01',
      reasonBn: 'False ও Not Given-এর পার্থক্য পরিষ্কার থাকলে Reading স্কোর দ্রুত বাড়ে।',
    },
    {
      id: 'task-practice',
      labelEn: '5-Question Reading Drill: Delta Cities',
      labelBn: '৫টি প্রশ্নের রিডিং প্র্যাকটিস: Delta Cities',
      minutes: mins(10),
      kind: 'practice',
      skill: 'reading',
      completed: doneSet.has('task-practice'),
      route: '/practice/reading-delta-01',
      reasonBn: 'লেসন শেখার পরপরই প্রমাণ-ভিত্তিক প্রশ্ন অনুশীলন করলে ধারণা পাকা হয়।',
    },
    {
      id: 'task-analysis',
      labelEn: 'Listening Form Drill or Speaking Part 2',
      labelBn: 'লিসেনিং ফর্ম ড্রিল বা স্পিকিং পার্ট ২ অনুশীলন',
      minutes: mins(5),
      kind: 'analysis',
      skill: 'listening',
      completed: doneSet.has('task-analysis'),
      route: '/listening',
      reasonBn: 'প্রতিদিন একাধিক স্কিলে অল্প সময় দিলে ভারসাম্যপূর্ণ প্রস্তুতি হয়।',
    },
  ];
}

export function isDueToday(item: Pick<ReviewItem, 'dueAt'>, now: Date = new Date()): boolean {
  return new Date(item.dueAt).getTime() <= now.getTime();
}
