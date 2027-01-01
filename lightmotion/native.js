// Light & Motion - link to the iPhone and Android app shells. In a browser this does nothing. (c) 2026 YC APP STUDIO
const ios=window.webkit?.messageHandlers?.lm,and=window.LMA;
export const native=ios?'ios':and?'android':null;
const call=async(op,a={})=>{if(ios)return ios.postMessage({op,...a});if(op==='begin')return and.begin(a.name,a.mime);if(op==='add')return and.add(a.id,a.data)?'ok':'err';if(op==='done')return and.done(a.id,a.how);if(op==='awake')return and.awake(a.on)};
const b64=b=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result.slice(f.result.indexOf(',')+1));f.onerror=()=>j(f.error);f.readAsDataURL(b)});
/* how: 'save' puts it in the photo album or Downloads, 'share' opens the share menu. Resolves to 'ok', 'cancel', 'denied' or 'err'. */
export async function nativeSave(blob,name,how,on){const id=await call('begin',{name,mime:blob.type||'application/octet-stream'});if(!id||id==='err')return'err';const N=3<<20;for(let i=0;i<blob.size;i+=N){if(await call('add',{id,data:await b64(blob.slice(i,i+N))})!=='ok')return'err';on?.(Math.min(1,(i+N)/blob.size));await new Promise(r=>setTimeout(r))}return call('done',{id,how})}
export const awake=on=>{if(native)Promise.resolve(call('awake',{on})).catch(()=>{})};
