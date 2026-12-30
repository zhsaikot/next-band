import {describe,it,expect} from 'vitest';
import {FULL_LISTENING_PACKS,fullListeningDuration,fullPartId,getFullSet,getFullRoute,makeFullSet,gradeFullListening,cueAt,FULL_REVIEW_SECONDS} from '../fixtures/fullListening.ts';
import {firstAttempts,availableFor} from './training.ts';
import {SET_BANK, getSet, setRoute} from '../fixtures/contentBank.ts';
describe('original 40-question Listening library',()=>{
 it('three independent packs, all four parts, no repeated question IDs in the old or new content',()=>{
  expect(FULL_LISTENING_PACKS.length).toBe(3);
  const ids=[...SET_BANK.flatMap(s=>s.questions.map(q=>q.id))];
  for(const pack of FULL_LISTENING_PACKS){
   expect(pack.parts.map(p=>p.part)).toEqual([1,2,3,4]);
   expect(pack.parts.map(p=>new Set(p.cues.filter(c=>!c.text.startsWith('Part ')&&!c.text.startsWith('That is')&&!c.text.startsWith('You now')&&!c.text.startsWith('Now look')).map(c=>c.speaker)).size)).toEqual([2,1,2,1]);
   const set=makeFullSet(pack);expect(set.questions.map(q=>q.position)).toEqual(Array.from({length:40},(_,i)=>i+1));
   expect(FULL_REVIEW_SECONDS).toBe(120);expect(availableFor(set,'academic')).toBe(true);expect(availableFor(set,'general_training')).toBe(true);
   expect(getSet(pack.id)?.id).toBe(pack.id);expect(setRoute(pack.id)).toBe('/listening/exam/'+pack.id);
   ids.push(...set.questions.map(q=>q.id));
  }
  expect(ids).toHaveLength(265);expect(new Set(ids).size).toBe(265);
 });
 it('answer and timed transcript evidence are unique and ordered; MP3 bytes and hash match metadata',()=>{
  for(const pack of FULL_LISTENING_PACKS)for(const part of pack.parts){
   expect(part.questions).toHaveLength(10);expect(part.keys).toHaveLength(10);expect(part.bytes).toBeGreaterThan(100000);expect(part.sha256).toMatch(/^[a-f0-9]{64}$/);
   let previous=-1;
   for(const key of part.keys){
    const q=part.questions.find(q=>q.id===key.questionId)!;expect(q).toBeTruthy();
    const matches=part.cues.filter(c=>c.text.includes(key.evidenceQuote));expect(matches.length,pack.id+': '+key.questionId).toBe(1);
    expect(matches[0].start).toBeGreaterThan(previous);previous=matches[0].start;
    const p=part.paragraphs.find(p=>p.label===key.evidenceParagraph);expect(p?.text).toContain(key.evidenceQuote);
    expect(cueAt(part,(matches[0].start+matches[0].end)/2)?.text).toBe(matches[0].text);
    for(const a of key.acceptedAnswers){if(q.options)expect(q.options.some(o=>o.id===a)).toBe(true);else expect(a.trim().split(/\s+/).length).toBeLessThanOrEqual(q.maxWords!);}
    expect(key.rationaleBn.trim()).not.toBe('');
   }
   expect(part.cues.every((c,i)=>c.start<c.end&&c.end<=part.duration&&(i===0||part.cues[i-1].end<=c.start))).toBe(true);
  }
 });
 it('grades all accepted answers, raw score only, no invented band; Part practice and interrupted attempts distinct',()=>{
  for(const pack of FULL_LISTENING_PACKS){
   const set=makeFullSet(pack,'general_training');
   const responses=Object.fromEntries(set.answerKeys.map(k=>[k.questionId,k.acceptedAnswers[0].toUpperCase()]));
   const result=gradeFullListening(pack,'general_training',responses,fullListeningDuration(pack)+120,'full',false);
   expect(result.rawScore).toBe(40);expect(result.totalQuestions).toBe(40);expect(result.estimatedBand).toBeNull();expect(result.mode).toBe('strict_mock');expect(result.track).toBe('general_training');expect(result.assessmentStatus).toBe('completed');
   const blank=gradeFullListening(pack,'academic',{},1,'partial',false,undefined,true);
   expect(blank.rawScore).toBe(0);expect(blank.isRetake).toBe(true);expect(firstAttempts([blank])).toHaveLength(0);
   const part=gradeFullListening(pack,'academic',responses,100,'part',false,3);expect(part.rawScore).toBe(10);expect(part.mode).toBe('practice');expect(part.setId).toBe(fullPartId(pack,3));expect(getFullSet(part.setId)?.questions.length).toBe(10);expect(getFullRoute(part.setId)).toBe('/listening/exam/'+pack.id+'?practice=3');
  }
 });
 it('contains mixed form, MCQ, matching and map tasks',()=>{
  const questions=FULL_LISTENING_PACKS.flatMap(p=>p.parts.flatMap(s=>s.questions));
  expect(questions.some(q=>q.type==='short_answer')).toBe(true);expect(questions.some(q=>q.tags.includes('multiple_choice'))).toBe(true);expect(questions.some(q=>q.tags.includes('matching'))).toBe(true);
  expect(questions.filter(q=>q.tags.includes('map_label'))).toHaveLength(5);expect(FULL_LISTENING_PACKS[2].parts[1].diagram).toBe('botanical-park-v1');
 });
});
