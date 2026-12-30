import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Download, Headphones, Clock, Trash2 } from 'lucide-react';
import { Badge, Button, Card } from '@nextband/ui';
import { FULL_LISTENING_PACKS, fullExamRoute, fullListeningBytes, fullListeningDuration, FULL_REVIEW_SECONDS,type FullListeningPack } from '../../fixtures/fullListening.ts';
import { useAppStore } from '../../app/store.tsx';
import { downloadPack,hasPack,removePack } from './fullAudio.ts';
function PackCard({pack}:{pack:FullListeningPack}){
 const {attempts,seenSetIds}=useAppStore();
 const latest=attempts.find(a=>a.setId===pack.id);
 const seen=seenSetIds.includes(pack.id)||!!latest;
 const [offline,setOffline]=useState(false),[busy,setBusy]=useState(false),[progress,setProgress]=useState(0),[error,setError]=useState('');
 const ctrl=useRef<AbortController|null>(null);
 useEffect(()=>{let alive=true;void hasPack(pack).then(ok=>{if(alive)setOffline(ok)});return()=>{alive=false;ctrl.current?.abort()};},[pack]);
 async function toggle(){setBusy(true);setError('');const c=new AbortController();ctrl.current=c;try{if(offline){await removePack(pack);setOffline(false);}else{setProgress(0);await downloadPack(pack,setProgress,c.signal);setOffline(true);}}catch{if(!c.signal.aborted)setError('Download unavailable. Check internet or free storage and retry.');}finally{setBusy(false);}}
 return <Card className="nb-stack nb-full-pack">
  <div className="nb-row-between"><Badge tone="skill-listening"><Headphones size={14}/> Listening</Badge><Badge tone={seen?'neutral':'success'}>{seen?'Seen / revision':'Unseen'}</Badge></div>
  <div><h2>{pack.title}</h2><p className="nb-full-muted">{pack.theme}</p></div>
  <div className="nb-full-stats"><span><Clock size={16}/> ~{Math.ceil((fullListeningDuration(pack)+FULL_REVIEW_SECONDS)/60)} min</span><span>4 parts</span><span>40 questions</span></div>
  {latest&&<p className="nb-full-muted">Latest: <strong>{latest.rawScore}/40</strong> {latest.assessmentStatus==='interrupted'?'(partial)':''} · <Link to={'/results/'+latest.attemptId}>review result</Link></p>}
  <Link className="nb-btn nb-btn-primary" to={fullExamRoute(pack)}>{seen?'Retake exam simulation':'Start exam simulation'} <ArrowRight size={16}/></Link>
  <div className="nb-full-practice-links"><small>Practice a part (caption & replay)</small><div>{pack.parts.map(p=><Link key={p.part} className="nb-btn nb-btn-secondary nb-btn-sm" to={fullExamRoute(pack,p.part)}>Part {p.part}</Link>)}</div><small>Practising a part marks this test as seen.</small></div>
  <Button variant="ghost" size="sm" onClick={toggle} disabled={busy}>{busy?'Downloading '+progress+'/4…':offline?<><CheckCircle2 size={15}/> Offline ready <Trash2 size={14}/> Remove</>:<><Download size={15}/> Download offline · {(fullListeningBytes(pack)/1e6).toFixed(1)} MB</>}</Button>
  {error&&<p role="alert" className="nb-full-muted">{error}</p>}
 </Card>
}
export function FullListeningCatalog(){
 if(!FULL_LISTENING_PACKS.length)return null;
 return <section className="nb-stack"><div className="nb-row-between"><div><h2>Full Listening Test Library</h2><p className="nb-full-muted">Academic & General Training share the same listening bank.</p></div><Badge tone="primary">{FULL_LISTENING_PACKS.length} tests</Badge></div>
  <div className="nb-full-catalog">{FULL_LISTENING_PACKS.map(p=><PackCard key={p.id} pack={p}/>)}</div>
  <p className="nb-full-muted">Original NextBand material, IELTS-style format. Not official Cambridge tests. Raw scores only.</p>
 </section>
}
