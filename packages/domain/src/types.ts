export type ExamTrack = 'academic' | 'general_training';
export type Skill = 'listening' | 'reading' | 'writing' | 'speaking';
export type LanguagePreference = 'bilingual' | 'en' | 'bn_hints';
export type AudioStorageMode = 'local_only' | 'cloud_opt_in';
export type ErrorTag =
  | 'paraphrase_miss'
  | 'not_given_confusion'
  | 'spelling_or_number'
  | 'word_limit'
  | 'time_pressure'
  | 'distractor_trap';

export type QuestionType =
  | 'true_false_not_given'
  | 'yes_no_not_given'
  | 'mcq_single'
  | 'short_answer';

export interface UserProfile {
  displayName: string;
  track: ExamTrack;
  dailyMinutes: 15 | 30 | 45 | 60;
  targetBand: number | null;
  examDate: string | null;
  language: LanguagePreference;
  audioStorage: AudioStorageMode;
  onboarded: boolean;
  lowDataMode: boolean;
  textScale: number;
  theme: 'light' | 'dark';
  bio?: string;
  location?: string;
  avatarColor?: string;
  avatarDataUrl?: string | null;
}

export interface LessonRetrievalQuestion {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctOptionId: string;
  explanationEn: string;
  explanationBn: string;
}

export interface Lesson {
  id: string;
  version: string;
  skill: Skill | 'foundation';
  track: ExamTrack | 'both';
  titleEn: string;
  titleBn: string;
  durationMinutes: number;
  objectiveEn: string;
  objectiveBn: string;
  sections: {
    headingEn: string;
    headingBn: string;
    bodyEn: string;
    bodyBn: string;
    exampleEn?: string;
    exampleNoteBn?: string;
  }[];
  retrievalChecks: LessonRetrievalQuestion[];
  linkedPracticeSetId?: string;
}

export interface QuestionOption {
  id: string;
  label: string;
}

/** Public question payload — never includes answer key or rationale before submit. */
export interface PublicQuestion {
  id: string;
  position: number;
  type: QuestionType;
  prompt: string;
  instruction: string;
  options?: QuestionOption[];
  maxWords?: number;
  difficulty: 'foundation' | 'standard' | 'stretch';
  tags: string[];
}

/** Private/post-submit answer key — kept separate from active player payload. */
export interface AnswerKeyEntry {
  questionId: string;
  acceptedAnswers: string[];
  evidenceParagraph: string;
  evidenceQuote: string;
  rationaleEn: string;
  rationaleBn: string;
  distractorNoteBn?: string;
  suggestedErrorTag: ErrorTag;
}

export interface Passage {
  id: string;
  title: string;
  subtitle: string;
  sourceNote: string;
  paragraphs: { label: string; text: string }[];
}

export interface PracticeSet {
  id: string;
  version: string;
  title: string;
  skill: Skill;
  track: ExamTrack;
  mode: 'practice' | 'strict_mock';
  difficulty: 'foundation' | 'standard' | 'stretch';
  estimatedMinutes: number;
  timeLimitSeconds: number;
  passage: Passage;
  questions: PublicQuestion[];
  answerKeys: AnswerKeyEntry[];
}

export interface GradedItem {
  questionId: string;
  position: number;
  userAnswer: string;
  isCorrect: boolean;
  isSkipped: boolean;
  acceptedAnswers: string[];
  evidenceParagraph: string;
  evidenceQuote: string;
  rationaleEn: string;
  rationaleBn: string;
  distractorNoteBn?: string;
  errorTag?: ErrorTag;
}

export interface AttemptResult {
  attemptId: string;
  setId: string;
  setTitle: string;
  /** Stable material family; minor edits must not reset freshness. */
  contentFamilyId?: string;
  setVersion?: string;
  questionPrompts?: Record<string,string>;
  passageSnapshot?: Passage;
  isRetake?: boolean;
  assessmentStatus?: 'completed' | 'interrupted';
  /** Links an objective result to its local four-skill simulation, when applicable. */
  fullMockSessionId?: string;
  skill: Skill;
  track: ExamTrack;
  mode: 'practice' | 'strict_mock';
  submittedAt: string;
  elapsedSeconds: number;
  rawScore: number;
  totalQuestions: number;
  accuracyPercent: number;
  /** Only populated for complete calibrated objective mock estimates, otherwise null. */
  estimatedBand: number | null;
  items: GradedItem[];
}

export interface ReviewItem {
  id: string;
  questionId: string;
  setId: string;
  setTitle: string;
  skill: Skill;
  prompt: string;
  evidenceParagraph: string;
  evidenceQuote: string;
  rationaleBn: string;
  correctAnswer: string;
  errorTag: ErrorTag;
  dueAt: string;
  intervalDays: number;
  attempts: number;
  lastOutcome: 'incorrect' | 'correct' | 'new';
}

export interface VocabCard {
  id: string;
  word: string;
  partOfSpeech: string;
  meaningBn: string;
  definitionEn: string;
  exampleEn: string;
  collocation: string;
  topic: string;
  intervalDays: number;
  dueAt: string;
  /** Added by Vocabulary Studio; absent in earlier local records. */
  learnedAt?: string;
  lastReviewedAt?: string;
  reviewCount?: number;
  lastOutcome?: 'again' | 'good' | 'easy';
}

export interface StudyTask {
  id: string;
  labelEn: string;
  labelBn: string;
  minutes: number;
  kind: 'review' | 'lesson' | 'practice' | 'analysis';
  skill: Skill | 'foundation';
  completed: boolean;
  route: string;
  reasonBn: string;
}

export const ERROR_TAG_LABELS: Record<ErrorTag, { en: string; bn: string }> = {
  paraphrase_miss: { en: 'Paraphrase Miss', bn: 'সমার্থক শব্দ মিস' },
  not_given_confusion: { en: 'Not Given Confusion', bn: 'Not Given বিভ্রান্তি' },
  spelling_or_number: { en: 'Spelling / Number', bn: 'বানান বা সংখ্যা' },
  word_limit: { en: 'Word Limit', bn: 'শব্দসীমা লঙ্ঘন' },
  time_pressure: { en: 'Time Pressure', bn: 'সময়ের চাপ' },
  distractor_trap: { en: 'Distractor Trap', bn: 'বিভ্রান্তিকর অপশন' },
};
