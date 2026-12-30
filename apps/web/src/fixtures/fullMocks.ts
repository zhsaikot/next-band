import { gradeAttempt, type PracticeSet, type ExamTrack, type PublicQuestion, type AnswerKeyEntry, type AttemptResult, type QuestionType, type ErrorTag } from '@nextband/domain';
import { FULL_LISTENING_PACKS, type FullListeningPack } from './fullListening.ts';
export type FullReadingQuestion={type:QuestionType;prompt:string;instruction:string;options?:{id:string;label:string}[];acceptedAnswers:string[];evidenceParagraph:string;evidenceQuote:string;rationaleEn:string;rationaleBn:string;maxWords?:number;tag?:string};
export type FullReadingSection={title:string;paragraphs:{label:string;text:string}[];questions:FullReadingQuestion[]};
export type FullReadingContent={sections:FullReadingSection[]};
export type AcademicChart={title:string;unit:string;columns:string[];rows:{label:string;values:number[]}[]};
export type MockWritingTask={prompt:string;checklist:string[];chart?:AcademicChart;bullets?:string[];salutation?:string};
export type MockWritingContent={task1:MockWritingTask;task2:MockWritingTask};
export type MockSpeakingContent={part1:{topics:{title:string;questions:string[]}[]};part2:{prompt:string;bulletPoints:string[];followUps:string[]};part3:{topic:string;questions:string[]}};
export type FullMockContent={id:string;title:string;theme:string;reading:Record<ExamTrack,FullReadingContent>;writing:Record<ExamTrack,MockWritingContent>;speaking:MockSpeakingContent};
export type FullMockPack=FullMockContent&{listening:FullListeningPack;version:string};
const source=import.meta.glob<FullMockContent>('./full-mocks/*.json',{eager:true,import:'default'});
export const FULL_MOCK_PACKS:FullMockPack[]=Object.values(source).flatMap(p=>{
 const listening=FULL_LISTENING_PACKS.find(l=>l.id==='listening-full-'+p.id.slice(-2));
 return listening&&(['academic','general_training'] as const).every(t=>p.reading[t].sections.length===3&&p.reading[t].sections.reduce((n,s)=>n+s.questions.length,0)===40)?[{...p,listening,version:'1.0'}]:[];
}).sort((a,b)=>a.id.localeCompare(b.id));
export const findFullMock=(id:string)=>FULL_MOCK_PACKS.find(p=>p.id===id);
export const fullMockReadingId=(packId:string,track:ExamTrack)=>packId+'-reading-'+track;
export function mockReadingSet(pack:FullMockPack,track:ExamTrack):PracticeSet{
 const setId=fullMockReadingId(pack.id,track),sections=pack.reading[track].sections;
 let position=0;const questions:PublicQuestion[]=[],keys:AnswerKeyEntry[]=[];
 for(const section of sections)for(const q of section.questions){
  position++;const id=setId+'-q'+position;
  const labels=q.type==='true_false_not_given'?['TRUE','FALSE','NOT GIVEN']:q.type==='yes_no_not_given'?['YES','NO','NOT GIVEN']:null;
  const options=q.options??labels?.map(x=>({id:x,label:x}));
  const tag:ErrorTag=q.type==='true_false_not_given'||q.type==='yes_no_not_given'?'not_given_confusion':q.type==='short_answer'?'spelling_or_number':'distractor_trap';
  questions.push({id,position,type:q.type,prompt:q.prompt,instruction:q.instruction,options,maxWords:q.maxWords,difficulty:'standard',tags:[q.tag??q.type]});
  keys.push({questionId:id,acceptedAnswers:q.acceptedAnswers,evidenceParagraph:q.evidenceParagraph,evidenceQuote:q.evidenceQuote,rationaleEn:q.rationaleEn,rationaleBn:q.rationaleBn,suggestedErrorTag:tag});
 }
 return {id:setId,version:pack.version,title:pack.title+' · '+(track==='academic'?'Academic':'General Training')+' Reading',skill:'reading',track,mode:'strict_mock',difficulty:'standard',estimatedMinutes:60,timeLimitSeconds:3600,passage:{id:setId+'-passages',title:'Reading texts',subtitle:pack.title,sourceNote:'Original NextBand practice texts. Not official IELTS material.',paragraphs:sections.flatMap(s=>s.paragraphs)},questions,answerKeys:keys};
}
export function getMockReadingSet(id:string){
 for(const p of FULL_MOCK_PACKS)for(const t of ['academic','general_training'] as const)if(fullMockReadingId(p.id,t)===id)return mockReadingSet(p,t);
}
export function gradeMockReading(pack:FullMockPack,track:ExamTrack,responses:Record<string,string>,seconds:number,attemptId:string,retake:boolean):AttemptResult{
 const set=mockReadingSet(pack,track);
 const result=gradeAttempt(set,responses,seconds,attemptId);
 return {...result,estimatedBand:null,isRetake:retake,assessmentStatus:'completed',
 questionPrompts:Object.fromEntries(set.questions.map(q=>[q.id,q.prompt+(q.options&&q.type==='mcq_single'?' · '+q.options.map(o=>o.id+'. '+o.label).join(' | '):'')])),
 items:result.items.map(item=>{const q=set.questions.find(q=>q.id===item.questionId);if(q?.type!=='mcq_single')return item;const describe=(a:string)=>{const option=q.options?.find(o=>o.id===a);return option?a+'. '+option.label:a};return {...item,userAnswer:describe(item.userAnswer),acceptedAnswers:item.acceptedAnswers.map(describe)};})};
}
export const sectionQuestions=(set:PracticeSet,content:FullReadingContent,index:number)=>{
 const offset=content.sections.slice(0,index).reduce((n,s)=>n+s.questions.length,0);
 return set.questions.slice(offset,offset+content.sections[index].questions.length);
};
export const trackLabel=(track:ExamTrack)=>track==='academic'?'Academic':'General Training';
