import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, Flame, CheckCircle2, ChevronLeft, ChevronRight, CircleCheck, Clock3, Headphones, RotateCcw, Search, Sparkles, Target, Volume2, VolumeX, XCircle } from 'lucide-react';
import { getDhakaDateKey, isDueToday, nextSrsInterval, type VocabCard } from '@nextband/domain';
import { Badge, Button, Card } from '@nextband/ui';
import { ASSETS_3D } from '../../assets/3d/index.ts';
import { useAppStore } from '../../app/store.tsx';
import { buildVocabularyQuiz, VOCAB_CATALOG, VOCAB_DETAILS, vocabularyGoal, type VocabularyOutcome, type VocabularyQuestion } from '../../app/vocabulary.ts';
import { useVocabularyAudio } from './useVocabularyAudio.ts';
import { DictionaryPanel, SaveButton, SavedWordsPanel } from './DictionaryPanel.tsx';
import { curatedEntry } from '../../app/dictionary.ts';
import { Link, useSearchParams } from 'react-router-dom';

type Mode='daily'|'study'|'quiz'|'bank'|'dictionary'|'saved';
const modeFromUrl=(mode:string|null):Mode=>mode==='revision'?'study':mode==='dictionary'?'dictionary':mode==='saved'?'saved':'daily';
export function VocabularyPage(){return <div className="nb-stack-lg"><header className="nb-ielts-heading"><div><span className="nb-ielts-kicker">IELTS LANGUAGE BUILDER</span><h1>Vocabulary Studio</h1><p>Your daily words, English dictionary and personal word collection.</p></div><Link to="/review" className="nb-text-link"><RotateCcw size={15}/> Mistake Notebook</Link></header><VocabularyStudio/></div>;}

type AudioControls=ReturnType<typeof useVocabularyAudio>;
const formatDate=(value:string)=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'Asia/Dhaka'}).format(new Date(value));
const isReviewedToday=(card:VocabCard,todayKey:string)=>Boolean(card.lastReviewedAt&&getDhakaDateKey(new Date(card.lastReviewedAt))===todayKey);

function ListenButton({card,type,audio}:{card:VocabCard;type:'word'|'example';audio:AudioControls}){
 const active=audio.playing===card.id+':'+type;
 const phrase=type==='word'&&VOCAB_DETAILS[card.id]?.wordAudioText;
 return <button type="button" className={'nb-vocab-audio'+(active?' is-playing':'')} aria-label={active?'Stop '+type:'Listen to '+(type==='word'?card.word:'example sentence')} aria-pressed={active} onClick={()=>void audio.play(card.id,type)}>
  {active?<VolumeX size={19}/>:<Volume2 size={19}/>}<span>{active?'Stop':type==='word'?(phrase?'Listen: '+phrase:'Listen'):'Listen to sentence'}</span>
 </button>;
}

function WordDetails({card,audio}:{card:VocabCard;audio:AudioControls}){
 const d=VOCAB_DETAILS[card.id];
 return <div className="nb-vocab-details">
  <section className="nb-vocab-meaning"><span className="nb-vocab-label">বাংলা অর্থ · MEANING</span><strong lang="bn" className="nb-bn">{card.meaningBn}</strong><p>{card.definitionEn}</p></section>
  <section className="nb-vocab-example"><div className="nb-row-between"><span className="nb-vocab-label">EXAMPLE IN CONTEXT</span><ListenButton card={card} type="example" audio={audio}/></div><p className="nb-vocab-sentence">“{card.exampleEn}”</p>{d&&<p className="nb-bn nb-vocab-translation" lang="bn">{d.exampleBn}</p>}</section>
  <section className="nb-vocab-collocation"><span className="nb-vocab-label">COMMON WORD PARTNER</span><strong>{card.collocation}</strong>{d&&<p className="nb-bn" lang="bn">{d.collocationBn}</p>}</section>
 </div>;
}

export function VocabularyStudio(){
 const {vocabCards,reviewVocabCard,todayKey,dailyVocabulary,dailyVocabularyHistory,learnVocabCard,savedVocabulary,storageError}=useAppStore();
 const audio=useVocabularyAudio();
 const [params]=useSearchParams();
 const requestedMode=params.get('mode');
 const [mode,setMode]=useState<Mode>(modeFromUrl(requestedMode));
 useEffect(()=>{audio.stop();setMode(modeFromUrl(requestedMode));setSelected(null);setBrowse(false);},[requestedMode,audio.stop]);
 const [selected,setSelected]=useState<string|null>(null);
 const [browse,setBrowse]=useState(false);
 const [hideMeaning,setHideMeaning]=useState(false);
 const [query,setQuery]=useState('');
 const [topic,setTopic]=useState('all');
 const [filter,setFilter]=useState<'all'|'due'>('all');
 const [bankLimit,setBankLimit]=useState(24);
 const [quiz,setQuiz]=useState<VocabularyQuestion[]>([]);
 const [quizIndex,setQuizIndex]=useState(0);
 const [answers,setAnswers]=useState<Record<number,string>>({});
 const answeredRef=useRef(new Set<number>());
 const [quizFinished,setQuizFinished]=useState(false);
 const [lastReview,setLastReview]=useState('');
 const lastRateAt=useRef(0);
 const contentRef=useRef<HTMLDivElement>(null);
 const {reviewed,due:dueCount}=vocabularyGoal(vocabCards,todayKey);
 const dailyGoal=dailyVocabulary.ids.length;
 const dailyCompleted=dailyVocabulary.completedIds.length;
 const dailyDone=dailyGoal>0&&dailyCompleted===dailyGoal;
 const learned=vocabCards.filter(c=>c.learnedAt||c.lastReviewedAt||c.reviewCount).length;
 const stableCount=vocabCards.filter(c=>c.intervalDays>=14&&c.lastOutcome!=='again').length;
 const remainingNew=VOCAB_CATALOG.filter(c=>!vocabCards.some(v=>v.id===c.id)).length;
 const streak=useMemo(()=>{let n=0;const d=new Date(todayKey+'T12:00:00Z');if(!dailyDone)d.setUTCDate(d.getUTCDate()-1);for(;;){const key=d.toISOString().slice(0,10),session=dailyVocabularyHistory[key];if(!session?.ids.length||session.completedIds.length!==session.ids.length)break;n++;d.setUTCDate(d.getUTCDate()-1);}return n},[todayKey,dailyDone,dailyVocabularyHistory]);
 const dueCards=vocabCards.filter(c=>isDueToday(c));
 const byId=new Map(VOCAB_CATALOG.map(c=>[c.id,c]));
 const studied=new Map(vocabCards.map(c=>[c.id,c]));
 const bank=VOCAB_CATALOG.map(c=>studied.get(c.id)??c);
 const dailyCards=dailyVocabulary.ids.map(id=>studied.get(id)??byId.get(id)).filter((c):c is VocabCard=>Boolean(c));
 const deck=mode==='daily'?dailyCards:browse?bank:dueCards;
 const current=deck.find(c=>c.id===selected)??(mode==='daily'?deck.find(c=>!dailyVocabulary.completedIds.includes(c.id)):undefined)??deck[0];
 const position=current?deck.findIndex(c=>c.id===current.id):0;
 const dueNow=Boolean(current&&studied.has(current.id)&&isDueToday(current));
 const currentLearned=Boolean(current&&studied.has(current.id));
 const topics=useMemo(()=>Array.from(new Set(VOCAB_CATALOG.map(c=>c.topic))).sort(),[]);
 const filtered=bank.filter(c=>(topic==='all'||c.topic===topic)&&(filter==='all'||studied.has(c.id)&&isDueToday(c))&&[c.word,c.meaningBn,c.definitionEn,c.topic,c.collocation].some(x=>x.toLowerCase().includes(query.trim().toLowerCase())));
 const q=quiz[quizIndex];
 const qCard=q?studied.get(q.cardId):undefined;
 const chosen=answers[quizIndex];
 const score=quiz.reduce((total,item,i)=>total+(answers[i]===item.cardId?1:0),0);

 function showActivity(){
  requestAnimationFrame(()=>{
    const el=contentRef.current;
    if(el&&(el.getBoundingClientRect().top<72||el.getBoundingClientRect().top>window.innerHeight*.7))el.scrollIntoView({block:'start'});
  });
 }
 function switchMode(next:Mode){audio.stop();setLastReview('');setSelected(null);setBrowse(false);setHideMeaning(false);setMode(next);if(next==='bank')setBankLimit(24);}
 function selectCard(card:VocabCard,all=false){audio.stop();setSelected(card.id);setBrowse(all);setHideMeaning(false);setMode('study');showActivity();}
 function move(delta:number){if(!deck.length)return;audio.stop();setSelected(deck[(position+delta+deck.length)%deck.length].id);setHideMeaning(false);showActivity();}
 function markLearned(){
  if(!current||dailyVocabulary.completedIds.includes(current.id)||Date.now()-lastRateAt.current<350)return;
  lastRateAt.current=Date.now();audio.stop();learnVocabCard(current.id);
  const next=dailyCards.find(c=>c.id!==current.id&&!dailyVocabulary.completedIds.includes(c.id));
  setSelected(next?.id??null);setHideMeaning(false);showActivity();
 }
 function rate(outcome:VocabularyOutcome){
  if(!current||!dueNow||Date.now()-lastRateAt.current<350)return;
  lastRateAt.current=Date.now();
  audio.stop();
  const next=dueCards.find(c=>c.id!==current.id && dueCards.indexOf(c)>dueCards.findIndex(x=>x.id===current.id))??dueCards.find(c=>c.id!==current.id);
  setLastReview(current.word+' · next review in '+nextSrsInterval(current.intervalDays,outcome)+'d');reviewVocabCard(current.id,outcome);setBrowse(false);setSelected(next?.id??null);setHideMeaning(false);showActivity();
 }
 function startQuiz(){
  audio.stop();setLastReview('');setQuiz(buildVocabularyQuiz(vocabCards,Math.random,new Date(),VOCAB_CATALOG));setQuizIndex(0);setAnswers({});answeredRef.current.clear();setQuizFinished(false);setMode('quiz');showActivity();
 }
 function answer(answerId:string){
  if(!qCard||!q||answeredRef.current.has(quizIndex))return;
  answeredRef.current.add(quizIndex);
  setAnswers(prev=>({...prev,[quizIndex]:answerId}));
  if(isDueToday(qCard))reviewVocabCard(qCard.id,answerId===q.cardId?'good':'again');
 }
 function nextQuestion(){
  audio.stop();if(quizIndex+1>=quiz.length)setQuizFinished(true);else setQuizIndex(i=>i+1);showActivity();
 }
 return <div className="nb-vocab-studio">
  <section className="nb-vocab-hero">
   <div className="nb-vocab-hero-copy"><span className="nb-vocab-kicker"><Sparkles size={14}/> BUILD YOUR WORD POWER</span><h2>Make every word count.</h2><p>Five new words daily. Look up other words whenever you need.</p></div>
   <img src={ASSETS_3D.reading} alt="" className="nb-vocab-hero-art"/>
   <div className="nb-vocab-hero-goal"><div className="nb-row-between"><span><Target size={16}/> Today's new words</span><strong>{dailyCompleted}/{dailyGoal}</strong></div><progress max={dailyGoal||1} value={dailyCompleted} aria-label="Today's new-word goal"/><small>{dailyGoal===0?'Study pool completed. Revisit saved words.':dailyDone?'Daily 5 complete! Great work.':(dailyGoal-dailyCompleted)+' new words left · due reviews are separate'}</small></div>
  </section>
  <div className="nb-vocab-stats" aria-label="Vocabulary learning statistics">
   <div><span className="nb-vocab-stat-icon"><Clock3 size={17}/></span><div><strong>{dueCount}</strong><small>Words due</small></div></div>
   <div><span className="nb-vocab-stat-icon nb-vocab-stat-success"><CircleCheck size={17}/></span><div><strong>{learned}</strong><small>Words studied</small></div></div>
   <div><span className="nb-vocab-stat-icon nb-vocab-stat-library"><Bookmark size={17}/></span><div><strong>{savedVocabulary.length}</strong><small>Saved words</small></div></div>
  </div>
  {storageError&&<div role="alert" className="nb-dict-notice">Your browser could not save that change. It may be out of storage. Export your data archive and avoid clearing site data; your progress is local.</div>}
  {lastReview&&!storageError&&<div className="nb-vocab-review-feedback" role="status"><CheckCircle2 size={16}/><span>{lastReview}</span></div>}
  <div className="nb-vocab-modes" aria-label="Vocabulary activities">
   <button type="button" aria-pressed={mode==='daily'} onClick={()=>switchMode('daily')}><Sparkles size={18}/><span>Daily 5</span></button>
   <button type="button" aria-pressed={mode==='dictionary'||mode==='bank'||(mode==='study'&&browse)} onClick={()=>switchMode('dictionary')}><Search size={18}/><span>Dictionary</span></button>
   <button type="button" aria-pressed={mode==='saved'} onClick={()=>switchMode('saved')}><Bookmark size={18}/><span>My words</span></button>
   <button type="button" aria-pressed={(mode==='study'&&!browse)||mode==='quiz'} onClick={()=>switchMode('study')}><RotateCcw size={18}/><span>Revision</span></button>
  </div>
  <div className="nb-vocab-grid">
   <div className="nb-stack-lg nb-vocab-activity" ref={contentRef}>
    {mode==='dictionary'&&<DictionaryPanel audio={audio} onBank={()=>switchMode('bank')}/>}
    {mode==='saved'&&<SavedWordsPanel audio={audio} onDictionary={()=>switchMode('dictionary')}/>}
    {(mode==='study'||mode==='quiz')&&!browse&&<div className="nb-revision-toggle"><button className={mode==='study'?'active':''} onClick={()=>switchMode('study')}>Due cards <Badge tone="neutral">{dueCount}</Badge></button><button className={mode==='quiz'?'active':''} onClick={()=>switchMode('quiz')}>Quick quiz</button><small>{reviewed} reviewed today</small></div>}
    {mode==='daily'&&dailyDone&&<div className="nb-daily-complete"><CheckCircle2 size={20}/><div><strong>Today's new words complete!</strong><small>{remainingNew?"Revisit today's cards or review due words. Tomorrow brings the next set.":"You've completed the current study pool. Keep revising learned words."}</small></div><button className="nb-text-link" onClick={()=>switchMode('study')}>Revise <ArrowRight size={15}/></button></div>}
    {(mode==='daily'||mode==='study')&& (current?
     <section className="nb-vocab-wordcard" key={current.id}>
      <div className="nb-vocab-word-top">
       <div className="nb-row-between"><Badge tone="neutral">{current.topic}</Badge><span className="nb-vocab-counter">{position+1} / {deck.length} {mode==='daily'?'today':browse?'in bank':'due'}</span></div>
       <div className="nb-vocab-word-row"><div><h3>{current.word}</h3><div className="nb-vocab-phonetics">{VOCAB_DETAILS[current.id]?.ipa&&<span>/{VOCAB_DETAILS[current.id].ipa}/</span>} <Badge tone="primary">{current.partOfSpeech}</Badge></div></div><ListenButton card={current} type="word" audio={audio}/></div>
       <div className="nb-row-between nb-daily-card-source"><span className="nb-vocab-source"><Headphones size={13}/> UK English · AI-narrated</span><SaveButton entry={curatedEntry(current)}/></div>
       {mode==='daily'&&<div className="nb-daily-steps" aria-label="Today's words">{dailyCards.map((card,i)=><button aria-label={'Word '+(i+1)+': '+card.word} key={card.id} aria-current={card.id===current.id?'step':undefined} className={dailyVocabulary.completedIds.includes(card.id)?'done':''} onClick={()=>{audio.stop();setSelected(card.id);setHideMeaning(false)}}>{dailyVocabulary.completedIds.includes(card.id)?<CheckCircle2 size={15}/>:i+1}</button>)}</div>}
      </div>
      {hideMeaning?<div className="nb-vocab-recall"><RotateCcw size={29}/><h3>Can you recall the meaning?</h3><p>Say the meaning in your own words, then check it.</p><Button onClick={()=>setHideMeaning(false)}>Reveal meaning <ArrowRight size={16}/></Button></div>:<WordDetails card={current} audio={audio}/>}
      {audio.error&&<p className="nb-vocab-audio-error" role="alert">{audio.error}</p>}
      <div className="nb-vocab-card-footer">
       <div className="nb-row-between">
        <button type="button" className="nb-text-link" onClick={()=>{audio.stop();setHideMeaning(v=>!v);}}>{hideMeaning?'Show meaning':'Hide meaning & recall'}</button>
        <div className="nb-vocab-browse"><button type="button" onClick={()=>move(-1)} disabled={deck.length<2} aria-label="Previous word"><ChevronLeft size={19}/></button><button type="button" onClick={()=>move(1)} disabled={deck.length<2} aria-label="Next word"><ChevronRight size={19}/></button></div>
       </div>
       {mode==='daily'?<>{dailyVocabulary.completedIds.includes(current.id)?<div className="nb-vocab-scheduled"><CheckCircle2 size={17}/><p>Learned today. First review is scheduled for {formatDate(current.dueAt)}.</p></div>:!hideMeaning?<><p className="nb-vocab-rating-label">Read the meaning, listen to the example, then mark this word learned.</p><Button onClick={markLearned}>Mark learned &amp; next <ArrowRight size={17}/></Button></>:null}</>:dueNow&&!hideMeaning?<><p className="nb-vocab-rating-label">How well did you remember this word?</p><div className="nb-vocab-rate">
        {([{outcome:'again',label:'Again',icon:RotateCcw,cls:'again'},{outcome:'good',label:'Got it',icon:CheckCircle2,cls:'good'},{outcome:'easy',label:'Easy',icon:Sparkles,cls:'easy'}] as const).map(({outcome,label,icon:Icon,cls})=><button key={outcome} type="button" className={'nb-vocab-rate-'+cls} onClick={()=>rate(outcome)}><Icon size={18}/><strong>{label}</strong><small>Review in {nextSrsInterval(current.intervalDays,outcome)}d</small></button>)}
       </div></>:!dueNow?<div className="nb-vocab-scheduled"><Clock3 size={17}/><p>{currentLearned?'Next review: '+formatDate(current.dueAt)+'. Early revision does not change it.':'This word is in the study bank. Browsing does not add it to your review schedule.'}</p></div>:null}
       {browse&&<button type="button" className="nb-text-link" onClick={()=>switchMode('bank')}><ArrowLeft size={15}/> Back to study bank</button>}
      </div>
     </section>:
     <Card className="nb-vocab-empty"><img src={ASSETS_3D.targetJourney} alt=""/><h2>{mode==='daily'?'You completed the study pool!':"You're all caught up!"}</h2><p>{mode==='daily'?'No new study cards remain. Keep revising learned words and explore the dictionary.':'No words are due right now. Learn your Daily 5 or practise a quick quiz. Early revision does not change review dates.'}</p><Button disabled={!vocabCards.length} onClick={startQuiz}>Start quick quiz <ArrowRight size={16}/></Button><Button variant="secondary" onClick={()=>switchMode(mode==='daily'?'dictionary':'daily')}>{mode==='daily'?'Explore Dictionary':'Learn Daily 5'}</Button></Card>)}
    {mode==='quiz'&&(!quiz.length||quizFinished?
     <Card className="nb-vocab-empty"><img src={ASSETS_3D.targetJourney} alt=""/><Badge tone="primary">{quizFinished?'QUIZ COMPLETE':(dueCount?Math.min(dueCount,5):Math.min(vocabCards.length,5))+'-WORD RECALL CHALLENGE'}</Badge><h2>{quizFinished?score+' / '+quiz.length+' correct':'Ready to test your memory?'}</h2><p>{quizFinished?'Review your mistakes and keep going at your pace. Due cards were scheduled according to your answers.':'Choose the Bangla meaning of each English word. You will get instant feedback and examples. Due words are reviewed; early revision leaves their schedule unchanged.'}</p>{quizFinished&&<div className="nb-vocab-quiz-score"><progress max={quiz.length||1} value={score} aria-label="Quiz score"/><span>{quiz.length-score} to practise again</span></div>}<Button disabled={!vocabCards.length} onClick={startQuiz}>{quizFinished?'Try another quiz':'Start quick quiz'} <ArrowRight size={16}/></Button>{quizFinished&&<Button variant="secondary" onClick={()=>switchMode('study')}>Back to study</Button>}</Card>:
     q&&qCard&&<section className="nb-vocab-wordcard nb-vocab-quiz" key={qCard.id}>
      <div className="nb-vocab-quiz-header"><div className="nb-row-between"><Badge tone="primary">MEANING CHALLENGE</Badge><strong>{quizIndex+1}/{quiz.length}</strong></div><progress max={quiz.length} value={quizIndex+1} aria-label="Quiz question progress"/></div>
      <div className="nb-vocab-word-top"><p className="nb-vocab-label">CHOOSE THE CORRECT BANGLA MEANING</p><div className="nb-vocab-word-row"><div><h3>{qCard.word}</h3><div className="nb-vocab-phonetics">{VOCAB_DETAILS[qCard.id]?.ipa&&<span>/{VOCAB_DETAILS[qCard.id].ipa}/</span>} <Badge tone="primary">{qCard.partOfSpeech}</Badge></div></div><ListenButton card={qCard} type="word" audio={audio}/></div></div>
      <div className="nb-vocab-answers">{q.options.map((id,i)=>{const option=byId.get(id)??studied.get(id);if(!option)return null;const correct=chosen&&id===q.cardId,wrong=chosen===id&&id!==q.cardId;return <button type="button" key={id} className={correct?'correct':wrong?'incorrect':''} onClick={()=>answer(id)} disabled={Boolean(chosen)}><span className="nb-vocab-option-letter">{'ABCD'[i]}</span><span lang="bn" className="nb-bn">{option.meaningBn}</span>{correct?<CheckCircle2 size={20}/>:wrong?<XCircle size={20}/>:null}</button>;})}</div>
      {chosen&&<div className="nb-vocab-feedback" role="status"><div className={'nb-vocab-feedback-title '+(chosen===q.cardId?'correct':'incorrect')}>{chosen===q.cardId?<CheckCircle2 size={20}/>:<XCircle size={20}/>}<strong>{chosen===q.cardId?'Great recall!':'Let’s learn this one.'}</strong></div><WordDetails card={qCard} audio={audio}/><Button onClick={nextQuestion}>{quizIndex+1===quiz.length?'See my results':'Next question'} <ArrowRight size={16}/></Button></div>}
      {audio.error&&<p className="nb-vocab-audio-error" role="alert">{audio.error}</p>}
     </section>)}
    {mode==='bank'&&<Card className="nb-stack nb-vocab-bank">
     <div className="nb-row-between"><div><h2>IELTS study bank</h2><p>{filtered.length} of {VOCAB_CATALOG.length} study words</p></div><Badge tone="primary">IELTS WORD BANK</Badge></div>
     <label className="nb-vocab-search"><Search size={18}/><input value={query} onChange={e=>{setQuery(e.target.value);setBankLimit(24)}} placeholder="Search word, meaning or topic" aria-label="Search vocabulary"/></label>
     <div className="nb-vocab-bank-filters"><label>Topic<select value={topic} onChange={e=>{setTopic(e.target.value);setBankLimit(24)}} className="nb-text-input"><option value="all">All topics</option>{topics.map(t=><option key={t}>{t}</option>)}</select></label><label>Review status<select value={filter} onChange={e=>{setFilter(e.target.value as 'all'|'due');setBankLimit(24)}} className="nb-text-input"><option value="all">All words</option><option value="due">Due now</option></select></label></div>
     <div className="nb-vocab-bank-list">{filtered.length===0?<p className="nb-vocab-translation">No matching words. Try another search or filter.</p>:filtered.slice(0,bankLimit).map(c=><button type="button" key={c.id} className="nb-vocab-bank-row" onClick={()=>selectCard(c,true)}><div><strong>{c.word}</strong><small className="nb-bn" lang="bn">{c.meaningBn}</small></div><div><Badge tone={studied.has(c.id)&&isDueToday(c)?'warning':'neutral'}>{!studied.has(c.id)?'New':isDueToday(c)?'Due':isReviewedToday(c,todayKey)?'Reviewed':'Scheduled'}</Badge><ArrowRight size={15}/></div></button>)}</div>
     {filtered.length>bankLimit&&<Button variant="secondary" onClick={()=>setBankLimit(n=>n+24)}>More study cards</Button>}
     <Button variant="secondary" onClick={()=>switchMode('dictionary')}>Back to Dictionary</Button>
    </Card>}
   </div>
   <aside className="nb-vocab-rail">
    <Card className="nb-stack nb-vocab-how"><div className="nb-daily-streak"><Flame size={22}/><div><strong>{streak} day{streak===1?'':'s'}</strong><small>{streak?'Consecutive daily goal days':'Complete Daily 5 to start your streak'}</small></div></div><span className="nb-vocab-kicker"><Sparkles size={15}/> SMART WORD ROUTINE</span><h3>Learn. Recall. Repeat.</h3><p className="nb-vocab-translation">{remainingNew} new cards remaining · {stableCount} at 14-day review interval</p><ol><li><span>01</span><div><strong>Listen &amp; understand</strong><p>Learn five new IELTS words with meaning and UK AI narration.</p></div></li><li><span>02</span><div><strong>See it in context</strong><p>Read a sentence and the common word partner.</p></div></li><li><span>03</span><div><strong>Recall &amp; review</strong><p>First reviews start tomorrow. Rate your memory or try a quiz; revisit weak words at 1, 3, 7 or 14 days.</p></div></li></ol><div className="nb-vocab-tip"><strong>IELTS tip</strong><p>Learn how words work in a sentence, not just a translation.</p></div></Card>
    <Card className="nb-stack-sm"><h3>Word practice, not a band score</h3><p className="nb-vocab-translation">Your review dates and activity stay in your local learner account. Quick quiz results are practice feedback, not IELTS band estimates.</p></Card>
   </aside>
  </div>
 </div>;
}
