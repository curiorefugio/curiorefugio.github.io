export const ROOT='https://github.com/nathanmizael-pixel/curio-releases';
export const LATEST=ROOT+'/releases/latest';
export const API='https://api.github.com/repos/nathanmizael-pixel/curio-releases/releases/latest';
export const MAX_RELEASE_BYTES=512*1024;
export function chooseRelease(data){
 if(!data||typeof data!=='object'||Array.isArray(data))return null;
 const tag=data.tag_name;if(typeof tag!=='string'||!/^v\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(tag)||data.draft!==false||data.prerelease!==false||!Array.isArray(data.assets)||data.assets.length>100)return null;
 const version=tag.slice(1),name='CURIO-Desktop-'+version+'-Portable.zip',url=ROOT+'/releases/download/'+tag+'/'+name;
 const candidates=data.assets.filter(x=>x&&typeof x==='object'&&x.name===name);
 if(candidates.length!==1)return null;
 const a=candidates[0];if(a.browser_download_url!==url||a.state!=='uploaded'||!Number.isSafeInteger(a.size)||a.size<=0||a.size>=2_000_000_000)return null;
 const digest=typeof a.digest==='string'&&/^sha256:[a-f0-9]{64}$/i.test(a.digest)?a.digest.slice(7).toLowerCase():null;
 if(!digest)return null;
 return {version,url,size:a.size,digest};
}
export async function readReleaseResponse(res){
 if(!res.ok||res.redirected||res.url!==API)throw Error('release origin');
 const type=res.headers.get('Content-Type')||'';
 if(!/^application\/(?:json|[a-z0-9.+-]+\+json)(?:\s*;|$)/i.test(type))throw Error('release content type');
 const length=res.headers.get('Content-Length');if(length!==null&&(!/^\d+$/.test(length)||Number(length)>MAX_RELEASE_BYTES))throw Error('release size');
 if(!res.body)throw Error('release body');
 const reader=res.body.getReader();const chunks=[];let size=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_RELEASE_BYTES){await reader.cancel();throw Error('release too large')}chunks.push(value)}}finally{reader.releaseLock()}
 const raw=new Uint8Array(size);let offset=0;for(const chunk of chunks){raw.set(chunk,offset);offset+=chunk.byteLength}
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));
}
export function formatMiB(n){return (n/1048576).toLocaleString('pt-BR',{maximumFractionDigits:1})+' MiB'}

