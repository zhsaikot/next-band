import {useEffect,useMemo,useRef,useState} from 'react';
import {Link,Navigate,useNavigate,useParams,useSearchParams} from 'react-router-dom';
import {ArrowLeft,ArrowRight,CheckCircle2,Clock,Flag,Headphones,Volume2,Captions,AlertCircle} from 'lucide-react';
import {Badge,BrandMark,Button,Card} from '@nextband/ui';
import {useAppStore} from '../../app/store.tsx';
import {FULL_LISTENING_PACKS,fullPartId,fullListeningDuration,fullListeningBytes,gradeFullListening,cueAt,FULL_REVIEW_SECONDS,type FullListeningPack} from '../../fixtures/fullListening.ts';
import {loadPart,hasPack} from './fullAudio.ts';
import { findFullMock } from '../../fixtures/fullMocks.ts';
import { nextMockStage,type FullMockSession } from '../../app/fullMockSession.ts';

type Phase='loading'|'ready'|'playing'|'next'|'review'|'practice'|'interrupted'|'error';
const fmt=(s:number)=>{const n=Math.max(0,Math.ceil(s));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')};
export function FullListeningExamRoute(){
 const {packId}=useParams(),[params]=useSearchParams();
 const {fullMockSessions}=useAppStore();
 const mockSessionId=params.get('mockSession');
 const session=mockSessionId?fullMockSessions[mockSessionId]:undefined;
 const suite=session?findFullMock(session.packId):undefined;
 const pack=FULL_LISTENING_PACKS.find(p=>p.id===packId);
 const requested=Number(params.get('practice'));
 const part=pack?.parts.find(p=>p.part===requested)?.part;
 if(mockSessionId&&(!session||!suite||suite.listening.id!==packId||session.version!==suite.version||part))return <Navigate to="/mock" replace/>;
 if(session&&nextMockStage(session)!=='listening')return <Navigate to={'/mock/session/'+session.id} replace/>;
 if(!pack)return <div className="nb-exam-page"><Card><h1>Test unavailable</h1><Link to="/listening">Back to Listening Studio</Link></Card></div>;
 return <FullListeningExam key={pack.id+':'+(part??'exam')+':'+(mockSessionId??'standalone')} pack={pack} practicePart={part} mockSession={session} mockTitle={suite?.title}/>;
}
function BotanicalParkMap(){
 return <figure className="nb-exam-map"><figcaption>Botanical park · site map</figcaption><svg viewBox="0 0 360 330" role="img" aria-label="Park map, entrance at bottom, main path north. A and B on left and right before the crossing. C and D on left and right beyond the crossing. E at the northern end."><rect x="9" y="9" width="342" height="312" rx="16" fill="#dceee0" stroke="#6c9b83"/><path d="M180 306V57 M38 180H322" stroke="#f5f0d8" strokeWidth="26" strokeLinecap="round"/><path d="M180 306V57 M38 180H322" stroke="#b2a68e" strokeWidth="1.5" strokeDasharray="5 6"/><rect x="25" y="18" width="75" height="55" rx="23" fill="#9dcadd" stroke="#699baa"/><text x="63" y="50" textAnchor="middle" fontSize="12" fill="#244659">Pond</text><path d="M160 306h40" stroke="#286c56" strokeWidth="6"/><text x="180" y="323" textAnchor="middle" fontSize="11" fill="#204d3c">Entrance</text><rect x="151" y="164" width="58" height="32" rx="6" fill="#fffdf2" stroke="#b2a68e"/><text x="180" y="183" textAnchor="middle" fontSize="11" fill="#4d493b">Crossing</text><text x="197" y="270" fontSize="11" fill="#4d493b" transform="rotate(-90 197 270)">Main path</text>{[['A',99,239],['B',261,239],['C',99,125],['D',261,125],['E',180,54]].map(([letter,x,y])=><g key={letter}><rect x={Number(x)-30} y={Number(y)-20} width="60" height="40" rx="7" fill="#fff" stroke="#527960" strokeWidth="1.5"/><text x={x} y={Number(y)+6} textAnchor="middle" fontSize="20" fontWeight="700" fill="#1a4b36">{letter}</text></g>)}<path d="M323 45v-20m-7 8 7-8 7 8" stroke="#244659" strokeWidth="2" fill="none"/><text x="323" y="59" textAnchor="middle" fontSize="12" fill="#244659">N</text></svg></figure>
}
function FullListeningExam({pack,practicePart,mockSession,mockTitle}:{pack:FullListeningPack;practicePart?:number;mockSession?:FullMockSession;mockTitle?:string}){
 const practice=!!practicePart;
 const sections=useMemo(()=>practice?pack.parts.filter(p=>p.part===practicePart):pack.parts,[pack,practicePart,practice]);
 const questions=sections.flatMap(s=>s.questions);
 const {profile,attempts,seenSetIds,markSetSeen,recordAttempt}=useAppStore();
 const id=practice?fullPartId(pack,practicePart!):pack.id;
 const retake=useRef(seenSetIds.includes(id)||attempts.some(a=>a.setId===id)||(practice&&attempts.some(a=>a.setId===pack.id))).current;
 const navigate=useNavigate();
 const exitTarget=mockSession?'/mock/session/'+mockSession.id:'/listening';
 const displayTitle=mockTitle?mockTitle+' · Listening':pack.title;
 const [phase,setPhase]=useState<Phase>('loading'),[urls,setUrls]=useState<string[]>([]),[retry,setRetry]=useState(0),[loadingCount,setLoadingCount]=useState(0),[error,setError]=useState('');
 const [partIndex,setPartIndex]=useState(0),[activePart,setActivePart]=useState(0),[position,setPosition]=useState(0),[responses,setResponses]=useState<Record<string,string>>({}),[flags,setFlags]=useState<number[]>([]);
 const [caption,setCaption]=useState(false),[speed,setSpeed]=useState(1),[volume,setVolume]=useState(.85),[reviewLeft,setReviewLeft]=useState(FULL_REVIEW_SECONDS),[savingError,setSavingError]=useState(false),[offline,setOffline]=useState(false);
 const audio=useRef<HTMLAudioElement>(null),phaseRef=useRef<Phase>('loading'),partRef=useRef(0),startTime=useRef(0),reviewDeadline=useRef(0),lastTime=useRef(0),transitioning=useRef(false),pendingPlay=useRef(false),submitted=useRef(false),latest=useRef(responses),alive=useRef(true),attemptId=useRef('att-l-full-'+crypto.randomUUID());
 latest.current=responses;
 const setP=(v:Phase)=>{phaseRef.current=v;setPhase(v)};
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;transitioning.current=true;audio.current?.pause()}},[]);
 useEffect(()=>{
  const ctrl=new AbortController();let created:string[]=[];
  setError('');setLoadingCount(0);setP('loading');
  void hasPack(pack).then(ok=>{if(!ctrl.signal.aborted)setOffline(ok)});
  (async()=>{try{
    for(const section of sections){const blob=await loadPart(pack,section,ctrl.signal);if(ctrl.signal.aborted)return;created.push(URL.createObjectURL(blob));setLoadingCount(created.length);}
    if(ctrl.signal.aborted)return;setUrls(created);setP('ready');
   }catch{if(!ctrl.signal.aborted){setError('Audio could not be prepared. Reconnect or download the test from the library first.');setP('error');}}
  })();
  return()=>{ctrl.abort();created.forEach(u=>URL.revokeObjectURL(u))};
 },[pack,sections,retry]);
 useEffect(()=>{if(practice&&audio.current)audio.current.playbackRate=speed;},[speed,urls,practice]);
 useEffect(()=>{if(audio.current)audio.current.volume=volume;},[volume,urls]);
 function expose(){markSetSeen(pack.id);if(practice)markSetSeen(id);else for(const p of pack.parts)markSetSeen(fullPartId(pack,p.part));}
 function startSection(index:number){
  const el=audio.current;if(!el||pendingPlay.current||!urls[index])return;
  pendingPlay.current=true;transitioning.current=true;setError('');
  partRef.current=index;setPartIndex(index);setActivePart(index);setPosition(0);lastTime.current=0;
  el.src=urls[index];el.playbackRate=practice?speed:1;
  void el.play().then(()=>{
    if(!alive.current)return;
    if(!startTime.current){startTime.current=Date.now();expose();}
    pendingPlay.current=false;transitioning.current=false;setP(practice?'practice':'playing');
  }).catch(()=>{
    if(!alive.current)return;
    pendingPlay.current=false;transitioning.current=false;
    if(el.currentTime>.25){if(!startTime.current){startTime.current=Date.now();expose()}setError('Playback was interrupted after audio began. This attempt cannot replay the recording.');setP('interrupted');}else{setError('Playback could not start. Tap the start button again; this section has not played.');setP(startTime.current?'next':'ready');}
  });
 }
 function submit(interrupted=false){
  if(submitted.current||(!startTime.current))return;
  submitted.current=true;transitioning.current=true;audio.current?.pause();
  const result=gradeFullListening(pack,mockSession?.track??profile.track,latest.current,Math.max(0,Math.floor((Date.now()-startTime.current)/1000)),attemptId.current,retake,practicePart,interrupted);
  if(recordAttempt(result,mockSession?.id)){navigate(mockSession&&!interrupted?exitTarget:'/results/'+result.attemptId,{replace:true});}
  else{submitted.current=false;setSavingError(true);if(phaseRef.current==='playing')setP('interrupted')}
 }
 const autoSubmitted=useRef(false);
 const submitRef=useRef(submit);submitRef.current=submit;
 function endSection(){
  if(!alive.current||practice)return;
  transitioning.current=true;
  const next=partRef.current+1;
  if(next<sections.length){setPartIndex(next);setActivePart(next);setPosition(0);setP('next');startSection(next);}
  else{reviewDeadline.current=Date.now()+FULL_REVIEW_SECONDS*1000;setReviewLeft(FULL_REVIEW_SECONDS);setP('review');}
 }
 function interrupted(){if(practice||transitioning.current||phaseRef.current!=='playing'||audio.current?.ended)return;setError('Audio playback was interrupted. To keep the one-play test fair, this attempt cannot replay the recording.');setP('interrupted')}
 useEffect(()=>{
  if(phase!=='review')return;
  const tick=()=>{const n=Math.max(0,Math.ceil((reviewDeadline.current-Date.now())/1000));setReviewLeft(n);if(n===0&&!autoSubmitted.current){autoSubmitted.current=true;submitRef.current(false);}};
  tick();const t=window.setInterval(tick,250);return()=>window.clearInterval(t);
 },[phase]);
 useEffect(()=>{
  if(!startTime.current||submitted.current)return;
  const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue='';};
  window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);
 },[phase]);
 const [confirm,setConfirm]=useState<'leave'|'submit'|null>(null);
 const active=sections[activePart]??sections[0],playingPart=sections[partIndex]??sections[0];
 const answered=questions.filter(q=>responses[q.id]?.trim()).length;
 const started=!!startTime.current;
 const ready=phase==='ready';
 const remaining=phase==='review'?reviewLeft:sections.slice(partIndex+1).reduce((n,p)=>n+p.duration,0)+Math.max(0,playingPart.duration-position)+(practice?0:FULL_REVIEW_SECONDS);
 const cue=caption&&practice?cueAt(playingPart,position):undefined;
 function jump(part:number,question?:number){
  setActivePart(part);requestAnimationFrame(()=>requestAnimationFrame(()=>{const target=question?document.getElementById('exam-q-'+question):document.querySelector('.nb-exam-questions h2');target?.scrollIntoView({block:'start',behavior:'smooth'});}));
 }
 return <div className="nb-exam-page">
  <header className="nb-exam-header">
   <BrandMark size={29} showWordmark/>
   <div className="nb-exam-name"><strong>{displayTitle}</strong><span>{practice?'Part '+practicePart+' practice':phase==='review'?'Two-minute answer review':'Computer-based listening simulation'}</span></div>
   <div className="nb-exam-top-actions">{started&&!practice&&<span className="nb-exam-clock"><Clock size={18}/><span className="nb-exam-clock-inner">{phase==='review'&&<small>Review</small>}{fmt(remaining)}</span></span>}<Button variant="ghost" size="sm" onClick={()=>started?setConfirm('leave'):navigate(exitTarget)}><ArrowLeft size={16}/> Exit</Button></div>
  </header>
  <audio ref={audio} controls={practice&&started} preload="auto" className={practice&&started?'nb-exam-audio':'nb-listening-hidden-audio'} aria-label="Exam audio" onTimeUpdate={e=>{const t=e.currentTarget.currentTime;setPosition(t);if(!e.currentTarget.seeking)lastTime.current=t;}} onSeeking={e=>{if(!practice&&!transitioning.current&&Math.abs(e.currentTarget.currentTime-lastTime.current)>.25)e.currentTarget.currentTime=lastTime.current;}} onPause={interrupted} onEnded={endSection} onError={()=>{if(started&&phaseRef.current==='playing')interrupted();else if(practice)setError('Audio playback failed. Return to the library and retry.')}}/>
  {!started?<main className="nb-exam-setup nb-stack-lg">
   <Card className="nb-stack">
    <Badge tone="skill-listening"><Headphones size={15}/> {practice?'Practice Mode':'Exam Mode'}</Badge><h1>{practice?playingPart.title:displayTitle}</h1>
    <p className="nb-full-muted">{practice?'Learn with captions, replay and playback speed.':'40 questions · 4 original recordings · '+Math.ceil((fullListeningDuration(pack)+FULL_REVIEW_SECONDS)/60)+' minutes including a 2-minute review.'}</p>
    <div className="nb-exam-instructions">
     <strong>{practice?'Practice instructions':'Before you begin'}</strong>
     <ul>{practice?<><li>Listen at your own pace and turn English captions on or off.</li><li>Check answers when you finish; this will mark the full test as seen.</li></>:<><li>Each recording plays once at normal speed; no captions, pause, replay or seeking.</li><li>Read the instructions for each question. Navigate between all four parts and flag answers.</li><li>After the final recording, you have 2 minutes to review and then automatic submission.</li><li>Leaving or interrupted playback will end the fair one-play attempt. Use headphones and a stable connection.</li></>}</ul>
    </div>
    <p className="nb-full-muted">Independent NextBand original AI-narrated content; not an official IELTS examination. {offline?'Offline pack verified.':(fullListeningBytes(pack)/1e6).toFixed(1)+' MB full pack.'}</p>
    {retake&&<Badge tone="warning">Seen material · revision, not a fresh score</Badge>}
    {phase==='loading'&&<><progress value={loadingCount} max={sections.length}/><p role="status">Preparing audio {loadingCount}/{sections.length}… Timer has not started.</p></>}
    {error&&<p role="alert">{error}</p>}
    {phase==='error'?<Button onClick={()=>setRetry(n=>n+1)}>Retry audio preparation</Button>:<Button onClick={()=>startSection(0)} disabled={!ready}><Volume2 size={18}/> {practice?'Start practice':'Start listening test'}</Button>}
   </Card>
  </main>:<>
   <section className="nb-exam-status">
    <div><Badge tone="skill-listening"><Headphones size={15}/> {practice?'Practice':phase==='review'?'Answer review':phase==='interrupted'?'Interrupted':'Listening'}</Badge><span className="nb-exam-pack-mobile">{displayTitle}</span><strong>{phase==='review'?'Two-minute answer review':phase==='next'?'Part '+playingPart.part+' ready':'Recording · Part '+playingPart.part}</strong><span className="nb-full-muted">{phase==='review'?'Audio has finished. Submit or review your answers.':practice?'Replay and captions available.':phase==='interrupted'?'Playback stopped; partial result only.':'Audio plays once. Navigate freely.'}</span></div>
    {practice?<div className="nb-exam-practice-controls"><Button size="sm" variant={caption?'primary':'secondary'} onClick={()=>setCaption(x=>!x)} aria-pressed={caption}><Captions size={17}/> CC {caption?'On':'Off'}</Button><label>Speed <select className="nb-text-input" value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value={.75}>0.75×</option><option value={1}>1×</option><option value={1.25}>1.25×</option></select></label></div>:<div className="nb-exam-timing"><progress aria-label="Recording progress" value={phase==='review'?FULL_REVIEW_SECONDS-reviewLeft:position} max={phase==='review'?FULL_REVIEW_SECONDS:playingPart.duration}/><label className="nb-exam-volume"><Volume2 size={16}/><input type="range" min={0} max={1} step={.05} value={volume} aria-label="Audio volume" onChange={e=>setVolume(Number(e.target.value))}/></label></div>}
   </section>
   {practice&&caption&&<div className="nb-exam-caption" role="status"><Captions size={18}/><span>{cue?<><strong>Speaker {cue.speaker}: </strong>{cue.text}</>:'…'}</span></div>}
   {phase==='next'&&<Card className="nb-exam-alert"><p>{error||'Next recording is ready.'}</p><Button onClick={()=>startSection(partIndex)}>Play Part {playingPart.part} once</Button></Card>}
   {phase==='interrupted'&&<Card className="nb-exam-alert"><AlertCircle size={20}/><p role="alert">{error}</p><Button onClick={()=>submit(true)}>Save partial result</Button></Card>}
   {savingError&&<Card className="nb-exam-alert"><p role="alert">Your result could not be saved. Free browser storage and retry before leaving.</p><Button onClick={()=>submit(phase==='interrupted')}>Retry save</Button></Card>}
   <main className="nb-exam-main" id="exam-part-top">
    <section className="nb-exam-context">
     <Badge tone="neutral">PART {active.part}</Badge><h1>{active.title}</h1><p className="nb-full-muted">{active.kind} · Questions {active.questions[0].position}–{active.questions[active.questions.length-1].position}</p>
     {active.diagram==='botanical-park-v1'&&<BotanicalParkMap/>}<div className="nb-exam-context-note"><h3>Instructions</h3><p>Read each question carefully. Follow the word or number limit for completion questions. For choice questions, select one option.</p><p>{practice?'You may replay this recording. Captions only appear when enabled.':'Listen for the information in order; answer all parts before the review timer ends.'}</p></div>
     <div className="nb-exam-progress"><span>Answered</span><strong>{answered}/{questions.length}</strong><progress value={answered} max={questions.length}/></div>
    </section>
    <section className="nb-exam-questions">
     <h2>Questions {active.questions[0].position}–{active.questions[active.questions.length-1].position}</h2>
     {active.questions.map(q=><article className="nb-exam-question" id={'exam-q-'+q.position} key={q.id}>
      {active.diagram==='botanical-park-v1'&&q.position%10===6&&<div className="nb-exam-mobile-map"><BotanicalParkMap/></div>}
      <div className="nb-exam-q-title"><span className="nb-exam-qnumber">{q.position}</span><div><strong>{q.prompt}</strong><small>{q.instruction}</small></div><button className={'nb-exam-flag'+(flags.includes(q.position)?' selected':'')} type="button" aria-label={'Flag question '+q.position} aria-pressed={flags.includes(q.position)} onClick={()=>setFlags(f=>f.includes(q.position)?f.filter(n=>n!==q.position):[...f,q.position])}><Flag size={18}/></button></div>
      {q.options?<div className="nb-exam-options" role="group" aria-label={'Question '+q.position}>{q.options.map(o=><label className={responses[q.id]===o.id?'selected':''} key={o.id}><input type="radio" name={q.id} value={o.id} checked={responses[q.id]===o.id} onChange={()=>setResponses(r=>({...r,[q.id]:o.id}))}/><span>{o.id}. {o.label}</span></label>)}</div>:<input className="nb-text-input nb-exam-input" aria-label={'Answer '+q.position} placeholder="Type your answer" autoComplete="off" spellCheck={false} value={responses[q.id]??''} onChange={e=>setResponses(r=>({...r,[q.id]:e.target.value}))}/>}
     </article>)}
     <div className="nb-row-between"><Button variant="secondary" disabled={activePart===0} onClick={()=>jump(activePart-1)}><ArrowLeft size={15}/> Previous part</Button><Button variant="secondary" disabled={activePart===sections.length-1} onClick={()=>jump(activePart+1)}>Next part <ArrowRight size={15}/></Button></div>
    </section>
   </main>
   <footer className="nb-exam-footer">
    <div className="nb-exam-tabs">{sections.map((p,i)=><button key={p.part} type="button" className={activePart===i?'active':''} onClick={()=>jump(i)}>Part {p.part}<small>{p.questions.filter(q=>responses[q.id]?.trim()).length}/10</small></button>)}</div>
    <div className="nb-exam-number-nav">{active.questions.map(q=><button key={q.id} type="button" title={'Go to question '+q.position} aria-label={'Go to question '+q.position} className={[responses[q.id]?.trim()?'answered':'',flags.includes(q.position)?'flagged':''].join(' ')} onClick={()=>jump(activePart,q.position)}>{q.position}</button>)}</div>
    <Button size="sm" onClick={()=>setConfirm('submit')}><CheckCircle2 size={16}/> {practice?'Check answers':'Submit test'}</Button>
   </footer>
  </>}
  {confirm&&<div className="nb-exam-overlay"><Card className="nb-stack" role="dialog" aria-modal="true" aria-label={confirm==='leave'?'Exit test':'Submit test'}><h2>{confirm==='leave'?'Leave this attempt?':'Submit your answers?'}</h2><p>{answered}/{questions.length} answered. {confirm==='leave'?'Your answers will not be saved. This test remains marked as seen.':!practice&&phase!=='review'?'The recording has not finished. Your result will be marked partial.':mockSession?'Your Listening score will be saved and Reading will unlock.':'You will see the answers and transcript after submission.'}</p><div className="nb-row"><Button variant="secondary" onClick={()=>setConfirm(null)}>Continue test</Button><Button onClick={()=>{setConfirm(null);if(confirm==='leave'){transitioning.current=true;audio.current?.pause();navigate(exitTarget)}else submit(!practice&&phase!=='review')}}>{confirm==='leave'?'Exit test':'Submit now'}</Button></div></Card></div>}
 </div>
}
