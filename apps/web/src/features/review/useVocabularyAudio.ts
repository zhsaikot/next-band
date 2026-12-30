import { useCallback, useEffect, useRef, useState } from 'react';
import media from '../../fixtures/vocabularyAudio.json';

type AudioClip={start:number;duration:number};
type MediaEntry={file:string;word:AudioClip;example:AudioClip};
const library=media as Record<string,MediaEntry>;

/** Decode a full sprite rather than issuing range requests: works with PWA precache. */
export function useVocabularyAudio(){
  const context=useRef<AudioContext|null>(null);
  const sources=useRef(new Map<string,Promise<AudioBuffer>>());
  const active=useRef<AudioBufferSourceNode|null>(null);
  const seq=useRef(0);
  const [playing,setPlaying]=useState<string|null>(null);
  const [error,setError]=useState('');
  const stop=useCallback(()=>{
    seq.current++;
    if(active.current){try{active.current.stop();}catch{/* already ended */}active.current.disconnect();active.current=null;}
    setPlaying(null);
  },[]);
  const play=useCallback(async(id:string,type:'word'|'example')=>{
    const key=id+':'+type;
    if(playing===key){stop();return;}
    stop();setError('');
    const request=seq.current;
    const entry=library[id];
    if(!entry){setError('Audio unavailable for this word.');return;}
    try{
      const Ctor=window.AudioContext??(window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
      if(!Ctor)throw Error('No audio support');
      const ctx=context.current??(context.current=new Ctor());
      // Unlock audio in the original user gesture before awaiting a network read.
      await ctx.resume();
      if(seq.current!==request)return;
      setPlaying(key);
      let cached=sources.current.get(entry.file);
      if(!cached){
        cached=fetch(import.meta.env.BASE_URL+'vocabulary/'+entry.file).then(async r=>{
          if(!r.ok)throw Error('Audio file unavailable');
          return ctx.decodeAudioData(await r.arrayBuffer());
        });
        sources.current.set(entry.file,cached);
        cached.catch(()=>sources.current.delete(entry.file));
      }
      const buffer=await cached;
      if(seq.current!==request)return;
      const clip=entry[type];
      const source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination);active.current=source;
      source.onended=()=>{if(active.current===source){active.current=null;source.disconnect();setPlaying(null);}};
      source.start(0,clip.start,Math.min(clip.duration,buffer.duration-clip.start));
    }catch{if(seq.current===request){setPlaying(null);setError('Could not play pronunciation. Try again when audio is available.');}}
  },[playing,stop]);
  useEffect(()=>()=>{seq.current++;if(active.current){try{active.current.stop();}catch{/* already ended */}active.current.disconnect();active.current=null;}if(context.current){context.current.close().catch(()=>{});context.current=null;}sources.current.clear();},[]);
  return {play,playing,error,stop};
}
