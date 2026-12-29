import { describe, expect, it } from 'vitest';
import { gradeAttempt } from '@nextband/domain';
import { LISTENING_SETS, LISTENING_MEDIA } from './listeningSets.ts';
describe('Listening study material',()=>{
  it('includes four parts and twenty unique questions with valid timed evidence',()=>{
    expect(LISTENING_SETS.length).toBe(4);
    expect(LISTENING_MEDIA.map(m=>m.part)).toEqual([1,2,3,4]);
    const ids=LISTENING_SETS.flatMap(s=>s.questions.map(q=>q.id));
    expect(new Set(ids).size).toBe(20);
    for(const s of LISTENING_SETS){
      const media=LISTENING_MEDIA.find(m=>m.id===s.id)!;
      expect(media.duration).toBeGreaterThan(30);
      expect(s.questions.length).toBe(5);
      for(const k of s.answerKeys){
        expect(s.passage.paragraphs.some(p=>p.label===k.evidenceParagraph)).toBe(true);
      }
    }
  });
  it('grades every set correctly without claiming a full-test band',()=>{
    for(const s of LISTENING_SETS){
      const correct=Object.fromEntries(s.answerKeys.map(k=>[k.questionId,k.acceptedAnswers[0]]));
      const result=gradeAttempt(s,correct,60,'test-'+s.id);
      expect(result.rawScore).toBe(5);
      expect(result.estimatedBand).toBeNull();
      expect(gradeAttempt(s,{},60,'empty').rawScore).toBe(0);
    }
  });
});
