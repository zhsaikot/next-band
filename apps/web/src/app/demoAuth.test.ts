import {beforeEach,afterEach,describe,expect,it,vi} from 'vitest';
import {DEMO_EMAIL,DEMO_PASSWORD,registerDemo,readDemoSession,signInDemo,studyKey,hasLegacyStudy,LEGACY_STUDY_KEY,closeDemoSession,openFixedDemo} from './demoAuth.ts';
class MemoryStorage {
 private data=new Map<string,string>();
 getItem(key:string){return this.data.get(key)??null}
 setItem(key:string,value:string){this.data.set(key,String(value))}
 removeItem(key:string){this.data.delete(key)}
 clear(){this.data.clear()}
}
const signup=(email:string,name='Test Learner',importLegacy=false)=>registerDemo({name,email,password:'TestOnly123!',importLegacy});
beforeEach(()=>{vi.stubGlobal('localStorage',new MemoryStorage());});
afterEach(()=>vi.unstubAllGlobals());
describe('local demo auth (not production access control)',()=>{
 it('opens and closes the reserved demo account without importing existing data',async()=>{
  localStorage.setItem(LEGACY_STUDY_KEY,JSON.stringify({profile:{displayName:'Legacy'},attempts:[1]}));
  expect(hasLegacyStudy()).toBe(true);
  const demo=openFixedDemo();expect(demo.email).toBe(DEMO_EMAIL);
  expect(localStorage.getItem(studyKey(demo.id))).toBeNull();
  closeDemoSession();expect(readDemoSession()).toBeNull();
  expect((await signInDemo(DEMO_EMAIL,DEMO_PASSWORD)).id).toBe(demo.id);
  await expect(signInDemo(DEMO_EMAIL,'incorrect')).rejects.toThrow();
 });
 it('separates registered account data using immutable ids and rejects incorrect passwords',async()=>{
  const a=await signup(' Example-A@Example.test ','Alice');
  localStorage.setItem(studyKey(a.id),'alice-data');closeDemoSession();
  const b=await signup('b@example.test','Bob');
  expect(a.id).not.toBe(b.id);expect(localStorage.getItem(studyKey(b.id))).toBeNull();
  localStorage.setItem(studyKey(b.id),'bob-data');closeDemoSession();
  await expect(signInDemo('example-a@example.test','wrong')).rejects.toThrow();
  expect(readDemoSession()).toBeNull();
  const signed=await signInDemo('EXAMPLE-A@example.test','TestOnly123!');
  expect(signed.id).toBe(a.id);expect(localStorage.getItem(studyKey(signed.id))).toBe('alice-data');
  expect(localStorage.getItem(studyKey(b.id))).toBe('bob-data');
  expect(localStorage.getItem('nextband_demo_auth_accounts_v1')).not.toContain('TestOnly123!');
  await expect(signup('example-a@example.test')).rejects.toThrow(/already exists/);
 });
 it('imports the previous state only on explicit registration; retains backup and blocks duplicate import',async()=>{
  const old=JSON.stringify({profile:{displayName:'Existing'},attempts:[{id:1}],writingDrafts:{one:{text:'draft'}}});
  localStorage.setItem(LEGACY_STUDY_KEY,old);
  const a=await signup('first@example.test');expect(localStorage.getItem(studyKey(a.id))).toBeNull();
  closeDemoSession();
  const b=await signup('owner@example.test','Owner',true);
  expect(localStorage.getItem(studyKey(b.id))).toBe(old);
  expect(localStorage.getItem(LEGACY_STUDY_KEY)).toBe(old);
  expect(hasLegacyStudy()).toBe(false);
  await expect(signup('other@example.test','Other',true)).rejects.toThrow(/already been imported/);
 });
 it('keeps earlier local progress when a registration write fails and permits retry',async()=>{
  const old=JSON.stringify({profile:{displayName:'Previous owner'},attempts:[{attemptId:'old-result'}]});
  localStorage.setItem(LEGACY_STUDY_KEY,old);
  const set=localStorage.setItem.bind(localStorage);
  let fail=true;
  const spy=vi.spyOn(localStorage,'setItem').mockImplementation((key,value)=>{
   if(key==='nextband_demo_auth_session_v1'&&fail){fail=false;throw Error('Synthetic storage failure');}
   set(key,value);
  });
  await expect(signup('recover@example.test','Owner',true)).rejects.toThrow('Synthetic storage failure');
  expect(localStorage.getItem(LEGACY_STUDY_KEY)).toBe(old);
  expect(hasLegacyStudy()).toBe(true);
  expect(readDemoSession()).toBeNull();
  const recovered=await signup('recover@example.test','Owner',true);
  expect(localStorage.getItem(studyKey(recovered.id))).toBe(old);
  expect(hasLegacyStudy()).toBe(false);spy.mockRestore();
 });

});
