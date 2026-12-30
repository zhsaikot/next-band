/** Device-local recording store. Keys are scoped by immutable demo learner ID and mock session ID. */
const DB='nextband-fullmock-audio-v1';
const STORE='recordings';
async function database():Promise<IDBDatabase>{
 if(!('indexedDB' in window))throw new Error('Local audio storage is unavailable.');
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open(DB,1);
  open.onupgradeneeded=()=>{if(!open.result.objectStoreNames.contains(STORE))open.result.createObjectStore(STORE)};
  open.onsuccess=()=>resolve(open.result);open.onerror=()=>reject(open.error??new Error('Local storage could not open'));
  open.onblocked=()=>reject(new Error('Local recording storage is blocked'));
 });
}
export const mockRecordingKey=(learnerId:string,sessionId:string,part:number)=>learnerId+':'+sessionId+':part'+part;
export async function saveMockRecording(key:string,blob:Blob){
 const db=await database();
 try{await new Promise<void>((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(blob,key);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error??new Error('Audio save interrupted'));});}
 finally{db.close();}
}
export async function getMockRecording(key:string):Promise<Blob|null>{
 const db=await database();
 try{return await new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readonly');const req=tx.objectStore(STORE).get(key);req.onsuccess=()=>resolve(req.result instanceof Blob?req.result:null);req.onerror=()=>reject(req.error);});}
 finally{db.close();}
}
export async function removeMockRecording(key:string){
 const db=await database();try{await new Promise<void>((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).delete(key);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);})}finally{db.close()}
}
/** Called only by the learner's explicit local-data reset; other learners are untouched. */
export async function clearMockRecordingsForLearner(learnerId:string){
 if(!('indexedDB' in window))return;
 const db=await database();
 try{await new Promise<void>((resolve,reject)=>{
  const tx=db.transaction(STORE,'readwrite'),req=tx.objectStore(STORE).openKeyCursor();
  req.onsuccess=()=>{const cursor=req.result;if(cursor){if(typeof cursor.key==='string'&&cursor.key.startsWith(learnerId+':'))tx.objectStore(STORE).delete(cursor.key);cursor.continue()}};
  tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
 });}finally{db.close()}
}
