import type { AttemptResult, ExamTrack } from '@nextband/domain';
export type MockStage='listening'|'reading'|'writing'|'speaking';
export const MOCK_STAGES:MockStage[]=['listening','reading','writing','speaking'];
export const MOCK_SECTION_SECONDS=60*60;
export type MockObjective={attemptId:string;submittedAt:string};
export type MockReadingDraft={startedAt:number;deadline:number;responses:Record<string,string>;flags:string[];section:number;retake:boolean};
export type MockWritingDraft={startedAt:number;deadline:number;responses:[string,string];activeTask:0|1};
export type MockWritingResult={responses:[string,string];wordCounts:[number,number];elapsedSeconds:number;submittedAt:string};
export type MockSpeakingPart={part:1|2|3;durationSeconds:number;promptCount:number;totalPrompts:number;mode:'recorded'|'aloud';recordingId?:string;submittedAt:string};
export type FullMockSession={
 id:string;packId:string;track:ExamTrack;version:string;createdAt:string;updatedAt:string;retake:boolean;
 status:'active'|'completed'|'abandoned';
 listening?:MockObjective;lastInterruptedListening?:string;reading?:MockObjective;writing?:MockWritingResult;speakingParts:MockSpeakingPart[];
 readingDraft?:MockReadingDraft;writingDraft?:MockWritingDraft;completedAt?:string;
};
export function nextMockStage(session:FullMockSession):MockStage|null{
 if(session.status!=='active')return null;
 if(!session.listening)return 'listening';
 if(!session.reading)return 'reading';
 if(!session.writing)return 'writing';
 if(session.speakingParts.length<3)return 'speaking';
 return null;
}
export function isMockStageDone(s:FullMockSession,stage:MockStage){return stage==='speaking'?s.speakingParts.length===3:!!s[stage]}
export function completedMockStages(s:FullMockSession){return MOCK_STAGES.filter(stage=>isMockStageDone(s,stage)).length}
export function newMockSession(id:string,packId:string,track:ExamTrack,version:string,retake:boolean,now=new Date().toISOString()):FullMockSession{
 return {id,packId,track,version,retake,createdAt:now,updatedAt:now,status:'active',speakingParts:[]};
}
export const secondsLeft=(deadline:number,now=Date.now())=>Math.max(0,Math.ceil((deadline-now)/1000));
export const elapsedTimed=(startedAt:number,deadline:number,now=Date.now())=>Math.max(0,Math.min(Math.floor((now-startedAt)/1000),Math.ceil((deadline-startedAt)/1000)));
export function canAttachMockObjective(s:FullMockSession,result:AttemptResult,expectedReadingId:string,expectedListeningId:string){
 return s.status==='active'&&s.track===result.track&&result.totalQuestions===40&&result.mode==='strict_mock'&&
 ((result.skill==='listening'&&nextMockStage(s)==='listening'&&result.setId===expectedListeningId)||(result.skill==='reading'&&nextMockStage(s)==='reading'&&result.setId===expectedReadingId));
}
export function attachMockObjective(s:FullMockSession,result:AttemptResult):FullMockSession{
 if(result.assessmentStatus==='interrupted')return {...s,retake:true,lastInterruptedListening:result.attemptId,updatedAt:result.submittedAt};
 const field=result.skill==='listening'?'listening':'reading';
 return {...s,retake:s.retake||result.isRetake===true,[field]:{attemptId:result.attemptId,submittedAt:result.submittedAt},updatedAt:result.submittedAt,...(field==='reading'?{readingDraft:undefined}:{})};
}
export function finishMockSpeakingPart(s:FullMockSession,part:MockSpeakingPart):FullMockSession{
 if(nextMockStage(s)!=='speaking'||part.part!==s.speakingParts.length+1)return s;
 const parts=[...s.speakingParts,part],done=parts.length===3;
 return {...s,speakingParts:parts,updatedAt:part.submittedAt,status:done?'completed':'active',...(done?{completedAt:part.submittedAt}:{})};
}
