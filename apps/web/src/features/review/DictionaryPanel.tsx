import {useEffect,useMemo,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,Bookmark,CheckCircle2,ChevronDown,ChevronRight,FolderOpen,Search,Sparkles,Volume2,VolumeX} from 'lucide-react';
import {Badge,Button,Card} from '@nextband/ui';
import {useAppStore} from '../../app/store.tsx';
import {buildSavedQuiz,curatedEntry,dictionaryBucket,mergeLookupResults,normalizeWord,savedMatches,savedRecallClue,savedRecallBangla,SAVED_WORD_LIMIT,DEFAULT_COLLECTION,type DictionaryEntry,type DictionaryManifest,type SavedVocabulary,type SavedQuizQuestion} from '../../app/dictionary.ts';
import {VOCAB_CATALOG,VOCAB_DETAILS} from '../../app/vocabulary.ts';
import {useVocabularyAudio} from './useVocabularyAudio.ts';

type Audio=ReturnType<typeof useVocabularyAudio>;
const base=import.meta.env.BASE_URL+'dictionary/';
const curated=VOCAB_CATALOG.map(curatedEntry);
const dictionaryCache=new Map<string,Promise<DictionaryEntry[]>>();
function loadShard(shard:string,version:string){
 const key=version+'/'+shard;
 if(dictionaryCache.has(key))return dictionaryCache.get(key)!;
 const promise=fetch(base+shard+'.json?v='+encodeURIComponent(version)).then(async r=>{
  if(!r.ok)throw Error('Dictionary data unavailable');
  const data=await r.json();if(!Array.isArray(data))throw Error('Invalid dictionary data');return data as DictionaryEntry[];
 });
 dictionaryCache.set(key,promise);promise.catch(()=>dictionaryCache.delete(key));
 // Limit memory in addition to the bounded service worker cache.
 if(dictionaryCache.size>12)dictionaryCache.delete(dictionaryCache.keys().next().value!);
 return promise;
}
function SaveButton({entry}:{entry:DictionaryEntry}){
 const {savedVocabulary,toggleSavedVocabulary}=useAppStore();
 const saved=savedVocabulary.some(v=>v.entry.key===entry.key);
 const full=!saved&&savedVocabulary.length>=SAVED_WORD_LIMIT;
 return <button type="button" className={'nb-dict-save'+(saved?' is-saved':'')} aria-pressed={saved} disabled={full} title={full?'Local saved-word limit reached':undefined} onClick={()=>toggleSavedVocabulary(entry)}><Bookmark size={18} fill={saved?'currentColor':'none'}/>{saved?'Saved':full?'Collection full':'Save word'}</button>;
}
export {SaveButton};
function SpeechButton({entry,audio,text,clip}:{entry:DictionaryEntry;audio:Audio;text?:string;clip?:'word'|'example'}){
 const useClip=Boolean(entry.curatedId&&clip);
 const phrase=clip==='word'&&entry.curatedId?VOCAB_DETAILS[entry.curatedId]?.wordAudioText:undefined;
 const id=useClip?entry.curatedId+':'+clip:'dict:'+entry.key+':'+(text??entry.word);
 const active=audio.playing===id;
 return <button className="nb-vocab-audio" type="button" aria-label={active?'Stop pronunciation':text?'Listen to example':phrase?'Listen to '+phrase:'Listen to word'} onClick={()=>useClip?void audio.play(entry.curatedId!,clip!):audio.playText(id,text??entry.word)}>{active?<VolumeX size={17}/>:<Volume2 size={17}/>}<span>{active?'Stop':phrase?'Listen: '+phrase:'Listen'}</span></button>
}
function EntryDetail({entry,audio,onBack,onLookup,saved=false}:{entry:DictionaryEntry;audio:Audio;onBack:()=>void;onLookup?:(word:string)=>void;saved?:boolean}){
 const details=entry.curatedId?VOCAB_DETAILS[entry.curatedId]:undefined;
 const learning=entry.learningId?VOCAB_CATALOG.find(c=>c.id===entry.learningId):undefined;
 const [expanded,setExpanded]=useState(3);
 useEffect(()=>setExpanded(3),[entry.key]);
 return <section className="nb-vocab-wordcard nb-dict-detail" key={entry.key}>
  <div className="nb-dict-detail-top">
   <button className="nb-text-link" onClick={onBack}><ArrowLeft size={16}/> {saved?'My Vocabulary':'Search results'}</button>
   <div className="nb-dict-title"><div><span className="nb-vocab-label">{entry.curatedId?'IELTS LEARNING CARD':'DICTIONARY ENTRY'}</span><h3>{entry.word}</h3></div><SaveButton entry={entry}/></div>
   <div className="nb-dict-listen"><SpeechButton entry={entry} audio={audio} clip="word"/><small>{entry.curatedId?'Bundled UK English · AI narration':'Device English speech · if available'}</small></div>
   {audio.error&&<p role="alert" className="nb-dict-notice">{audio.error}</p>}
  </div>
  <div className="nb-dict-body">
   {learning&&<section className="nb-dict-learning"><Badge tone="primary">IELTS LEARNING MEANING</Badge><strong lang="bn" className="nb-bn">{learning.meaningBn}</strong><p>{learning.definitionEn}</p><div className="nb-dict-example"><p>“{learning.exampleEn}”</p><SpeechButton entry={curatedEntry(learning)} audio={audio} text={learning.exampleEn} clip="example"/></div><p lang="bn" className="nb-bn nb-vocab-translation">{VOCAB_DETAILS[learning.id]?.exampleBn}</p><div className="nb-dict-listen"><SpeechButton entry={curatedEntry(learning)} audio={audio} clip="word"/><small>{VOCAB_DETAILS[learning.id]?.wordAudioText?'Contextual phrase: '+VOCAB_DETAILS[learning.id]?.wordAudioText:'Bundled UK English · AI narration'}</small></div></section>}
   <section className="nb-vocab-meaning"><span className="nb-vocab-label">বাংলা অর্থ · {entry.curatedId?'MEANING':'WORD-LEVEL GLOSSES'}</span>
    {entry.bn.length?<strong className="nb-bn" lang="bn">{entry.bn.join(' · ')}</strong>:<p>Bangla meaning not available in the selected sources.</p>}
    {!entry.curatedId&&entry.bn.length>0&&<p>Community dictionary glosses (older spellings may occur); they are not matched to the numbered English senses.</p>}
   </section>
   {entry.lemmas.length>0&&<div className="nb-dict-related"><span className="nb-vocab-label">RELATED BASE FORMS</span><div>{entry.lemmas.map(x=>onLookup?<button key={x} onClick={()=>onLookup(x)}>{x}<ChevronRight size={14}/></button>:<span key={x}>{x}</span>)}</div></div>}
   <div className="nb-row-between"><h3 className="nb-dict-section-heading">English meanings</h3><Badge tone="neutral">{entry.senses.length} {saved?'saved':'available'}</Badge></div>
   {!entry.senses.length&&<p className="nb-vocab-translation">No English definition for this entry in the selected dataset. {entry.lemmas.length?'Open a base form above.':''}</p>}
   {entry.senses.slice(0,expanded).map((sense,i)=><section className="nb-dict-sense" key={sense.form+sense.id+sense.pos}>
    <div className="nb-dict-sense-top"><span className="nb-dict-number">{i+1}</span><Badge tone="primary">{sense.pos}</Badge>{sense.form!==entry.word&&<span className="nb-vocab-translation">{sense.form}</span>}</div>
    <p className="nb-dict-definition">{sense.definition}</p>
    {sense.ipa?.length? <p className="nb-vocab-translation">IPA: {sense.ipa.join(' · ')}</p>:null}
    {!sense.examples?.length&&<p className="nb-vocab-translation">No example provided for this sense.</p>}
    {sense.examples?.map((example,j)=><div className="nb-dict-example" key={j}><p>“{example}”</p><SpeechButton entry={entry} audio={audio} text={example} clip={entry.curatedId?'example':undefined}/></div>)}
    {details?.exampleBn&&<p className="nb-bn nb-vocab-translation" lang="bn">{details.exampleBn}</p>}
    {(['synonyms','antonyms'] as const).map(kind=>sense[kind]?.length?<div className="nb-dict-related" key={kind}><span className="nb-vocab-label">{kind.toUpperCase()} · THIS SENSE</span><div>{sense[kind]!.map(x=>onLookup?<button key={x} onClick={()=>onLookup(x)}>{x}</button>:<span key={x}>{x}</span>)}</div></div>:null)}
   </section>)}
   {entry.senses.length>expanded&&<Button variant="secondary" onClick={()=>setExpanded(n=>n+8)}>Show more meanings <ChevronDown size={16}/></Button>}
   <p className="nb-dict-credit">{entry.curatedId?'Original NextBand study content.':<>English: Open English WordNet / Princeton WordNet. Bangla: Ankur via Ridmik. <a href={base+'CREDITS.txt'} target="_blank" rel="noreferrer">Sources &amp; licenses</a></>}{saved&&!entry.curatedId?' · Saved offline snapshot; full entry may contain more senses.':''}</p>
  </div>
 </section>;
}
export function DictionaryPanel({audio,onBank}:{audio:Audio;onBank:()=>void}){
 const [manifest,setManifest]=useState<DictionaryManifest|null>(null);
 const [manifestError,setManifestError]=useState(false);
 const [query,setQuery]=useState('');
 const [results,setResults]=useState<DictionaryEntry[]>([]);
 const [status,setStatus]=useState<'idle'|'loading'|'done'|'error'>('idle');
 const [selected,setSelected]=useState<DictionaryEntry|null>(null);
 const [limit,setLimit]=useState(18);
 const [retry,setRetry]=useState(0);
 const request=useRef(0);
 useEffect(()=>{
  let stopped=false;setManifestError(false);
  fetch(base+'manifest.json').then(async r=>{if(!r.ok)throw Error('Unavailable');const m=await r.json();if(!m.version||!Array.isArray(m.shards))throw Error('Invalid');return m as DictionaryManifest;})
   .then(m=>{if(!stopped)setManifest(m);}).catch(()=>{if(!stopped)setManifestError(true)});
  return ()=>{stopped=true};
 },[retry]);
 useEffect(()=>{
  const key=normalizeWord(query),seq=++request.current;
  setLimit(18);
  if(!key){setResults([]);setStatus('idle');return;}
  const initial=mergeLookupResults(key,[],curated);
  setResults(initial);setStatus(manifest?'loading':manifestError?'error':'loading');
  if(!manifest)return;
  const shard=dictionaryBucket(key);
  if(!manifest.shards.includes(shard)){setStatus('done');return;}
  const timer=window.setTimeout(async()=>{
   try{
    const data=await loadShard(shard,manifest.version);
    if(seq!==request.current)return;
    setResults(mergeLookupResults(key,data,curated));setStatus('done');
   }catch{if(seq===request.current)setStatus('error');}
  },180);
  return ()=>{window.clearTimeout(timer);request.current++};
 },[query,manifest,manifestError,retry]);
 function lookup(word:string){audio.stop();setSelected(null);setQuery(word);}
 if(selected)return <EntryDetail entry={selected} audio={audio} onLookup={lookup} onBack={()=>{audio.stop();setSelected(null)}}/>;
 return <Card className="nb-stack nb-vocab-bank nb-dict-panel">
  <div className="nb-dict-intro"><span className="nb-dict-intro-icon"><BookOpen size={23}/></span><div><h2>Find the right word</h2><p>{manifest?manifest.count.toLocaleString()+' searchable dictionary entries · '+manifest.banglaCount.toLocaleString()+' with Bangla glosses':'Search the English dictionary and IELTS learning cards.'}</p></div></div>
  <label className="nb-vocab-search nb-dict-search"><Search size={19}/><input placeholder="Type an English word…" value={query} onChange={e=>setQuery(e.target.value)} aria-label="Search dictionary" autoComplete="off" spellCheck={false}/>{query&&<button className="nb-text-link" onClick={()=>setQuery('')}>Clear</button>}</label>
  <div className="nb-dict-examples"><span>Try</span>{['sustainable','resilience','bank','abandon'].map(w=><button key={w} onClick={()=>lookup(w)}>{w}</button>)}</div>
  {status==='idle'?<div className="nb-dict-welcome"><Sparkles size={26}/><h3>Explore beyond the lesson</h3><p>Search an exact word or type at least two letters for suggestions. Open a meaning to save it to your collection.</p><Button variant="secondary" onClick={onBank}>Browse {VOCAB_CATALOG.length} IELTS study cards <ArrowRight size={16}/></Button></div>:<>
   <div className="nb-row-between"><strong>{status==='loading'?'Searching…':results.length+' matches'}</strong>{status==='done'&&results.length>0&&<Badge tone="neutral">Exact first</Badge>}</div>
   {status==='error'&&<div role="alert" className="nb-dict-notice">Full dictionary data is unavailable right now. Cached or IELTS study cards may still be shown. <button className="nb-text-link" onClick={()=>setRetry(n=>n+1)}>Retry</button></div>}
   {status==='done'&&results.length===0&&<p>No matches in these sources. Check spelling or try the base form.</p>}
   <div className="nb-vocab-bank-list">{results.slice(0,limit).map(entry=><button key={entry.key} className="nb-vocab-bank-row nb-dict-result" onClick={()=>{audio.stop();setSelected(entry)}}><div><strong>{entry.word}</strong><small>{(VOCAB_CATALOG.find(c=>c.id===entry.learningId)?.definitionEn??entry.senses.find(s=>s.form===entry.word)?.definition)??(entry.lemmas.length?'Base form: '+entry.lemmas[0]:'Bangla gloss available')}</small>{(VOCAB_CATALOG.find(c=>c.id===entry.learningId)?.meaningBn??entry.bn[0])&&<small lang="bn" className="nb-bn nb-dict-result-bn">{VOCAB_CATALOG.find(c=>c.id===entry.learningId)?.meaningBn??entry.bn[0]}</small>}</div><div><ChevronRight size={17}/></div></button>)}</div>
   {results.length>limit&&<Button variant="secondary" onClick={()=>setLimit(n=>n+18)}>More results ({results.length-limit})</Button>}
  </>}
  <p className="nb-dict-credit">Open English WordNet 2026 + Ankur/Ridmik. Not Oxford Dictionary. Broad lookup may include technical or dated meanings; the separate Daily 5 pool is IELTS-focused. <a href={base+'CREDITS.txt'} target="_blank" rel="noreferrer">Attribution</a></p>
 </Card>;
}
export function SavedWordsPanel({audio,onDictionary}:{audio:Audio;onDictionary:()=>void}){
 const {savedVocabulary,moveSavedVocabulary}=useAppStore();
 const [query,setQuery]=useState('');
 const [collection,setCollection]=useState('');
 const [selected,setSelected]=useState<string|null>(null);
 const [label,setLabel]=useState('');
 const [quiz,setQuiz]=useState<SavedVocabulary[]>([]);
 const [objective,setObjective]=useState<SavedQuizQuestion[]>([]);
 const [objectiveAnswers,setObjectiveAnswers]=useState<Record<number,string>>({});
 const objectiveAnswered=useRef(new Set<number>());
 const [index,setIndex]=useState(0);
 const [revealed,setRevealed]=useState(false);
 const [remembered,setRemembered]=useState(0);
 const [finished,setFinished]=useState(false);
 const [limit,setLimit]=useState(24);
 const collections=useMemo(()=>[...new Set(savedVocabulary.map(s=>s.collection))].sort(),[savedVocabulary]);
 const filtered=useMemo(()=>savedVocabulary.filter(s=>savedMatches(s,query,collection)),[savedVocabulary,query,collection]);
 const quizAvailable=useMemo(()=>buildSavedQuiz(filtered,()=>.5).length>0,[filtered]);
 const chosen=savedVocabulary.find(s=>s.entry.key===selected);
 const current=quiz[index];
 const lastRecallAt=useRef(0);
 function start(){audio.stop();const pool=[...filtered];for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}setQuiz(pool.slice(0,10));setIndex(0);setRevealed(false);setRemembered(0);setFinished(false);}
 function rate(known:boolean){if(!revealed||finished||Date.now()-lastRecallAt.current<350)return;lastRecallAt.current=Date.now();audio.stop();if(known)setRemembered(n=>n+1);if(index+1>=quiz.length)setFinished(true);else setIndex(n=>n+1);setRevealed(false);}
 const objectiveQuestion=objective[index];
 const objectiveChoice=objectiveAnswers[index];
 function launchObjective(){audio.stop();setObjective(buildSavedQuiz(filtered));setObjectiveAnswers({});objectiveAnswered.current.clear();setIndex(0);setFinished(false);}
 function answerObjective(key:string){if(objectiveAnswered.current.has(index))return;objectiveAnswered.current.add(index);setObjectiveAnswers(prev=>({...prev,[index]:key}));}
 function nextObjective(){if(index+1>=objective.length)setFinished(true);else setIndex(n=>n+1);}
 if(objective.length)return <Card className="nb-stack nb-dict-panel nb-dict-recall">
  <button className="nb-text-link" onClick={()=>{audio.stop();setObjective([])}}><ArrowLeft size={16}/> My Vocabulary</button>
  {finished?<><Badge tone="success">SAVED-WORD QUIZ COMPLETE</Badge><h2>{objective.filter((q,i)=>objectiveAnswers[i]===q.key).length}/{objective.length} correct</h2><p>Practice feedback from your saved words, not an IELTS band score.</p><Button onClick={()=>setObjective([])}>Back to collection</Button></>:objectiveQuestion&&<>
   <div className="nb-row-between"><Badge tone="primary">MATCH THE MEANING</Badge><strong>{index+1}/{objective.length}</strong></div>
   <progress max={objective.length} value={index+1}/>
   <div className="nb-dict-sense"><span className="nb-vocab-label">WHICH SAVED WORD MATCHES?</span><p className="nb-dict-definition">{objectiveQuestion.definition}</p></div>
   <div className="nb-vocab-answers nb-saved-quiz-options">{objectiveQuestion.options.map((key,i)=><button key={key} type="button" disabled={Boolean(objectiveChoice)} className={objectiveChoice&&key===objectiveQuestion.key?'correct':objectiveChoice===key?'incorrect':''} onClick={()=>answerObjective(key)}><span className="nb-vocab-option-letter">{'ABCD'[i]}</span><span>{filtered.find(s=>s.entry.key===key)?.entry.word??key}</span>{objectiveChoice&&key===objectiveQuestion.key&&<CheckCircle2 size={18}/>}</button>)}</div>
   {objectiveChoice&&<><p role="status">{objectiveChoice===objectiveQuestion.key?'Correct!':'Correct word: '+objectiveQuestion.key}</p><Button onClick={nextObjective}>{index+1===objective.length?'See my results':'Next question'} <ArrowRight size={16}/></Button></>}
  </>}
 </Card>;
 if(quiz.length)return <Card className="nb-stack nb-dict-panel nb-dict-recall">
  <button className="nb-text-link" onClick={()=>{audio.stop();setQuiz([])}}><ArrowLeft size={16}/> My Vocabulary</button>
  {finished?<><Badge tone="success">RECALL COMPLETE</Badge><h2>{remembered}/{quiz.length} remembered</h2><p>Self-rated vocabulary recall, not an IELTS band score.</p><Button onClick={()=>setQuiz([])}>Back to collection</Button></>:current&&<>
   <div className="nb-row-between"><Badge tone="primary">SAVED WORD RECALL</Badge><strong>{index+1}/{quiz.length}</strong></div>
   <progress max={quiz.length} value={index+1}/>
   <div className="nb-dict-recall-word"><h2>{current.entry.word}</h2><SpeechButton entry={current.entry} audio={audio} clip="word"/></div><p>Say the meaning or use the word in a sentence before revealing.</p>
   {revealed?<><div className="nb-vocab-meaning"><strong lang="bn" className="nb-bn">{savedRecallBangla(current.entry).join(' · ')||'No Bangla gloss available'}</strong><p>{savedRecallClue(current.entry)?.definition??'No English definition available'}</p></div><div className="nb-dict-recall-actions"><Button variant="secondary" onClick={()=>rate(false)}>Practise again</Button><Button onClick={()=>rate(true)}>Remembered <CheckCircle2 size={16}/></Button></div></>:<Button onClick={()=>setRevealed(true)}>Reveal meaning</Button>}
   {audio.error&&<p role="alert" className="nb-dict-notice">{audio.error}</p>}
  </>}
 </Card>;
 if(chosen)return <div className="nb-stack">
  <Card className="nb-stack-sm nb-dict-collection-edit"><div className="nb-row-between"><strong><FolderOpen size={16}/> Collection</strong><Badge tone="primary">{chosen.collection}</Badge></div><form onSubmit={e=>{e.preventDefault();moveSavedVocabulary(chosen.entry.key,label);setLabel('')}}><input className="nb-text-input" list="nb-saved-collections" aria-label="Collection name" placeholder="Move to a collection" maxLength={40} value={label} onChange={e=>setLabel(e.target.value)}/><datalist id="nb-saved-collections">{collections.map(c=><option key={c} value={c}/>)}</datalist><Button type="submit" size="sm" disabled={!label.trim()}>Move</Button></form></Card>
  <EntryDetail entry={chosen.entry} audio={audio} saved onBack={()=>{audio.stop();setSelected(null)}}/>
 </div>;
 return <Card className="nb-stack nb-vocab-bank nb-dict-panel">
  <div className="nb-dict-intro"><span className="nb-dict-intro-icon nb-dict-bookmark"><Bookmark size={23}/></span><div><h2>My Vocabulary</h2><p>{savedVocabulary.length} saved words · your personal word notebook</p></div></div>
  {savedVocabulary.length===0?<div className="nb-dict-welcome"><Bookmark size={30}/><h3>Keep the words that matter</h3><p>Save a word from Daily 5 or Dictionary. Your collections stay with this local learner account, even after you close the app.</p><Button onClick={onDictionary}>Explore Dictionary <ArrowRight size={15}/></Button></div>:<>
   <div className="nb-dict-collection-chips"><button className={collection===''?'active':''} onClick={()=>{setCollection('');setLimit(24)}}>All words</button>{collections.map(c=><button className={collection===c?'active':''} key={c} onClick={()=>{setCollection(c);setLimit(24)}}>{c}</button>)}</div>
   <label className="nb-vocab-search"><Search size={18}/><input value={query} onChange={e=>{setQuery(e.target.value);setLimit(24)}} placeholder="Search saved words or meanings" aria-label="Search saved words"/></label>
   <div className="nb-dict-recall-actions"><Button onClick={launchObjective} disabled={!quizAvailable}>Saved-word quiz <ArrowRight size={16}/></Button><Button variant="secondary" onClick={start} disabled={!filtered.length}>Flashcard recall</Button></div>
   {!quizAvailable&&<p>Save at least two words with distinct English meanings to unlock the quiz. Flashcard recall works with a single word.</p>}
   <p>{filtered.length} matching words · up to 10 per recall session</p>
   <div className="nb-vocab-bank-list">{filtered.slice(0,limit).map(s=><button key={s.entry.key} className="nb-vocab-bank-row nb-dict-result" onClick={()=>{audio.stop();setSelected(s.entry.key);setLabel(s.collection===DEFAULT_COLLECTION?'':s.collection)}}><div><strong>{s.entry.word}</strong><small className="nb-bn" lang="bn">{savedRecallBangla(s.entry)[0]??savedRecallClue(s.entry)?.definition??'Saved base form'}</small></div><div><Badge tone="neutral">{s.collection}</Badge><ChevronRight size={15}/></div></button>)}</div>
   {!filtered.length&&<p>No matching saved words.</p>}
   {filtered.length>limit&&<Button variant="secondary" onClick={()=>setLimit(n=>n+24)}>More saved words</Button>}
   <p className="nb-dict-credit">Local limit: {SAVED_WORD_LIMIT} words. Saved snapshots work offline; no cloud backup or device sync yet.</p>
  </>}
 </Card>;
}
