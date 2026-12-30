import {describe,it,expect} from 'vitest';
import {FULL_MOCK_PACKS,fullMockReadingId,gradeMockReading,mockReadingSet,sectionQuestions} from '../fixtures/fullMocks.ts';
import {gradeFullListening} from '../fixtures/fullListening.ts';
import {SET_BANK,getSet,setRoute,isMockSet} from '../fixtures/contentBank.ts';
import {newMockSession,nextMockStage,canAttachMockObjective,attachMockObjective,completedMockStages,finishMockSpeakingPart,elapsedTimed,secondsLeft,type MockSpeakingPart} from './fullMockSession.ts';
import {firstAttempts} from './training.ts';
describe('Full IELTS mock content library',()=>{
 it('contains three independent four-skill suites, with 40 Reading questions per track and authentic text lengths',()=>{
  expect(FULL_MOCK_PACKS.map(p=>p.id)).toEqual(['mock-full-01','mock-full-02','mock-full-03']);
  const ids=[...SET_BANK.flatMap(s=>s.questions.map(q=>q.id)),...FULL_MOCK_PACKS.flatMap(p=>p.listening.parts.flatMap(s=>s.questions.map(q=>q.id)))];
  const prompts=new Set<string>(),essayPrompts=new Set<string>(),speakingPrompts=new Set<string>();
  for(const p of FULL_MOCK_PACKS){
   expect(p.listening.parts.length).toBe(4);
   expect(p.listening.parts.flatMap(s=>s.questions).length).toBe(40);
   expect(p.speaking.part1.topics.flatMap(t=>t.questions).length).toBeGreaterThanOrEqual(8);
   expect(p.speaking.part2.bulletPoints.length).toBe(4);expect(p.speaking.part2.followUps.length).toBeGreaterThanOrEqual(1);expect(p.speaking.part3.questions.length).toBeGreaterThanOrEqual(5);
   expect(speakingPrompts.has(p.speaking.part2.prompt)).toBe(false);speakingPrompts.add(p.speaking.part2.prompt);
   for(const t of ['academic','general_training'] as const){
    const content=p.reading[t],set=mockReadingSet(p,t);
    expect(content.sections.map(s=>s.questions.length)).toEqual([13,13,14]);
    expect(set.questions.map(q=>q.position)).toEqual(Array.from({length:40},(_,i)=>i+1));
    const words=content.sections.flatMap(s=>s.paragraphs).map(s=>s.text.trim().split(/\s+/).length).reduce((a,b)=>a+b,0);
    expect(words,p.id+': '+t+' length').toBeGreaterThanOrEqual(2150);expect(words,p.id+': '+t+' max').toBeLessThanOrEqual(t==='academic'?2750:2375);
    expect(set.estimatedMinutes).toBe(60);expect(set.timeLimitSeconds).toBe(3600);expect(set.track).toBe(t);
    expect(getSet(set.id)?.questions.length).toBe(40);expect(isMockSet(set.id)).toBe(true);expect(setRoute(set.id)).toBe('/mock');
    expect(content.sections.map((_,i)=>sectionQuestions(set,content,i).length)).toEqual([13,13,14]);
    const labels=set.passage.paragraphs.map(s=>s.label);expect(new Set(labels).size).toBe(labels.length);
    for(const q of set.questions){ids.push(q.id);expect(prompts.has(q.prompt)).toBe(false);prompts.add(q.prompt)}
    for(const task of Object.values(p.writing[t])){expect(task.prompt.length).toBeGreaterThan(30);expect(task.checklist.length).toBeGreaterThanOrEqual(3);expect(essayPrompts.has(task.prompt)).toBe(false);essayPrompts.add(task.prompt)}
    if(t==='academic'){const chart=p.writing[t].task1.chart!;expect(chart.columns.length).toBeGreaterThan(1);expect(chart.rows.length).toBeGreaterThan(1);expect(new Set(chart.columns).size).toBe(chart.columns.length);for(const row of chart.rows){expect(row.values.length).toBe(chart.columns.length);expect(row.values.every(n=>Number.isFinite(n)&&n>=0)).toBe(true)}}
    else{expect(p.writing[t].task1.bullets?.length).toBe(3);expect(p.writing[t].task1.salutation).toBeTruthy()}
   }
  }
  expect(ids.length).toBe(505);expect(new Set(ids).size).toBe(ids.length);expect(prompts.size).toBe(240);expect(essayPrompts.size).toBe(12);
 });
 it('every question key has exact passage evidence, valid choices and word limits; all stated correct answers grade 40/40 without fabricated bands',()=>{
  for(const p of FULL_MOCK_PACKS)for(const t of ['academic','general_training'] as const){
   const set=mockReadingSet(p,t);expect(set.answerKeys.length).toBe(40);
   for(const k of set.answerKeys){
    const q=set.questions.find(q=>q.id===k.questionId)!;expect(q).toBeTruthy();
    const evidence=set.passage.paragraphs.find(s=>s.label===k.evidenceParagraph);
    expect(evidence?.text,p.id+' '+t+' '+q.position).toContain(k.evidenceQuote);
    expect(k.rationaleEn.trim()).not.toBe('');expect(k.rationaleBn).toMatch(/[\u0980-\u09FF]/);
    expect(k.acceptedAnswers.length).toBeGreaterThan(0);
    if(q.options){expect(new Set(q.options.map(o=>o.id)).size).toBe(q.options.length);for(const a of k.acceptedAnswers)expect(q.options.some(o=>o.id===a),q.id).toBe(true)}
    else for(const a of k.acceptedAnswers)expect(a.trim().split(/\s+/).length,q.id).toBeLessThanOrEqual(q.maxWords??Infinity);
   }
   const replies=Object.fromEntries(set.answerKeys.map(k=>[k.questionId,k.acceptedAnswers[0]]));
   const result=gradeMockReading(p,t,replies,3600,'qa-'+set.id,false);
   expect(result.rawScore).toBe(40);expect(result.totalQuestions).toBe(40);expect(result.estimatedBand).toBeNull();expect(result.track).toBe(t);expect(result.assessmentStatus).toBe('completed');
  }
 });
});
describe('Local full mock state machine',()=>{
 const p=FULL_MOCK_PACKS[0],track='academic' as const;
 it('requires each correct section in order; interrupted Listening cannot unlock Reading',()=>{
  let s=newMockSession('qa',p.id,track,p.version,false);
  expect(nextMockStage(s)).toBe('listening');
  const reading=gradeMockReading(p,track,{},60,'r',false),listening=gradeFullListening(p.listening,track,{},100,'l',false);
  const ids=[fullMockReadingId(p.id,track),p.listening.id] as const;
  expect(canAttachMockObjective(s,reading,...ids)).toBe(false);
  expect(canAttachMockObjective(s,{...listening,track:'general_training'},...ids)).toBe(false);
  expect(canAttachMockObjective(s,{...listening,setId:'wrong'},...ids)).toBe(false);
  expect(canAttachMockObjective(s,listening,...ids)).toBe(true);
  s=attachMockObjective(s,{...listening,assessmentStatus:'interrupted'});
  expect(nextMockStage(s)).toBe('listening');expect(s.lastInterruptedListening).toBe('l');expect(completedMockStages(s)).toBe(0);
  s=attachMockObjective(s,listening);
  expect(nextMockStage(s)).toBe('reading');expect(s.listening?.attemptId).toBe('l');
  expect(canAttachMockObjective(s,listening,...ids)).toBe(false);expect(canAttachMockObjective(s,reading,...ids)).toBe(true);
  s=attachMockObjective(s,reading);expect(nextMockStage(s)).toBe('writing');expect(completedMockStages(s)).toBe(2);
  s={...s,writing:{responses:['a','b'],wordCounts:[1,1],elapsedSeconds:100,submittedAt:'2026-12-30T00:00:00Z'}};
  expect(nextMockStage(s)).toBe('speaking');
  const part=(n:1|2|3):MockSpeakingPart=>({part:n,durationSeconds:90,promptCount:1,totalPrompts:3,mode:'aloud',submittedAt:'2026-12-30T00:00:00Z'});
  expect(finishMockSpeakingPart(s,part(2))).toBe(s);
  s=finishMockSpeakingPart(s,part(1));expect(nextMockStage(s)).toBe('speaking');
  expect(finishMockSpeakingPart(s,part(1))).toBe(s);
  s=finishMockSpeakingPart(s,part(2));s=finishMockSpeakingPart(s,part(3));expect(s.status).toBe('completed');expect(completedMockStages(s)).toBe(4);expect(nextMockStage(s)).toBeNull();expect(s.completedAt).toBeTruthy();
  expect(firstAttempts([{...reading,isRetake:true}])).toEqual([]);
 });
 it('deadlines do not reset on resume and elapsed time clamps to the allowed section duration',()=>{
  const start=100000,deadline=start+3600000;
  expect(secondsLeft(deadline,start)).toBe(3600);expect(secondsLeft(deadline,deadline-1)).toBe(1);expect(secondsLeft(deadline,deadline+10000)).toBe(0);
  expect(elapsedTimed(start,deadline,start-1)).toBe(0);expect(elapsedTimed(start,deadline,deadline+20000)).toBe(3600);
 });
});
