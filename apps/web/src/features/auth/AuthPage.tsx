import React,{useEffect,useRef,useState} from 'react';
import {Link,Navigate,useLocation} from 'react-router-dom';
import {ArrowLeft,ArrowRight,BookOpen,CheckCircle2,Eye,EyeOff,Headphones,Info,LockKeyhole,Mail,UserRound} from 'lucide-react';
import {BrandMark,Button} from '@nextband/ui';
import {ASSETS_3D} from '../../assets/3d/index.ts';
import {useAuth} from '../../app/auth.tsx';
import {DEMO_EMAIL,DEMO_PASSWORD} from '../../app/demoAuth.ts';

export function AuthPage({mode}:{mode:'login'|'register'}){
 const {account,signIn,register,openDemo,legacyAvailable}=useAuth();
 const location=useLocation();
 const state=location.state as {from?:string}|null;
 const from=state?.from;
 const destination=typeof from==='string'&&from.startsWith('/')&&!from.startsWith('//')&&!['/login','/register','/onboarding'].includes(from)?from:'/today';
 const registration=mode==='register';
 const [name,setName]=useState('');
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [confirm,setConfirm]=useState('');
 const [visible,setVisible]=useState(false);
 const [confirmVisible,setConfirmVisible]=useState(false);
 const [importLegacy,setImportLegacy]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [help,setHelp]=useState(false);
 const [demoRequested,setDemoRequested]=useState(false);
 const lock=useRef(false);
 useEffect(()=>{document.documentElement.setAttribute('data-theme','light');document.documentElement.style.setProperty('--nb-text-scale','1');},[]);
 async function submit(e:React.FormEvent){
  e.preventDefault();if(lock.current)return;setError('');
  if(registration&&password!==confirm){setError('Your test passwords do not match.');return;}
  lock.current=true;setBusy(true);
  try{if(registration)await register({name,email,password,importLegacy});else await signIn(email,password);}
  catch(e){setError(e instanceof Error?e.message:'Could not open your local account. Try again.');}
  finally{lock.current=false;setBusy(false);}
 }
 const handleDemo=()=>{if(lock.current)return;setError('');try{setDemoRequested(true);openDemo();}catch{setError('Browser storage is not available. Enable local site storage to continue.');}};
 if(account)return <Navigate to={demoRequested?"/today":destination} replace/>;
 const field=(label:string,id:string,value:string,onChange:(v:string)=>void,placeholder:string,show:boolean,toggle:()=>void,autoComplete:string)=>(
  <label className="nb-auth-field" htmlFor={id}>
   <span>{label}</span><div className="nb-auth-input"><LockKeyhole size={18} aria-hidden="true"/>
    <input id={id} name={id} type={show?'text':'password'} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} required minLength={registration?8:undefined} maxLength={128} autoComplete={autoComplete} disabled={busy}/>
    <button className="nb-auth-icon-btn" type="button" onClick={toggle} aria-label={show?'Hide '+label.toLowerCase():'Show '+label.toLowerCase()}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button>
   </div>
  </label>
 );
 return <main className="nb-auth-layout">
  <section className="nb-auth-story" aria-label="About NextBand">
   <Link to="/" className="nb-auth-brand"><BrandMark size={38} showWordmark showTagline/></Link>
   <div className="nb-auth-story-copy">
    <span className="nb-auth-kicker"><span/>YOUR NEXT IELTS BAND</span>
    <h1>IELTS prep.<br/><span>Real progress.</span></h1>
    <p>Build a personal IELTS study routine, master all four skills and practise at your own pace.</p>
    <div className="nb-auth-art" aria-hidden="true">
      <div className="nb-auth-orbit nb-auth-orbit-one"/><div className="nb-auth-orbit nb-auth-orbit-two"/>
      <img src={ASSETS_3D.targetJourney} alt="" />
      <div className="nb-auth-float nb-auth-float-one"><BookOpen size={19}/><div><strong>IELTS study plan</strong><small>Four skills · one goal</small></div></div>
      <div className="nb-auth-float nb-auth-float-two"><Headphones size={19}/><div><strong>IELTS practice</strong><small>Audio, drills &amp; mini mocks</small></div></div>
    </div>
    <div className="nb-auth-story-features"><span><CheckCircle2 size={16}/> English + বাংলা</span><span><CheckCircle2 size={16}/> Personal study records</span><span><CheckCircle2 size={16}/> Offline-ready PWA</span></div>
   </div>
   <p className="nb-auth-footnote">Independent IELTS-style learning · Not affiliated with IELTS Partners</p>
  </section>
  <section className="nb-auth-panel">
    <div className="nb-auth-panel-top"><Link to="/"><ArrowLeft size={15}/> Home</Link><span className="nb-auth-local"><span/> LOCAL DEMO</span></div>
    <div className="nb-auth-form-wrap">
     <div className="nb-auth-mobile-brand"><BrandMark size={35} showWordmark showTagline/></div>
     <div className="nb-auth-title">
       <span className="nb-auth-eyebrow">{registration?'START YOUR IELTS JOURNEY':'YOUR IELTS STUDY SPACE'}</span>
       <h2>{registration?'Start your IELTS preparation':'Continue your IELTS journey'}</h2>
       <p>{registration?'Create your personal IELTS study space. Use a test email and password.':'Continue your IELTS study plan, track your progress and practise all four skills.'}</p>
     </div>
     <div className="nb-auth-switch" aria-label="Account access">
       <Link to="/login" state={location.state} className={!registration?'active':''} aria-current={!registration?'page':undefined}>Sign in</Link>
       <Link to="/register" state={location.state} className={registration?'active':''} aria-current={registration?'page':undefined}>Register</Link>
     </div>
     <form onSubmit={submit} className="nb-auth-form" autoComplete="off">
      {registration&&<label className="nb-auth-field" htmlFor="display-name"><span>Full name</span><div className="nb-auth-input"><UserRound size={18} aria-hidden="true"/><input id="display-name" name="name" placeholder="Your name" value={name} onChange={e=>setName(e.target.value)} required minLength={2} maxLength={50} autoComplete="off" disabled={busy}/></div></label>}
      <label className="nb-auth-field" htmlFor="email"><span>Email address</span><div className="nb-auth-input"><Mail size={18} aria-hidden="true"/><input id="email" name="email" type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="off" placeholder="you@example.test" required maxLength={254} disabled={busy}/></div></label>
      {field('Demo password','password',password,setPassword,registration?'Choose a test-only password':'Enter your demo password',visible,()=>setVisible(v=>!v),'new-password')}
      {registration?field('Confirm password','confirm-password',confirm,setConfirm,'Re-enter your test password',confirmVisible,()=>setConfirmVisible(v=>!v),'new-password'):<div className="nb-auth-form-meta"><button className="nb-auth-text-btn" type="button" onClick={()=>setHelp(v=>!v)}>Forgot password?</button></div>}
      {help&&!registration&&<p className="nb-auth-help">Password recovery is unavailable in local demo mode. Use the provided demo account or sign in with your original test password. Email recovery will be connected through Supabase later.</p>}
      {registration&&legacyAvailable&&<label className="nb-auth-import"><input type="checkbox" checked={importLegacy} onChange={e=>setImportLegacy(e.target.checked)} disabled={busy}/><span><strong>Keep my previous study progress</strong><small>Copy the previous local NextBand data to this new account only. The original backup stays unchanged.</small></span></label>}
      {error&&<div className="nb-auth-error" role="alert">{error}</div>}
      <Button type="submit" className="nb-auth-submit" disabled={busy}>{busy?'Please wait…':registration?'Create demo account':'Sign in'} <ArrowRight size={18}/></Button>
     </form>
     <div className="nb-auth-divider"><span/>or explore first<span/></div>
     <Button variant="secondary" className="nb-auth-demo-btn" type="button" onClick={handleDemo} disabled={busy}>Try demo account <ArrowRight size={15}/></Button>
     <div className="nb-auth-demo-note"><Info size={17}/><div><strong>Demo only • Supabase not connected</strong><p>Use test credentials, not a real password. Accounts and study data stay in this browser. This is not secure server authentication.</p><details><summary>Demo sign-in details</summary><p>Email: <code>{DEMO_EMAIL}</code><br/>Password: <code>{DEMO_PASSWORD}</code></p></details></div></div>
     <p className="nb-auth-alternate">{registration?'Already have an account?':'New to NextBand?'} <Link to={registration?'/login':'/register'} state={location.state}>{registration?'Sign in':'Create an account'}</Link></p>
    </div>
    <p className="nb-auth-panel-footer">NextBand · Your next IELTS band starts here.</p>
  </section>
 </main>;
}
