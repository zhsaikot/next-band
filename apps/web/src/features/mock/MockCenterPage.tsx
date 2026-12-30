import { FullMockCatalog } from '../full-mock/FullMockCatalog.tsx';
import { FULL_MOCK_PACKS,trackLabel } from '../../fixtures/fullMocks.ts';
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

 const first=firstAttempts(attempts);
 return <div className="nb-stack-lg">
  <section className="nb-hero-banner nb-listening-hero nb-mock-center-hero"><div className="nb-stack-sm"><Badge tone="primary"><ClipboardCheck size={14}/> IELTS assessment bank</Badge><h1>IELTS Mock Center</h1><p>{FULL_MOCK_PACKS.length} complete four-skill mock tests · Academic & General Training</p><p style={{fontSize:'.88rem',color:'var(--nb-muted)'}}>Train with complete test sessions and review each section. Short mini mocks remain separate practice.</p></div><img src={ASSETS_3D.targetJourney} alt="" width={110} height={110} className="nb-hero-art-sm"/></section>
  <FullMockCatalog/>
    {!fresh.length&&<Card><h2>All mini mocks have been seen</h2><p style={{color:'var(--nb-muted)'}}>You can retake them for review, but retake results won't replace your first attempt accuracy.</p></Card>}
  <h2>Independent mini mocks · {trackLabel(profile.track)}</h2>
  <div className="nb-grid-2">{sets.map(s=>{const latest=attempts.find(a=>a.setId===s.id),initial=first.find(a=>a.setId===s.id);return <Card key={s.id} className="nb-stack">
   <div className="nb-row-between"><Badge tone={s.skill==='reading'?'skill-reading':'skill-listening'}>{s.skill}</Badge><Badge tone={seen(s.id)?'neutral':'success'}>{seen(s.id)?'Seen / revision':'Unseen'}</Badge></div>
   <h2 style={{fontSize:'1.18rem'}}>{s.title}</h2><p style={{color:'var(--nb-muted)',fontSize:'.9rem'}}>{s.questions.length} questions · {s.skill==='listening'?'One-play audio':'Two new passages'} · No hints before submit</p><span className="nb-row"><Clock size={14}/>{s.estimatedMinutes} min</span>
   {initial&&<p style={{fontSize:'.86rem'}}>First attempt: <strong>{initial.rawScore}/{initial.totalQuestions}</strong>{latest&&latest.attemptId!==initial.attemptId?' · Retake '+latest.rawScore+'/'+latest.totalQuestions:''}</p>}
   <Link className="nb-btn nb-btn-primary" to={setRoute(s.id)}>{readingDrafts[s.id]?'Resume mini mock':latest?'Retake for revision':seen(s.id)?'Open seen assessment':'Start unseen assessment'} <ArrowRight size={15}/></Link>
   {latest&&<Link className="nb-btn nb-btn-secondary" to={'/results/'+latest.attemptId}>Review last result</Link>}
  </Card>})}</div>
  <Card className="nb-stack-sm"><h2>Writing & Speaking practice</h2><p>Use new tasks from the studios. Use individual studios for practice; full timed Writing and Speaking are included in the complete mocks above. Examiner-calibrated bands are not available.</p><div className="nb-row"><Link className="nb-btn nb-btn-secondary" to="/writing">Writing</Link><Link className="nb-btn nb-btn-secondary" to="/speaking">Speaking</Link></div></Card>
 </div>;
};
