import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowLeft,Clock} from 'lucide-react';
import {BrandMark,Card,Button} from '@nextband/ui';
import {secondsLeft} from '../../app/fullMockSession.ts';
export const clockText=(seconds:number)=>Math.floor(Math.max(0,seconds)/60)+':'+String(Math.max(0,seconds)%60).padStart(2,'0');
export function useMockClock(deadline:number|null){
 const [left,setLeft]=useState(()=>deadline?secondsLeft(deadline):0);
 useEffect(()=>{if(!deadline){setLeft(0);return;}const tick=()=>setLeft(secondsLeft(deadline));tick();const timer=window.setInterval(tick,250);return()=>window.clearInterval(timer)},[deadline]);
 return left;
}
export function MockExamHeader({title,subtitle,remaining,back,onBack}:{title:string;subtitle:string;remaining?:number;back:string;onBack?:()=>void}){
 return <header className="nb-exam-header"><BrandMark size={29} showWordmark/><div className="nb-exam-name"><strong>{title}</strong><span>{subtitle}</span></div><div className="nb-exam-top-actions">{remaining!==undefined&&<span className={'nb-exam-clock'+(remaining<=60?' urgent':'')} aria-label="Time remaining"><Clock size={18}/>{clockText(remaining)}</span>}{onBack?<Button variant="ghost" size="sm" onClick={onBack}><ArrowLeft size={16}/> Exit</Button>:<Link to={back} className="nb-btn nb-btn-ghost nb-btn-sm"><ArrowLeft size={16}/> Exit</Link>}</div></header>
}
export function MockConfirm({title,description,confirmLabel,onCancel,onConfirm,error}:{title:string;description:string;confirmLabel:string;onCancel:()=>void;onConfirm:()=>void;error?:string}){
 return <div className="nb-exam-overlay"><Card className="nb-stack" role="dialog" aria-modal="true" aria-label={title}><h2>{title}</h2><p>{description}</p>{error&&<p role="alert">{error}</p>}<div className="nb-row"><Button variant="secondary" onClick={onCancel}>Continue test</Button><Button onClick={onConfirm}>{confirmLabel}</Button></div></Card></div>
}
