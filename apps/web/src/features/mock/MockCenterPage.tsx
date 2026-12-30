import { FullListeningCatalog } from '../listening/FullListeningCatalog.tsx';
import { FULL_LISTENING_PACKS, fullExamRoute } from '../../fixtures/fullListening.ts';
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ClipboardCheck } from 'lucide-react';
import { Badge, Card } from '@nextband/ui';
import { useAppStore } from '../../app/store.tsx';
import { MOCK_BANK, setRoute } from '../../fixtures/contentBank.ts';
import { availableFor, firstAttempts } from '../../app/training.ts';
import { ASSETS_3D } from '../../assets/3d/index.ts';
export const MockCenterPage:React.FC=()=>{
 const {profile,attempts,seenSetIds,readingDrafts}=useAppStore();
 const sets=MOCK_BANK.filter(s=>availableFor(s,profile.track));
 const seen=(id:string)=>seenSetIds.includes(id)||attempts.some(a=>a.setId===id);
 const fresh=sets.filter(s=>!seen(s.id));
 const freshFull=FULL_LISTENING_PACKS.filter(p=>!seen(p.id));
 const first=firstAttempts(attempts);
 return <div className="nb-stack-lg">
  <section className="nb-hero-banner nb-listening-hero"><div className="nb-stack-sm"><Badge tone="primary"><ClipboardCheck size={14}/> IELTS assessment bank</Badge><h1>IELTS Mock Center</h1><p>{freshFull.length} fresh full Listening tests · {fresh.length} unseen of {sets.length} mini mocks</p><p style={{fontSize:'.88rem',color:'var(--nb-muted)'}}>Full Listening simulations and independent short assessments. Mini mocks are not full 40-question tests; all scores are practice feedback.</p><div className="nb-row">{freshFull[0]&&<Link className="nb-btn nb-btn-primary" to={fullExamRoute(freshFull[0])}>Start full Listening test <ArrowRight size={15}/></Link>}{fresh[0]&&<Link className={'nb-btn '+(freshFull.length?'nb-btn-secondary':'nb-btn-primary')} to={setRoute(fresh[0].id)}>Start mini mock <ArrowRight size={15}/></Link>}</div></div><img src={ASSETS_3D.targetJourney} alt="" width={110} height={110} className="nb-hero-art-sm"/></section>
  <FullListeningCatalog/>
    {!fresh.length&&<Card><h2>All mini mocks have been seen</h2><p style={{color:'var(--nb-muted)'}}>You can retake them for review, but retake results won't replace your first attempt accuracy.</p></Card>}
  <h2>Independent mini mocks</h2>
  <div className="nb-grid-2">{sets.map(s=>{const latest=attempts.find(a=>a.setId===s.id),initial=first.find(a=>a.setId===s.id);return <Card key={s.id} className="nb-stack">
   <div className="nb-row-between"><Badge tone={s.skill==='reading'?'skill-reading':'skill-listening'}>{s.skill}</Badge><Badge tone={seen(s.id)?'neutral':'success'}>{seen(s.id)?'Seen / revision':'Unseen'}</Badge></div>
   <h2 style={{fontSize:'1.18rem'}}>{s.title}</h2><p style={{color:'var(--nb-muted)',fontSize:'.9rem'}}>{s.questions.length} questions · {s.skill==='listening'?'One-play audio':'Two new passages'} · No hints before submit</p><span className="nb-row"><Clock size={14}/>{s.estimatedMinutes} min</span>
   {initial&&<p style={{fontSize:'.86rem'}}>First attempt: <strong>{initial.rawScore}/{initial.totalQuestions}</strong>{latest&&latest.attemptId!==initial.attemptId?' · Retake '+latest.rawScore+'/'+latest.totalQuestions:''}</p>}
   <Link className="nb-btn nb-btn-primary" to={setRoute(s.id)}>{readingDrafts[s.id]?'Resume mini mock':latest?'Retake for revision':seen(s.id)?'Open seen assessment':'Start unseen assessment'} <ArrowRight size={15}/></Link>
   {latest&&<Link className="nb-btn nb-btn-secondary" to={'/results/'+latest.attemptId}>Review last result</Link>}
  </Card>})}</div>
  <Card className="nb-stack-sm"><h2>Writing & Speaking practice</h2><p>Use new tasks from the studios. Full timed IELTS-format assessment and examiner-calibrated evaluation are a future phase.</p><div className="nb-row"><Link className="nb-btn nb-btn-secondary" to="/writing">Writing</Link><Link className="nb-btn nb-btn-secondary" to="/speaking">Speaking</Link></div></Card>
 </div>;
};
