import {useEffect,useMemo,useRef,useState} from 'react';
import {Navigate,useNavigate,useParams} from 'react-router-dom';
import {ArrowLeft,ArrowRight,BookOpen,CheckCircle2,Flag,Clock} from 'lucide-react';
import {Badge,Button,Card} from '@nextband/ui';
import {useAppStore} from '../../app/store.tsx';
import {elapsedTimed,nextMockStage,type FullMockSession,type MockReadingDraft} from '../../app/fullMockSession.ts';
import {findFullMock,gradeMockReading,mockReadingSet,sectionQuestions,trackLabel,type FullMockPack} from '../../fixtures/fullMocks.ts';
import {MissingMockSession} from './MockSessionPage.tsx';
import {fullMockRoute} from './FullMockCatalog.tsx';
import {MockExamHeader,MockConfirm,useMockClock} from './MockExamUI.tsx';

export function MockReadingPage(){
 const {sessionId}=useParams(),{fullMockSessions,beginMockReading}=useAppStore();
 const session=sessionId?fullMockSessions[sessionId]:undefined,pack=session?findFullMock(session.packId):undefined;
 const [error,setError]=useState('');
 if(!session||!pack||session.version!==pack.version)return <MissingMockSession/>;
 if(nextMockStage(session)!=='reading')return <Navigate to={fullMockRoute(session.id)} replace/>;
 if(session.readingDraft)return <ReadingRun key={session.id} session={session} pack={pack} draft={session.readingDraft}/>;
 return <div className="nb-exam-page"><MockExamHeader title={pack.title+' · Reading'} subtitle={trackLabel(session.track)+' · Section 2 of 4'} back={fullMockRoute(session.id)}/><main className="nb-exam-setup"><Card className="nb-stack"><Badge tone="skill-reading"><BookOpen size={15}/> Reading · Section 2 of 4</Badge><h1>{trackLabel(session.track)} Reading</h1><p>3 sections · 40 questions · 60 minutes</p><div className="nb-exam-instructions"><strong>Before you begin</strong><ul><li>Read three sections and answer all 40 questions.</li><li>Read each question's instructions and word limit. Select the appropriate response for choice and matching questions.</li><li>Navigate between passages, flag questions and return to them.</li><li>The 60-minute clock starts when you begin and continues if you leave or reload. Answers save on this browser; time expiry automatically submits.</li></ul></div><p className="nb-full-muted">Original practice material. Raw score only, not an official IELTS band.</p>{error&&<p role="alert">{error}</p>}<Button onClick={()=>{if(!beginMockReading(session.id))setError('Could not start. Check browser storage and retry.')}}><Clock size={18}/> Begin 60-minute Reading</Button></Card></main></div>;
}
function ReadingRun({session,pack,draft}:{session:FullMockSession;pack:FullMockPack;draft:MockReadingDraft}){
 const navigate=useNavigate(),{recordAttempt,saveMockReading}=useAppStore();
 const content=pack.reading[session.track],set=useMemo(()=>mockReadingSet(pack,session.track),[pack,session.track]);
 const [responses,setResponses]=useState(draft.responses),[flags,setFlags]=useState(draft.flags),[section,setSection]=useState(draft.section);
 const [mobileTab,setMobileTab]=useState<'passage'|'questions'>('passage'),[confirm,setConfirm]=useState<'exit'|'submit'|null>(null),[saveError,setSaveError]=useState(false),[submitError,setSubmitError]=useState(false);
 const remaining=useMockClock(draft.deadline),latest=useRef(responses),submitted=useRef(false),auto=useRef(false);
 latest.current=responses;
 useEffect(()=>{if(!saveError){setResponses(draft.responses);setFlags(draft.flags);setSection(draft.section)}},[draft.responses,draft.flags,draft.section,saveError]);
 function save(patch:Partial<Pick<MockReadingDraft,'responses'|'flags'|'section'>>){
  const pending=saveError?{responses:{...responses,...(patch.responses??{})},flags:patch.flags??flags,section:patch.section??section}:patch;const ok=saveMockReading(session.id,pending);setSaveError(!ok);
 }
 function submit(){
  if(submitted.current)return;submitted.current=true;
  const result=gradeMockReading(pack,session.track,latest.current,elapsedTimed(draft.startedAt,draft.deadline),'att-full-r-'+session.id,draft.retake);
  if(recordAttempt(result,session.id))navigate(fullMockRoute(session.id),{replace:true});else{submitted.current=false;setConfirm(null);setSubmitError(true)}
 }
 const submitRef=useRef(submit);submitRef.current=submit;
 useEffect(()=>{if(remaining===0&&!auto.current){auto.current=true;submitRef.current()}},[remaining]);
 const active=content.sections[Math.min(Math.max(0,section),2)],qs=sectionQuestions(set,content,Math.min(Math.max(0,section),2));
 const answered=set.questions.filter(q=>responses[q.id]?.trim()).length;
 function jump(index:number,question?:string){
  setSection(index);if(remaining>0)save({section:index});
  setMobileTab('questions');
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const el=question?document.getElementById('mock-r-'+question):document.querySelector('.nb-mock-reading-questions h2');el?.scrollIntoView({block:'start',behavior:'smooth'})}));
 }
 function answer(id:string,value:string){
  if(remaining<=0)return;setResponses(prev=>({...prev,[id]:value}));save({responses:{[id]:value}});
 }
 function flag(id:string){if(remaining<=0)return;const next=flags.includes(id)?flags.filter(f=>f!==id):[...flags,id];setFlags(next);save({flags:next})}
 return <div className="nb-exam-page"><MockExamHeader title={pack.title+' · Reading'} subtitle={trackLabel(session.track)+' · Section 2 of 4'} remaining={remaining} back={fullMockRoute(session.id)} onBack={()=>setConfirm('exit')}/>
  <section className="nb-exam-status nb-mock-reading-status"><div><Badge tone="skill-reading"><BookOpen size={15}/> Reading</Badge><strong>{trackLabel(session.track)}</strong><span className="nb-full-muted">{answered}/40 answered · {saveError?'Unsaved changes':'Saved locally'}</span></div><progress max={40} value={answered}/></section>
  {(saveError||submitError)&&<Card className="nb-exam-alert"><p role="alert">{submitError?'Could not save the result. Your answers are still on screen. Free browser storage and retry.':'Your browser could not save the latest change. Do not leave until you retry.'}</p><Button onClick={()=>submitError?submit():save({responses,flags,section})}>{submitError?'Retry submission':'Retry saving'}</Button></Card>}
  <div className="nb-mock-mobile-tabs"><button className={mobileTab==='passage'?'active':''} onClick={()=>setMobileTab('passage')}>Read passage</button><button className={mobileTab==='questions'?'active':''} onClick={()=>setMobileTab('questions')}>Questions {qs[0]?.position}–{qs.at(-1)?.position}</button></div>
  <main className={'nb-mock-reading-grid nb-mobile-view-'+mobileTab}>
   <article className="nb-mock-reading-passage"><div className="nb-stack-sm"><Badge tone="neutral">SECTION {section+1} OF 3</Badge><h1>{active.title}</h1>{active.paragraphs.map(p=><div className="nb-mock-reading-paragraph" key={p.label}><strong>{p.label}</strong><p>{p.text}</p></div>)}<Button variant="secondary" className="nb-mock-mobile-only" onClick={()=>{setMobileTab('questions');window.scrollTo({top:0,behavior:'smooth'})}}>Go to questions <ArrowRight size={15}/></Button></div></article>
   <section className="nb-exam-questions nb-mock-reading-questions"><div className="nb-row-between"><h2>Questions {qs[0]?.position}–{qs.at(-1)?.position}</h2><Badge tone="neutral">{qs.filter(q=>responses[q.id]?.trim()).length}/{qs.length}</Badge></div>
    {qs.map(q=><article className="nb-exam-question" id={'mock-r-'+q.id} key={q.id}>
     <div className="nb-exam-q-title"><span className="nb-exam-qnumber">{q.position}</span><div><strong>{q.prompt}</strong><small>{q.instruction}</small></div><button className={'nb-exam-flag'+(flags.includes(q.id)?' selected':'')} type="button" aria-label={'Flag question '+q.position} aria-pressed={flags.includes(q.id)} disabled={remaining<=0} onClick={()=>flag(q.id)}><Flag size={18}/></button></div>
     {q.options?<div className="nb-exam-options" role="group" aria-label={'Question '+q.position}>{q.options.map(o=><label key={o.id} className={responses[q.id]===o.id?'selected':''}><input type="radio" name={q.id} value={o.id} checked={responses[q.id]===o.id} disabled={remaining<=0} onChange={()=>answer(q.id,o.id)}/><span>{q.type==='mcq_single'?o.id+'. ':''}{o.label}</span></label>)}</div>:<input className="nb-text-input nb-exam-input" aria-label={'Answer '+q.position} placeholder="Type your answer" autoComplete="off" spellCheck={false} maxLength={300} disabled={remaining<=0} value={responses[q.id]??''} onChange={e=>answer(q.id,e.target.value)}/>}
    </article>)}
    <div className="nb-row-between"><Button variant="secondary" disabled={section===0} onClick={()=>jump(section-1)}><ArrowLeft size={15}/> Previous section</Button><Button variant="secondary" disabled={section===2} onClick={()=>jump(section+1)}>Next section <ArrowRight size={15}/></Button></div>
   </section>
  </main>
  <footer className="nb-exam-footer nb-mock-reading-footer"><div className="nb-exam-tabs">{content.sections.map((_,i)=><button key={i} className={section===i?'active':''} onClick={()=>jump(i)}>Section {i+1}<small>{sectionQuestions(set,content,i).filter(q=>responses[q.id]?.trim()).length}/{sectionQuestions(set,content,i).length}</small></button>)}</div><div className="nb-exam-number-nav">{qs.map(q=><button key={q.id} aria-label={'Go to question '+q.position} className={[responses[q.id]?.trim()?'answered':'',flags.includes(q.id)?'flagged':''].join(' ')} onClick={()=>jump(section,q.id)}>{q.position}</button>)}</div><Button size="sm" onClick={()=>setConfirm('submit')}><CheckCircle2 size={16}/> Submit Reading</Button></footer>
  {confirm&&<MockConfirm title={confirm==='exit'?'Return to full mock?':'Submit Reading?'} description={confirm==='exit'?'Your saved answers remain. The timer will continue while you are away.':answered+'/40 answered. This submits your Reading section and unlocks Writing.'} confirmLabel={confirm==='exit'?'Return to session':'Submit now'} onCancel={()=>setConfirm(null)} onConfirm={()=>{setConfirm(null);if(confirm==='exit'){if(!saveError)navigate(fullMockRoute(session.id));else setSaveError(true)}else submit()}}/>}
 </div>
}
