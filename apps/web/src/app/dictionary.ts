import type {VocabCard} from '@nextband/domain';
import { VOCAB_CATALOG,VOCAB_DETAILS } from './vocabulary.ts';

export type DictionarySense={id:string;form:string;pos:string;definition:string;ipa?:string[];examples?:string[];synonyms?:string[];antonyms?:string[]};
export type DictionaryEntry={key:string;word:string;senses:DictionarySense[];bn:string[];lemmas:string[];curatedId?:string;learningId?:string};
export type DictionaryManifest={version:string;count:number;englishCount:number;banglaCount:number;formCount:number;shards:string[]};
export type SavedVocabulary={entry:DictionaryEntry;collection:string;savedAt:string};
export const normalizeWord=(word:string)=>word.trim().normalize('NFC').toLowerCase();
export function dictionaryBucket(word:string){
 const key=Array.from(normalizeWord(word)).slice(0,2).join('');
 return /^[a-z0-9]{1,2}$/.test(key)?(key.length===1?key+'_':key):'other';
}
export function curatedEntry(card:VocabCard):DictionaryEntry{
 const d=VOCAB_DETAILS[card.id];
 return {key:normalizeWord(card.word),word:card.word,curatedId:card.id,bn:[card.meaningBn],lemmas:[],senses:[{id:card.id,form:card.word,pos:card.partOfSpeech,definition:card.definitionEn,examples:[card.exampleEn],...(d?.ipa?{ipa:[d.ipa+' (GB)']}: {})}]};
}
export function mergeLookupResults(query:string, imported:DictionaryEntry[], curated:DictionaryEntry[]){
 const key=normalizeWord(query);
 if(!key)return [];
 const matches=(entry:DictionaryEntry)=>entry.key===key||key.length>=2&&entry.key.startsWith(key);
 const result=new Map(imported.filter(matches).map(e=>[e.key,e]));
 for(const e of curated.filter(matches)){
  const existing=result.get(e.key);
  // Curated learning sense and source dictionary senses stay distinct.
  result.set(e.key,existing?{...existing,learningId:e.curatedId}:e);
 }
 return [...result.values()].sort((a,b)=>Number(b.key===key)-Number(a.key===key)||a.key.length-b.key.length||a.key.localeCompare(b.key));
}
export function savedMatches(saved:SavedVocabulary,query:string,collection:string){
 return (!collection||saved.collection===collection)&&
  [saved.entry.word,...saved.entry.bn,...saved.entry.senses.map(s=>s.definition),saved.collection].some(x=>normalizeWord(x).includes(normalizeWord(query)));
}
export const DEFAULT_COLLECTION='My words';
export const SAVED_WORD_LIMIT=500;

/** Store only a compact snapshot of a chosen word for offline recall; no global dictionary in learner data. */
export function snapshotEntry(entry:DictionaryEntry):DictionaryEntry{
 return {...entry,bn:entry.bn.slice(0,12),lemmas:entry.lemmas.slice(0,6),
  senses:entry.senses.slice(0,5).map(s=>({...s,examples:s.examples?.slice(0,1),synonyms:s.synonyms?.slice(0,5),antonyms:s.antonyms?.slice(0,5),ipa:s.ipa?.slice(0,3)}))};
}

export type SavedQuizQuestion={key:string;definition:string;options:string[]};
export const savedRecallClue=(record:DictionaryEntry)=>record.learningId?curatedFor(record.learningId)?.senses[0]:record.senses.find(s=>s.form===record.word);
export const savedRecallBangla=(record:DictionaryEntry)=>record.learningId?curatedFor(record.learningId)?.bn??record.bn:record.bn;
function curatedFor(id:string){const card=VOCAB_CATALOG.find(c=>c.id===id);return card?curatedEntry(card):undefined;}
function shuffle<T>(items:T[],random:()=>number){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
/** Definition → saved headword, only when distinct sense choices can be formed. */
export function buildSavedQuiz(saved:SavedVocabulary[],random:()=>number=Math.random):SavedQuizQuestion[]{
 const records=saved.map(s=>s.entry).filter(e=>Boolean(savedRecallClue(e)?.definition));
 const questions:SavedQuizQuestion[]=[];
 for(const record of shuffle(records,random)){
  const sense=savedRecallClue(record)!;
  const synonymKeys=new Set([record.key,...(sense.synonyms??[]).map(normalizeWord)]);
  const options=shuffle(records.filter(other=>{
   if(synonymKeys.has(other.key))return false;
   const otherClue=savedRecallClue(other)!;
   const same=other.senses.some(s=>s.id===sense.id||normalizeWord(s.definition)===normalizeWord(sense.definition)||(s.synonyms??[]).some(x=>normalizeWord(x)===record.key));
   const opposites=(sense.antonyms??[]).some(x=>normalizeWord(x)===other.key)||['decrease|increase','gradual|rapid','rural|urban'].includes([record.key,other.key].sort().join('|'));
   const sharedGloss=record.bn.some(b=>other.bn.some(o=>normalizeWord(o)===normalizeWord(b)));
   // Exclude semantic near matches within the same study topic, and known synonyms.
   const currentCard=VOCAB_CATALOG.find(c=>c.id===(record.curatedId??record.learningId));
   const otherCard=VOCAB_CATALOG.find(c=>c.id===(other.curatedId??other.learningId));
   return !same&&!sharedGloss&&otherClue.id!==sense.id&&
    (opposites||!(currentCard&&otherCard&&currentCard.topic===otherCard.topic&&currentCard.partOfSpeech===otherCard.partOfSpeech));
  }),random).slice(0,3).map(e=>e.key);
  if(options.length)questions.push({key:record.key,definition:sense.definition,options:shuffle([record.key,...options],random)});
  if(questions.length===10)break;
 }
 return questions;
}
