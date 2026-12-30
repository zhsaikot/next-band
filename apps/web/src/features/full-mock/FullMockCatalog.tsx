import {useEffect,useRef,useState} from 'react';
import {Link,useNavigate,useSearchParams} from 'react-router-dom';
import {ArrowRight,Clock,ClipboardCheck,Headphones,BookOpen,PenLine,Mic,Download,Trash2} from 'lucide-react';
import type {ExamTrack} from '@nextband/domain';
import {Badge,Button,Card} from '@nextband/ui';
import {ASSETS_3D} from '../../assets/3d/index.ts';
import {useAppStore} from '../../app/store.tsx';
import {FULL_MOCK_PACKS,fullMockReadingId,trackLabel,type FullMockPack} from '../../fixtures/fullMocks.ts';
import {fullListeningDuration,fullListeningBytes,FULL_REVIEW_SECONDS,type FullListeningPack} from '../../fixtures/fullListening.ts';
import {MOCK_STAGES,completedMockStages} from '../../app/fullMockSession.ts';
import {downloadPack,hasPack,removePack} from '../listening/fullAudio.ts';
export const STAGE_META={
 listening:{label:'Listening',icon:Headphones,art:ASSETS_3D.listening,description:'4 parts · 40 questions',time:'~25 min'},
 reading:{label:'Reading',icon:BookOpen,art:ASSETS_3D.reading,description:'3 sections · 40 questions',time:'60 min'},
 writing:{label:'Writing',icon:PenLine,art:ASSETS_3D.writing,description:'2 tasks',time:'60 min'},
 speaking:{label:'Speaking',icon:Mic,art:ASSETS_3D.speaking,description:'3 parts · voice practice',time:'11–14 min'},
};
function FullMockDownload({pack}:{pack:FullListeningPack}){
 const [offline,setOffline]=useState(false),[busy,setBusy]=useState(false),[progress,setProgress]=useState(0),[error,setError]=useState('');const ctrl=useRef<AbortController|null>(null);
 useEffect(()=>{let alive=true;void hasPack(pack).then(ok=>{if(alive)setOffline(ok)});return()=>{alive=false;ctrl.current?.abort()}},[pack]);
 async function toggle(){setBusy(true);setError('');const c=new AbortController();ctrl.current=c;try{if(offline){await removePack(pack);setOffline(false)}else{setProgress(0);await downloadPack(pack,setProgress,c.signal);setOffline(true)}}catch{if(!c.signal.aborted)setError('Audio download unavailable. Check connection or storage.')}finally{setBusy(false)}}
 return <><Button variant="ghost" size="sm" className="nb-mock-download" disabled={busy} onClick={()=>void toggle()}>{busy?'Downloading '+progress+'/4…':offline?<><Trash2 size={14}/> Offline audio ready · Remove</>:<><Download size={14}/> Download audio · {(fullListeningBytes(pack)/1e6).toFixed(1)} MB</>}</Button>{error&&<p role="alert" className="nb-full-muted">{error}</p>}</>
}
export const fullMockRoute=(id:string)=>'/mock/session/'+id;
function PackTile({pack,track}:{pack:FullMockPack;track:ExamTrack}){
 const {fullMockSessions,seenSetIds,startFullMock}=useAppStore();
 const navigate=useNavigate();const [error,setError]=useState('');
 const sessions=Object.values(fullMockSessions).filter(s=>s.packId===pack.id&&s.track===track).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
 const active=sessions.find(s=>s.status==='active'),latest=sessions.find(s=>s.status==='completed');
 const seen=seenSetIds.includes(pack.listening.id)||seenSetIds.includes(fullMockReadingId(pack.id,track))||sessions.some(s=>s.status!=='abandoned');
 const minutes=Math.ceil((fullListeningDuration(pack.listening)+FULL_REVIEW_SECONDS)/60)+120+13;
 function start(){const id=startFullMock(pack.id,track);if(id)navigate(fullMockRoute(id));else setError('Unable to save your mock session. Check local browser storage and retry.')}
 return <Card className="nb-stack nb-mock-pack">
  <div className="nb-row-between"><Badge tone="primary"><ClipboardCheck size={14}/> Full IELTS Mock</Badge><Badge tone={active?'warning':seen?'neutral':'success'}>{active?'In progress':seen?'Seen / revision':'Unseen'}</Badge></div>
  <div className="nb-mock-pack-heading"><div><h2>{pack.title}</h2><p className="nb-full-muted">{pack.theme}</p></div><img src={ASSETS_3D.targetJourney} width={58} height={58} alt=""/></div>
  <div className="nb-mock-pack-track"><span>{trackLabel(track)}</span><span><Clock size={14}/> ~{Math.floor(minutes/60)}h {minutes%60}m</span></div>
  <div className="nb-mock-skills">{MOCK_STAGES.map(stage=>{const m=STAGE_META[stage];return <div key={stage}><img src={m.art} alt="" width={35} height={35}/><span><strong>{m.label}</strong><small>{m.description}</small></span></div>})}</div>
  {active&&<div className="nb-mock-progress"><div className="nb-row-between"><span>{completedMockStages(active)}/4 skills completed</span><strong>{completedMockStages(active)*25}%</strong></div><progress max={4} value={completedMockStages(active)}/></div>}
  {latest&&<p className="nb-full-muted">Completed · <Link to={fullMockRoute(latest.id)}>View previous report</Link></p>}
  <Button onClick={start}>{active?'Resume full mock':latest?'Retake full mock':'Start full mock'} <ArrowRight size={17}/></Button><FullMockDownload pack={pack.listening}/>
  {error&&<p role="alert" className="nb-full-muted">{error}</p>}
 </Card>
}
export function FullMockCatalog(){
 const {profile,fullMockSessions,attempts}=useAppStore();
 const [params,setParams]=useSearchParams();const requested=params.get('track');const track:ExamTrack=requested==='academic'||requested==='general_training'?requested:profile.track;
 const history=Object.values(fullMockSessions).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
 return <section className="nb-stack">
  <div className="nb-row-between nb-mock-catalog-heading"><div><h2>Complete IELTS Mock Tests</h2><p className="nb-full-muted">Each numbered test covers all four skills, with separate Reading/Writing for each track.</p></div><label className="nb-mock-track-picker"><span>Mock track</span><select aria-label="Mock track" className="nb-text-input" value={track} onChange={e=>{const next=new URLSearchParams(params);next.set('track',e.target.value);setParams(next,{replace:true})}}><option value="academic">Academic</option><option value="general_training">General Training</option></select></label></div>
  <div className="nb-mock-catalog">{FULL_MOCK_PACKS.map(pack=><PackTile pack={pack} track={track} key={pack.id+':'+track}/>)}</div>
  <p className="nb-full-muted">Independent practice simulation, not official IELTS. Listening recordings are slightly shorter than the official approximate duration. Reading and Writing each use a 60-minute clock. Speaking is self-guided, not an examiner interview.</p>
  {history.length>0&&<Card className="nb-stack"><div className="nb-row-between"><h2>Full mock history</h2><Badge tone="neutral">{history.length} sessions</Badge></div><div className="nb-mock-history">{history.map(s=>{
    const pack=FULL_MOCK_PACKS.find(p=>p.id===s.packId),l=attempts.find(a=>a.attemptId===s.listening?.attemptId),r=attempts.find(a=>a.attemptId===s.reading?.attemptId);
    return <Link key={s.id} className="nb-mock-history-row" to={fullMockRoute(s.id)}><span><strong>{pack?.title??s.packId}</strong><small>{trackLabel(s.track)} · {new Date(s.createdAt).toLocaleDateString()} · {completedMockStages(s)}/4 skills</small></span><span className="nb-row"><Badge tone={s.status==='completed'?'success':s.status==='active'?'warning':'neutral'}>{s.status}</Badge>{s.status!=='active'&&l&&<small>L {l.rawScore}/40</small>}{s.status!=='active'&&r&&<small>R {r.rawScore}/40</small>}<ArrowRight size={16}/></span></Link>
  })}</div></Card>}
 </section>
}
