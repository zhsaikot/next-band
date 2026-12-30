import { describe, expect, it } from 'vitest';
import { getDhakaDateKey, isDueToday } from '@nextband/domain';
import { TRAINING_VOCAB } from '../fixtures/trainingContent.ts';
import audio from '../fixtures/vocabularyAudio.json';
import { applyVocabularyReview, buildVocabularyQuiz, migrateLearnerVocabulary, vocabularyGoal, VOCAB_CATALOG, VOCAB_DETAILS, getDailyVocabulary, learnDailyVocabulary } from './vocabulary.ts';
const now=new Date('2026-12-30T04:30:00Z');
const today=getDhakaDateKey(now);
describe('vocabulary studio v2',()=>{
 it('contains unique, bilingual contextual learning cards and complete word/sentence media',()=>{
  expect(VOCAB_CATALOG.length).toBe(151);expect(new Set(VOCAB_CATALOG.map(c=>c.id)).size).toBe(151);
  expect(new Set(VOCAB_CATALOG.map(c=>c.word)).size).toBe(151);
  expect(Object.keys(audio)).toHaveLength(151);
  for(const card of VOCAB_CATALOG){
   const info=VOCAB_DETAILS[card.id];expect(info).toBeTruthy();expect(info.word).toBe(card.word);expect(info.exampleEn).toBe(card.exampleEn);
   expect(card.meaningBn).toMatch(/[\u0980-\u09FF]/);expect(info.exampleBn).toMatch(/[\u0980-\u09FF]/);expect(info.collocationBn).toMatch(/[\u0980-\u09FF]/);
   expect(card.definitionEn.length).toBeGreaterThan(10);expect(card.exampleEn.length).toBeGreaterThan(10);
   const a=audio[card.id as keyof typeof audio];expect(a).toBeTruthy();expect(a.word.duration).toBeGreaterThan(.35);expect(a.example.duration).toBeGreaterThan(.7);expect(a.example.start).toBeGreaterThan(a.word.start+a.word.duration);
  }
  const files=Array.from(new Set(Object.values(audio).map(r=>r.file)));expect(files).toHaveLength(18);
  for(const f of files){
   const intervals=Object.values(audio).filter(r=>r.file===f).flatMap(r=>[r.word,r.example]).sort((a,b)=>a.start-b.start);
   for(let i=1;i<intervals.length;i++)expect(intervals[i].start).toBeGreaterThan(intervals[i-1].start+intervals[i-1].duration);
  }
 });
 it('migrates untouched defaults without scheduling 151 words and retains real dates/history',()=>{
  expect(migrateLearnerVocabulary(TRAINING_VOCAB)).toEqual([]);
  const a={...TRAINING_VOCAB[0],meaningBn:'old text',intervalDays:7,dueAt:'2027-01-04T04:30:00Z',reviewCount:3,lastReviewedAt:'2026-12-28T06:00:00Z'};
  const b={...TRAINING_VOCAB[1],dueAt:'2026-12-29T04:00:00Z',intervalDays:1}; // actual legacy schedule without new fields
  const migrated=migrateLearnerVocabulary([a,b,...TRAINING_VOCAB.slice(2)]);
  expect(migrated).toHaveLength(2);expect(migrated[0].dueAt).toBe(a.dueAt);expect(migrated[0].intervalDays).toBe(7);expect(migrated[0].reviewCount).toBe(3);
  expect(migrated[1].dueAt).toBe(b.dueAt);expect(migrated[0].meaningBn).toBe(TRAINING_VOCAB[0].meaningBn);
 });
 it('assigns five new words; reload keeps the assignment, a mark is idempotent and first review starts tomorrow',()=>{
  const initial=getDailyVocabulary([],{},today);expect(initial.ids).toHaveLength(5);expect(initial.completedIds).toEqual([]);
  const r=learnDailyVocabulary([],{},initial.ids[0],now)!;
  expect(r.cards).toHaveLength(1);expect(r.cards[0].learnedAt).toBe(now.toISOString());expect(isDueToday(r.cards[0],now)).toBe(false);
  expect(getDailyVocabulary(r.cards,r.history,today).ids).toEqual(initial.ids);expect(getDailyVocabulary(r.cards,r.history,today).completedIds).toEqual([initial.ids[0]]);
  expect(learnDailyVocabulary(r.cards,r.history,initial.ids[0],now)).toBeNull();
  expect(learnDailyVocabulary(r.cards,r.history,VOCAB_CATALOG[10].id,now)).toBeNull();
  expect(vocabularyGoal(r.cards,today,now)).toEqual({reviewed:0,due:0,goal:0});
 });
 it('next day gets separate unseen set, missed words remain eligible, and exhaustion never masquerades as new words',()=>{
  let cards:typeof VOCAB_CATALOG=[],history={};
  const first=getDailyVocabulary(cards,history,today);
  for(const id of first.ids){const r=learnDailyVocabulary(cards,history,id,now)!;cards=r.cards;history=r.history;}
  const tomorrow=getDhakaDateKey(new Date('2026-12-31T04:30:00Z'));
  expect(getDailyVocabulary(cards,history,tomorrow).ids.every(id=>!first.ids.includes(id))).toBe(true);
  expect(getDailyVocabulary(VOCAB_CATALOG,{},tomorrow).ids).toEqual([]);
  expect(getDailyVocabulary(VOCAB_CATALOG.slice(0,-1),{},tomorrow).ids).toEqual([VOCAB_CATALOG.at(-1)!.id]);
 });
 it('uses the Dhaka day boundary rather than the browser timezone',()=>{
  const beforeMidnight=new Date('2026-12-30T17:59:00Z'), afterMidnight=new Date('2026-12-30T18:01:00Z');
  const first=getDailyVocabulary([],{},getDhakaDateKey(beforeMidnight));
  const r=learnDailyVocabulary([],{},first.ids[0],beforeMidnight)!;
  const next=getDailyVocabulary(r.cards,r.history,getDhakaDateKey(afterMidnight));
  expect(next.completedIds).toEqual([]);expect(next.ids).not.toContain(first.ids[0]);expect(next.ids).toContain(first.ids[1]);
 });
 it('reviews precisely one due studied word and never advances a second time early',()=>{
  const a={...VOCAB_CATALOG[0],learnedAt:'2026-12-29T04:30:00Z',dueAt:now.toISOString()};
  const b={...VOCAB_CATALOG[1],learnedAt:'2026-12-29T04:30:00Z',dueAt:now.toISOString()};
  const cards=applyVocabularyReview([a,b],a.id,'good',now)!;
  expect(cards[0].intervalDays).toBe(3);expect(cards[0].reviewCount).toBe(1);expect(cards[0].lastReviewedAt).toBe(now.toISOString());
  expect(cards[1]).toBe(b);expect(applyVocabularyReview(cards,a.id,'easy',now)).toBeNull();expect(vocabularyGoal(cards,today,now)).toEqual({reviewed:1,due:1,goal:2});
 });
 it('revision quiz targets studied cards only, with distinct distractors from the full curated pool',()=>{
  const a=VOCAB_CATALOG.slice(0,5);const scheduled=a.map((c,i)=>i<3?c:{...c,dueAt:'2027-12-31T00:00:00Z'});
  const q=buildVocabularyQuiz(scheduled,()=>.4,now,VOCAB_CATALOG);expect(q).toHaveLength(3);expect(new Set(q.map(x=>x.cardId)).size).toBe(3);
  for(const item of q){expect(scheduled.slice(0,3).some(c=>c.id===item.cardId)).toBe(true);expect(item.options).toHaveLength(4);expect(item.options.filter(id=>id===item.cardId)).toHaveLength(1);expect(new Set(item.options.map(id=>VOCAB_CATALOG.find(c=>c.id===id)!.meaningBn)).size).toBe(4);}
  expect(buildVocabularyQuiz([],()=>.4,now,VOCAB_CATALOG)).toEqual([]);
 });
});
