import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  addDaysIso,
  nextSrsInterval,
  type AttemptResult,
  type ErrorTag,
  type ReviewItem,
  type UserProfile,
  type VocabCard,
} from '@nextband/domain';
import {
  INITIAL_VOCAB_CARDS,
  ORIGINAL_READING_PRACTICE_SET,
} from '../fixtures/readingSlice.ts';

const STORAGE_KEY = 'nextband_state_v1';

export interface ActiveDraft {
  setId: string;
  responses: Record<string, string>;
  flaggedIds: string[];
  elapsedSeconds: number;
  updatedAt: string;
}

interface PersistedState {
  profile: UserProfile;
  completedLessonIds: string[];
  attempts: AttemptResult[];
  activeDraft: ActiveDraft | null;
  reviewItems: ReviewItem[];
  vocabCards: VocabCard[];
  studyMinutesToday: number;
}

const DEFAULT_PROFILE: UserProfile = {
  displayName: 'Learner',
  track: 'academic',
  dailyMinutes: 30,
  targetBand: null,
  examDate: null,
  language: 'bilingual',
  audioStorage: 'local_only',
  onboarded: false,
  lowDataMode: true,
  textScale: 1,
  theme: 'light',
};

const DEFAULT_STATE: PersistedState = {
  profile: DEFAULT_PROFILE,
  completedLessonIds: [],
  attempts: [],
  activeDraft: null,
  reviewItems: [],
  vocabCards: INITIAL_VOCAB_CARDS,
  studyMinutesToday: 0,
};

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      profile: { ...DEFAULT_PROFILE, ...(parsed.profile ?? {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface AppStoreContextValue extends PersistedState {
  showBn: boolean;
  updateProfile: (patch: Partial<UserProfile>) => void;
  toggleTheme: () => void;
  completeLesson: (lessonId: string, minutes: number) => void;
  saveDraft: (draft: ActiveDraft | null) => void;
  recordAttempt: (result: AttemptResult) => void;
  updateReviewTag: (reviewId: string, errorTag: ErrorTag) => void;
  completeReviewItem: (reviewId: string, outcome: 'again' | 'good' | 'easy') => void;
  reviewVocabCard: (cardId: string, outcome: 'again' | 'good' | 'easy') => void;
  exportDataJson: () => string;
  resetDemoData: () => void;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export const AppStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted environments
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.profile.theme);
    document.documentElement.style.setProperty(
      '--nb-text-scale',
      String(state.profile.textScale),
    );
  }, [state.profile.theme, state.profile.textScale]);

  const updateProfile = (patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const toggleTheme = () => {
    updateProfile({ theme: state.profile.theme === 'light' ? 'dark' : 'light' });
  };

  const completeLesson = (lessonId: string, minutes: number) => {
    setState((prev) => {
      const already = prev.completedLessonIds.includes(lessonId);
      return {
        ...prev,
        completedLessonIds: already
          ? prev.completedLessonIds
          : [...prev.completedLessonIds, lessonId],
        studyMinutesToday: already
          ? prev.studyMinutesToday
          : prev.studyMinutesToday + minutes,
      };
    });
  };

  const saveDraft = (draft: ActiveDraft | null) => {
    setState((prev) => ({ ...prev, activeDraft: draft }));
  };

  const recordAttempt = (result: AttemptResult) => {
    setState((prev) => {
      const questionMap = new Map(
        ORIGINAL_READING_PRACTICE_SET.questions.map((q) => [q.id, q]),
      );
      const nextReviewItems = [...prev.reviewItems];

      for (const item of result.items) {
        if (item.isCorrect) continue;
        const existingIdx = nextReviewItems.findIndex(
          (r) => r.questionId === item.questionId && r.setId === result.setId,
        );
        const q = questionMap.get(item.questionId);
        const reviewEntry: ReviewItem = {
          id: existingIdx >= 0 ? nextReviewItems[existingIdx].id : `rev-${result.setId}-${item.questionId}`,
          questionId: item.questionId,
          setId: result.setId,
          setTitle: result.setTitle,
          skill: result.skill,
          prompt: q?.prompt ?? '',
          evidenceParagraph: item.evidenceParagraph,
          evidenceQuote: item.evidenceQuote,
          rationaleBn: item.rationaleBn,
          correctAnswer: item.acceptedAnswers[0] ?? '',
          errorTag: item.errorTag ?? 'paraphrase_miss',
          // Queue immediately due for demo retry, real app can set tomorrow
          dueAt: new Date(Date.now() - 60_000).toISOString(),
          intervalDays: 1,
          attempts: existingIdx >= 0 ? nextReviewItems[existingIdx].attempts + 1 : 1,
          lastOutcome: 'incorrect',
        };
        if (existingIdx >= 0) {
          nextReviewItems[existingIdx] = reviewEntry;
        } else {
          nextReviewItems.push(reviewEntry);
        }
      }

      const minutesSpent = Math.max(1, Math.round(result.elapsedSeconds / 60));

      return {
        ...prev,
        attempts: [result, ...prev.attempts],
        activeDraft: null,
        reviewItems: nextReviewItems,
        studyMinutesToday: prev.studyMinutesToday + minutesSpent,
      };
    });
  };

  const updateReviewTag = (reviewId: string, errorTag: ErrorTag) => {
    setState((prev) => ({
      ...prev,
      reviewItems: prev.reviewItems.map((r) =>
        r.id === reviewId ? { ...r, errorTag } : r,
      ),
    }));
  };

  const completeReviewItem = (
    reviewId: string,
    outcome: 'again' | 'good' | 'easy',
  ) => {
    setState((prev) => ({
      ...prev,
      reviewItems: prev.reviewItems.map((r) => {
        if (r.id !== reviewId) return r;
        const intervalDays = nextSrsInterval(r.intervalDays, outcome);
        return {
          ...r,
          intervalDays,
          dueAt: addDaysIso(intervalDays),
          attempts: r.attempts + 1,
          lastOutcome: outcome === 'again' ? 'incorrect' : 'correct',
        };
      }),
    }));
  };

  const reviewVocabCard = (
    cardId: string,
    outcome: 'again' | 'good' | 'easy',
  ) => {
    setState((prev) => ({
      ...prev,
      vocabCards: prev.vocabCards.map((c) => {
        if (c.id !== cardId) return c;
        const intervalDays = nextSrsInterval(c.intervalDays, outcome);
        return {
          ...c,
          intervalDays,
          dueAt: addDaysIso(intervalDays),
        };
      }),
    }));
  };

  const exportDataJson = () => JSON.stringify(state, null, 2);

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
  };

  const showBn = state.profile.language !== 'en';

  return (
    <AppStoreContext.Provider
      value={{
        ...state,
        showBn,
        updateProfile,
        toggleTheme,
        completeLesson,
        saveDraft,
        recordAttempt,
        updateReviewTag,
        completeReviewItem,
        reviewVocabCard,
        exportDataJson,
        resetDemoData,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
};

export function useAppStore(): AppStoreContextValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppStoreProvider');
  return ctx;
}
