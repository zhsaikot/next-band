import { LISTENING_PRACTICE_SET } from './studiosSlice.ts';
import { LISTENING_MEDIA as ORIGINAL_MEDIA, EXTRA_LISTENING_SETS } from './listeningMedia.ts';
import { TRAINING_LISTENING_MEDIA, TRAINING_LISTENING_SETS, LISTENING_MINI_MOCKS } from "./listeningTrainingMedia.ts";
export { LISTENING_MINI_MOCKS };
export const LISTENING_MEDIA=[...ORIGINAL_MEDIA,...TRAINING_LISTENING_MEDIA];
const sports = LISTENING_MEDIA[0];
const timestamps = new Map(['00:12','00:35','01:02','01:28'].map((old,index)=>[old,sports.paragraphs[index].label]));
export const LISTENING_SETS = [{
  ...LISTENING_PRACTICE_SET,
  version:'1.1',
  passage:{...LISTENING_PRACTICE_SET.passage,sourceNote:'Original NextBand script with AI-narrated audio, not official IELTS content.',paragraphs:sports.paragraphs},
  answerKeys:LISTENING_PRACTICE_SET.answerKeys.map(k=>({...k,evidenceQuote:k.questionId==='lq2'?'the direct enquiry desk line is zero one seven five five, four zero two nine one eight':k.evidenceQuote,evidenceParagraph:timestamps.get(k.evidenceParagraph)??k.evidenceParagraph}))
}, ...EXTRA_LISTENING_SETS, ...TRAINING_LISTENING_SETS];
export const ALL_LISTENING_SETS=[...LISTENING_SETS,...LISTENING_MINI_MOCKS];
