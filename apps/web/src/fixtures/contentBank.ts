import { ALL_READING_SETS, READING_MINI_MOCKS, READING_SETS } from './readingBank.ts';
import { ALL_LISTENING_SETS, LISTENING_MINI_MOCKS, LISTENING_SETS } from './listeningSets.ts';
import { getFullSet, getFullRoute, FULL_LISTENING_PACKS } from './fullListening.ts';
export const PRACTICE_BANK=[...READING_SETS,...LISTENING_SETS];
export const MOCK_BANK=[...READING_MINI_MOCKS,...LISTENING_MINI_MOCKS];
export const SET_BANK=[...ALL_READING_SETS,...ALL_LISTENING_SETS];
export const getSet=(id:string)=>SET_BANK.find(s=>s.id===id)??getFullSet(id);
export const isMockSet=(id:string)=>MOCK_BANK.some(s=>s.id===id)||FULL_LISTENING_PACKS.some(p=>p.id===id);
export const setRoute=(id:string)=>getFullRoute(id)??(getSet(id)?.skill==='listening'?'/listening?set='+id:'/practice/'+id);
