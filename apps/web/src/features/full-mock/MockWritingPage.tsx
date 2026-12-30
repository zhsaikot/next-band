import {useEffect,useRef,useState} from 'react';
import {Navigate,useNavigate,useParams} from 'react-router-dom';
import {ArrowRight,CheckCircle2,Clock,PenLine} from 'lucide-react';
import {countWords} from '@nextband/domain';
import {Badge,Button,Card} from '@nextband/ui';
import {useAppStore} from '../../app/store.tsx';
import {nextMockStage,type FullMockSession,type MockWritingDraft} from '../../app/fullMockSession.ts';
import {findFullMock,trackLabel,type AcademicChart,type FullMockPack,type MockWritingTask} from '../../fixtures/fullMocks.ts';
import {MissingMockSession} from './MockSessionPage.tsx';
import {fullMockRoute} from './FullMockCatalog.tsx';
import {MockExamHeader,MockConfirm,useMockClock} from './MockExamUI.tsx';
const palette=['#0a6d62','#6b64ac','#d18d50','#2c85ab','#9f567e','#67743a'];
export function WritingChart({chart}:{chart:AcademicChart}){
 const max=Math.max(1,...chart.rows.flatMap(r=>r.values));
 const nonnegative=chart.rows.every(r=>r.values.every(v=>v>=0));
 return <figure className="nb-writing-chart"><figcaption>{chart.title} <small>· {chart.unit}</small></figcaption>
  {nonnegative&&<div className="nb-writing-bars" aria-hidden="true"><div className="nb-writing-chart-legend">{chart.columns.map((c,i)=><span key={c}><i style={{background:palette[i%palette.length]}}/>{c}</span>)}</div>{chart.rows.map(row=><div className="nb-writing-bar-row" key={row.label}><strong>{row.label}</strong><div>{row.values.map((v,i)=><div className="nb-writing-bar-line" key={i}><div className="nb-writing-bar-track"><span style={{width:(v/max*100)+'%',background:palette[i%palette.length]}}/></div><b>{v}</b></div>)}</div></div>)}</div>}
  <div className="nb-writing-table-wrap"><table><caption className="nb-sr-only">{chart.title} ({chart.unit})</caption><thead><tr><th scope="col">Category</th>{chart.columns.map(c=><th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{chart.rows.map(r=><tr key={r.label}><th scope="row">{r.label}</th>{r.values.map((v,i)=><td key={i}>{v}</td>)}</tr>)}</tbody></table></div>
  <p className="nb-full-muted">Original illustrative data for this practice task.</p>
 </figure>
}
export function WritingPrompt({task,number}:{task:MockWritingTask;number:1|2}){
 return <div className="nb-stack"><Badge tone="neutral">TASK {number}</Badge><h1 style={{fontSize:'1.35rem'}}>Writing Task {number}</h1><p className="nb-full-muted">You should spend about {number===1?20:40} minutes on this task.</p><p className="nb-mock-writing-prompt">{task.prompt}</p>{task.chart&&<WritingChart chart={task.chart}/>}
  {task.bullets&&<ul className="nb-mock-bullets">{task.bullets.map(b=><li key={b}>{b}</li>)}</ul>}
  {task.salutation&&<p>Begin your letter: <strong>{task.salutation}</strong></p>}
  {!/write at least/i.test(task.prompt)&&<p><strong>Write at least {number===1?150:250} words.</strong></p>}
 </div>
}
export function MockWritingPage(){
 const {sessionId}=useParams(),{fullMockSessions,beginMockWriting}=useAppStore();
 const session=sessionId?fullMockSessions[sessionId]:undefined,pack=session?findFullMock(session.packId):undefined;
 const [error,setError]=useState('');
 if(!session||!pack||session.version!==pack.version)return <MissingMockSession/>;
 if(nextMockStage(session)!=='writing')return <Navigate to={fullMockRoute(session.id)} replace/>;
 if(session.writingDraft)return <WritingRun key={session.id} session={session} pack={pack} draft={session.writingDraft}/>;
 return <div className="nb-exam-page"><MockExamHeader title={pack.title+' · Writing'} subtitle={trackLabel(session.track)+' · Section 3 of 4'} back={fullMockRoute(session.id)}/><main className="nb-exam-setup"><Card className="nb-stack"><Badge tone="skill-writing"><PenLine size={15}/> Writing · Section 3 of 4</Badge><h1>{trackLabel(session.track)} Writing</h1><p>2 tasks · 60 minutes · typed responses</p><div className="nb-exam-instructions"><strong>Before you begin</strong><ul><li>Task 1: {session.track==='academic'?'describe visual data':'write a letter'} (at least 150 words, about 20 minutes).</li><li>Task 2: essay (at least 250 words, about 40 minutes).</li><li>Both tasks share one 60-minute clock. It continues during reloads and when you leave.</li><li>Responses save on this browser. Time expiry automatically submits both tasks.</li><li>Writing is saved for self-review. No official or invented band score is generated.</li></ul></div>{error&&<p role="alert">{error}</p>}<Button onClick={()=>{if(!beginMockWriting(session.id))setError('Could not start. Check browser storage and retry.')}}><Clock size={18}/> Begin 60-minute Writing</Button></Card></main></div>
}
function WritingRun({session,pack,draft}:{session:FullMockSession;pack:FullMockPack;draft:MockWritingDraft}){
 const navigate=useNavigate(),{saveMockWriting,submitMockWriting}=useAppStore();
 const [responses,setResponses]=useState<[string,string]>(draft.responses),[active,setActive]=useState<0|1>(draft.activeTask),[mobileTab,setMobileTab]=useState<'prompt'|'editor'>('prompt');
 const [confirm,setConfirm]=useState<'exit'|'submit'|null>(null),[saveError,setSaveError]=useState(false),[submitError,setSubmitError]=useState(false);
 const remaining=useMockClock(draft.deadline),latest=useRef(responses),submitted=useRef(false),auto=useRef(false);latest.current=responses;
 const tasks=pack.writing[session.track],task=active===0?tasks.task1:tasks.task2;
 useEffect(()=>{if(!saveError){setResponses(draft.responses);setActive(draft.activeTask)}},[draft.responses,draft.activeTask,saveError]);
 function save(next:[string,string],taskIndex:0|1){setSaveError(!saveMockWriting(session.id,{responses:next,activeTask:taskIndex}));}
 function submit(){if(submitted.current)return;submitted.current=true;if(submitMockWriting(session.id,latest.current))navigate(fullMockRoute(session.id),{replace:true});else{submitted.current=false;setConfirm(null);setSubmitError(true)}}
 const submitRef=useRef(submit);submitRef.current=submit;
 useEffect(()=>{if(remaining===0&&!auto.current){auto.current=true;submitRef.current()}},[remaining]);
 function switchTask(index:0|1){setActive(index);if(remaining>0)save(responses,index);setMobileTab('prompt');window.scrollTo({top:0,behavior:'smooth'})}
 function answer(text:string){if(remaining<=0)return;const next=[...responses] as [string,string];next[active]=text;setResponses(next);save(next,active)}
 return <div className="nb-exam-page"><MockExamHeader title={pack.title+' · Writing'} subtitle={trackLabel(session.track)+' · Section 3 of 4'} remaining={remaining} back={fullMockRoute(session.id)} onBack={()=>setConfirm('exit')}/>
  <section className="nb-exam-status"><div><Badge tone="skill-writing"><PenLine size={15}/> Writing</Badge><strong>{trackLabel(session.track)}</strong><span className="nb-full-muted">Shared 60-minute timer · {saveError?'Unsaved changes':'Saved locally'}</span></div><span className="nb-full-muted">Task 2 carries twice the weight</span></section>
  {(saveError||submitError)&&<Card className="nb-exam-alert"><p role="alert">{submitError?'Could not submit. Your responses remain on screen. Free browser storage and retry.':'Your latest change could not be saved. Retry before leaving.'}</p><Button onClick={()=>submitError?submit():save(responses,active)}>{submitError?'Retry submission':'Retry saving'}</Button></Card>}
  <div className="nb-mock-mobile-tabs"><button className={mobileTab==='prompt'?'active':''} onClick={()=>setMobileTab('prompt')}>Task prompt</button><button className={mobileTab==='editor'?'active':''} onClick={()=>setMobileTab('editor')}>Write answer · {countWords(responses[active])} words</button></div>
  <main className={'nb-mock-writing-grid nb-mobile-view-'+mobileTab}>
   <section className="nb-mock-writing-prompt-panel"><WritingPrompt task={task} number={(active+1) as 1|2}/><Button className="nb-mock-mobile-only" variant="secondary" onClick={()=>{setMobileTab('editor');window.scrollTo({top:0,behavior:'smooth'})}}>Open editor <ArrowRight size={16}/></Button></section>
   <section className="nb-mock-writing-editor"><div className="nb-row-between"><h2>Task {active+1} response</h2><Badge tone={countWords(responses[active])>=(active===0?150:250)?'success':'neutral'}>{countWords(responses[active])}/{active===0?150:250} words</Badge></div><textarea className="nb-text-input nb-mock-essay" aria-label={'Task '+(active+1)+' response'} placeholder="Write your response here…" disabled={remaining<=0} maxLength={30000} spellCheck={false} autoCorrect="off" value={responses[active]} onChange={e=>answer(e.target.value)}/><p className="nb-full-muted">Your essay is saved locally. No hints, model answer or grammar correction during this test.</p></section>
  </main>
  <footer className="nb-exam-footer nb-mock-writing-footer"><div className="nb-exam-tabs">{([0,1] as const).map(i=><button key={i} type="button" className={active===i?'active':''} onClick={()=>switchTask(i)}>Task {i+1}<small>{countWords(responses[i])} words</small></button>)}</div><span className="nb-full-muted">Task 1 min. 150 · Task 2 min. 250</span><Button size="sm" onClick={()=>setConfirm('submit')}><CheckCircle2 size={16}/> Submit Writing</Button></footer>
  {confirm&&<MockConfirm title={confirm==='exit'?'Return to full mock?':'Submit both Writing tasks?'} description={confirm==='exit'?'Your saved responses remain. The timer continues while you are away.':'Task 1: '+countWords(responses[0])+' words. Task 2: '+countWords(responses[1])+' words. Both responses will be saved for self-review and Speaking will unlock.'} confirmLabel={confirm==='exit'?'Return to session':'Submit now'} onCancel={()=>setConfirm(null)} onConfirm={()=>{setConfirm(null);if(confirm==='exit'){if(!saveError)navigate(fullMockRoute(session.id))}else submit()}}/>}
 </div>
}
