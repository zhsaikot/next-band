import {useEffect,useRef,useState} from 'react';
import {Navigate,useNavigate,useParams} from 'react-router-dom';
import {ArrowRight,CheckCircle2,Clock,Mic,Volume2} from 'lucide-react';
import {Badge,Button,Card} from '@nextband/ui';
import {useAuth} from '../../app/auth.tsx';
import {useAppStore} from '../../app/store.tsx';
import {nextMockStage,type FullMockSession,type MockSpeakingPart} from '../../app/fullMockSession.ts';
import {findFullMock,trackLabel,type FullMockPack} from '../../fixtures/fullMocks.ts';
import {fullMockRoute} from './FullMockCatalog.tsx';
import {MissingMockSession} from './MockSessionPage.tsx';
import {MockExamHeader,MockConfirm,useMockClock,clockText} from './MockExamUI.tsx';
import {mockRecordingKey,saveMockRecording,removeMockRecording} from './mockSpeechStorage.ts';

type Phase='ready'|'answer'|'prepare'|'talk'|'followup'|'saving'|'saveError';
type Mode='recorded'|'aloud';
export function MockSpeakingPage(){
 const {sessionId}=useParams(),{fullMockSessions}=useAppStore();
 const session=sessionId?fullMockSessions[sessionId]:undefined,pack=session?findFullMock(session.packId):undefined;
 if(!session||!pack||session.version!==pack.version)return <MissingMockSession/>;
 if(nextMockStage(session)!=='speaking')return <Navigate to={fullMockRoute(session.id)} replace/>;
 const part=(session.speakingParts.length+1) as 1|2|3;
 return <SpeakingRun key={session.id+':'+part} session={session} pack={pack} part={part}/>;
}
function SpeakingRun({session,pack,part}:{session:FullMockSession;pack:FullMockPack;part:1|2|3}){
 const navigate=useNavigate(),{account}=useAuth(),{saveMockSpeakingPart}=useAppStore();
 const speaking=pack.speaking,items=part===1?speaking.part1.topics.flatMap(t=>t.questions.map(q=>({topic:t.title,text:q}))):part===3?speaking.part3.questions.map(q=>({topic:speaking.part3.topic,text:q})):speaking.part2.followUps.map(q=>({topic:'Follow-up',text:q}));
 const total=part===2?1+items.length:items.length;
 const [phase,setPhase]=useState<Phase>('ready'),[mode,setMode]=useState<Mode>('aloud'),[index,setIndex]=useState(0),[deadline,setDeadline]=useState<number|null>(null),[notes,setNotes]=useState('');
 const [error,setError]=useState(''),[confirm,setConfirm]=useState(false),[busy,setBusy]=useState(false),[recording,setRecording]=useState(false);
 const remaining=useMockClock(deadline),deadlineRef=useRef<number|null>(null),stream=useRef<MediaStream|null>(null),recorder=useRef<MediaRecorder|null>(null),chunks=useRef<Blob[]>([]),startMs=useRef(0),alive=useRef(true),pending=useRef(false),finishRef=useRef<()=>void>(()=>{}),latestPhase=useRef(phase),latestMode=useRef<Mode>(mode),latestIndex=useRef(index),reached=useRef(0),savedPart=useRef<MockSpeakingPart|null>(null),savedBlob=useRef<Blob|null>(null),speechAvailable=typeof window!=='undefined'&&'speechSynthesis'in window;
 latestPhase.current=phase;latestMode.current=mode;latestIndex.current=index;
 const title=pack.title+' · Speaking';
 const label=part===1?'Familiar topics':part===2?'Long turn & follow-up':'Discussion';
 function cleanup(){try{if(recorder.current&&recorder.current.state!=='inactive'){recorder.current.onstop=null;recorder.current.stop()}}catch{}stream.current?.getTracks().forEach(t=>t.stop());if(speechAvailable)window.speechSynthesis.cancel()}
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;cleanup()}},[]);
 function startRecorder(){
  if(latestMode.current!=='recorded'||!recorder.current)return;
  try{recorder.current.start(750);setRecording(true)}catch{latestMode.current='aloud';setMode('aloud');setError('Recording could not start. You can continue aloud.');stream.current?.getTracks().forEach(t=>t.stop())}
 }
 function startPhase(value:Phase,seconds:number){latestPhase.current=value;setPhase(value);deadlineRef.current=Date.now()+seconds*1000;setDeadline(deadlineRef.current)}
 async function start(choice:Mode){
  if(pending.current||phase!=='ready')return;
  pending.current=true;setBusy(true);setError('');
  try{
   if(choice==='recorded'){
    if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined')throw Error('Microphone recording unavailable');
    const media=await navigator.mediaDevices.getUserMedia({audio:true});
    if(!alive.current){media.getTracks().forEach(t=>t.stop());return}
    stream.current=media;
    const r=new MediaRecorder(media);chunks.current=[];
    r.ondataavailable=e=>{if(e.data.size)chunks.current.push(e.data)};
    r.onerror=()=>{if(alive.current){setError('Microphone recording was interrupted. You can keep answering aloud.');setRecording(false);latestMode.current='aloud';setMode('aloud')}media.getTracks().forEach(t=>t.stop())};
    recorder.current=r;
   }
   latestMode.current=choice;setMode(choice);startMs.current=Date.now();reached.current=1;setIndex(0);
   if(part===2)startPhase('prepare',60);else{startRecorder();startPhase('answer',270)}
  }catch{stream.current?.getTracks().forEach(t=>t.stop());setError('Microphone permission is unavailable. Choose Speak without recording to continue.')}
  finally{pending.current=false;setBusy(false)}
 }
 function beginTalk(){if(latestPhase.current!=='prepare')return;startRecorder();startPhase('talk',120)}
 function beginFollowUp(){if(latestPhase.current!=='talk')return;if(items.length===0){void finish();return}setIndex(0);reached.current=Math.max(reached.current,2);startPhase('followup',60)}
 function nextPrompt(){
  if(latestPhase.current==='answer'||latestPhase.current==='followup'){
   if(index+1>=items.length){void finish();return}
   setIndex(i=>i+1);reached.current=Math.max(reached.current,index+2+(part===2?1:0));
   if(speechAvailable)window.speechSynthesis.cancel();
  }
 }
 function stopRecorder():Promise<Blob|null>{
  return new Promise(resolve=>{
   const r=recorder.current;
   const done=()=>{stream.current?.getTracks().forEach(t=>t.stop());setRecording(false);const blob=new Blob(chunks.current,{type:r?.mimeType||'audio/webm'});resolve(blob.size?blob:null)};
   if(!r||r.state==='inactive'){done();return}
   let settled=false;const complete=()=>{if(settled)return;settled=true;done()};
   r.onstop=complete;try{r.stop()}catch{complete()}
   window.setTimeout(complete,2500);
  });
 }
 async function persistPart(keepRecording=true){
  const base=savedPart.current;if(!base||pending.current)return;
  pending.current=true;setBusy(true);setError('');
  setPhase('saving');latestPhase.current='saving';
  try{
   let result={...base};
   if(keepRecording&&savedBlob.current&&account){
    const key=mockRecordingKey(account.id,session.id,part);
    await saveMockRecording(key,savedBlob.current);
    result={...result,mode:'recorded',recordingId:key};
   }else {if(savedBlob.current&&account)await removeMockRecording(mockRecordingKey(account.id,session.id,part)).catch(()=>{});result={...result,mode:'aloud',recordingId:undefined};}
   if(!alive.current)return;
   if(!saveMockSpeakingPart(session.id,result))throw Error('Unable to save your speaking result');
   savedBlob.current=null;savedPart.current=null;
   if(part===3)navigate(fullMockRoute(session.id),{replace:true});
  }catch{if(alive.current){latestPhase.current='saveError';setPhase('saveError');setError('Could not save your response or recording. Free local storage and retry, or save the part without its recording.');}}
  finally{pending.current=false;setBusy(false)}
 }
 async function finish(){
  if(latestPhase.current==='saving'||latestPhase.current==='saveError'||pending.current||!startMs.current)return;
  latestPhase.current='saving';setPhase('saving');deadlineRef.current=null;setDeadline(null);
  if(speechAvailable)window.speechSynthesis.cancel();
  const duration=Math.max(1,Math.round((Date.now()-startMs.current)/1000)),captured=await stopRecorder(),blob=latestMode.current==='recorded'?captured:null;
  if(!alive.current)return;
  savedBlob.current=blob;savedPart.current={part,durationSeconds:duration,promptCount:Math.min(total,reached.current),totalPrompts:total,mode:blob?'recorded':'aloud',submittedAt:new Date().toISOString()};
  await persistPart(Boolean(blob))
 }
 finishRef.current=()=>{const p=latestPhase.current;if(p==='prepare')beginTalk();else if(p==='talk')beginFollowUp();else if(p==='answer'||p==='followup')void finish()};
 useEffect(()=>{if(!deadline)return;const tick=()=>{if(deadlineRef.current===deadline&&Date.now()>=deadline)finishRef.current()};tick();const t=window.setInterval(tick,250);return()=>window.clearInterval(t)},[deadline]);
 const current=items[index];
 const cuePhase=part===2&&(phase==='prepare'||phase==='talk');
 const prompt=cuePhase?speaking.part2.prompt:current?.text??'';
 function readPrompt(){if(!speechAvailable||!prompt)return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(prompt);u.lang='en-GB';window.speechSynthesis.speak(u)}
 const isRunning=phase==='prepare'||phase==='talk'||phase==='answer'||phase==='followup';
 return <div className="nb-exam-page"><MockExamHeader title={title} subtitle={trackLabel(session.track)+' · Section 4 of 4'} remaining={isRunning?remaining:undefined} back={fullMockRoute(session.id)} onBack={()=>phase==='ready'?navigate(fullMockRoute(session.id)):setConfirm(true)}/>
  <main className="nb-mock-speaking-main nb-stack-lg">
   <div className="nb-mock-speaking-steps">{([1,2,3] as const).map(i=><div key={i} className={i<part?'done':i===part?'active':''}><span>{i<part?<CheckCircle2 size={17}/>:i}</span><div><strong>Part {i}</strong><small>{i===1?'Familiar topics':i===2?'Cue card':'Discussion'}</small></div></div>)}</div>
   {phase==='ready'?<Card className="nb-stack nb-mock-speaking-intro"><Badge tone="skill-speaking"><Mic size={16}/> Speaking · Part {part}</Badge><h1>{label}</h1><p>{part===2?'1 minute preparation · up to 2 minutes long turn · brief follow-ups':'About 4½ minutes · one prompt at a time'}</p><div className="nb-exam-instructions"><strong>Before you begin</strong><ul><li>Answer aloud in English. The prompts are an original self-guided simulation, not a live examiner interview.</li><li>{part===2?'The preparation timer automatically advances to the long turn. Then answer the follow-up question(s).':'Move to the next question after answering. The part ends when you finish or time expires.'}</li><li>You may record your voice locally or speak without recording. Audio is never uploaded.</li><li>No generated band score. Review your performance afterwards.</li></ul></div>{error&&<p role="alert">{error}</p>}<div className="nb-mock-speaking-actions"><Button disabled={busy} onClick={()=>void start('recorded')}><Mic size={18}/> {busy?'Preparing…':'Start with microphone'}</Button><Button disabled={busy} variant="secondary" onClick={()=>void start('aloud')}>Speak without recording <ArrowRight size={16}/></Button></div></Card>:
   phase==='saving'||phase==='saveError'?<Card className="nb-stack"><Badge tone="neutral"><Clock size={15}/> Saving Part {part}</Badge><h2>{phase==='saveError'?'Your result needs to be saved':'Saving your local response…'}</h2>{error&&<p role="alert">{error}</p>}{phase==='saveError'&&<div className="nb-row"><Button onClick={()=>void persistPart(true)}>Retry save</Button>{savedBlob.current&&<Button variant="secondary" onClick={()=>void persistPart(false)}>Save without recording</Button>}</div>}</Card>:
   <div className="nb-mock-speaking-grid">
    <Card className="nb-stack"><div className="nb-row-between"><Badge tone="skill-speaking">Part {part} · {phase==='prepare'?'Preparation':phase==='talk'?'Long turn':phase==='followup'?'Follow-up':'Interview practice'}</Badge><Badge tone="neutral">{cuePhase?1:Math.min(total,index+1+(part===2?1:0))}/{total} prompts</Badge></div>
     <p className="nb-full-muted">{cuePhase?'Cue card':current?.topic}</p><h1 className="nb-mock-speaking-question">{prompt}</h1>
     {cuePhase&&<><p><strong>You should say:</strong></p><ul className="nb-mock-bullets">{speaking.part2.bulletPoints.map(b=><li key={b}>{b}</li>)}</ul>{phase==='prepare'&&<label className="nb-stack-sm">Optional private preparation notes<textarea className="nb-text-input" rows={4} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Plan your talk…"/></label>}{phase==='talk'&&notes&&<details><summary>Your preparation notes</summary><p className="nb-mock-response">{notes}</p></details>}</>}
     {speechAvailable&&<Button variant="secondary" size="sm" onClick={readPrompt} style={{alignSelf:'flex-start'}}><Volume2 size={16}/> Hear prompt (device voice)</Button>}
     <p className="nb-full-muted">Your speaking response is not automatically assessed.</p>
    </Card>
    <Card className="nb-stack nb-mock-speaking-timer">
     <span className={'nb-mock-mic-orbit'+(recording?' recording':'')}><Mic size={34}/></span><Badge tone={recording?'warning':'neutral'}>{phase==='prepare'?'Preparation time':recording?'Recording locally':mode==='recorded'?'Microphone ready':'Speaking aloud'}</Badge><strong className="nb-mock-speech-clock">{clockText(remaining)}</strong>
     <p className="nb-full-muted">{phase==='prepare'?'Prepare your ideas. Speaking begins when time is up.':phase==='talk'?'Speak for one to two minutes. Follow-up begins automatically.':'Answer the prompt aloud, then continue.'}</p>{error&&<p role="alert">{error}</p>}
     {phase==='prepare'?<Button onClick={beginTalk}>Begin long turn <ArrowRight size={17}/></Button>:phase==='talk'?<Button onClick={beginFollowUp}>Finish long turn <ArrowRight size={17}/></Button>:<Button onClick={nextPrompt}>{index+1>=items.length?<><CheckCircle2 size={17}/> Finish Part {part}</>:<>Next question <ArrowRight size={17}/></>}</Button>}
     <p className="nb-full-muted">The timer does not reset between questions.</p>
    </Card>
   </div>}
   <Card className="nb-stack-sm"><p className="nb-full-muted">This three-part speaking simulation is self-guided. Use headphones if you play device speech while recording. Review your fluency, vocabulary, grammar and pronunciation after completing a part.</p></Card>
  </main>
  {isRunning&&<footer className="nb-mock-speaking-mobile-footer"><div><small>{phase==='prepare'?'Prepare':phase==='talk'?'Long turn':'Part '+part}</small><strong>{clockText(remaining)}</strong></div>{phase==='prepare'?<Button onClick={beginTalk}>Begin long turn <ArrowRight size={16}/></Button>:phase==='talk'?<Button onClick={beginFollowUp}>Finish long turn <ArrowRight size={16}/></Button>:<Button onClick={nextPrompt}>{index+1>=items.length?<><CheckCircle2 size={16}/> Finish Part {part}</>:<>Next question <ArrowRight size={16}/></>}</Button>}</footer>}
  {confirm&&<MockConfirm title="Return to your full mock?" description="The current Speaking part and its unsaved recording will be discarded. Previously completed parts remain saved." confirmLabel="Return to session" onCancel={()=>setConfirm(false)} onConfirm={()=>{cleanup();navigate(fullMockRoute(session.id))}}/>}
 </div>
}
