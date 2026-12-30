import { FullListeningCatalog } from './FullListeningCatalog.tsx';
import { FULL_LISTENING_PACKS } from '../../fixtures/fullListening.ts';
import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Headphones, RotateCcw, Send } from 'lucide-react';
import { gradeAttempt, type PracticeSet } from '@nextband/domain';
import { Badge, Button, Card, TimerChip } from '@nextband/ui';
import { ASSETS_3D } from '../../assets/3d/index.ts';
import { LISTENING_SETS, ALL_LISTENING_SETS, LISTENING_MEDIA } from '../../fixtures/listeningSets.ts';
import { useAppStore } from '../../app/store.tsx';
import { isMockSet } from '../../fixtures/contentBank.ts';

export const ListeningPlayerPage: React.FC = () => {
  const [params] = useSearchParams();
  const { attempts,seenSetIds } = useAppStore();
  const selected = ALL_LISTENING_SETS.find(s => s.id === params.get('set'));
  if (selected) return <ListeningDrill key={selected.id} set={selected} />;
  return <div className="nb-stack-lg">
    <section className="nb-hero-banner nb-listening-hero nb-listening-home-hero">
      <div className="nb-stack-sm">
        <Badge tone="skill-listening"><Headphones size={14}/> Listening Studio</Badge>
        <h1>Train your listening</h1>
        <p style={{color:'var(--nb-muted)'}}>{FULL_LISTENING_PACKS.length} full tests · {LISTENING_SETS.length} short drills</p>
        <p style={{fontSize:'.83rem',color:'var(--nb-muted)'}}>Original English recordings. Practise with captions and replay, or take a one-play exam.</p>
      </div>
      <img src={ASSETS_3D.listening} alt="" width={100} height={100} className="nb-hero-art-sm"/>
    </section>
    <FullListeningCatalog/>
    <div className="nb-row-between"><h2>Short listening drills</h2><Badge tone="neutral">{LISTENING_SETS.reduce((n,s)=>n+s.questions.length,0)} questions · offline</Badge></div>
    <div className="nb-listening-catalog">
      {[...LISTENING_SETS].sort((a,b)=>Number(seenSetIds.includes(a.id))-Number(seenSetIds.includes(b.id))).map(set=>{
        const media=LISTENING_MEDIA.find(m=>m.id===set.id)!;
        const latest=attempts.find(a=>a.setId===set.id);
        return <Card key={set.id} className="nb-stack-sm">
          <div className="nb-row-between"><Badge tone="skill-listening">Part {media.part}</Badge>{!latest&&<Badge tone={seenSetIds.includes(set.id)?'neutral':'success'}>{seenSetIds.includes(set.id)?'Seen':'Unseen'}</Badge>}{latest&&<Badge tone="success"><CheckCircle2 size={13}/> {latest.rawScore}/{latest.totalQuestions}</Badge>}</div>
          <h2 style={{fontSize:'1.13rem'}}>{set.title}</h2>
          <p style={{color:'var(--nb-muted)',fontSize:'.86rem'}}>{media.kind} · {set.questions.length} questions</p>
          <span style={{fontSize:'.8rem',color:'var(--nb-muted)'}}>{Math.floor(media.duration/60)}:{String(media.duration%60).padStart(2,'0')} audio · {set.estimatedMinutes} min practice</span>
          <Link className="nb-btn nb-btn-primary" to={'/listening?set='+set.id}><Headphones size={16}/> {latest?'Retake practice':seenSetIds.includes(set.id)?'Open seen drill':'Start practice'}</Link>
        </Card>;
      })}
    </div>
  </div>;
};

function ListeningDrill({set}:{set:PracticeSet}){
  const navigate=useNavigate();
  const {recordAttempt,profile,markSetSeen,attempts,seenSetIds}=useAppStore();
  const miniMock=isMockSet(set.id);
  const retake=useRef(seenSetIds.includes(set.id)||attempts.some(a=>a.setId===set.id)).current;
  useEffect(()=>markSetSeen(set.id),[set.id,markSetSeen]);
  const media=LISTENING_MEDIA.find(m=>m.id===set.id)!;
  const [responses,setResponses]=useState<Record<string,string>>({});
  const [mode,setMode]=useState<'practice'|'challenge'>(miniMock?'challenge':'practice');
  const [src,setSrc]=useState('');
  const [loadError,setLoadError]=useState('');
  const [retry,setRetry]=useState(0);
  const [started,setStarted]=useState(false);
  const [playing,setPlaying]=useState(false);
  const [finished,setFinished]=useState(false);
  const [elapsed,setElapsed]=useState(0);
  const [position,setPosition]=useState(0);
  const [speed,setSpeed]=useState(1);
  const [caption,setCaption]=useState(false);
  const activeCue=media.paragraphs.filter(p=>{const [m,s]=p.label.split(':').map(Number);return m*60+s<=position}).at(-1);
  const audio=useRef<HTMLAudioElement>(null);
  const startTime=useRef(0);
  const submitted=useRef(false);
  useEffect(()=>{
    const ctrl=new AbortController(); let objectUrl='';
    setLoadError('');setSrc('');
    // A blob URL allows seeking/playback from a fully cached MP3 while offline,
    // without service-worker range requests that mobile Safari may otherwise issue.
    fetch(import.meta.env.BASE_URL+'listening/'+media.filename,{signal:ctrl.signal})
      .then(r=>{if(!r.ok)throw Error('Audio unavailable');return r.blob();})
      .then(blob=>{if(ctrl.signal.aborted)return;objectUrl=URL.createObjectURL(blob);setSrc(objectUrl);})
      .catch(()=>{if(!ctrl.signal.aborted)setLoadError('Audio could not load. Reconnect and try again.');});
    return()=>{ctrl.abort();audio.current?.pause();if(objectUrl)URL.revokeObjectURL(objectUrl);};
  },[media.filename,retry]);
  useEffect(()=>{
    const interval=window.setInterval(()=>setElapsed(startTime.current?Math.floor((Date.now()-startTime.current)/1000):0),1000);
    return()=>window.clearInterval(interval);
  },[]);
  useEffect(()=>{if(audio.current)audio.current.playbackRate=mode==='challenge'?1:speed;},[speed,mode,src]);
  function submit(){
    if(submitted.current)return;submitted.current=true;
    audio.current?.pause();
    const id='att-l-'+Date.now();
    recordAttempt({...gradeAttempt({...set,track:profile.track},responses,startTime.current?Math.floor((Date.now()-startTime.current)/1000):0,id),isRetake:retake});
    navigate('/results/'+id);
  }
  useEffect(()=>{if(miniMock&&started&&elapsed>=set.timeLimitSeconds)submit();},[miniMock,elapsed]);
  function startChallenge(){
    if(!audio.current||started||!src)return;
    void audio.current.play().then(()=>setStarted(true)).catch(()=>setLoadError('Playback failed. Please try again.'));
  }
  return <div className="nb-stack-lg">
    <Link className="nb-btn nb-btn-ghost nb-btn-sm" style={{alignSelf:'flex-start'}} to={miniMock?"/mock":"/listening"}>← {miniMock?"All mini mocks":"All listening drills"}</Link>
    <section className="nb-hero-banner nb-listening-hero">
      <div className="nb-stack-sm">
        <div className="nb-row"><Badge tone="skill-listening">Listening · {miniMock?'Mini mock':'Part '+media.part}</Badge><Badge tone="neutral">{retake?'Retake':mode==='practice'?'Practice':'One-play challenge'}</Badge></div>
        <h1 style={{fontSize:'1.4rem'}}>{set.title}</h1>
        <p style={{color:'var(--nb-muted)',fontSize:'.88rem'}}>{media.kind} · {set.questions.length} questions · Transcript after submission</p>
      </div>
      <TimerChip remainingSeconds={Math.max(0,set.timeLimitSeconds-elapsed)}/>
    </section>
    <Card className="nb-stack-sm">
      <div className="nb-row-between"><h2><Headphones size={19}/> Audio recording</h2><Badge tone="success">Original practice</Badge></div>
      <div className="nb-row" role="group" aria-label="Playback mode">
        <Button size="sm" disabled={started||miniMock} variant={mode==='practice'?'primary':'secondary'} onClick={()=>setMode('practice')}>Practice · replay</Button>
        <Button size="sm" disabled={started} variant={mode==='challenge'?'primary':'secondary'} onClick={()=>setMode('challenge')}>Challenge · play once</Button>
      </div>
      <p style={{fontSize:'.85rem',color:'var(--nb-muted)'}}>{mode==='practice'?'Listen, pause, seek and replay at your preferred speed.':'Listen once at normal speed; no pause, seek or replay controls. This is a timed short assessment, not a full IELTS mock.'}</p>
      {loadError?<div role="alert" className="nb-stack-sm"><p>{loadError}</p>{!started&&<Button variant="secondary" onClick={()=>setRetry(v=>v+1)}>Retry audio</Button>}</div>:!src?<p role="status">Loading audio…</p>:null}
      {src&&<audio ref={audio} src={src} preload="auto" controls={mode==='practice'} className={mode==='challenge'?'nb-listening-hidden-audio':'nb-listening-audio'} aria-label="Listening recording"
        onPlay={()=>{if(!startTime.current)startTime.current=Date.now();setStarted(true);setPlaying(true);}} onPause={()=>setPlaying(false)} onEnded={()=>{setFinished(true);setPlaying(false);}}
        onTimeUpdate={e=>setPosition(e.currentTarget.currentTime)} onError={()=>setLoadError('Audio playback failed. Please reconnect or open the drill again.')}/>}
      {mode==='challenge'&&<div className="nb-stack-sm">
        <Button disabled={!src||started} onClick={startChallenge}>{finished?'Recording completed':playing?'Playing…':started?'Playback interrupted':'Play recording once'}</Button>
        <progress aria-label="Recording progress" value={position} max={media.duration} style={{width:'100%'}}/>
      </div>}
      {mode==='challenge'&&started&&!playing&&!finished&&<div role="alert" className="nb-stack-sm"><p>Playback stopped. Submit your current answers, or leave and start a new seen attempt; this challenge will not replay.</p><Button variant="secondary" onClick={submit}>Submit partial answers</Button><Link to={miniMock?'/mock':'/listening'} className="nb-btn nb-btn-ghost">Leave challenge</Link></div>}
      {mode==='practice'&&<Button size="sm" variant={caption?'primary':'secondary'} aria-pressed={caption} onClick={()=>setCaption(x=>!x)}>CC {caption?'On':'Off'} · timed transcript</Button>}
      {mode==='practice'&&caption&&<div className="nb-exam-caption" style={{position:'static',margin:0}} role="status"><span>{activeCue?.text??'…'}<small style={{display:'block',color:'var(--nb-muted)'}}>Section-level transcript cue (approximate)</small></span></div>}
      {mode==='practice'&&<label className="nb-row" style={{fontSize:'.86rem'}}>Playback speed <select className="nb-text-input" style={{width:'auto',minHeight:36}} value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value={.75}>0.75×</option><option value={1}>1× Normal</option><option value={1.25}>1.25×</option></select></label>}
      <p style={{fontSize:'.78rem',color:'var(--nb-muted)'}}>AI-narrated practice audio · Listen before answering. Your stopwatch is for guidance. <a href={import.meta.env.BASE_URL+'listening/CREDITS.txt'} target="_blank" rel="noreferrer">Audio credits</a>.</p>
    </Card>
    <Card className="nb-stack">
      <div className="nb-row-between"><h2>Questions 1–{set.questions.length}</h2><Badge tone="neutral">{set.questions.filter(q=>responses[q.id]?.trim()).length}/{set.questions.length} answered</Badge></div>
      <p style={{fontSize:'.88rem',color:'var(--nb-muted)'}}>Complete the notes. Follow the word and number limits.</p>
      {set.questions.map(q=><label key={q.id} className="nb-stack-sm" style={{gap:5}}>
        <span style={{fontWeight:600,fontSize:'.95rem'}}>{q.position}. {q.prompt}</span>
        <span style={{fontSize:'.76rem',color:'var(--nb-muted)'}}>{q.instruction}</span>
        <input type="text" className="nb-text-input" placeholder="Type your answer" value={responses[q.id]??''} onChange={e=>setResponses(prev=>({...prev,[q.id]:e.target.value}))} autoComplete="off" />
      </label>)}
      <div className="nb-row-between">
        <Button variant="ghost" size="sm" onClick={()=>setResponses({})}><RotateCcw size={14}/> Clear</Button>
        <Button variant="primary" onClick={submit} disabled={!started||(!finished&&!(mode==='challenge'&&!playing))}><Send size={15}/> Submit &amp; Check Answers</Button>
      </div>
      {!finished&&<p style={{fontSize:'.8rem',color:'var(--nb-muted)'}}>Play the recording to the end to submit your answers.</p>}
    </Card>
  </div>;
}
