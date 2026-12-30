import type { PracticeSet, PublicQuestion, AnswerKeyEntry, ExamTrack, AttemptResult } from '@nextband/domain';
import { gradeAttempt } from '@nextband/domain';
export type ListeningCue={start:number;end:number;speaker:'A'|'B';text:string};
export type FullListeningPart={part:number;title:string;kind:string;diagram?:string;filename:string;duration:number;bytes:number;sha256:string;cues:ListeningCue[];paragraphs:{label:string;text:string}[];questions:PublicQuestion[];keys:AnswerKeyEntry[]};
export type FullListeningPack={id:string;title:string;theme:string;version:string;parts:FullListeningPart[]};
const fixtures=import.meta.glob<FullListeningPack>('./listening-full-*.json',{eager:true,import:'default'});
export const FULL_LISTENING_PACKS=Object.values(fixtures).filter(p=>p.parts.length===4&&p.parts.every(x=>x.questions.length===10)).sort((a,b)=>a.id.localeCompare(b.id));
export const FULL_REVIEW_SECONDS=120;
export const fullListeningDuration=(pack:FullListeningPack)=>pack.parts.reduce((n,p)=>n+p.duration,0);
export const fullListeningBytes=(pack:FullListeningPack)=>pack.parts.reduce((n,p)=>n+p.bytes,0);
export const fullPartId=(pack:FullListeningPack,part:number)=>pack.id+'-practice-p'+part;
export const fullExamRoute=(pack:FullListeningPack,part?:number)=>'/listening/exam/'+pack.id+(part?'?practice='+part:'');
export function makeFullSet(pack:FullListeningPack,track:ExamTrack='academic',part?:number):PracticeSet{
 const sections=part?pack.parts.filter(p=>p.part===part):pack.parts;
 const duration=sections.reduce((n,p)=>n+p.duration,0);
 return {id:part?fullPartId(pack,part):pack.id,version:pack.version,title:pack.title+(part?' · Part '+part+' practice':''),skill:'listening',track,mode:part?'practice':'strict_mock',difficulty:'standard',estimatedMinutes:Math.ceil((duration+(part?0:FULL_REVIEW_SECONDS))/60),timeLimitSeconds:Math.ceil(duration+(part?0:FULL_REVIEW_SECONDS)),passage:{id:pack.id+'-transcript',title:'Original audio transcript',subtitle:pack.theme,sourceNote:'Original AI-narrated material. Not official IELTS. Scores are uncalibrated.',paragraphs:sections.flatMap(p=>p.paragraphs)},questions:sections.flatMap(p=>p.questions),answerKeys:sections.flatMap(p=>p.keys)};
}
export function getFullSet(id:string){
 for(const pack of FULL_LISTENING_PACKS){
  if(pack.id===id)return makeFullSet(pack);
  const part=pack.parts.find(p=>fullPartId(pack,p.part)===id);
  if(part)return makeFullSet(pack,'academic',part.part);
 }
}
export function getFullRoute(id:string){
 for(const pack of FULL_LISTENING_PACKS){
  if(pack.id===id)return fullExamRoute(pack);
  const part=pack.parts.find(p=>fullPartId(pack,p.part)===id);
  if(part)return fullExamRoute(pack,part.part);
 }
}
export function gradeFullListening(pack:FullListeningPack,track:ExamTrack,responses:Record<string,string>,elapsed:number,attemptId:string,retake:boolean,part?:number,interrupted=false):AttemptResult{
 const set=makeFullSet(pack,track,part);
 const result=gradeAttempt(set,responses,elapsed,attemptId);
 return {...result,estimatedBand:null,isRetake:retake||interrupted,
  questionPrompts:Object.fromEntries(set.questions.map(q=>[q.id,q.prompt+(q.options?' · '+q.options.map(o=>o.id+'. '+o.label).join(' | '):'')])),
  items:result.items.map(item=>{const q=set.questions.find(q=>q.id===item.questionId);return q?.options?{...item,acceptedAnswers:item.acceptedAnswers.map(a=>q.options!.find(o=>o.id===a)?.label? a+'. '+q.options!.find(o=>o.id===a)!.label:a),userAnswer:q.options.find(o=>o.id===item.userAnswer)?item.userAnswer+'. '+q.options.find(o=>o.id===item.userAnswer)!.label:item.userAnswer}:item}),
  assessmentStatus:interrupted?'interrupted':'completed'};
}
export const cueAt=(part:FullListeningPart,position:number)=>part.cues.find(c=>c.start<=position&&position<c.end);
