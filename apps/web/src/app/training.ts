import type { AttemptResult, ErrorTag, ExamTrack, PracticeSet, StudyTask, UserProfile } from '@nextband/domain';
import { daysUntilDhakaDate, getDhakaDateKey } from '@nextband/domain';
import { PRACTICE_BANK, setRoute } from '../fixtures/contentBank.ts';
import { TRAINING_LESSONS, TRAINING_WRITING_TASKS, SPEAKING_SETS } from '../fixtures/trainingContent.ts';

export const family=(a:Pick<AttemptResult,'setId'|'contentFamilyId'>)=>a.contentFamilyId??a.setId;
export function firstAttempts(attempts:AttemptResult[]){
 const seen=new Set<string>();
 return [...attempts].sort((a,b)=>Date.parse(a.submittedAt)-Date.parse(b.submittedAt))
   .filter(a=>{const id=family(a);if(seen.has(id))return false;seen.add(id);return !a.isRetake;})
   .reverse();
}
export const availableFor=(set:PracticeSet,track:ExamTrack)=>set.skill==='listening'||set.track===track;
export type TrainingInputs={
 profile:UserProfile;attempts:AttemptResult[];seenSetIds:string[];completedLessonIds:string[];
 dueReviewCount:number;dueVocabCount?:number;newVocabCount?:number;completedTaskIdsToday:string[];todayKey:string;
 writingDrafts:Record<string,{submitted:boolean}>;speakingCompletedIds:string[];
 draftIds?:string[];
};
const trackLessons=(track:ExamTrack)=>TRAINING_LESSONS.filter(l=>l.track==='both'||l.track===track);
const relevantAttempts=(attempts:AttemptResult[],track:ExamTrack)=>firstAttempts(attempts).filter(a=>a.skill==='listening'||a.track===track);
export function weakTags(attempts:AttemptResult[],skill:'reading'|'listening'){
 const counts:Partial<Record<ErrorTag,number>>={};
 for(const a of firstAttempts(attempts).filter(a=>a.skill===skill).slice(0,6))for(const i of a.items)
   if(!i.isCorrect&&i.errorTag)counts[i.errorTag]=(counts[i.errorTag]??0)+1;
 return counts;
}
export function rankUnseenSets(bank:PracticeSet[],attempts:AttemptResult[],seenSetIds:string[],track:ExamTrack,skill:'reading'|'listening',targetBand:number|null){
 const seen=new Set([...seenSetIds,...attempts.map(family)]);
 const weak=weakTags(relevantAttempts(attempts,track),skill);
 const score=(s:PracticeSet)=>s.answerKeys.reduce((score,k)=>score+(weak[k.suggestedErrorTag]??0),0)
  +(targetBand!==null&&targetBand>=7&&s.difficulty==='stretch'?2:0);
 return bank.filter(s=>s.skill===skill&&availableFor(s,track)&&!seen.has(s.id))
  .map((s,i)=>({s,i,score:score(s)})).sort((a,b)=>b.score-a.score||a.i-b.i).map(s=>s.s);
}
export function buildTrainingPlan(input:TrainingInputs):StudyTask[]{
 const {profile,attempts,seenSetIds,completedLessonIds,dueReviewCount,completedTaskIdsToday,todayKey,writingDrafts,speakingCompletedIds}=input;
 const done=new Set(completedTaskIdsToday);
 const plan:StudyTask[]=[];
 const add=(id:string,labelEn:string,labelBn:string,minutes:number,kind:StudyTask['kind'],skill:StudyTask['skill'],route:string,reasonBn:string,completed=false)=>
   plan.push({id,labelEn,labelBn,minutes,kind,skill,route,reasonBn,completed:completed||done.has(id),});
 const dates=new Date(todayKey+'T00:00:00Z').getTime()/86400000;
 const history=relevantAttempts(attempts,profile.track);
 const before=history.filter(a=>getDhakaDateKey(new Date(a.submittedAt))!==todayKey);
 const practiced=(skill:'reading'|'listening')=>before.filter(a=>a.skill===skill);
 const count=(s:'reading'|'listening')=>practiced(s).length;
 const avg=(s:'reading'|'listening')=>{const a=practiced(s).slice(0,4);return a.length?a.reduce((sum,v)=>sum+v.accuracyPercent,0)/a.length:0};
 const focus: 'reading'|'listening'=count('reading')===0?'reading':count('listening')===0?'listening':Math.abs(avg('reading')-avg('listening'))>=15?(avg('reading')<avg('listening')?'reading':'listening'):(dates%2?'reading':'listening');
 const other=focus==='reading'?'listening':'reading';
 const urgent=daysUntilDhakaDate(profile.examDate,new Date(todayKey+'T00:00:00+06:00'));
 const unit=profile.dailyMinutes===15?4:profile.dailyMinutes===30?6:profile.dailyMinutes===45?8:10;
 if((input.newVocabCount??0)>0||done.has('task-vocabulary'))add('task-vocabulary','Learn Daily 5','আজকের নতুন শব্দ',5,'review','foundation','/review?tab=vocab','আজকের পাঁচটি নতুন শব্দ শিখুন ও উদাহরণ শুনুন।');
 if(dueReviewCount>0||input.dueVocabCount!==0||done.has('task-review'))add('task-review',dueReviewCount?'Review due mistakes':'Revise due vocabulary','রিভিশন ও শব্দচর্চা',Math.max(3,Math.min(10,unit)), 'review','foundation',dueReviewCount?'/review':'/review?tab=vocab&mode=revision',dueReviewCount?'আগের ভুলগুলো পুনরায় যাচাই করুন; নতুন স্কোরের সাথে মেশাবেন না।':'নির্ধারিত পুরোনো শব্দ পুনরায় অনুশীলন করুন।');
 const lessons=trackLessons(profile.track);
 const lesson=lessons.find(l=>done.has('learn:'+l.id))??lessons.find(l=>l.skill===focus&&!completedLessonIds.includes(l.id))??lessons.find(l=>!completedLessonIds.includes(l.id));
 if(lesson)add('learn:'+lesson.id,lesson.titleEn,lesson.titleBn,lesson.durationMinutes,'lesson',lesson.skill,'/learn/'+lesson.id,'দুর্বল স্কিলের কৌশল আগে শিখুন।',completedLessonIds.includes(lesson.id));
 else add('learn:review','Review completed strategies','আগের কৌশল রিভিউ',5,'lesson','foundation','/learn','সব প্রাথমিক lesson শেষ; প্রয়োজন হলে ফিরে দেখুন।');
 function objective(skill:'reading'|'listening'){
  // A saved unfinished draft is explicitly offered as a resume, not a fresh test.
  const resume=skill==='reading'?PRACTICE_BANK.find(s=>s.skill===skill&&s.track===profile.track&&input.draftIds?.includes(s.id)&&!attempts.some(a=>family(a)===s.id)):undefined;
  const fresh=rankUnseenSets(PRACTICE_BANK,attempts,seenSetIds,profile.track,skill,profile.targetBand)[0];
  const completed=PRACTICE_BANK.find(s=>s.skill===skill&&availableFor(s,profile.track)&&done.has('set:'+s.id));
  const selected=completed??resume??fresh;
  if(selected)add('set:'+selected.id,(completed?'Completed: ':resume?'Resume: ':'New: ')+selected.title,selected.title,selected.estimatedMinutes,'practice',skill,setRoute(selected.id),
    resume?'অসমাপ্ত অনুশীলন শেষ করুন; উত্তর সংরক্ষিত আছে।':(count(skill)===0?'প্রথম baseline practice, এখনও কোনো নির্ভরযোগ্য band score নয়।':'আগের ভুল ও নতুন বিষয় অনুযায়ী বাছাই করা হয়েছে।'));
  else add('bank:'+skill,skill==='reading'?'Reading bank completed':'Listening bank completed','নতুন সেট শেষ — রিভিশন করুন',5,'review',skill,skill==='reading'?'/practice?skill=reading&status=seen':'/listening','এই ব্যাংকে আর unseen সেট নেই; পুরোনো ফল নতুন progress হিসেবে ধরা হবে না।');
 }
 if(profile.dailyMinutes!==15||count("reading")===0||count("listening")===0||dates%4<2)objective(focus);
 // Keep the smaller plan achievable; rotate an additional skill on longer plans.
 if(profile.dailyMinutes>=30||urgent!==null&&urgent>=0&&urgent<=7)objective(other);
 const eligibleWriting=TRAINING_WRITING_TASKS.filter(t=>t.track==='both'||t.track===profile.track);
 const writing=eligibleWriting.find(t=>done.has('write:'+t.id))??eligibleWriting.find(t=>!writingDrafts[t.id]?.submitted);
 const speaking=SPEAKING_SETS.find(s=>done.has('speak:'+s.id))??SPEAKING_SETS.find(s=>!speakingCompletedIds.includes(s.id));
 const productive=profile.dailyMinutes>=45||dates%2===0?'writing':'speaking';
 if(profile.dailyMinutes>=30||(count("reading")>0&&count("listening")>0&&dates%4>=2)){
  const addWriting=()=>writing?add('write:'+writing.id,'Write: '+writing.title,'লেখার অনুশীলন',Math.min(writing.timeMinutes,profile.dailyMinutes>=60?20:10),'analysis','writing','/writing?task='+writing.id,'আজ outline বা draft লিখুন; সম্পূর্ণ task-এর সময় আলাদা দেখানো আছে।'):add('bank:writing','Writing revision','লেখা রিভিশন',5,'review','writing','/writing','সব prompt ব্যবহৃত হয়েছে; আগের লেখা সম্পাদনা করুন।');
  const addSpeaking=()=>speaking?add('speak:'+speaking.id,'Speak: '+speaking.title,'বলার অনুশীলন',5,'analysis','speaking','/speaking?set='+speaking.id,'একটি নতুন cue card নিয়ে স্বাভাবিকভাবে কথা বলুন।'):add('bank:speaking','Speaking revision','বলতে রিভিশন',5,'review','speaking','/speaking','সব cue card অনুশীলন হয়েছে; আগের বিষয়ে নতুন যুক্তি দিন।');
  if(productive==='writing')addWriting();else addSpeaking();
  if(profile.dailyMinutes>=45){if(productive==='writing')addSpeaking();else addWriting();}
 }
 // Keep task minutes honest relative to time goal: don't promise a full writing task in 10 minutes.
 const total=plan.reduce((sum,t)=>sum+t.minutes,0);
 if(total>profile.dailyMinutes){let left=profile.dailyMinutes;return plan.map((t,i)=>{const minutes=i===plan.length-1?left:Math.min(left-(plan.length-i-1),Math.max(1,Math.round(t.minutes*profile.dailyMinutes/total)));left-=minutes;return {...t,minutes};});}
 return plan;
}
