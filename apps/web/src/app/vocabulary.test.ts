import { describe, expect, it } from 'vitest';
import { getDhakaDateKey, isDueToday } from '@nextband/domain';
import { TRAINING_VOCAB } from '../fixtures/trainingContent.ts';
import audio from '../fixtures/vocabularyAudio.json';
import details from '../fixtures/vocabularyDetails.json';
import { applyVocabularyReview, buildVocabularyQuiz, mergeVocabularyCatalog, vocabularyGoal } from './vocabulary.ts';
const now=new Date('2026-12-30T04:30:00Z');
const today=getDhakaDateKey(now);
describe('vocabulary studio',()=>{
  it('has bilingual examples, UK IPA and a complete word/sentence audio manifest for every ID',()=>{
    expect(details.length).toBe(40);
    expect(Object.keys(audio).length).toBe(40);
    for(const card of TRAINING_VOCAB){
      const info=details.find(r=>r.id===card.id)!; expect(info).toBeTruthy();
      expect(info.word).toBe(card.word);expect(info.exampleEn).toBe(card.exampleEn);
      expect(info.ipa.length).toBeGreaterThan(2);expect(info.exampleBn).toMatch(/[\u0980-\u09FF]/);expect(info.collocationBn).toMatch(/[\u0980-\u09FF]/);
      const a=audio[card.id as keyof typeof audio];expect(a).toBeTruthy();expect(a.word.duration).toBeGreaterThan(.35);expect(a.example.duration).toBeGreaterThan(.7);expect(a.example.start).toBeGreaterThan(a.word.start+a.word.duration);
    }
    const files=Array.from(new Set(Object.values(audio).map(r=>r.file)));
    expect(files).toHaveLength(8);
    for(const f of files){
      const intervals=Object.values(audio).filter(r=>r.file===f).flatMap(r=>[r.word,r.example]).sort((a,b)=>a.start-b.start);
      for(let i=1;i<intervals.length;i++)expect(intervals[i].start).toBeGreaterThan(intervals[i-1].start+intervals[i-1].duration);
    }
  });
  it('starts every fresh word due, reviews precisely one due word and never advances a second time early',()=>{
    expect(TRAINING_VOCAB.every(c=>isDueToday(c,now))).toBe(true);
    const cards=applyVocabularyReview(TRAINING_VOCAB,TRAINING_VOCAB[0].id,'good',now)!;
    expect(cards[0].intervalDays).toBe(3);expect(cards[0].reviewCount).toBe(1);expect(cards[0].lastReviewedAt).toBe(now.toISOString());
    expect(cards[1]).toBe(TRAINING_VOCAB[1]);
    expect(applyVocabularyReview(cards,cards[0].id,'easy',now)).toBeNull();
    expect(vocabularyGoal(cards,today,now)).toEqual({reviewed:1,due:39,goal:5});
  });
  it('preserves existing review schedule/history during copy updates',()=>{
    const original={...TRAINING_VOCAB[0],meaningBn:'old text',intervalDays:7,dueAt:'2027-01-04T04:30:00Z',reviewCount:3,lastReviewedAt:'2026-12-28T06:00:00Z'};
    const cards=mergeVocabularyCatalog([original],TRAINING_VOCAB);
    expect(cards).toHaveLength(40);expect(cards[0].meaningBn).toBe(TRAINING_VOCAB[0].meaningBn);expect(cards[0].dueAt).toBe(original.dueAt);expect(cards[0].intervalDays).toBe(7);expect(cards[0].reviewCount).toBe(3);
  });
  it('creates five unique due-first recall questions with one unambiguous answer each',()=>{
    const scheduled=TRAINING_VOCAB.map((c,i)=>i<5?c:{...c,dueAt:'2027-12-31T00:00:00Z'});
    const q=buildVocabularyQuiz(scheduled,()=>.4,now);expect(q).toHaveLength(5);expect(new Set(q.map(x=>x.cardId)).size).toBe(5);
    for(const item of q){expect(scheduled.slice(0,5).some(c=>c.id===item.cardId)).toBe(true);expect(item.options).toHaveLength(4);expect(item.options.filter(id=>id===item.cardId)).toHaveLength(1);expect(new Set(item.options.map(id=>scheduled.find(c=>c.id===id)!.meaningBn)).size).toBe(4);}
    const noDue=scheduled.map(c=>({...c,dueAt:'2027-12-31T00:00:00Z'}));expect(buildVocabularyQuiz(noDue,()=>.4,now)).toHaveLength(5);expect(applyVocabularyReview(noDue,q[0].cardId,'good',now)).toBeNull();
  });
});
