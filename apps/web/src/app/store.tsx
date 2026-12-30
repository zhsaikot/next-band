import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  addDaysIso,
  countWords,
  type ExamTrack,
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
import { findFullMock, fullMockReadingId } from "../fixtures/fullMocks.ts";
import { nextMockStage, newMockSession, canAttachMockObjective, attachMockObjective, finishMockSpeakingPart, elapsedTimed, MOCK_SECTION_SECONDS, type FullMockSession, type MockReadingDraft, type MockWritingDraft, type MockSpeakingPart } from "./fullMockSession.ts";
import { applyVocabularyReview, vocabularyGoal, migrateLearnerVocabulary, getDailyVocabulary, learnDailyVocabulary, type DailyVocabularyHistory, type DailyVocabularySession } from './vocabulary.ts';
import { DEFAULT_COLLECTION, SAVED_WORD_LIMIT, snapshotEntry, type DictionaryEntry, type SavedVocabulary } from './dictionary.ts';

import { clearMockRecordingsForLearner } from "../features/full-mock/mockSpeechStorage.ts";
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
  fullMockSessions: Record<string,FullMockSession>;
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
  fullMockSessions: {},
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
      fullMockSessions: parsed.fullMockSessions && typeof parsed.fullMockSessions==='object' && !Array.isArray(parsed.fullMockSessions)?parsed.fullMockSessions:{},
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
  recordAttempt: (result: AttemptResult, mockSessionId?:string) => boolean;
  startFullMock: (packId:string,track:ExamTrack)=>string|null;
  abandonFullMock: (sessionId:string)=>boolean;
  beginMockReading: (sessionId:string)=>boolean;
  saveMockReading: (sessionId:string,patch:Partial<Pick<MockReadingDraft,'responses'|'flags'|'section'>>)=>boolean;
  beginMockWriting: (sessionId:string)=>boolean;
  saveMockWriting: (sessionId:string,patch:Partial<Pick<MockWritingDraft,'responses'|'activeTask'>>)=>boolean;
  submitMockWriting: (sessionId:string,responses:[string,string])=>boolean;
  saveMockSpeakingPart: (sessionId:string,part:MockSpeakingPart)=>boolean;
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
  resetDemoData: () => Promise<{studyCleared:boolean;audioCleared:boolean}>;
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
    (result: AttemptResult,mockSessionId?:string) => {
      let accepted=false;
      const saved=mutateWithPersist((prev) => {
        const duplicate=prev.attempts.find(a=>a.attemptId===result.attemptId);
        if(duplicate){accepted=duplicate.fullMockSessionId===mockSessionId;return prev;}
        const session=mockSessionId?prev.fullMockSessions[mockSessionId]:undefined;
        const pack=session?findFullMock(session.packId):undefined;
        if(mockSessionId&&(!session||!pack||session.version!==pack.version||!canAttachMockObjective(session,result,fullMockReadingId(pack.id,session.track),pack.listening.id)||(result.skill==='reading'&&!session.readingDraft)))return prev;
        const previous=prev.attempts.some(a=>family(a)===family(result));
        const savedResult={...result,isRetake:previous||result.isRetake===true,...(mockSessionId?{fullMockSessionId:mockSessionId}:{})};
        accepted=true;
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
          fullMockSessions:session?{...prev.fullMockSessions,[session.id]:attachMockObjective(session,savedResult)}:prev.fullMockSessions,
          seenSetIds:Array.from(new Set([...prev.seenSetIds,result.setId])),
          readingDrafts,
          activeDraft: prev.activeDraft?.setId===result.setId ? null : prev.activeDraft,
          reviewItems: nextReviewItems,
          dailyLogs: appendDailyLog(prev.dailyLogs, minutesSpent, taskId),
        };
      });
      return saved&&accepted;
    },
    [mutateWithPersist],
  );

  const startFullMock=useCallback((packId:string,track:ExamTrack)=>{
    const pack=findFullMock(packId);if(!pack)return null;
    let id:string|null=null;
    const persisted=mutateWithPersist(prev=>{
      const active=Object.values(prev.fullMockSessions).find(s=>s.packId===packId&&s.track===track&&s.status==='active'&&s.version===pack.version);
      if(active){id=active.id;return prev;}
      id=crypto.randomUUID();
      const retake=prev.seenSetIds.includes(pack.listening.id)||prev.seenSetIds.includes(fullMockReadingId(pack.id,track))||Object.values(prev.fullMockSessions).some(s=>s.packId===packId&&s.track===track&&s.status!=='abandoned');
      const session=newMockSession(id,packId,track,pack.version,retake);
      return {...prev,fullMockSessions:{...prev.fullMockSessions,[id]:session}};
    });
    return persisted?id:null;
  },[mutateWithPersist]);

  const changeMock=useCallback((sessionId:string,update:(s:FullMockSession,prev:PersistedState)=>PersistedState|null)=>{
    let applied=false;
    const saved=mutateWithPersist(prev=>{
      const s=prev.fullMockSessions[sessionId],pack=s?findFullMock(s.packId):undefined;
      if(!s||!pack||s.version!==pack.version)return prev;
      const next=update(s,prev);if(!next)return prev;applied=true;return next;
    });return saved&&applied;
  },[mutateWithPersist]);
  const replaceMock=(prev:PersistedState,s:FullMockSession):PersistedState=>({...prev,fullMockSessions:{...prev.fullMockSessions,[s.id]:s}});
  const abandonFullMock=useCallback((id:string)=>changeMock(id,(s,prev)=>s.status==='active'?replaceMock(prev,{...s,status:'abandoned',updatedAt:new Date().toISOString()}):null),[changeMock]);
  const beginMockReading=useCallback((id:string)=>changeMock(id,(s,prev)=>{
    if(nextMockStage(s)!=='reading')return null;if(s.readingDraft)return prev;
    const setId=fullMockReadingId(s.packId,s.track),now=Date.now();
    const draft:MockReadingDraft={startedAt:now,deadline:now+MOCK_SECTION_SECONDS*1000,responses:{},flags:[],section:0,retake:prev.seenSetIds.includes(setId)||prev.attempts.some(a=>a.setId===setId)};
    return {...replaceMock(prev,{...s,updatedAt:new Date(now).toISOString(),readingDraft:draft}),seenSetIds:Array.from(new Set([...prev.seenSetIds,setId]))};
  }),[changeMock]);
  const saveMockReading=useCallback((id:string,patch:Partial<Pick<MockReadingDraft,'responses'|'flags'|'section'>>)=>changeMock(id,(s,prev)=>{
    if(nextMockStage(s)!=='reading'||!s.readingDraft||Date.now()>=s.readingDraft.deadline)return null;
    return replaceMock(prev,{...s,updatedAt:new Date().toISOString(),readingDraft:{...s.readingDraft,...patch,...(patch.responses?{responses:{...s.readingDraft.responses,...patch.responses}}:{})}});
  }),[changeMock]);
  const beginMockWriting=useCallback((id:string)=>changeMock(id,(s,prev)=>{
    if(nextMockStage(s)!=='writing')return null;if(s.writingDraft)return prev;
    const now=Date.now();return replaceMock(prev,{...s,updatedAt:new Date(now).toISOString(),writingDraft:{startedAt:now,deadline:now+MOCK_SECTION_SECONDS*1000,responses:['',''],activeTask:0}});
  }),[changeMock]);
  const saveMockWriting=useCallback((id:string,patch:Partial<Pick<MockWritingDraft,'responses'|'activeTask'>>)=>changeMock(id,(s,prev)=>{
    if(nextMockStage(s)!=='writing'||!s.writingDraft||Date.now()>=s.writingDraft.deadline)return null;
    return replaceMock(prev,{...s,updatedAt:new Date().toISOString(),writingDraft:{...s.writingDraft,...patch}});
  }),[changeMock]);
  const submitMockWriting=useCallback((id:string,responses:[string,string])=>changeMock(id,(s,prev)=>{
    if(nextMockStage(s)!=='writing'||!s.writingDraft)return null;
    const submittedAt=new Date().toISOString(),elapsedSeconds=elapsedTimed(s.writingDraft.startedAt,s.writingDraft.deadline);
    const writing={responses,wordCounts:[countWords(responses[0]),countWords(responses[1])] as [number,number],elapsedSeconds,submittedAt};
    const next=replaceMock(prev,{...s,writing,writingDraft:undefined,updatedAt:submittedAt});
    return {...next,dailyLogs:appendDailyLog(prev.dailyLogs,Math.max(1,Math.round(elapsedSeconds/60)),'full-mock-writing:'+s.id)};
  }),[changeMock]);
  const saveMockSpeakingPart=useCallback((id:string,part:MockSpeakingPart)=>changeMock(id,(s,prev)=>{
    if(nextMockStage(s)!=='speaking'||part.part!==s.speakingParts.length+1||part.promptCount<0||part.promptCount>part.totalPrompts)return null;
    const next=finishMockSpeakingPart(s,part);
    return {...replaceMock(prev,next),dailyLogs:appendDailyLog(prev.dailyLogs,Math.max(1,Math.round(part.durationSeconds/60)),'full-mock-speaking:'+s.id+':'+part.part),speakingSessionCount:prev.speakingSessionCount+(next.status==='completed'?1:0)};
  }),[changeMock]);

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

  const resetDemoData = async () => {
    const next=defaultFor(account);
    if(!persistStateImmediate(storageKey,next)){setStorageError(true);return {studyCleared:false,audioCleared:false};}
    stateRef.current=next;setState(next);setStorageError(false);
    try{await clearMockRecordingsForLearner(account.id);return {studyCleared:true,audioCleared:true};}
    catch{return {studyCleared:true,audioCleared:false};}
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
        startFullMock,abandonFullMock,beginMockReading,saveMockReading,beginMockWriting,saveMockWriting,submitMockWriting,saveMockSpeakingPart,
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
