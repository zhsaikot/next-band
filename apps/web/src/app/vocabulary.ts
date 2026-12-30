import { addDaysIso, getDhakaDateKey, isDueToday, nextSrsInterval, type VocabCard } from '@nextband/domain';
import details from '../fixtures/vocabularyDetails.json';

export type VocabularyOutcome = 'again' | 'good' | 'easy';
export const VOCAB_DAILY_GOAL = 5;
export const VOCAB_DETAILS = Object.fromEntries(details.map(row => [row.id,row])) as Record<string,typeof details[number]>;

/** Refresh static definitions only; old learner deadlines/outcomes remain intact. */
export function mergeVocabularyCatalog(saved:VocabCard[],catalog:VocabCard[]):VocabCard[]{
  const old=new Map(saved.map(c=>[c.id,c]));
  const known=new Map(catalog.map(c=>[c.id,c]));
  return [
    ...saved.map(c=>known.has(c.id)?{...c,...known.get(c.id)!,intervalDays:c.intervalDays,dueAt:c.dueAt}:c),
    ...catalog.filter(c=>!old.has(c.id)),
  ];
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
export function buildVocabularyQuiz(cards:VocabCard[], random:()=>number=Math.random, now=new Date()):VocabularyQuestion[] {
  const due=cards.filter(c=>isDueToday(c,now));
  const source=due.length ? due : cards;
  return shuffle(source,random).slice(0,VOCAB_DAILY_GOAL).map(card=>{
    const meanings=new Set([card.meaningBn.trim()]);
    const distractors:string[]=[];
    for(const other of shuffle(cards.filter(c=>c.id!==card.id),random)){
      const meaning=other.meaningBn.trim();
      if(meanings.has(meaning))continue;
      meanings.add(meaning);distractors.push(other.id);
      if(distractors.length===3)break;
    }
    return {cardId:card.id,options:shuffle([card.id,...distractors],random)};
  }).filter(q=>q.options.length>=2);
}
