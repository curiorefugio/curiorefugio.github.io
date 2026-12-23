export const ROOT='https://github.com/nathanmizael-pixel/curio-releases';
export const LATEST=ROOT+'/releases/latest';
export const API='https://api.github.com/repos/nathanmizael-pixel/curio-releases/releases/latest';
export function chooseRelease(data){
 const tag=data?.tag_name;if(typeof tag!=='string'||!/^v\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(tag)||data.draft!==false||data.prerelease!==false||!Array.isArray(data.assets))return null;
 const version=tag.slice(1),name='CURIO-Desktop-'+version+'-Portable.zip',url=ROOT+'/releases/download/'+tag+'/'+name;
 const a=data.assets.find(x=>x?.name===name&&x.browser_download_url===url&&x.state==='uploaded'&&Number.isSafeInteger(x.size)&&x.size>0&&x.size<2_000_000_000);
 if(!a)return null;
 const digest=typeof a.digest==='string'&&/^sha256:[a-f0-9]{64}$/i.test(a.digest)?a.digest.slice(7).toLowerCase():null;
 return {version,url,size:a.size,digest};
}
export function formatMiB(n){return (n/1048576).toLocaleString('pt-BR',{maximumFractionDigits:1})+' MiB'}

