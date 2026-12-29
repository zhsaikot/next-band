import React,{createContext,useContext,useEffect,useState} from 'react';
import {type AccountIdentity,readDemoSession,isAuthStorageEvent,signInDemo,registerDemo,openFixedDemo,closeDemoSession,hasLegacyStudy} from './demoAuth.ts';

export interface AuthContextValue {
 account:AccountIdentity|null;
 mode:'local-demo';
 legacyAvailable:boolean;
 signIn:(email:string,password:string)=>Promise<void>;
 register:(input:{name:string;email:string;password:string;importLegacy:boolean})=>Promise<void>;
 openDemo:()=>void;
 signOut:()=>void;
}
const AuthContext=createContext<AuthContextValue|null>(null);
export function AuthProvider({children}:{children:React.ReactNode}){
 const [account,setAccount]=useState(readDemoSession);
 const [legacyAvailable,setLegacyAvailable]=useState(hasLegacyStudy);
 useEffect(()=>{
  const sync=(event:StorageEvent)=>{if(isAuthStorageEvent(event)){setAccount(readDemoSession());setLegacyAvailable(hasLegacyStudy());}};
  window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);
 },[]);
 return <AuthContext.Provider value={{
  account,mode:'local-demo',legacyAvailable,
  signIn:async(email,password)=>setAccount(await signInDemo(email,password)),
  register:async(input)=>{setAccount(await registerDemo(input));setLegacyAvailable(hasLegacyStudy());},
  openDemo:()=>setAccount(openFixedDemo()),
  signOut:()=>{closeDemoSession();setAccount(null);}
 }}>{children}</AuthContext.Provider>;
}
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error('AuthProvider missing');return value;}
