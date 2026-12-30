import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronLeft, ChevronRight, CircleCheck, Clock3, Headphones, Layers3, RotateCcw, Search, Sparkles, Target, Volume2, VolumeX, XCircle } from 'lucide-react';
import { getDhakaDateKey, isDueToday, nextSrsInterval, type VocabCard } from '@nextband/domain';
import { Badge, Button, Card } from '@nextband/ui';
import { ASSETS_3D } from '../../assets/3d/index.ts';
import { useAppStore } from '../../app/store.tsx';
import { buildVocabularyQuiz, VOCAB_DETAILS, vocabularyGoal, type VocabularyOutcome, type VocabularyQuestion } from '../../app/vocabulary.ts';
import { useVocabularyAudio } from './useVocabularyAudio.ts';

type Mode='study'|'quiz'|'bank';
type AudioControls=ReturnType<typeof useVocabularyAudio>;
const formatDate=(value:string)=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'Asia/Dhaka'}).format(new Date(value));
const isReviewedToday=(card:VocabCard,todayKey:string)=>Boolean(card.lastReviewedAt&&getDhakaDateKey(new Date(card.lastReviewedAt))===todayKey);

function ListenButton({card,type,audio}:{card:VocabCard;type:'word'|'example';audio:AudioControls}){
 const active=audio.playing===card.id+':'+type;
 return <button type="button" className={'nb-vocab-audio'+(active?' is-playing':'')} aria-label={active?'Stop '+type:'Listen to '+(type==='word'?card.word:'example sentence')} aria-pressed={active} onClick={()=>void audio.play(card.id,type)}>
  {active?<VolumeX size={19}/>:<Volume2 size={19}/>}<span>{active?'Stop':type==='word'?'Listen':'Listen to sentence'}</span>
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
 const {vocabCards,reviewVocabCard,todayKey}=useAppStore();
 const audio=useVocabularyAudio();
 const [mode,setMode]=useState<Mode>('study');
 const [selected,setSelected]=useState<string|null>(null);
 const [browse,setBrowse]=useState(false);
 const [hideMeaning,setHideMeaning]=useState(false);
 const [query,setQuery]=useState('');
 const [topic,setTopic]=useState('all');
 const [filter,setFilter]=useState<'all'|'due'>('all');
 const [quiz,setQuiz]=useState<VocabularyQuestion[]>([]);
 const [quizIndex,setQuizIndex]=useState(0);
 const [answers,setAnswers]=useState<Record<number,string>>({});
 const answeredRef=useRef(new Set<number>());
 const [quizFinished,setQuizFinished]=useState(false);
 const [lastReview,setLastReview]=useState('');
 const lastRateAt=useRef(0);
 const contentRef=useRef<HTMLDivElement>(null);
 const {reviewed,due:dueCount,goal}=vocabularyGoal(vocabCards,todayKey);
 const dueCards=vocabCards.filter(c=>isDueToday(c));
 const deck=browse?vocabCards:dueCards;
 const current=deck.find(c=>c.id===selected)??deck[0];
 const position=current?deck.findIndex(c=>c.id===current.id):0;
 const dueNow=Boolean(current&&isDueToday(current));
 const dueGoal=goal>0?Math.min(reviewed,goal):0;
 const topics=useMemo(()=>Array.from(new Set(vocabCards.map(c=>c.topic))).sort(),[vocabCards]);
 const filtered=vocabCards.filter(c=>(topic==='all'||c.topic===topic)&&(filter==='all'||isDueToday(c))&&[c.word,c.meaningBn,c.definitionEn,c.topic,c.collocation].some(x=>x.toLowerCase().includes(query.trim().toLowerCase())));
 const q=quiz[quizIndex];
 const qCard=q?vocabCards.find(c=>c.id===q.cardId):undefined;
 const chosen=answers[quizIndex];
 const score=quiz.reduce((total,item,i)=>total+(answers[i]===item.cardId?1:0),0);

 function showActivity(){
  requestAnimationFrame(()=>{
    const el=contentRef.current;
    if(el&&(el.getBoundingClientRect().top<72||el.getBoundingClientRect().top>window.innerHeight*.7))el.scrollIntoView({block:'start'});
  });
 }
 function switchMode(next:Mode){audio.stop();setLastReview('');setMode(next);}
 function selectCard(card:VocabCard,all=false){audio.stop();setSelected(card.id);setBrowse(all);setHideMeaning(false);setMode('study');showActivity();}
 function move(delta:number){if(!deck.length)return;selectCard(deck[(position+delta+deck.length)%deck.length],browse);}
 function rate(outcome:VocabularyOutcome){
  if(!current||!dueNow||Date.now()-lastRateAt.current<350)return;
  lastRateAt.current=Date.now();
  audio.stop();
  const next=dueCards.find(c=>c.id!==current.id && dueCards.indexOf(c)>dueCards.findIndex(x=>x.id===current.id))??dueCards.find(c=>c.id!==current.id);
  setLastReview(current.word+' · next review in '+nextSrsInterval(current.intervalDays,outcome)+'d');reviewVocabCard(current.id,outcome);setBrowse(false);setSelected(next?.id??null);setHideMeaning(false);showActivity();
 }
 function startQuiz(){
  audio.stop();setLastReview('');setQuiz(buildVocabularyQuiz(vocabCards));setQuizIndex(0);setAnswers({});answeredRef.current.clear();setQuizFinished(false);setMode('quiz');showActivity();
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
   <div className="nb-vocab-hero-copy"><span className="nb-vocab-kicker"><Sparkles size={14}/> BUILD YOUR WORD POWER</span><h2>One word at a time.</h2><p>Listen, understand and remember useful IELTS vocabulary.</p></div>
   <img src={ASSETS_3D.reading} alt="" className="nb-vocab-hero-art"/>
   <div className="nb-vocab-hero-goal"><div className="nb-row-between"><span><Target size={16}/> Today's word goal</span><strong>{dueGoal}/{goal||0}</strong></div><progress max={goal||1} value={dueGoal} aria-label="Today's vocabulary goal"/><small>{goal===0?'No scheduled reviews today':reviewed>=goal?'Daily goal complete! Keep exploring.':(goal-reviewed)+' words to reach your goal'}</small></div>
  </section>
  <div className="nb-vocab-stats" aria-label="Vocabulary learning statistics">
   <div><span className="nb-vocab-stat-icon"><Clock3 size={17}/></span><div><strong>{dueCount}</strong><small>Words due</small></div></div>
   <div><span className="nb-vocab-stat-icon nb-vocab-stat-success"><CircleCheck size={17}/></span><div><strong>{reviewed}</strong><small>Reviewed today</small></div></div>
   <div><span className="nb-vocab-stat-icon nb-vocab-stat-library"><Layers3 size={17}/></span><div><strong>{vocabCards.length}</strong><small>Word bank</small></div></div>
  </div>
  {lastReview&&<div className="nb-vocab-review-feedback" role="status"><CheckCircle2 size={16}/><span>{lastReview}</span></div>}
  <div className="nb-vocab-modes" aria-label="Vocabulary activities">
   <button type="button" aria-pressed={mode==='study'} onClick={()=>switchMode('study')}><BookOpen size={18}/><span>Study words</span></button>
   <button type="button" aria-pressed={mode==='quiz'} onClick={()=>switchMode('quiz')}><Target size={18}/><span>Quick quiz</span></button>
   <button type="button" aria-pressed={mode==='bank'} onClick={()=>switchMode('bank')}><Layers3 size={18}/><span>Word bank</span></button>
  </div>
  <div className="nb-vocab-grid">
   <div className="nb-stack-lg nb-vocab-activity" ref={contentRef}>
    {mode==='study'&& (current?
     <section className="nb-vocab-wordcard" key={current.id}>
      <div className="nb-vocab-word-top">
       <div className="nb-row-between"><Badge tone="neutral">{current.topic}</Badge><span className="nb-vocab-counter">{position+1} / {deck.length} {browse?'in bank':'due'}</span></div>
       <div className="nb-vocab-word-row"><div><h3>{current.word}</h3><div className="nb-vocab-phonetics">{VOCAB_DETAILS[current.id]&&<span>/{VOCAB_DETAILS[current.id].ipa}/</span>} <Badge tone="primary">{current.partOfSpeech}</Badge></div></div><ListenButton card={current} type="word" audio={audio}/></div>
       <span className="nb-vocab-source"><Headphones size={13}/> UK English · AI-narrated pronunciation</span>
      </div>
      {hideMeaning?<div className="nb-vocab-recall"><RotateCcw size={29}/><h3>Can you recall the meaning?</h3><p>Say the meaning in your own words, then check it.</p><Button onClick={()=>setHideMeaning(false)}>Reveal meaning <ArrowRight size={16}/></Button></div>:<WordDetails card={current} audio={audio}/>}
      {audio.error&&<p className="nb-vocab-audio-error" role="alert">{audio.error}</p>}
      <div className="nb-vocab-card-footer">
       <div className="nb-row-between">
        <button type="button" className="nb-text-link" onClick={()=>{audio.stop();setHideMeaning(v=>!v);}}>{hideMeaning?'Show meaning':'Hide meaning & recall'}</button>
        <div className="nb-vocab-browse"><button type="button" onClick={()=>move(-1)} disabled={deck.length<2} aria-label="Previous word"><ChevronLeft size={19}/></button><button type="button" onClick={()=>move(1)} disabled={deck.length<2} aria-label="Next word"><ChevronRight size={19}/></button></div>
       </div>
       {dueNow&&!hideMeaning?<><p className="nb-vocab-rating-label">How well did you remember this word?</p><div className="nb-vocab-rate">
        {([{outcome:'again',label:'Again',icon:RotateCcw,cls:'again'},{outcome:'good',label:'Got it',icon:CheckCircle2,cls:'good'},{outcome:'easy',label:'Easy',icon:Sparkles,cls:'easy'}] as const).map(({outcome,label,icon:Icon,cls})=><button key={outcome} type="button" className={'nb-vocab-rate-'+cls} onClick={()=>rate(outcome)}><Icon size={18}/><strong>{label}</strong><small>Review in {nextSrsInterval(current.intervalDays,outcome)}d</small></button>)}
       </div></>:!dueNow?<div className="nb-vocab-scheduled"><Clock3 size={17}/><p>Already scheduled for {formatDate(current.dueAt)}. You can revise it without changing its review date.</p></div>:null}
       {browse&&<button type="button" className="nb-text-link" onClick={()=>{audio.stop();setBrowse(false);setSelected(null);setHideMeaning(false);}}><ArrowLeft size={15}/> Back to due words</button>}
      </div>
     </section>:
     <Card className="nb-vocab-empty"><img src={ASSETS_3D.targetJourney} alt=""/><h2>You're all caught up!</h2><p>No words are due right now. Keep your memory fresh with a quick quiz or browse your word bank. Early revision won't change your review dates.</p><Button onClick={startQuiz}>Start quick quiz <ArrowRight size={16}/></Button><Button variant="secondary" onClick={()=>switchMode('bank')}>Explore word bank</Button></Card>)}
    {mode==='quiz'&&(!quiz.length||quizFinished?
     <Card className="nb-vocab-empty"><img src={ASSETS_3D.targetJourney} alt=""/><Badge tone="primary">{quizFinished?'QUIZ COMPLETE':(dueCount?Math.min(dueCount,5):Math.min(vocabCards.length,5))+'-WORD RECALL CHALLENGE'}</Badge><h2>{quizFinished?score+' / '+quiz.length+' correct':'Ready to test your memory?'}</h2><p>{quizFinished?'Review your mistakes and keep going at your pace. Due cards were scheduled according to your answers.':'Choose the Bangla meaning of each English word. You will get instant feedback and examples. Due words are reviewed; early revision leaves their schedule unchanged.'}</p>{quizFinished&&<div className="nb-vocab-quiz-score"><progress max={quiz.length||1} value={score} aria-label="Quiz score"/><span>{quiz.length-score} to practise again</span></div>}<Button onClick={startQuiz}>{quizFinished?'Try another quiz':'Start quick quiz'} <ArrowRight size={16}/></Button>{quizFinished&&<Button variant="secondary" onClick={()=>switchMode('study')}>Back to study</Button>}</Card>:
     q&&qCard&&<section className="nb-vocab-wordcard nb-vocab-quiz" key={qCard.id}>
      <div className="nb-vocab-quiz-header"><div className="nb-row-between"><Badge tone="primary">MEANING CHALLENGE</Badge><strong>{quizIndex+1}/{quiz.length}</strong></div><progress max={quiz.length} value={quizIndex+1} aria-label="Quiz question progress"/></div>
      <div className="nb-vocab-word-top"><p className="nb-vocab-label">CHOOSE THE CORRECT BANGLA MEANING</p><div className="nb-vocab-word-row"><div><h3>{qCard.word}</h3><div className="nb-vocab-phonetics">{VOCAB_DETAILS[qCard.id]&&<span>/{VOCAB_DETAILS[qCard.id].ipa}/</span>} <Badge tone="primary">{qCard.partOfSpeech}</Badge></div></div><ListenButton card={qCard} type="word" audio={audio}/></div></div>
      <div className="nb-vocab-answers">{q.options.map((id,i)=>{const option=vocabCards.find(c=>c.id===id);if(!option)return null;const correct=chosen&&id===q.cardId,wrong=chosen===id&&id!==q.cardId;return <button type="button" key={id} className={correct?'correct':wrong?'incorrect':''} onClick={()=>answer(id)} disabled={Boolean(chosen)}><span className="nb-vocab-option-letter">{'ABCD'[i]}</span><span lang="bn" className="nb-bn">{option.meaningBn}</span>{correct?<CheckCircle2 size={20}/>:wrong?<XCircle size={20}/>:null}</button>;})}</div>
      {chosen&&<div className="nb-vocab-feedback" role="status"><div className={'nb-vocab-feedback-title '+(chosen===q.cardId?'correct':'incorrect')}>{chosen===q.cardId?<CheckCircle2 size={20}/>:<XCircle size={20}/>}<strong>{chosen===q.cardId?'Great recall!':'Let’s learn this one.'}</strong></div><WordDetails card={qCard} audio={audio}/><Button onClick={nextQuestion}>{quizIndex+1===quiz.length?'See my results':'Next question'} <ArrowRight size={16}/></Button></div>}
      {audio.error&&<p className="nb-vocab-audio-error" role="alert">{audio.error}</p>}
     </section>)}
    {mode==='bank'&&<Card className="nb-stack nb-vocab-bank">
     <div className="nb-row-between"><div><h2>Explore all words</h2><p>{filtered.length} of {vocabCards.length} words</p></div><Badge tone="primary">IELTS WORD BANK</Badge></div>
     <label className="nb-vocab-search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search word, meaning or topic" aria-label="Search vocabulary"/></label>
     <div className="nb-vocab-bank-filters"><label>Topic<select value={topic} onChange={e=>setTopic(e.target.value)} className="nb-text-input"><option value="all">All topics</option>{topics.map(t=><option key={t}>{t}</option>)}</select></label><label>Review status<select value={filter} onChange={e=>setFilter(e.target.value as 'all'|'due')} className="nb-text-input"><option value="all">All words</option><option value="due">Due now</option></select></label></div>
     <div className="nb-vocab-bank-list">{filtered.length===0?<p className="nb-vocab-translation">No matching words. Try another search or filter.</p>:filtered.map(c=><button type="button" key={c.id} className="nb-vocab-bank-row" onClick={()=>selectCard(c,true)}><div><strong>{c.word}</strong><small className="nb-bn" lang="bn">{c.meaningBn}</small></div><div><Badge tone={isDueToday(c)?'warning':'neutral'}>{isDueToday(c)?'Due':isReviewedToday(c,todayKey)?'Reviewed':'Scheduled'}</Badge><ArrowRight size={15}/></div></button>)}</div>
    </Card>}
   </div>
   <aside className="nb-vocab-rail">
    <Card className="nb-stack nb-vocab-how"><span className="nb-vocab-kicker"><Sparkles size={15}/> SMART WORD ROUTINE</span><h3>Learn. Recall. Repeat.</h3><ol><li><span>01</span><div><strong>Listen &amp; understand</strong><p>Hear the UK pronunciation and read the Bangla meaning.</p></div></li><li><span>02</span><div><strong>See it in context</strong><p>Read a sentence and the common word partner.</p></div></li><li><span>03</span><div><strong>Recall &amp; review</strong><p>Rate your memory or take the quiz. Reviews are scheduled for 1, 3, 7 or 14 days.</p></div></li></ol><div className="nb-vocab-tip"><strong>IELTS tip</strong><p>Learn how words work in a sentence, not just a translation.</p></div></Card>
    <Card className="nb-stack-sm"><h3>Word practice, not a band score</h3><p className="nb-vocab-translation">Your review dates and activity stay in your local learner account. Quick quiz results are practice feedback, not IELTS band estimates.</p></Card>
   </aside>
  </div>
 </div>;
}
