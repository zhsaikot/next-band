import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  addDaysIso,
  getDhakaDateKey,
  nextSrsInterval,
  type AttemptResult,
  type ErrorTag,
  type ReviewItem,
  type UserProfile,
  type VocabCard,
} from '@nextband/domain';
import { getSet } from "../fixtures/contentBank.ts";
import { family } from "./training.ts";
import { applyVocabularyReview, vocabularyGoal, migrateLearnerVocabulary, getDailyVocabulary, learnDailyVocabulary, type DailyVocabularyHistory, type DailyVocabularySession } from './vocabulary.ts';
import { DEFAULT_COLLECTION, SAVED_WORD_LIMIT, snapshotEntry, type DictionaryEntry, type SavedVocabulary } from './dictionary.ts';

import { studyKey, type AccountIdentity } from './demoAuth.ts';

export interface ActiveDraft {
  setId: string;
  responses: Record<string, string>;
  flaggedIds: string[];
  elapsedSeconds: number;
  updatedAt: string;
}

export interface DailyLogEntry {
  minutes: number;
  completedTaskIds: string[];
}

export interface WritingDraftRecord {
  taskId: string;
  outline: string;
  text: string;
  updatedAt: string;
  submitted: boolean;
  selfChecks: string[];
}

interface PersistedState {
  profile: UserProfile;
  completedLessonIds: string[];
  savedLessonIds: string[];
  attempts: AttemptResult[];
  activeDraft: ActiveDraft | null;
  readingDrafts: Record<string,ActiveDraft>;
  seenSetIds: string[];
  speakingCompletedIds: string[];
  reviewItems: ReviewItem[];
  vocabCards: VocabCard[];
  dailyVocabularyHistory: DailyVocabularyHistory;
  savedVocabulary: SavedVocabulary[];
  /** Keyed by Asia/Dhaka YYYY-MM-DD date so daily counters reset cleanly without losing history. */
  dailyLogs: Record<string, DailyLogEntry>;
  writingDrafts: Record<string, WritingDraftRecord>;
  speakingSessionCount: number;
  /** Legacy field preserved during migration only */
  studyMinutesToday?: number;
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
  bio: '',
  location: '',
  avatarColor: '#065D55',
  avatarDataUrl: null,
};

const DEFAULT_STATE: PersistedState = {
  profile: DEFAULT_PROFILE,
  completedLessonIds: [],
  savedLessonIds: [],
  attempts: [],
  activeDraft: null,
  readingDrafts: {},
  seenSetIds: [],
  speakingCompletedIds: [],
  reviewItems: [],
  vocabCards: [],
  dailyVocabularyHistory: {},
  savedVocabulary: [],
  dailyLogs: {},
  writingDrafts: {},
  speakingSessionCount: 0,
};

function defaultFor(account:AccountIdentity):PersistedState {
  return {...DEFAULT_STATE,profile:{...DEFAULT_PROFILE,displayName:account.displayName,onboarded:account.demo}};
}

function loadState(storageKey:string,account:AccountIdentity): PersistedState {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return defaultFor(account);
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const todayKey = getDhakaDateKey();
    const dailyLogs = { ...(parsed.dailyLogs ?? {}) };

    // Migrate legacy studyMinutesToday into today's Dhaka log only if dailyLogs is empty
    if (
      Object.keys(dailyLogs).length === 0 &&
      typeof parsed.studyMinutesToday === 'number' &&
      parsed.studyMinutesToday > 0
    ) {
      dailyLogs[todayKey] = {
        minutes: parsed.studyMinutesToday,
        completedTaskIds: [],
      };
    }

    return {
      ...defaultFor(account),
      ...parsed,
      profile: { ...defaultFor(account).profile, ...(parsed.profile ?? {}) },
      savedLessonIds: parsed.savedLessonIds ?? [],
      dailyLogs,
      writingDrafts: parsed.writingDrafts ?? {},
      speakingSessionCount: parsed.speakingSessionCount ?? 0,
      speakingCompletedIds: parsed.speakingCompletedIds ?? [],
      readingDrafts: {...(parsed.activeDraft?{[parsed.activeDraft.setId]:parsed.activeDraft}:{}),...(parsed.readingDrafts??{})},
      seenSetIds: Array.from(new Set([...(parsed.seenSetIds??[]),...(parsed.attempts??[]).map(family),...(parsed.activeDraft?[parsed.activeDraft.setId]:[])])),
      vocabCards: migrateLearnerVocabulary(parsed.vocabCards??[]),
      dailyVocabularyHistory: parsed.dailyVocabularyHistory??{},
      savedVocabulary: Array.isArray(parsed.savedVocabulary)?parsed.savedVocabulary:[],
      reviewItems: (parsed.reviewItems??[]).map(r=>({...r,prompt:r.prompt.match(/^Question \d+$/)?getSet(r.setId)?.questions.find(q=>q.id===r.questionId)?.prompt??r.prompt:r.prompt})) ,
    };
  } catch {
    return defaultFor(account);
  }
}

function persistStateImmediate(storageKey:string,next: PersistedState):boolean {
  try { localStorage.setItem(storageKey, JSON.stringify(next));return true; }
  catch { return false; }
}

interface AppStoreContextValue extends PersistedState {
  todayKey: string;
  storageError: boolean;
  studyMinutesToday: number;
  completedTaskIdsToday: string[];
  showBn: boolean;
  updateProfile: (patch: Partial<UserProfile>) => void;
  toggleTheme: () => void;
  completeLesson: (lessonId: string, minutes: number) => void;
  toggleSavedLesson: (lessonId: string) => void;
  logMinutesToday: (minutes: number, taskId?: string) => void;
  saveDraft: (draft: ActiveDraft | null) => void;
  markSetSeen: (id:string)=>void;
  recordAttempt: (result: AttemptResult) => boolean;
  updateReviewTag: (reviewId: string, errorTag: ErrorTag) => void;
  completeReviewItem: (reviewId: string, outcome: 'again' | 'good' | 'easy') => void;
  reviewVocabCard: (cardId: string, outcome: 'again' | 'good' | 'easy') => void;
  dailyVocabulary: DailyVocabularySession;
  learnVocabCard: (cardId:string)=>void;
  toggleSavedVocabulary: (entry:DictionaryEntry)=>void;
  moveSavedVocabulary: (key:string,collection:string)=>void;
  saveWritingDraft: (record: WritingDraftRecord) => void;
  incrementSpeakingSessions: (minutes?: number, promptId?:string) => void;
  exportDataJson: () => string;
  resetDemoData: () => void;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

export const AppStoreProvider: React.FC<{ children: React.ReactNode;account:AccountIdentity }> = ({ children,account }) => {
  const storageKey=studyKey(account.id);
  const [state, setState] = useState<PersistedState>(()=>loadState(storageKey,account));
  const stateRef=useRef(state);
  const [storageError,setStorageError]=useState(false);
  const [todayKey, setTodayKey] = useState<string>(() => getDhakaDateKey());

  // Re-check Dhaka calendar day periodically & when tab regains focus
  useEffect(() => {
    const syncDay = () => {
      const current = getDhakaDateKey();
      setTodayKey((prev) => (prev === current ? prev : current));
    };
    const interval = window.setInterval(syncDay, 60_000);
    window.addEventListener('focus', syncDay);
    document.addEventListener('visibilitychange', syncDay);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', syncDay);
      document.removeEventListener('visibilitychange', syncDay);
    };
  }, []);

  useEffect(() => {
    setStorageError(!persistStateImmediate(storageKey,stateRef.current));
    const synchronize=(event:StorageEvent)=>{
      if(event.key!==storageKey)return;
      const next=loadState(storageKey,account);
      stateRef.current=next;setState(next);
    };
    window.addEventListener('storage',synchronize);
    return ()=>window.removeEventListener('storage',synchronize);
  }, [storageKey]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.profile.theme);
    document.documentElement.style.setProperty(
      '--nb-text-scale',
      String(state.profile.textScale),
    );
  }, [state.profile.theme, state.profile.textScale]);

  const mutateWithPersist = useCallback(
    (updater: (prev: PersistedState) => PersistedState) => {
      let prev=stateRef.current;
      try { if(localStorage.getItem(storageKey)!==null)prev=loadState(storageKey,account); } catch {/* storage failure is handled below */}
      const next=updater(prev);
      if(!persistStateImmediate(storageKey,next)){setStorageError(true);return false;}
      setStorageError(false);stateRef.current=next;setState(next);return true;
    },
    [storageKey],
  );

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      mutateWithPersist((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));
    },
    [mutateWithPersist],
  );

  const toggleTheme = useCallback(() => {
    mutateWithPersist((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        theme: prev.profile.theme === 'light' ? 'dark' : 'light',
      },
    }));
  }, [mutateWithPersist]);

  const appendDailyLog = (
    dailyLogs: Record<string, DailyLogEntry>,
    minutesToAdd: number,
    taskId?: string,
  ): Record<string, DailyLogEntry> => {
    const key = getDhakaDateKey();
    const existing = dailyLogs[key] ?? { minutes: 0, completedTaskIds: [] };
    const nextTasks =
      taskId && !existing.completedTaskIds.includes(taskId)
        ? [...existing.completedTaskIds, taskId]
        : existing.completedTaskIds;
    return {
      ...dailyLogs,
      [key]: {
        minutes: existing.minutes + Math.max(0, minutesToAdd),
        completedTaskIds: nextTasks,
      },
    };
  };

  const logMinutesToday = useCallback(
    (minutes: number, taskId?: string) => {
      mutateWithPersist((prev) => ({
        ...prev,
        dailyLogs: appendDailyLog(prev.dailyLogs, minutes, taskId),
      }));
    },
    [mutateWithPersist],
  );

  const completeLesson = useCallback(
    (lessonId: string, minutes: number) => {
      mutateWithPersist((prev) => {
        const already = prev.completedLessonIds.includes(lessonId);
        return {
          ...prev,
          completedLessonIds: already
            ? prev.completedLessonIds
            : [...prev.completedLessonIds, lessonId],
          dailyLogs: appendDailyLog(
            prev.dailyLogs,
            already ? 0 : minutes,
            'learn:'+lessonId,
          ),
        };
      });
    },
    [mutateWithPersist],
  );

  const toggleSavedLesson = useCallback(
    (lessonId: string) => {
      mutateWithPersist((prev) => {
        const exists = prev.savedLessonIds.includes(lessonId);
        return {
          ...prev,
          savedLessonIds: exists
            ? prev.savedLessonIds.filter((id) => id !== lessonId)
            : [...prev.savedLessonIds, lessonId],
        };
      });
    },
    [mutateWithPersist],
  );

  // Writes synchronously to localStorage so immediate exit after typing never loses answers
  const saveDraft = useCallback(
    (draft: ActiveDraft | null) => {
      mutateWithPersist((prev) => ({ ...prev, activeDraft: draft, readingDrafts:draft?{...prev.readingDrafts,[draft.setId]:draft}:prev.readingDrafts }));
    },
    [mutateWithPersist],
  );

  const markSetSeen=useCallback((id:string)=>mutateWithPersist(prev=>prev.seenSetIds.includes(id)?prev:{...prev,seenSetIds:[...prev.seenSetIds,id]}),[mutateWithPersist]);

  const recordAttempt = useCallback(
    (result: AttemptResult) => {
      return mutateWithPersist((prev) => {
        if(prev.attempts.some(a=>a.attemptId===result.attemptId))return prev;
        const previous=prev.attempts.some(a=>family(a)===family(result));
        const savedResult={...result,isRetake:previous||result.isRetake===true};
        const questionMap = new Map(getSet(result.setId)?.questions.map(q=>[q.id,q])??[]);
        const nextReviewItems = [...prev.reviewItems];

        for (const item of result.items) {
          if (item.isCorrect || (result.assessmentStatus==='interrupted'&&item.isSkipped)) continue;
          const existingIdx = nextReviewItems.findIndex(
            (r) => r.questionId === item.questionId && r.setId === result.setId,
          );
          const q = questionMap.get(item.questionId);
          const reviewEntry: ReviewItem = {
            id:
              existingIdx >= 0
                ? nextReviewItems[existingIdx].id
                : `rev-${result.setId}-${item.questionId}`,
            questionId: item.questionId,
            setId: result.setId,
            setTitle: result.setTitle,
            skill: result.skill,
            prompt: result.questionPrompts?.[item.questionId] ?? q?.prompt ?? `Question ${item.position}`,
            evidenceParagraph: item.evidenceParagraph,
            evidenceQuote: item.evidenceQuote,
            rationaleBn: item.rationaleBn,
            correctAnswer: item.acceptedAnswers[0] ?? '',
            errorTag: item.errorTag ?? 'paraphrase_miss',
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
        const taskId='set:'+result.setId;
        const readingDrafts={...prev.readingDrafts};
        if(result.skill==='reading')delete readingDrafts[result.setId];

        return {
          ...prev,
          attempts: [savedResult, ...prev.attempts],
          seenSetIds:Array.from(new Set([...prev.seenSetIds,result.setId])),
          readingDrafts,
          activeDraft: prev.activeDraft?.setId===result.setId ? null : prev.activeDraft,
          reviewItems: nextReviewItems,
          dailyLogs: appendDailyLog(prev.dailyLogs, minutesSpent, taskId),
        };
      });
    },
    [mutateWithPersist],
  );

  const updateReviewTag = useCallback(
    (reviewId: string, errorTag: ErrorTag) => {
      mutateWithPersist((prev) => ({
        ...prev,
        reviewItems: prev.reviewItems.map((r) =>
          r.id === reviewId ? { ...r, errorTag } : r,
        ),
      }));
    },
    [mutateWithPersist],
  );

  const completeReviewItem = useCallback(
    (reviewId: string, outcome: 'again' | 'good' | 'easy') => {
      mutateWithPersist((prev) => ({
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
        dailyLogs: appendDailyLog(prev.dailyLogs, 2, 'task-review'),
      }));
    },
    [mutateWithPersist],
  );

  const reviewVocabCard = useCallback(
    (cardId: string, outcome: 'again' | 'good' | 'easy') => {
      mutateWithPersist((prev) => {
        const now = new Date();
        const cards = applyVocabularyReview(prev.vocabCards,cardId,outcome,now);
        if(!cards)return prev;
        const {reviewed,goal,due}=vocabularyGoal(cards,getDhakaDateKey(now),now);
        return {...prev,vocabCards:cards,
          dailyLogs:appendDailyLog(prev.dailyLogs,1,reviewed>=goal||due===0?'task-review':undefined)};
      });
    },
    [mutateWithPersist],
  );

  const learnVocabCard=useCallback((id:string)=>{
    mutateWithPersist(prev=>{
      const result=learnDailyVocabulary(prev.vocabCards,prev.dailyVocabularyHistory,id);
      if(!result)return prev;
      return {...prev,vocabCards:result.cards,dailyVocabularyHistory:result.history,
        dailyLogs:appendDailyLog(prev.dailyLogs,1,result.session.completedIds.length===result.session.ids.length?'task-vocabulary':undefined)};
    });
  },[mutateWithPersist]);
  const toggleSavedVocabulary=useCallback((entry:DictionaryEntry)=>{
    mutateWithPersist(prev=>{
      const exists=prev.savedVocabulary.some(s=>s.entry.key===entry.key);
      if(exists)return {...prev,savedVocabulary:prev.savedVocabulary.filter(s=>s.entry.key!==entry.key)};
      if(prev.savedVocabulary.length>=SAVED_WORD_LIMIT)return prev;
      return {...prev,savedVocabulary:[...prev.savedVocabulary,{entry:snapshotEntry(entry),collection:DEFAULT_COLLECTION,savedAt:new Date().toISOString()}]};
    });
  },[mutateWithPersist]);
  const moveSavedVocabulary=useCallback((key:string,collection:string)=>{
    const name=collection.trim().slice(0,40)||DEFAULT_COLLECTION;
    mutateWithPersist(prev=>({...prev,savedVocabulary:prev.savedVocabulary.map(s=>s.entry.key===key?{...s,collection:name}:s)}));
  },[mutateWithPersist]);

  const saveWritingDraft = useCallback(
    (record: WritingDraftRecord) => {
      mutateWithPersist((prev) => ({
        ...prev,
        writingDrafts: {
          ...prev.writingDrafts,
          [record.taskId]: record,
        },
      }));
    },
    [mutateWithPersist],
  );

  const incrementSpeakingSessions = useCallback(
    (minutes = 3, promptId?:string) => {
      mutateWithPersist((prev) => ({
        ...prev,
        speakingSessionCount: prev.speakingSessionCount + 1,
        speakingCompletedIds:promptId?Array.from(new Set([...prev.speakingCompletedIds,promptId])):prev.speakingCompletedIds,
        dailyLogs: appendDailyLog(prev.dailyLogs, minutes, promptId?'speak:'+promptId:undefined),
      }));
    },
    [mutateWithPersist],
  );

  const exportDataJson = () => JSON.stringify(state, null, 2);

  const resetDemoData = () => {
    const next=defaultFor(account);
    if(!persistStateImmediate(storageKey,next)){setStorageError(true);return false;}
    stateRef.current=next;setState(next);setStorageError(false);
  };

  const todayEntry = state.dailyLogs[todayKey] ?? { minutes: 0, completedTaskIds: [] };
  const studyMinutesToday = todayEntry.minutes;
  const completedTaskIdsToday = todayEntry.completedTaskIds;
  const showBn = state.profile.language !== 'en';

  return (
    <AppStoreContext.Provider
      value={{
        ...state,
        todayKey,
        storageError,
        studyMinutesToday,
        completedTaskIdsToday,
        showBn,
        updateProfile,
        toggleTheme,
        completeLesson,
        toggleSavedLesson,
        logMinutesToday,
        saveDraft,
        markSetSeen,
        recordAttempt,
        updateReviewTag,
        completeReviewItem,
        reviewVocabCard,
        dailyVocabulary:getDailyVocabulary(state.vocabCards,state.dailyVocabularyHistory,todayKey),
        learnVocabCard,toggleSavedVocabulary,moveSavedVocabulary,
        saveWritingDraft,
        incrementSpeakingSessions,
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
