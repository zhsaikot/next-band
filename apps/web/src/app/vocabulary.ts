import { addDaysIso, getDhakaDateKey, isDueToday, nextSrsInterval, type VocabCard } from '@nextband/domain';
import details from '../fixtures/vocabularyDetails.json';
import dailyDetails from '../fixtures/dailyVocabulary.json';
import { TRAINING_VOCAB } from '../fixtures/trainingContent.ts';

export type VocabularyOutcome = 'again' | 'good' | 'easy';
export const VOCAB_DAILY_GOAL = 5;
type VocabularyDetails={id:string;word:string;exampleEn:string;exampleBn:string;collocationBn:string;ipa?:string;wordAudioText?:string};
export const VOCAB_DETAILS=Object.fromEntries([...details,...dailyDetails].map(row=>[row.id,row])) as Record<string,VocabularyDetails>;
const newCards:VocabCard[]=dailyDetails.map(({id,word,partOfSpeech,meaningBn,definitionEn,exampleEn,collocation,topic})=>({id,word,partOfSpeech,meaningBn,definitionEn,exampleEn,collocation,topic,intervalDays:1,dueAt:'2000-01-01T00:00:00.000Z'}));
// Foundation first, then familiar academic words, followed by more advanced terms.
export const VOCAB_CATALOG:VocabCard[]=[...newCards.slice(0,40),...TRAINING_VOCAB.slice(5),...newCards.slice(40),...TRAINING_VOCAB.slice(0,5)];
export type DailyVocabularySession={ids:string[];completedIds:string[]};
export type DailyVocabularyHistory=Record<string,DailyVocabularySession>;
export const isLegacyPlaceholder=(card:VocabCard)=>!card.lastReviewedAt&&!card.reviewCount&&!card.lastOutcome&&!card.learnedAt&&card.dueAt==='2000-01-01T00:00:00.000Z';
/** Preserve genuinely scheduled/reviewed legacy records, not the unstudied 40-card default. */
export function migrateLearnerVocabulary(saved:VocabCard[],catalog=VOCAB_CATALOG){
 const known=new Map(catalog.map(c=>[c.id,c]));
 return saved.filter(c=>!isLegacyPlaceholder(c)).map(c=>known.has(c.id)?{...c,...known.get(c.id)!,intervalDays:c.intervalDays,dueAt:c.dueAt}:c);
}
export function getDailyVocabulary(cards:VocabCard[],history:DailyVocabularyHistory,todayKey:string,catalog=VOCAB_CATALOG):DailyVocabularySession{
 const current=history[todayKey];
 if(current)return current;
 const learned=new Set(cards.map(c=>c.id));
 return {ids:catalog.filter(c=>!learned.has(c.id)).slice(0,VOCAB_DAILY_GOAL).map(c=>c.id),completedIds:[]};
}
export function learnDailyVocabulary(cards:VocabCard[],history:DailyVocabularyHistory,id:string,now=new Date(),catalog=VOCAB_CATALOG){
 const key=getDhakaDateKey(now), session=getDailyVocabulary(cards,history,key,catalog);
 if(!session.ids.includes(id)||session.completedIds.includes(id)||cards.some(c=>c.id===id))return null;
 const card=catalog.find(c=>c.id===id);if(!card)return null;
 const nextSession={...session,completedIds:[...session.completedIds,id]};
 // A first encounter is learning, not a successful review. Review starts tomorrow.
 return {cards:[...cards,{...card,learnedAt:now.toISOString(),intervalDays:1,dueAt:addDaysIso(1,now)}],history:{...history,[key]:nextSession},session:nextSession};
}

export const reviewedOn = (cards: VocabCard[], todayKey: string) =>
  cards.filter(c => c.lastReviewedAt && getDhakaDateKey(new Date(c.lastReviewedAt)) === todayKey).length;
export function vocabularyGoal(cards: VocabCard[], todayKey: string, now = new Date()) {
  const reviewed = reviewedOn(cards,todayKey);
  const due = cards.filter(c => isDueToday(c,now)).length;
  return {reviewed,due,goal:Math.min(VOCAB_DAILY_GOAL,reviewed+due)};
}
/** Due-only, idempotent against double-clicks and early revision; preserve old IDs and schedules. */
export function applyVocabularyReview(cards: VocabCard[], cardId: string, outcome: VocabularyOutcome, now = new Date()) {
  const chosen = cards.find(c => c.id === cardId);
  if (!chosen || !isDueToday(chosen,now)) return null;
  const intervalDays = nextSrsInterval(chosen.intervalDays,outcome);
  return cards.map(c => c.id === cardId ? {
    ...c, intervalDays, dueAt:addDaysIso(intervalDays,now),lastReviewedAt:now.toISOString(),
    reviewCount:(c.reviewCount??0)+1,lastOutcome:outcome,
  } : c);
}

export interface VocabularyQuestion { cardId:string; options:string[] }
function shuffle<T>(items:T[],random:()=>number) {
  const array=[...items];
  for(let i=array.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1)); [array[i],array[j]]=[array[j],array[i]];
  }
  return array;
}
/** Use due cards first; if none are due, allow non-scheduling revision. */
export function buildVocabularyQuiz(cards:VocabCard[], random:()=>number=Math.random, now=new Date(), distractorCatalog:VocabCard[]=cards):VocabularyQuestion[] {
  const due=cards.filter(c=>isDueToday(c,now));
  const source=due.length ? due : cards;
  return shuffle(source,random).slice(0,VOCAB_DAILY_GOAL).map(card=>{
    const meanings=new Set([card.meaningBn.trim()]);
    const distractors:string[]=[];
    for(const other of shuffle(distractorCatalog.filter(c=>c.id!==card.id&&c.partOfSpeech===card.partOfSpeech),random).sort((a,b)=>Number(a.topic===card.topic)-Number(b.topic===card.topic))){
      const meaning=other.meaningBn.trim();
      if(meanings.has(meaning))continue;
      meanings.add(meaning);distractors.push(other.id);
      if(distractors.length===3)break;
    }
    return {cardId:card.id,options:shuffle([card.id,...distractors],random)};
  }).filter(q=>q.options.length>=2);
}
