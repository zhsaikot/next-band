import {describe,expect,it} from 'vitest';
import {buildSavedQuiz,curatedEntry,dictionaryBucket,mergeLookupResults,savedMatches,snapshotEntry,savedRecallClue,type DictionaryEntry,type SavedVocabulary} from './dictionary.ts';
import {VOCAB_CATALOG} from './vocabulary.ts';
const bank:DictionaryEntry={key:'bank',word:'bank',bn:['তীর','ব্যাংক'],lemmas:[],senses:[{id:'bank-shore',form:'bank',pos:'noun',definition:'land beside a river',synonyms:['riverbank']},{id:'bank-financial',form:'bank',pos:'noun',definition:'financial institution'}]};
const saved=(entry:DictionaryEntry,collection='My words'):SavedVocabulary=>({entry,collection,savedAt:'2026-12-30T00:00:00Z'});
describe('dictionary and personal collections',()=>{
 it('selects bounded prefix shards and keeps exact results before suggestions',()=>{
  expect(dictionaryBucket('Bank')).toBe('ba');expect(dictionaryBucket('a')).toBe('a_');expect(dictionaryBucket('éclair')).toBe('other');
  expect(mergeLookupResults('BANk',[{...bank,key:'banking',word:'banking'},bank],[]).map(x=>x.key)).toEqual(['bank','banking']);
 });
 it('keeps curated study sense separate from source glosses',()=>{
  const card=VOCAB_CATALOG.find(c=>c.word==='sustainable')!;const curated=curatedEntry(card);
  const source={...curated,curatedId:undefined,bn:['সহনীয়']};
  const result=mergeLookupResults(card.word,[source],[curated])[0];
  expect(result.bn).toEqual(['সহনীয়']);expect(result.learningId).toBe(card.id);expect(result.curatedId).toBeUndefined();
  expect(savedRecallClue(result)?.definition).toBe(card.definitionEn);
 });
 it('saves a bounded snapshot and searches personal collection independently of dictionary',()=>{
  const entry=snapshotEntry({...bank,senses:Array.from({length:12},(_,i)=>({...bank.senses[0],id:String(i)}))});
  expect(entry.senses).toHaveLength(5);expect(entry.bn).toEqual(bank.bn);
  expect(savedMatches(saved(entry,'Finance'),'ব্যাংক','Finance')).toBe(true);
  expect(savedMatches(saved(entry,'Finance'),'bank','Travel')).toBe(false);
 });
 it('makes objective quizzes only from distinct saved meanings, excluding known synonyms',()=>{
  const riverbank:{[K in keyof DictionaryEntry]:DictionaryEntry[K]}={key:'riverbank',word:'riverbank',bn:['নদীর তীর'],lemmas:[],senses:[{...bank.senses[0],form:'riverbank',synonyms:['bank']}]};
  expect(buildSavedQuiz([saved(bank),saved(riverbank)],()=>.5)).toEqual([]);
  const card=curatedEntry(VOCAB_CATALOG.find(c=>c.word==='pollution')!);
  const questions=buildSavedQuiz([saved(bank),saved(card)],()=>.5);
  expect(questions).toHaveLength(2);for(const q of questions)expect(q.options.sort()).toEqual(['bank','pollution']);
  expect(buildSavedQuiz([saved(bank)])).toEqual([]);
  const opposites=VOCAB_CATALOG.filter(c=>['increase','decrease'].includes(c.word)).map(c=>saved(curatedEntry(c)));
  expect(buildSavedQuiz(opposites,()=>.5)).toHaveLength(2);
 });
});
