import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { Badge, Card, SegmentedControl } from '@nextband/ui';
import { ASSETS_3D } from '../../assets/3d/index.ts';
import { PRACTICE_BANK, setRoute } from '../../fixtures/contentBank.ts';
import { TRAINING_WRITING_TASKS,SPEAKING_SETS } from '../../fixtures/trainingContent.ts';
import { useAppStore } from '../../app/store.tsx';
import { availableFor, rankUnseenSets } from '../../app/training.ts';

export const PracticeHubPage:React.FC=()=>{
 const {attempts,seenSetIds,readingDrafts,profile}=useAppStore();
 const [params]=useSearchParams();
 const [skill,setSkill]=useState<'all'|'reading'|'listening'>(params.get('skill')==='reading'?'reading':params.get('skill')==='listening'?'listening':'all');
 const [status,setStatus]=useState<'all'|'unseen'|'seen'>(params.get('status')==='seen'?'seen':'unseen');
 const accessible=PRACTICE_BANK.filter(s=>availableFor(s,profile.track));
 const isSeen=(id:string)=>seenSetIds.includes(id)||attempts.some(a=>a.setId===id);
 const recommended=rankUnseenSets(accessible,attempts,seenSetIds,profile.track,'reading',profile.targetBand)[0]??rankUnseenSets(accessible,attempts,seenSetIds,profile.track,'listening',profile.targetBand)[0];
 const cards=accessible.filter(s=>(skill==='all'||s.skill===skill)&&(status==='all'||(status==='seen'?isSeen(s.id):!isSeen(s.id))));
 const draft=accessible.find(s=>readingDrafts[s.id]&&!attempts.some(a=>a.setId===s.id));
 return <div className="nb-stack-lg">
   <section className="nb-hero-banner nb-listening-hero"><div className="nb-stack-sm"><Badge tone="primary">{profile.track==='academic'?'Academic':'General Training'}</Badge><h1>IELTS practice library</h1><p style={{color:'var(--nb-muted)'}}>{accessible.filter(s=>!isSeen(s.id)).length} fresh drills remaining · {accessible.length} available</p><p style={{fontSize:'.85rem',color:'var(--nb-muted)'}}>Train on new passages and recordings. Seen material remains available for revision.</p><div className="nb-row">{draft?<Link className="nb-btn nb-btn-primary" to={setRoute(draft.id)}>Resume unfinished drill <ArrowRight size={15}/></Link>:recommended?<Link className="nb-btn nb-btn-primary" to={setRoute(recommended.id)}>Start recommended drill <ArrowRight size={15}/></Link>:<Link className="nb-btn nb-btn-primary" to="/review">Review mistakes</Link>}<Link className="nb-btn nb-btn-secondary" to="/mock">Mini mocks</Link></div></div><img src={ASSETS_3D.reading} alt="" width={115} height={115} className="nb-hero-art-sm"/></section>
   <div className="nb-grid-2">
    <Card className="nb-stack-sm"><Badge tone="skill-writing">Writing</Badge><h2>Writing Studio</h2><p>{TRAINING_WRITING_TASKS.filter(t=>t.track==='both'||t.track===profile.track).length} original tasks</p><Link className="nb-btn nb-btn-secondary" to="/writing">Open studio <ArrowRight size={14}/></Link></Card>
    <Card className="nb-stack-sm"><Badge tone="skill-speaking">Speaking</Badge><h2>Speaking Studio</h2><p>{SPEAKING_SETS.length} topic sets · Parts 1–3</p><Link className="nb-btn nb-btn-secondary" to="/speaking">Open studio <ArrowRight size={14}/></Link></Card>
   </div>
   <div className="nb-stack-sm"><SegmentedControl ariaLabel="Filter skill" value={skill} onChange={setSkill} options={[{value:'all',label:'Reading + Listening'},{value:'reading',label:'Reading'},{value:'listening',label:'Listening'}]}/><SegmentedControl ariaLabel="Filter freshness" value={status} onChange={setStatus} options={[{value:'unseen',label:'Unseen'},{value:'seen',label:'Seen / revision'},{value:'all',label:'All'}]}/></div>
   {!cards.length&&<Card className="nb-stack-sm"><h2>No {status==='unseen'?'fresh':'matching'} sets here</h2><p>Switch skills or review completed material. We will not relabel an old set as new.</p><button className="nb-btn nb-btn-secondary" onClick={()=>setStatus('all')}>Show all sets</button></Card>}
   <div className="nb-grid-2">{cards.map(s=>{const last=attempts.find(a=>a.setId===s.id);return <Card key={s.id} className="nb-stack-sm">
     <div className="nb-row-between"><Badge tone={s.skill==='reading'?'skill-reading':'skill-listening'}>{s.skill}</Badge><Badge tone={isSeen(s.id)?'neutral':'success'}>{isSeen(s.id)?'Seen':'Unseen'}</Badge></div>
     <h2 style={{fontSize:'1.08rem'}}>{s.title}</h2><p style={{fontSize:'.85rem',color:'var(--nb-muted)'}}>{s.questions.length} questions · {s.difficulty}</p>
     <span className="nb-row" style={{fontSize:'.8rem',color:'var(--nb-muted)'}}><Clock size={13}/>{s.estimatedMinutes} min</span>
     <div className="nb-row"><Link className="nb-btn nb-btn-primary" to={setRoute(s.id)}>{readingDrafts[s.id]?'Resume':last?'Retake':isSeen(s.id)?'Open seen drill':'Start drill'} <ArrowRight size={14}/></Link>{last&&<Link className="nb-btn nb-btn-secondary nb-btn-sm" to={'/results/'+last.attemptId}>Last result {last.rawScore}/{last.totalQuestions}</Link>}</div>
   </Card>})}</div>
 </div>;
};
