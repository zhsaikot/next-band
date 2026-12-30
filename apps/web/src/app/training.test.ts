import { describe,it,expect } from 'vitest';
import { gradeAttempt, type UserProfile, type AttemptResult } from '@nextband/domain';
import { PRACTICE_BANK, MOCK_BANK, SET_BANK } from '../fixtures/contentBank.ts';
import { TRAINING_LESSONS, TRAINING_VOCAB, TRAINING_WRITING_TASKS, SPEAKING_SETS } from '../fixtures/trainingContent.ts';
import { buildTrainingPlan, rankUnseenSets, firstAttempts, availableFor, type TrainingInputs } from './training.ts';
const profile:UserProfile={displayName:'Test',track:'academic',dailyMinutes:30,targetBand:7,examDate:null,language:'bilingual',audioStorage:'local_only',onboarded:true,lowDataMode:true,textScale:1,theme:'light'};
const base:TrainingInputs={profile,attempts:[],seenSetIds:[],completedLessonIds:[],dueReviewCount:0,completedTaskIdsToday:[],todayKey:'2026-12-29',writingDrafts:{},speakingCompletedIds:[],draftIds:[]};
const reading=PRACTICE_BANK.filter(s=>s.track==='academic'&&s.skill==='reading');
function attempt(s=reading[0],time='2026-12-28T00:00:00Z',answers:Record<string,string>={}):AttemptResult{return {...gradeAttempt(s,answers,120,'attempt-'+s.id+'-'+time),submittedAt:time}}
describe('adaptive training bank',()=>{
 it('all questions unique across practice and separate mini mocks; grade and evidence complete',()=>{
  expect(PRACTICE_BANK.length).toBe(17);expect(MOCK_BANK.length).toBe(6);
  const ids=SET_BANK.flatMap(s=>s.questions.map(q=>q.id));expect(new Set(ids).size).toBe(145);
  expect(ids.length).toBe(145);
  for(const s of SET_BANK){
   expect(s.questions.length).toBe(s.answerKeys.length);
   for(const k of s.answerKeys){const q=s.questions.find(q=>q.id===k.questionId)!;expect(q).toBeTruthy();const p=s.passage.paragraphs.find(p=>p.label===k.evidenceParagraph);expect(p,s.id+': '+k.questionId).toBeTruthy();if(q.options)expect(q.options.some(x=>x.id===k.acceptedAnswers[0])).toBe(true);}
   const result=gradeAttempt(s,Object.fromEntries(s.answerKeys.map(k=>[k.questionId,k.acceptedAnswers[0]])),60,'all-correct');
   expect(result.rawScore,s.id).toBe(s.questions.length);expect(result.estimatedBand).toBeNull();expect(result.setVersion).toBe(s.version);
   expect(result.questionPrompts?.[s.questions[0].id]).toBe(s.questions[0].prompt);
  }
 });
 it('selects unseen material if abandoned and never refreshes the same family via revision',()=>{
  const first=rankUnseenSets(PRACTICE_BANK,[],[], 'academic','reading',7)[0];
  const remaining=rankUnseenSets(PRACTICE_BANK,[],[first.id], 'academic','reading',7);
  expect(remaining.some(s=>s.id===first.id)).toBe(false);
  const versioned={...first,version:'2.0'};
  expect(rankUnseenSets([versioned],[],[first.id],'academic','reading',7)).toEqual([]);
  const resumed=buildTrainingPlan({...base,seenSetIds:[first.id],draftIds:[first.id]});
  expect(resumed.some(s=>s.id==='set:'+first.id&&s.labelEn.startsWith('Resume'))).toBe(true);
 });
 it('separates first completed scores from retakes and retains snapshot',()=>{
  const a=attempt(reading[0]);
  const updated={...reading[0],version:'2.0',passage:{...reading[0].passage,title:'Updated'}};
  const b=attempt(updated,'2026-12-29T00:00:00Z',Object.fromEntries(updated.answerKeys.map(k=>[k.questionId,k.acceptedAnswers[0]])));
  expect(firstAttempts([b,a])).toEqual([a]);expect(a.passageSnapshot?.title).toBe(reading[0].passage.title);
 });
 it('bank exhaustion is explicit and tracks never mix',()=>{
  const seenSetIds=PRACTICE_BANK.map(s=>s.id);
  const plan=buildTrainingPlan({...base,seenSetIds,attempts:[attempt()]});
  expect(plan.some(t=>t.id==='bank:reading')).toBe(true);
  const gt=rankUnseenSets(PRACTICE_BANK,[],[],'general_training','reading',6);
  expect(gt.length).toBe(4);expect(gt.every(s=>s.track==='general_training')).toBe(true);
  expect(MOCK_BANK.filter(s=>availableFor(s,'general_training')).length).toBe(4);
 });
 it('uses weak skills and errors, recognizes completed tasks, respects minute target',()=>{
  const prior=attempt(reading[0]);
  const ranked=rankUnseenSets(PRACTICE_BANK,[prior],[prior.setId],'academic','reading',7);
  const p=buildTrainingPlan({...base,attempts:[prior],seenSetIds:[prior.setId],completedTaskIdsToday:['task-review','set:'+ranked[0].id]});
  expect(p.some(t=>t.id==='task-review'&&t.completed)).toBe(true);
  expect(p.some(t=>t.id==='set:'+ranked[0].id&&t.completed)).toBe(true);
  expect(p.reduce((sum,t)=>sum+t.minutes,0)).toBeLessThanOrEqual(30);
  expect(p.some(t=>t.skill==='listening'&&t.kind==='practice')).toBe(true);
 });
 it('keeps new word learning independent from due review completion',()=>{
  const plan=buildTrainingPlan({...base,dueVocabCount:3,newVocabCount:5,completedTaskIdsToday:['task-review']});
  expect(plan.find(t=>t.id==='task-vocabulary')?.completed).toBe(false);
  expect(plan.find(t=>t.id==='task-review')?.completed).toBe(true);
  const completed=buildTrainingPlan({...base,dueVocabCount:3,newVocabCount:0,completedTaskIdsToday:['task-vocabulary']});
  expect(completed.find(t=>t.id==='task-vocabulary')?.completed).toBe(true);
  expect(completed.find(t=>t.id==='task-review')?.completed).toBe(false);
 });
 it('has enough expanded content across all four skills and no duplicated IDs',()=>{
  expect(TRAINING_LESSONS.length).toBe(20);expect(TRAINING_VOCAB.length).toBe(40);expect(TRAINING_WRITING_TASKS.length).toBe(17);expect(SPEAKING_SETS.length).toBe(12);
  for(const list of [TRAINING_LESSONS,TRAINING_VOCAB,TRAINING_WRITING_TASKS,SPEAKING_SETS])expect(new Set(list.map(x=>x.id)).size).toBe(list.length);
 });
});
