import type { FullListeningPack, FullListeningPart } from '../../fixtures/fullListening.ts';
const path=import.meta.env.BASE_URL+'listening/full/';
function fileURL(pack:FullListeningPack,part:FullListeningPart){return new URL(path+part.filename+'?v='+encodeURIComponent(pack.version),window.location.href).href;}
const packCacheName=(pack:FullListeningPack)=>'nextband-full-listening:'+new URL(path,window.location.href).href+':'+pack.id+':'+pack.version;
export async function hasPack(pack:FullListeningPack):Promise<boolean>{
 if(!('caches' in window))return false;
 try{const cache=await caches.open(packCacheName(pack));return (await Promise.all(pack.parts.map(async p=>{const r=await cache.match(fileURL(pack,p));return !!r&&r.headers.get('X-NextBand-Bytes')===String(p.bytes)&&r.headers.get('X-NextBand-SHA256')===p.sha256}))).every(Boolean);}catch{return false;}
}
export async function removePack(pack:FullListeningPack){if('caches' in window)return caches.delete(packCacheName(pack));return false;}
async function validatedBlob(response:Response,part:FullListeningPart){
 if(!response.ok)throw new Error('Audio unavailable');
 const blob=await response.blob();
 if(blob.size!==part.bytes)throw new Error('Audio size does not match the current test version');
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))).map(b=>b.toString(16).padStart(2,'0')).join('');
 if(hash!==part.sha256)throw new Error('Audio checksum does not match the current test version');
 return new Blob([blob],{type:'audio/mpeg'});
}
export async function loadPart(pack:FullListeningPack,part:FullListeningPart,signal?:AbortSignal):Promise<Blob>{
 const url=fileURL(pack,part);
 if('caches' in window){
  try{const cache=await caches.open(packCacheName(pack));const cached=await cache.match(url);if(cached)return await validatedBlob(cached,part);}catch{/* try current online release */}
 }
 return validatedBlob(await fetch(url,{signal,cache:'no-store'}),part);
}
export async function downloadPack(pack:FullListeningPack,onProgress:(n:number)=>void,signal?:AbortSignal){
 if(!('caches' in window))throw new Error('Offline storage is unavailable on this browser.');
 const cache=await caches.open(packCacheName(pack));
 for(let i=0;i<pack.parts.length;i++){
  const part=pack.parts[i];const blob=await loadPart(pack,part,signal);
  if(signal?.aborted)throw new DOMException('Aborted','AbortError');
  await cache.put(fileURL(pack,part),new Response(blob,{headers:{'Content-Type':'audio/mpeg','X-NextBand-Bytes':String(blob.size),'X-NextBand-SHA256':part.sha256}}));
  onProgress(i+1);
 }
 if(!await hasPack(pack))throw new Error('Offline download could not be verified.');
}
