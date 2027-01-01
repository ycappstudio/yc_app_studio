// Light & Motion - media loading, timing, frame reading, sound. (c) 2026 YC APP STUDIO
import * as MB from './vendor/mediabunny.js';
import {clamp,mix} from './lib.js';
import {synth} from './synth.js';
import {idb} from './ui.js';
import {native} from './native.js';
export {MB};
export const media=new Map();
const tick=()=>new Promise(r=>setTimeout(r));

/* ---------- loading ---------- */
/* m: music inside the app. t: online tracks, kept on the device after the first use. */
const SITE='https://ycappstudio.github.io/yc_app_studio/lightmotion/';
async function musicFile(id){const get=async u=>{const r=await fetch(u);if(!r.ok||!/audio|octet/.test(r.headers.get('content-type')||'audio'))throw Error('network');return r.blob()};if(id[0]==='m')return get('music/'+id.slice(2)+'.mp3');
 const have=await idb('media','get',id).catch(()=>null);if(have)return have.blob;const f='tracks/'+id.slice(2)+'.mp3';const b=await(native?get(SITE+f):get(f).catch(()=>get(SITE+f)));idb('media','put',{id,name:id,kind:'audio',blob:b}).catch(()=>{});return b}
export async function openMedia(rec){ // {id,name,kind,blob,synth}
 if(media.has(rec.id))return media.get(rec.id);
 const m={...rec,w:0,h:0,dur:0,thumbs:[],pcm:null};
 if(rec.synth?.[1]===':'){rec={...rec,blob:await musicFile(rec.synth)};m.blob=rec.blob}
 if(rec.synth&&!rec.blob){const s=await synth(rec.synth);m.kind='audio';m.dur=s.length/s.sampleRate;m.pcm=toPcm(s);peaks(m)}
 else if(rec.kind==='image'){
  let b=await createImageBitmap(rec.blob).catch(()=>null);
  if(!b){const im=new Image();im.src=URL.createObjectURL(rec.blob);await im.decode();b=im}
  const w=b.naturalWidth||b.width,h=b.naturalHeight||b.height,k=Math.min(1,2560/Math.max(w,h)),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close?.();
  m.canvas=c;m.w=c.width;m.h=c.height;m.dur=3;const t=document.createElement('canvas');t.height=96;t.width=Math.max(8,Math.round(96*m.w/m.h));t.getContext('2d').drawImage(c,0,0,t.width,t.height);m.thumbs=[{t:0,c:t}];
 }else{
  m.input=new MB.Input({source:new MB.BlobSource(rec.blob),formats:MB.ALL_FORMATS});
  const v=rec.kind==='audio'?null:await m.input.getPrimaryVideoTrack(),a=await m.input.getPrimaryAudioTrack();
  if(!v&&!a)throw Error('format');
  if(v){
   if(!(await v.canDecode()))throw Error('codec');
   m.kind='video';m.v=v;m.w=await v.getDisplayWidth();m.h=await v.getDisplayHeight();m.t0=Math.max(0,await v.getFirstTimestamp());m.dur=await v.computeDuration();
   m.fps=clamp((await v.computePacketStats(90).catch(()=>({averagePacketRate:30}))).averagePacketRate||30,1,240);
  }else{m.kind='audio';m.dur=await a.computeDuration()}
  m.a=a;
 }
 media.set(m.id,m);return m}
export async function makeThumbs(m,cb){if(m.kind!=='video'||m.thumbs.length)return;const n=clamp(Math.ceil(m.dur/1.2),2,60),ts=[...Array(n)].map((_,i)=>m.t0+(i+.02)*(m.dur-m.t0)/n);
 try{const s=new MB.CanvasSink(m.v,{height:96,width:Math.max(8,Math.round(96*m.w/m.h)),fit:'fill'});let i=0;for await(const r of s.canvasesAtTimestamps(ts)){if(r){m.thumbs.push({t:ts[i],c:r.canvas});cb?.()}i++}}catch(e){console.warn('thumbs',e)}}

/* ---------- sound data: Int16 per channel ---------- */
function toPcm(b){const d=[];for(let c=0;c<Math.min(2,b.numberOfChannels);c++){const f=b.getChannelData(c),i=new Int16Array(f.length);for(let k=0;k<f.length;k++)i[k]=clamp(f[k],-1,1)*32767;d.push(i)}return{sr:b.sampleRate,d}}
function peaks(m){const p=m.pcm,step=Math.max(1,Math.round(p.sr/50)),n=Math.ceil(p.d[0].length/step),o=new Uint8Array(n);for(let i=0;i<n;i++){let x=0;const e=Math.min(p.d[0].length,(i+1)*step);for(let k=i*step;k<e;k+=7){const v=Math.abs(p.d[0][k]);if(v>x)x=v}o[i]=x>>7}m.peaks=o}
export function loadSound(m){return m.sndP??=(async()=>{if(m.pcm||!m.a)return;
 try{
  if(await m.a.canDecode()){const srcSr=await m.a.getSampleRate(),dec=m.dur>900&&srcSr>=44100?2:1,sr=srcSr/dec,ch=dec>1?1:Math.min(2,await m.a.getNumberOfChannels()),len=Math.ceil((m.dur+.2)*sr),d=[...Array(ch)].map(()=>new Int16Array(len));let tmp=new Float32Array(0),n=0;
   for await(const s of new MB.AudioSampleSink(m.a).samples()){const N=s.numberOfFrames,o=Math.round(s.timestamp*sr);if(tmp.length<N)tmp=new Float32Array(N);
    for(let c=0;c<ch;c++){s.copyTo(tmp.subarray(0,N),{planeIndex:c,format:'f32-planar'});const D=d[c];for(let i=0,k=o;i<N;i+=dec,k++)if(k>=0&&k<len)D[k]=clamp(tmp[i],-1,1)*32767}
    s.close();if(++n%400===0)await tick()}
   m.pcm={sr,d}}
  else throw 0}
 catch(e){ // browsers without AudioDecoder: hand the browser a sound-only file
  try{let buf;
   if(m.v){const t=new MB.BufferTarget(),out=new MB.Output({format:new MB.Mp4OutputFormat(),target:t}),src=new MB.EncodedAudioPacketSource(await m.a.getCodec());out.addAudioTrack(src);await out.start();const cfg={decoderConfig:await m.a.getDecoderConfig()};let f=1;for await(const p of new MB.EncodedPacketSink(m.a).packets()){await src.add(p.timestamp<0?p.clone({timestamp:0}):p,f?cfg:undefined);f=0}await out.finalize();buf=t.buffer}
   else buf=await m.blob.arrayBuffer();
   m.pcm=toPcm(await new OfflineAudioContext(2,1,44100).decodeAudioData(buf))}
  catch(x){console.warn('sound',x);m.a=null;m.noSound=true;return}}
 peaks(m)})()}

/* ---------- timing ---------- */
const TB=128;
function table(c){const k=JSON.stringify(c.curve)+c.in+c.out;if(c._tk===k)return c._t;const T=new Float64Array(TB+1),S=c.out-c.in;let a=0;for(let i=1;i<=TB;i++){a+=S/TB/speedAt(c.curve,(i-.5)/TB);T[i]=a}Object.defineProperty(c,'_t',{value:T,writable:true,configurable:true});Object.defineProperty(c,'_tk',{value:k,writable:true,configurable:true});return T}
export function speedAt(cv,u){for(let i=1;i<cv.length;i++)if(u<=cv[i][0]){const[a,x]=cv[i-1],[b,y]=cv[i];return mix(x,y,clamp((u-a)/Math.max(b-a,1e-6),0,1))}return cv.at(-1)[1]}
export const timed=c=>c.kind==='video'||c.kind==='audio';
export const dur=c=>!timed(c)?c.len:c.curve?table(c)[TB]:(c.out-c.in)/(c.speed||1);
export function srcAt(c,t){const D=dur(c);t=clamp(t,0,D);let s;if(c.curve){const T=table(c);let a=0,b=TB;while(b-a>1){const m=(a+b)>>1;T[m]<=t?a=m:b=m}s=(a+(t-T[a])/Math.max(T[b]-T[a],1e-9))/TB*(c.out-c.in)}else s=t*(c.speed||1);return c.rev?c.out-s:c.in+s}
export function layout(p){let t=0;p.clips.forEach((c,i)=>{const d=dur(c),n=p.clips[i+1];c._s=t;c._x=n&&c.trans?Math.min(c.trans.d,d*.48,dur(n)*.48):0;t+=d-c._x});const o=Math.max(0,...p.els.map(e=>e.start+dur(e)));p._main=t;p._dur=t||o?Math.max(t,o):Math.max(0,...p.snd.map(e=>e.start+dur(e)));return p._dur}
export const startOf=e=>e._s??e.start;

/* ---------- frame reader ---------- */
export class Reader{
 constructor(m,max){this.m=m;const k=Math.min(1,max/Math.max(m.w,m.h));this.w=Math.max(2,Math.round(m.w*k));this.h=Math.max(2,Math.round(m.h*k));this.cur=null;this.busy=null;this.target=0;this.used=0}
 sink(n){return new MB.CanvasSink(this.m.v,{width:this.w,height:this.h,fit:'fill',poolSize:n})}
 want(t,rev){this.target=t;this.rev=rev;return this.busy??=this.run().catch(e=>{if(!this.dead)console.warn('frame',e)}).finally(()=>this.busy=null)}
 async run(){let g;do{g=this.target;await(this.rev?this.back(g):this.fwd(g))}while(!this.dead&&Math.abs(g-this.target)>1e-5)}
 async fwd(t){t=clamp(t,this.m.t0,Math.max(this.m.t0,this.m.dur-.001));const c=this.cur;
  if(c&&!c.b&&t>=c.timestamp-1e-4&&t<c.timestamp+c.duration-1e-4)return;
  if(!this.it||!c||c.b||t<c.timestamp-1e-4||t>(this.nxt||c).timestamp+1.5){this.it?.return();this.nxt=null;this.fs??=this.sink(4);this.it=this.fs.canvases(t);const r=await this.it.next();if(this.dead||r.done){this.it=null;if(!r.done)return;const l=await this.fs.getCanvas(t);if(l)this.cur=l;return}this.cur=r.value}
  for(;;){if(!this.nxt){const r=await this.it.next();if(this.dead||r.done)return;this.nxt=r.value}if(this.nxt.timestamp<=t+1e-4){this.cur=this.nxt;this.nxt=null}else return}}
 async back(t){t=clamp(t,this.m.t0,this.m.dur-.001);const pick=()=>{let r=null;for(const f of this.ch)if(f.timestamp<=t+1e-4)r=f;if(r)this.cur={...r,b:1};return r};
  if(this.ch&&t>=this.a&&t<=this.z&&pick())return;const span=Math.min(.4,24/this.m.fps),a=Math.max(this.m.t0,t-span),z=t+.001;this.bs??=this.sink(32);const l=[];for await(const f of this.bs.canvases(a,z)){if(this.dead)return;l.push(f);if(l.length>30)l.shift()}this.ch=l;this.a=l[0]?.timestamp??a;this.z=t;pick()}
 kill(){this.dead=true;this.it?.return();this.cur=this.nxt=this.ch=null}
}

/* ---------- sound processing ---------- */
const V={};export const setVoices=v=>v.forEach(x=>V[x.id]=x.p);
export const needsProc=c=>c.rev||c.curve||(c.speed||1)!==1||(c.voice&&c.voice!=='none')||c.nr;
export const procKey=c=>JSON.stringify([c.src,c.in,c.out,c.speed,c.curve,c.rev,c.voice,c.pitch,c.nr]);
const cache=new Map(),work=new Map();
export const getProc=c=>cache.get(procKey(c));
export function prepSound(c){const k=procKey(c);if(cache.has(k))return Promise.resolve(cache.get(k));if(work.has(k))return work.get(k);const c2=structuredClone({...c});const p=process(c2).then(r=>{cache.set(k,r);if(cache.size>24)cache.delete(cache.keys().next().value);work.delete(k);return r});work.set(k,p);return p}
async function process(c){const m=media.get(c.src);await loadSound(m);if(!m.pcm)return null;const v=V[c.voice]||{},pit=(v.p||1)*(c.pitch===false&&!c.curve?(c.speed||1):1),sr=m.pcm.sr,i0=Math.floor(c.in*sr),i1=Math.min(m.pcm.d[0].length,Math.ceil(c.out*sr));
 let chs=m.pcm.d.map(d=>{const f=new Float32Array(Math.max(1,i1-i0));for(let i=0;i<f.length;i++)f[i]=d[i0+i]/32768;return f});
 if(c.nr){for(let k=0;k<chs.length;k++)chs[k]=await denoise(chs[k],c.nr/100)}
 const D=dur(c),n=Math.max(1,Math.floor(D*sr)),len=chs[0].length,rel=t=>(srcAt(c,t)-c.in)*sr;
 const rd=(f,x)=>{if(c.rev)x=len-1-x;if(x<0||x>=len-1)return 0;const i=x|0,a=x-i;return f[i]+(f[i+1]-f[i])*a},pos=t=>c.rev?len-1-rel(t):rel(t);
 const direct=!c.curve&&Math.abs((c.speed||1)-pit)<1e-3,out=chs.map(()=>new Float32Array(n));
 if(direct){for(let k=0;k<chs.length;k++)for(let i=0;i<n;i++)out[k][i]=rd(chs[k],i*pit)}
 else{ // waveform-similarity overlap-add: keeps pitch while the tempo changes
  const H=Math.round(sr*.02),W=H*2,sk=Math.round(sr*.01),win=new Float32Array(W);for(let i=0;i<W;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/W);let prev=null;const f0=chs[0];
  for(let o=-H,q=0;o<n;o+=H,q++){const base=pos(Math.max(0,o)/sr)/pit+Math.min(0,o);let best=0;
   if(prev!==null){let bs=-1e9;const tg=prev+H,ref=[];for(let i=0;i<H;i+=6)ref.push(rd(f0,(tg+i)*pit));for(let s=-sk;s<=sk;s+=5){let x=0,e=1e-6;for(let i=0,j=0;i<H;i+=6,j++){const y=rd(f0,(base+s+i)*pit);x+=y*ref[j];e+=y*y}x/=Math.sqrt(e);if(x>bs){bs=x;best=s}}}
   const st=base+best;prev=st;for(let k=0;k<chs.length;k++){const O=out[k],F=chs[k];for(let i=0;i<W;i++){const j=o+i;if(j>=0&&j<n)O[j]+=rd(F,(st+i)*pit)*win[i]}}
   if(q%600===599)await tick()}}
 for(const f of out){if(v.lo)bq(f,sr,v.lo,1);if(v.hi){bq(f,sr,v.hi,0);bq(f,sr,v.hi,0)}if(v.dr)for(let i=0;i<n;i++)f[i]=Math.tanh(f[i]*(1+v.dr*8))/(1+v.dr);if(v.rb){const d=Math.round(sr*.0085);for(let i=n-1;i>=0;i--)f[i]=f[i]*Math.sin(i/sr*2*Math.PI*52)*1.3+(i>d?f[i-d]*.35:0)}if(v.ec){const d=Math.round(v.ec[0]*sr);for(let i=d;i<n;i++)f[i]+=f[i-d]*v.ec[1]*.8}}
 return toPcm({numberOfChannels:out.length,sampleRate:sr,getChannelData:i=>out[i]})}
function bq(x,sr,f,hp){const w=2*Math.PI*f/sr,s=Math.sin(w)/1.414,c=Math.cos(w),a0=1+s;const b1=hp?-(1+c):1-c,b0=Math.abs(b1)/2,a1=-2*c,a2=1-s;let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const v=x[i],y=(b0*v+b1*x1+b0*x2-a1*y1-a2*y2)/a0;x2=x1;x1=v;y2=y1;y1=y;x[i]=y}}
function fft(re,im,inv){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let l=2;l<=n;l<<=1){const a=(inv?2:-2)*Math.PI/l,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=l){let cr=1,ci=0;for(let k=0;k<l/2;k++){const p=i+k,q=p+l/2,xr=re[q]*cr-im[q]*ci,xi=re[q]*ci+im[q]*cr;re[q]=re[p]-xr;im[q]=im[p]-xi;re[p]+=xr;im[p]+=xi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}if(inv)for(let i=0;i<n;i++){re[i]/=n;im[i]/=n}}
async function denoise(x,amt){const n=1024,h=256,F=Math.max(1,Math.floor((x.length-n)/h)+1),w=new Float32Array(n),B=n/2+1;for(let i=0;i<n;i++)w[i]=Math.sqrt(.5-.5*Math.cos(2*Math.PI*i/n));
 const step=Math.max(1,Math.floor(F/300)),mags=[...Array(B)].map(()=>[]),re=new Float64Array(n),im=new Float64Array(n);
 for(let f=0;f<F;f+=step){for(let i=0;i<n;i++){re[i]=(x[f*h+i]||0)*w[i];im[i]=0}fft(re,im);for(let b=0;b<B;b++)mags[b].push(Math.hypot(re[b],im[b]))}
 const nf=mags.map(a=>{a.sort((p,q)=>p-q);return a[Math.floor(a.length*.15)]*1.5}),out=new Float32Array(x.length),g=new Float64Array(B).fill(1);
 for(let f=0;f<F;f++){for(let i=0;i<n;i++){re[i]=(x[f*h+i]||0)*w[i];im[i]=0}fft(re,im);for(let b=0;b<B;b++){const m=Math.hypot(re[b],im[b]);let k=clamp((m*m-(nf[b]*(1+amt*1.6))**2)/(m*m+1e-12),0,1);k=Math.max(k,1-amt*.94);g[b]=k>g[b]?k*.7+g[b]*.3:g[b]*.82+k*.18;re[b]*=g[b];im[b]*=g[b];if(b&&b<n/2){re[n-b]=re[b];im[n-b]=-im[b]}}fft(re,im,1);for(let i=0;i<n;i++)if(f*h+i<out.length)out[f*h+i]+=re[i]*w[i]*.5;if(f%700===699)await tick()}
 return out}

/* ---------- mixer: same code for preview and export ---------- */
export function kfVal(c,t,k,d){const a=c.kf;if(!a?.length)return d;if(t<=a[0].t)return a[0][k]??d;for(let i=1;i<a.length;i++)if(t<=a[i].t){const p=a[i-1],q=a[i];let u=(t-p.t)/Math.max(q.t-p.t,1e-6);u=u*u*(3-2*u);return mix(p[k]??d,q[k]??d,u)}return a.at(-1)[k]??d}
export const voiced=p=>[...p.clips.map((c,i)=>({c,s:c._s,fi:p.clips[i-1]?._x||0,fo:c._x})),...p.els.map(c=>({c,s:c.start,fi:0,fo:0})),...p.snd.map(c=>({c,s:c.start,fi:0,fo:0}))].filter(o=>timed(o.c)&&!o.c.mute&&(o.c.vol??1)>0&&!(p.muteMain&&p.clips.includes(o.c)));
export function mixBlock(p,t0,N,sr){const out=[new Float32Array(N),new Float32Array(N)],t1=t0+N/sr;
 for(const{c,s,fi,fo}of voiced(p)){const D=dur(c),e=s+D;if(e<=t0||s>=t1)continue;const m=media.get(c.src);if(!m)continue;const pr=needsProc(c),P=pr?getProc(c):m.pcm;if(!P)continue;const off=pr?0:c.in,L=P.d[0],R=P.d[1]||L,len=L.length,k=P.sr/sr,a=Math.max(0,Math.ceil((s-t0)*sr)),b=Math.min(N,Math.floor((e-t0)*sr)),FI=Math.max(c.fi||0,fi),FO=Math.max(c.fo||0,fo);let g=0;
  for(let i=a;i<b;i++){if((i-a)%64===0){const lt=t0+i/sr-s;g=(c.kf?.length?kfVal(c,lt,'v',c.vol??1):c.vol??1)/32768;if(FI&&lt<FI)g*=lt/FI;if(FO&&D-lt<FO)g*=(D-lt)/FO;const ed=Math.min(lt,D-lt);if(ed<.004)g*=Math.max(0,ed/.004)}
   const x=((t0+i/sr-s)+off)*P.sr,q=x|0;if(q<0||q>=len-1)continue;const f=x-q;out[0][i]+=(L[q]+(L[q+1]-L[q])*f)*g;out[1][i]+=(R[q]+(R[q+1]-R[q])*f)*g}}
 for(const o of out)for(let i=0;i<N;i++){const v=o[i],q=Math.abs(v);if(q>.8)o[i]=Math.sign(v)*(.8+.2*Math.tanh((q-.8)/.2))}
 return out}
export async function prepAll(p){for(const{c}of voiced(p)){const m=media.get(c.src);if(!m)continue;await loadSound(m);if(m.pcm&&needsProc(c))await prepSound(c)}}

/* ---------- beats and loudness ---------- */
export function beats(m){const p=m.pcm;if(!p)return[];const h=Math.round(p.sr/86),x=p.d[0],n=Math.floor(x.length/h),e=new Float32Array(n);let lp=0;for(let i=0;i<n;i++){let s=0;for(let k=0;k<h;k++){lp+=(x[i*h+k]/32768-lp)*.03;s+=lp*lp*6+(x[i*h+k]/32768)**2*.25}e[i]=Math.log(1e-5+s)}
 const fl=new Float32Array(n);for(let i=2;i<n;i++)fl[i]=Math.max(0,e[i]-e[i-2]);
 let bl=0,bs=-1;const fr=p.sr/h;for(let L=Math.round(fr*60/170);L<=Math.round(fr*60/72);L++){let s=0;for(let i=0;i+L*2<n;i++)s+=fl[i]*(fl[i+L]+.5*fl[i+L*2]);s*=Math.exp(-.5*(Math.log2(fr*60/L/115)/.6)**2);if(s>bs){bs=s;bl=L}}
 if(!bl)return[];const sc=new Float32Array(n),bk=new Int32Array(n).fill(-1);for(let i=0;i<n;i++){let b=0,j=-1;for(let k=i-Math.round(bl*1.25);k<=i-Math.round(bl*.8);k++)if(k>=0){const v=sc[k]-60*Math.log((i-k)/bl)**2*.2;if(v>b){b=v;j=k}}sc[i]=fl[i]+b*.985;bk[i]=j}
 let i=n-1;for(let k=Math.max(0,n-bl);k<n;k++)if(sc[k]>sc[i])i=k;const o=[];while(i>=0){o.push(+(i*h/p.sr).toFixed(3));i=bk[i]}return o.reverse()}
export function loud(m,a,b){const p=m.pcm;if(!p)return null;const x=p.d[0],w=Math.round(p.sr*.4),v=[];for(let i=Math.floor(a*p.sr);i+w<=Math.min(x.length,b*p.sr);i+=w){let s=0;for(let k=0;k<w;k+=4)s+=(x[i+k]/32768)**2;v.push(s/(w/4))}const g=v.filter(q=>q>1e-6);if(!g.length)return null;const av=g.reduce((p,q)=>p+q)/g.length,h=g.filter(q=>q>av*.1);return Math.sqrt(h.reduce((p,q)=>p+q)/h.length)}

/* sound track of a video, copied without re-encoding */
export async function soundOnly(m){const t=new MB.BufferTarget(),out=new MB.Output({format:new MB.Mp4OutputFormat(),target:t}),src=new MB.EncodedAudioPacketSource(await m.a.getCodec());out.addAudioTrack(src);await out.start();const cfg={decoderConfig:await m.a.getDecoderConfig()};let f=1;for await(const p of new MB.EncodedPacketSink(m.a).packets()){await src.add(p.timestamp<0?p.clone({timestamp:0}):p,f?cfg:undefined);f=0}await out.finalize();return new Blob([t.buffer],{type:'audio/mp4'})}
