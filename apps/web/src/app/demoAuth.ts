/**
 * Local UI demo only. This adapter is NOT a security boundary.
 * There is no server, email verification, cloud sync, JWT or Supabase session.
 * Use test-only passwords; browser storage is readable by the device owner.
 */
export type AccountIdentity = { id:string; email:string; displayName:string; demo:boolean };
type StoredAccount=AccountIdentity & {salt:string;verifier:string};

export const DEMO_EMAIL='demo@nextband.test';
export const DEMO_PASSWORD='NextBand123!';
const ACCOUNTS_KEY='nextband_demo_auth_accounts_v1';
const SESSION_KEY='nextband_demo_auth_session_v1';
export const LEGACY_STUDY_KEY='nextband_state_v1';
const LEGACY_OWNER_KEY='nextband_demo_legacy_owner_v1';
export const studyKey=(accountId:string)=>'nextband_state_v1:learner:'+accountId;
const DEMO:AccountIdentity={id:'demo-local',email:DEMO_EMAIL,displayName:'Demo Learner',demo:true};

function getAccounts():StoredAccount[]{
 const raw=localStorage.getItem(ACCOUNTS_KEY);
 if(!raw)return [];
 const parsed=JSON.parse(raw);
 if(!Array.isArray(parsed)||parsed.some(a=>typeof a?.id!=='string'||typeof a.email!=='string'||typeof a.displayName!=='string'||typeof a.salt!=='string'||typeof a.verifier!=='string'))throw new Error('Local demo account storage is invalid. Existing data was left unchanged.');
 return parsed;
}
const publicIdentity=({id,email,displayName,demo}:AccountIdentity):AccountIdentity=>({id,email,displayName,demo});
export const normalizeEmail=(email:string)=>email.trim().toLowerCase();
const isEmail=(email:string)=>email.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const toHex=(bytes:Uint8Array)=>Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
const fromHex=(hex:string)=>new Uint8Array(hex.match(/.{2}/g)?.map(x=>parseInt(x,16))??[]);
async function derive(password:string,salt:string):Promise<string>{
 if(!globalThis.crypto?.subtle)throw new Error('Use the demo on an HTTPS or localhost page; browser password verification is not supported here.');
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:fromHex(salt),iterations:210000,hash:'SHA-256'},key,256);
 return toHex(new Uint8Array(bits));
}
function openSession(account:AccountIdentity){
 localStorage.setItem(SESSION_KEY,account.id);
 return publicIdentity(account);
}
export function readDemoSession():AccountIdentity|null{
 try{
  const id=localStorage.getItem(SESSION_KEY);
  if(id===DEMO.id)return publicIdentity(DEMO);
  const account=getAccounts().find(a=>a.id===id);
  return account?publicIdentity(account):null;
 }catch{return null;}
}
export function isAuthStorageEvent(event:StorageEvent){return event.key===SESSION_KEY||event.key===ACCOUNTS_KEY||event.key===null;}
export function closeDemoSession(){localStorage.removeItem(SESSION_KEY);}
export function openFixedDemo(){return openSession(DEMO);}
export function hasLegacyStudy(){
 try{
  if(localStorage.getItem(LEGACY_OWNER_KEY))return false;
  const raw=localStorage.getItem(LEGACY_STUDY_KEY);if(!raw)return false;
  const state=JSON.parse(raw);
  return Boolean(state&&typeof state==='object'&&state.profile&&typeof state.profile==='object');
 }catch{return false;}
}
export async function signInDemo(email:string,password:string):Promise<AccountIdentity>{
 email=normalizeEmail(email);
 if(email===DEMO_EMAIL&&password===DEMO_PASSWORD)return openFixedDemo();
 const account=getAccounts().find(a=>a.email===email);
 if(!account||account.verifier!==await derive(password,account.salt))throw new Error('Email or demo password is incorrect on this device.');
 return openSession(account);
}
export async function registerDemo(input:{name:string;email:string;password:string;importLegacy:boolean}):Promise<AccountIdentity>{
 const email=normalizeEmail(input.email),name=input.name.trim();
 if(name.length<2||name.length>50)throw new Error('Enter a name between 2 and 50 characters.');
 if(!isEmail(email))throw new Error('Enter a valid email address for this local demo.');
 if(input.password.length<8||input.password.length>128)throw new Error('Choose a test-only password with 8–128 characters.');
 if(email===DEMO_EMAIL||getAccounts().some(a=>a.email===email))throw new Error('An account with this email already exists on this device. Sign in instead.');
 const salt=toHex(crypto.getRandomValues(new Uint8Array(16)));
 const verifier=await derive(input.password,salt);
 // Re-read after hashing so another registration cannot overwrite the current account list.
 const current=getAccounts();
 if(current.some(a=>a.email===email))throw new Error('This email is already registered on this device.');
 const id=crypto.randomUUID();
 const account:StoredAccount={id,email,displayName:name,demo:false,salt,verifier};
 const legacy=input.importLegacy&&hasLegacyStudy()?localStorage.getItem(LEGACY_STUDY_KEY):null;
 if(input.importLegacy&&!legacy)throw new Error('Previous study data has already been imported or is unavailable.');
 try{
  if(legacy)localStorage.setItem(studyKey(id),legacy);
  localStorage.setItem(ACCOUNTS_KEY,JSON.stringify([...current,account]));
  if(legacy)localStorage.setItem(LEGACY_OWNER_KEY,id);
  return openSession(account);
 }catch(error){
  // Only roll back the new local registration. Never delete legacy or another learner's data.
  try{localStorage.removeItem(studyKey(id));localStorage.setItem(ACCOUNTS_KEY,JSON.stringify(getAccounts().filter(a=>a.id!==id)));if(localStorage.getItem(LEGACY_OWNER_KEY)===id)localStorage.removeItem(LEGACY_OWNER_KEY);}catch{}
  throw error;
 }
}
