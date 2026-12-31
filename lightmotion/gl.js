// Light & Motion - WebGL compositor. (c) 2026 YC APP STUDIO
import {FILTERS,filterFn,bakeLut,TRANS,FX,ANIM,LOOPS,clamp,mix,drawShape} from './lib.js';
import {ensure,fontCss,epoch} from './fonts.js';
import {media,Reader,dur,srcAt,layout,kfVal,startOf} from './media.js';
const HEAD=`#version 300 es
precision highp float;precision highp sampler3D;in vec2 v;out vec4 o;
float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float V(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float E(float x){return x<.5?4.*x*x*x:1.-pow(-2.*x+2.,3.)/2.;}
`;
const GRADE=`uniform float a[14];uniform vec3 hsl[8];uniform bool useH;uniform sampler3D lut;uniform float lutA,lutN,seed;
vec3 r2h(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.),p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g)),q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-6)),d/(q.x+1e-6),q.x);}
vec3 h2r(vec3 c){vec3 p=abs(fract(c.xxx+vec3(1.,2./3.,1./3.))*6.-3.);return c.z*mix(vec3(1),clamp(p-1.,0.,1.),c.y);}
vec3 grade(vec3 c,vec2 u){const vec3 W=vec3(.299,.587,.114);
 c*=exp2(a[0]*1.1);c=(c-.5)*(1.+a[1]*(a[1]>0.?.9:.6))+.5;float l=dot(c,W);
 c+=a[4]*.38*smoothstep(.35,1.,l)*(a[4]>0.?1.-clamp(l,0.,1.)*.45:1.);c+=a[5]*.34*(1.-smoothstep(0.,.55,l))*(a[5]>0.?.25+clamp(l*2.,0.,.75):1.);
 c*=vec3(1.+a[6]*.24,1.+a[7]*-.1,1.-a[6]*.24);c+=vec3(a[7]*.04,-a[7]*.04,a[7]*.04);
 l=dot(c,W);c=mix(vec3(l),c,1.+a[2]*(a[2]>0.?1.2:1.));if(a[3]!=0.){float s=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));c=mix(vec3(l),c,1.+a[3]*(1.-clamp(s*1.6,0.,1.))*1.3);}
 c=clamp(c,0.,1.);
 if(a[8]!=0.||useH){vec3 h=r2h(c);if(useH){float x=h.x*360.;const float C[9]=float[9](0.,30.,60.,120.,180.,220.,275.,320.,360.);vec3 d=vec3(0);for(int i=0;i<8;i++)if(x>=C[i]&&x<=C[i+1]){float k=(x-C[i])/(C[i+1]-C[i]);d=mix(hsl[i],hsl[(i+1)%8],k);}float w=smoothstep(.04,.25,h.y);h.x=fract(h.x+d.x*.11*w);h.y=clamp(h.y*(1.+d.y*w),0.,1.);h.z=clamp(h.z*(1.+d.z*.6*w),0.,1.);}h.x=fract(h.x+a[8]*.5);c=h2r(h);}
 if(lutA>0.)c=mix(c,texture(lut,c*(lutN-1.)/lutN+.5/lutN).rgb,lutA);
 c=mix(c,c*.72+.17,a[11]);float d=length((u-.5)*1.42);c*=1.-a[12]*.85*smoothstep(.35,1.1,d);
 if(a[13]>0.)c+=(H(floor(u*vec2(720.,900.))+seed)-.5)*a[13]*.17;return clamp(c,0.,1.);}
`;
const FS={
layer:HEAD+GRADE+`uniform sampler2D t;uniform vec4 crop;uniform vec2 px;uniform float op,asp,beauty,white;uniform vec4 key;uniform float keyS;uniform bool useK;uniform int mk;uniform vec4 mp;uniform vec3 mq;uniform bool mi;
vec4 g(vec2 u){return texture(t,crop.xy+clamp(u,vec2(0),vec2(1))*crop.zw);}
float hrt(vec2 p){p.x=abs(p.x);if(p.y+p.x>1.)return length(p-vec2(.25,.75))-.3536;return min(length(p-vec2(0,1)),length(p-.5*max(p.x+p.y,0.)))*sign(p.x-p.y);}
float star(vec2 p){float r=length(p),b=atan(p.x,-p.y)/6.2832*5.;b=abs(fract(b+.5)-.5)*1.25664;return r-.5*.21*.5878/(.21*sin(.62832-b)+.5*sin(b));}
void main(){vec4 c=g(v);
 if(beauty>0.||a[10]>0.){vec3 b=c.rgb;vec3 y=vec3(.299,.587,.114);float cb=dot(b,vec3(-.169,-.331,.5)),cr=dot(b,vec3(.5,-.419,-.081));float sk=smoothstep(.16,.06,length(vec2(cb+.08,cr-.09)*vec2(1.,.9)));float k=max(a[10]*.9,beauty*sk);vec3 s=b;float w=1.;for(int i=1;i<24;i++){float q=float(i)*2.4,r=sqrt(float(i)/24.);vec3 x=g(v+vec2(cos(q),sin(q))*r*px*(5.+3.*beauty)).rgb;float e=exp(-pow(distance(x,b)*mix(11.,7.,k),2.));s+=x*e;w+=e;}s/=w;c.rgb=mix(b,s,k);c.rgb=mix(c.rgb,pow(c.rgb,vec3(1.-.3*white))+vec3(.012,0,.006)*white,sk*white);}
 if(a[9]>0.){vec3 s=(g(v+vec2(px.x,0)).rgb+g(v-vec2(px.x,0)).rgb+g(v+vec2(0,px.y)).rgb+g(v-vec2(0,px.y)).rgb)*.25;c.rgb+=(c.rgb-s)*a[9]*2.2;}
 float al=c.a;if(useK){vec3 k=key.rgb;vec2 d=vec2(dot(c.rgb,vec3(-.169,-.331,.5)),dot(c.rgb,vec3(.5,-.419,-.081)))-vec2(dot(k,vec3(-.169,-.331,.5)),dot(k,vec3(.5,-.419,-.081)));float r=length(d),th=key.a*.42+.03;al*=smoothstep(th,th+.05+keyS*.18,r);float sp=1.-smoothstep(th,th+.32,r);float lm=dot(c.rgb,vec3(.299,.587,.114));c.rgb=mix(c.rgb,vec3(lm),sp*.85);}
 if(al>0.&&c.a<1.&&c.a>0.)c.rgb/=c.a;
 c.rgb=grade(c.rgb,v);
 if(mk>0){vec2 p=(v-mp.xy)*vec2(asp,1.);float s=sin(mq.x),q=cos(mq.x);p=mat2(q,s,-s,q)*p;vec2 z=mp.zw;float d;if(mk==1)d=-p.y;else if(mk==2)d=abs(p.y)-z.y*.5;else if(mk==3)d=(length(p/max(z,vec2(.001)))-.5)*min(z.x,z.y);else if(mk==4){vec2 e=abs(p)-z*.5+mq.z*.5*min(z.x,z.y);d=min(max(e.x,e.y),0.)+length(max(e,vec2(0)))-mq.z*.5*min(z.x,z.y);}else if(mk==5)d=hrt(vec2(p.x/z.x*1.1,-p.y/z.y*1.1+.5))*min(z.x,z.y)*.9;else d=star(p/z)*min(z.x,z.y);float f=mq.y*.3+.0015;float m=1.-smoothstep(-f,f,d);al*=mi?1.-m:m;}
 al*=op;o=vec4(c.rgb*al,al);}`,
grade:HEAD+GRADE+`uniform sampler2D t;uniform vec2 px;void main(){vec4 c=texture(t,v);if(a[9]>0.){vec3 s=(texture(t,v+vec2(px.x,0)).rgb+texture(t,v-vec2(px.x,0)).rgb+texture(t,v+vec2(0,px.y)).rgb+texture(t,v-vec2(0,px.y)).rgb)*.25;c.rgb+=(c.rgb-s)*a[9]*2.2;}o=vec4(grade(c.rgb,v),1);}`,
blur:HEAD+`uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture(t,v)*.227;c+=(texture(t,v+d*1.385)+texture(t,v-d*1.385))*.316;c+=(texture(t,v+d*3.23)+texture(t,v-d*3.23))*.0703;o=c;}`,
copy:HEAD+`uniform sampler2D t;uniform float dim;void main(){o=vec4(texture(t,v).rgb*dim,1);}`,
blend:HEAD+`uniform sampler2D t,b;uniform int m;vec3 ov(vec3 a,vec3 c){return mix(2.*a*c,1.-2.*(1.-a)*(1.-c),step(.5,a));}
void main(){vec4 s=texture(t,v),d=texture(b,v);vec3 c=s.a>0.?s.rgb/s.a:vec3(0),e=d.rgb,r=c;if(m==1)r=1.-(1.-c)*(1.-e);else if(m==2)r=c*e;else if(m==3)r=ov(e,c);else if(m==4)r=mix(e-(1.-2.*c)*e*(1.-e),e+(2.*c-1.)*(sqrt(e)-e),step(.5,c));else if(m==5)r=ov(c,e);else if(m==6)r=max(c,e);else if(m==7)r=min(c,e);else if(m==8)r=min(c+e,1.);else if(m==9)r=1.-min((1.-e)/max(c,.001),1.);else if(m==10)r=abs(c-e);o=vec4(mix(e,r,s.a),1);}`};
const VS=`#version 300 es
in vec2 aP;out vec2 v;uniform mat3 M;uniform vec2 fl;void main(){v=vec2(fl.x>0.?aP.x:1.-aP.x,fl.y>0.?aP.y:1.-aP.y);vec3 q=M*vec3(aP-.5,1);gl_Position=vec4(q.xy,0,1);}`;
const FULL=[2,0,0,0,2,0,0,0,1],ident=bakeLut((r,g,b)=>[r,g,b],2),ZERO=new Float32Array(14);
export const ADJK=['br','ct','st','vb','hl','sh','tp','tn','hu','sp','dn','fd','vg','gr'];
export const userLuts=new Map();
export const useFont=ensure;
/* ---------- text and stickers to canvas ---------- */
const mc=document.createElement('canvas').getContext('2d');
export function rasterText(e,W,H,k,anim){const s=e.s,fs=Math.max(6,s.size/100*Math.min(W,H)*1.15*k),fam=fontCss(s.font),F=`${s.it?'italic ':''}${s.bold?'700 ':'400 '}${fs}px ${fam}`,sp=(s.sp||0)/100*fs,maxW=W*k*(s.wrap||.9);mc.font=F;
 const cw=c=>mc.measureText(c).width+sp,lines=[];
 for(const para of String(e.text||' ').split('\n')){let ln='',w=0;for(const tk of para.match(/[\u2e80-\u9fff\uff00-\uffef]|\s+|[^\s\u2e80-\u9fff\uff00-\uffef]+/g)||['']){const tw=[...tk].reduce((a,c)=>a+cw(c),0);if(w+tw>maxW&&ln.trim()){lines.push(ln.trimEnd());ln='';w=0;if(/^\s/.test(tk))continue}if(tw>maxW){for(const c of tk){const q=cw(c);if(w+q>maxW&&ln){lines.push(ln);ln='';w=0}ln+=c;w+=q}}else{ln+=tk;w+=tw}}lines.push(ln)}
 const lh=fs*(s.lh||1.28),wd=lines.map(l=>[...l].reduce((a,c)=>a+cw(c),0)-sp),tw=Math.max(...wd,fs*.4),pd=Math.ceil(fs*(s.plate?.36:0)+fs*(s.glow?.7:.3)+(s.sw||0)/100*fs),cv=document.createElement('canvas');cv.width=Math.min(4096,Math.ceil(tw+pd*2));cv.height=Math.min(4096,Math.ceil(lh*lines.length+pd*2));const g=cv.getContext('2d');g.font=F;g.textBaseline='middle';g.lineJoin='round';
 if(s.plate){g.globalAlpha=s.plateA??1;g.fillStyle=s.plate;const q=pd-fs*.36,r=pd-fs*.16;g.beginPath();g.roundRect(q,r,cv.width-q*2,cv.height-r*2,fs*.2);g.fill();g.globalAlpha=1}
 const total=[...lines.join('')].length;let n=0;
 const fillFor=(y0)=>{if(s.color2){const q=g.createLinearGradient(0,y0-fs*.5,0,y0+fs*.5);q.addColorStop(0,s.color||'#fff');q.addColorStop(1,s.color2);return q}return s.color||'#fff'};
 lines.forEach((l,li)=>{let x=pd+(s.al==='left'?0:s.al==='right'?tw-wd[li]:(tw-wd[li])/2);const y=pd+lh*(li+.5);const whole=!anim&&!sp;const parts=whole?[l]:[...l];
  for(const c of parts){const w=whole?wd[li]:cw(c);let A=null;if(anim){A=anim(n,total);n++;if(A.op<=0){x+=w;continue}}
   g.save();if(A){g.globalAlpha=A.op??1;g.translate(x+w/2,y+(A.dy||0)*fs);g.scale(A.s??1,A.s??1);g.translate(-x-w/2,-y)}
   const st=()=>{if(s.stroke&&s.sw){g.lineWidth=s.sw/100*fs*2;g.strokeStyle=s.stroke;g.strokeText(c,x,y)}};
   if(s.shadow){g.save();g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=fs*.12;g.shadowOffsetX=fs*.04;g.shadowOffsetY=fs*.06;g.fillStyle=s.color||'#fff';s.stroke?st():g.fillText(c,x,y);g.restore()}
   if(s.glow){g.save();g.shadowColor=s.glow;g.fillStyle=s.glow;for(const b of[.55,.28,.12]){g.shadowBlur=fs*b;g.fillText(c,x,y)}g.restore()}
   if(s.hollow){g.lineWidth=(s.sw||5)/100*fs;g.strokeStyle=s.stroke||s.color;g.strokeText(c,x,y)}else{st();g.fillStyle=A?.fill||fillFor(y);g.fillText(c,x,y);if(A?.clip>0){g.beginPath();g.rect(x,y-lh,w*A.clip,lh*2);g.clip();g.fillStyle=A.hot;g.fillText(c,x,y)}}
   g.restore();x+=w}});
 return{c:cv,w:cv.width/k,h:cv.height/k}}
const chAnim=(id,q)=>(i,n)=>{const e=clamp(q*(1+3/n)*n-i,0,3)/3;return id==='type'?{op:q*n>i+.02?1:0}:id==='chup'?{op:e,dy:(1-e)*(1-e)*.8}:id==='chpop'?{op:Math.min(1,e*3),s:e<1?Math.max(.01,1.25*Math.sin(e*2.2)/Math.sin(2.2)*.8+.0):1}:{op:e}};
function textAnim(e,lt,D){const a=e.an||{};const f=(l,id)=>l.find(x=>x.id===id);const i=f(ANIM,a.in),o=f(ANIM,a.out),l=f(LOOPS,a.loop);
 if(i?.ch&&lt<a.ind)return chAnim(a.in,lt/a.ind);if(o?.ch&&D-lt<a.outd)return chAnim(a.out,(D-lt)/a.outd);
 if(l?.ch){if(a.loop==='karaoke'){const q=clamp(lt/Math.max(.1,D*.92),0,1);return(i,n)=>({op:1,clip:clamp(q*n-i,0,1),hot:e.s.hot||'#f5d04c'})}if(a.loop==='wavech')return i=>({op:1,dy:.16*Math.sin(lt*5-i*.55)});return i=>({op:1,fill:`hsl(${(i*28-lt*160)%360} 95% 66%)`})}return null}
export function rasterSticker(e,px){const c=document.createElement('canvas'),s=clamp(Math.round(px),32,1024);c.width=c.height=s;const g=c.getContext('2d');if(e.shape)drawShape(g,e.shape,s,e.color||'#f5d04c');else{g.font=`${s*.78}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(e.emoji,s/2,s*.54)}return c}

/* ---------- compositor ---------- */
export class Comp{
 constructor(canvas,opt={}){this.cv=canvas;this.opt=opt;const g=this.g=canvas.getContext('webgl2',{alpha:false,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:!!opt.keep,powerPreference:'high-performance'});if(!g)throw Error('webgl');
  this.pr=new Map();this.tx=new Map();this.rd=new Map();this.fb={};this.luts=new Map();const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.disable(g.DEPTH_TEST);this.frameNo=0}
 prog(id,src){let p=this.pr.get(id);if(p)return p;const g=this.g,mk=(t,s)=>{const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);return h},q=g.createProgram(),vs=mk(g.VERTEX_SHADER,VS),fs=mk(g.FRAGMENT_SHADER,src);g.attachShader(q,vs);g.attachShader(q,fs);g.bindAttribLocation(q,0,"aP");g.linkProgram(q);if(!g.getProgramParameter(q,g.LINK_STATUS)){const m=g.getShaderInfoLog(fs)||g.getProgramInfoLog(q);console.error('shader '+id,m);throw Error('shader '+id+' '+m)}
  p={q,u:{},loc(n){return this.u[n]===undefined?this.u[n]=g.getUniformLocation(q,n):this.u[n]}};this.pr.set(id,p);return p}
 use(id,src){const p=this.prog(id,src||FS[id]);this.g.useProgram(p.q);this.p=p;this.f('M',FULL,'m3');this.f('fl',[1,1]);return p}
 f(n,v,k){const g=this.g,l=this.p.loc(n);if(!l)return;k==='m3'?g.uniformMatrix3fv(l,false,v):k==='i'?g.uniform1i(l,v):k==='a'?g.uniform1fv(l,v):k==='a3'?g.uniform3fv(l,v):typeof v==='number'?g.uniform1f(l,v):v.length===2?g.uniform2fv(l,v):v.length===3?g.uniform3fv(l,v):g.uniform4fv(l,v)}
 bind(u,t,n){const g=this.g;g.activeTexture(g.TEXTURE0+u);g.bindTexture(g.TEXTURE_2D,t);this.f(n,u,'i')}
 newTex(){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);return t}
 upload(id,key,src){const g=this.g;let r=this.tx.get(id);if(!r)this.tx.set(id,r={t:null,key:null});r.used=this.frameNo;if(r.key!==key){g.activeTexture(g.TEXTURE0);if(!r.t)r.t=this.newTex();else g.bindTexture(g.TEXTURE_2D,r.t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);r.key=key;r.w=src.width;r.h=src.height}return r}
 fbo(n,w=this.W,h=this.H){const g=this.g;let f=this.fb[n];if(!f||f.w!==w||f.h!==h){if(f){g.deleteTexture(f.t);g.deleteFramebuffer(f.f)}const t=this.newTex();g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);f=this.fb[n]={t,w,h,f:g.createFramebuffer()};g.bindFramebuffer(g.FRAMEBUFFER,f.f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0)}return f}
 to(f){const g=this.g;g.bindFramebuffer(g.FRAMEBUFFER,f?f.f:null);g.viewport(0,0,f?f.w:this.W,f?f.h:this.H)}
 quad(){this.g.drawArrays(this.g.TRIANGLE_STRIP,0,4)}
 lut(id){const g=this.g;let l=this.luts.get(id);if(!l){const F=FILTERS.find(x=>x.id===id),b=id==='_'?ident:F?bakeLut(filterFn(F.p)):userLuts.get(id)||ident;l={t:g.createTexture(),n:b.n};g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_3D,l.t);for(const k of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T,g.TEXTURE_WRAP_R])g.texParameteri(g.TEXTURE_3D,k,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_3D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_3D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texImage3D(g.TEXTURE_3D,0,g.RGBA8,b.n,b.n,b.n,0,g.RGBA,g.UNSIGNED_BYTE,b.d);this.luts.set(id,l)}return l}
 grade(c,mult=1){const g=this.g,A=c.adj,F=c.fil;this.f('a[0]',A?Float32Array.from(ADJK,k=>(A[k]||0)/100*mult):ZERO,'a');const h=c.hsl&&c.hsl.some(x=>x.some(y=>y));this.f('useH',h?1:0,'i');if(h)this.f('hsl[0]',Float32Array.from(c.hsl.flat(),x=>x/100),'a3');const l=this.lut(F?.id||'_');g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_3D,l.t);this.f('lut',3,'i');this.f('lutN',l.n);this.f('lutA',F?(F.a??80)/100*mult:0);this.f('seed',(this.t*24|0)%97)}
 mat(cx,cy,w,h,r){const W=this.W,H=this.H,c=Math.cos(r),s=Math.sin(r);return[2*c*w/W,2*s*w/H,0,-2*s*h/W,2*c*h/H,0,2*cx/W-1,2*cy/H-1,1]}
 /* geometry of an element at local time, in output pixels */
 geom(e,lt,D,raw){const W=this.W,H=this.H,cr=e.crop||[0,0,1,1];let bw,bh;
  if(e.kind==='text'){const r=this.txt(e,lt,D);bw=r.w;bh=r.h}
  else if(e.kind==='sticker'){bw=bh=Math.min(W,H)*.3}
  else if(e.kind==='fx'){bw=W*(e.aw||.4);bh=H*(e.ah||.25)}
  else{const m=media.get(e.src);const w=(m?.w||9)*cr[2],h=(m?.h||16)*cr[3],k=Math.min(W/w,H/h);bw=w*k;bh=h*k}
  const s=kfVal(e,lt,'s',e.s0??1),x=kfVal(e,lt,'x',e.x||0),y=kfVal(e,lt,'y',e.y||0),r=kfVal(e,lt,'r',e.r||0),op=kfVal(e,lt,'o',e.op??1);let A={dx:0,dy:0,s:1,sx:1,r:0,op:1};
  if(!raw&&e.an){const add=q=>{if(!q)return;A.dx+=q.dx||0;A.dy+=q.dy||0;A.s*=q.s??1;A.sx*=q.sx??1;A.r+=q.r||0;A.op*=q.op??1},a=e.an,fi=(l,i)=>l.find(z=>z.id===i)?.f;if(a.in&&lt<a.ind)add(fi(ANIM,a.in)?.(1-lt/a.ind));if(a.out&&D-lt<a.outd)add(fi(ANIM,a.out)?.(1-Math.max(0,D-lt)/a.outd));if(a.loop)add(fi(LOOPS,a.loop)?.(lt,D))}
  return{cx:W*(.5+x+A.dx),cy:H*(.5+y+A.dy),w:bw*s*A.s*A.sx,h:bh*s*A.s,r:(r+A.r)*Math.PI/180,op:clamp(op*A.op,0,1),bw,bh}}
 txt(e,lt,D){const k=clamp((e.s0??1),.5,3)*(this.opt.ss||1),an=textAnim(e,lt,D),key=[e.text,JSON.stringify(e.s),k.toFixed(1),this.W,this.H,epoch(),an?lt.toFixed(3):''].join('|');ensure(e.s.font,e.text,e.s.bold);let r=this.tcache?.get(e.id);this.tcache??=new Map();if(!r||r.key!==key){r={...rasterText(e,this.W,this.H,k,an),key};this.tcache.set(e.id,r)}return r}
 tex(e,lt){const m=media.get(e.src);
  if(e.kind==='text'){const r=this.txt(e,lt,dur(e));return this.upload(e.id,r.key,r.c)}
  if(e.kind==='sticker'){const px=Math.min(this.W,this.H)*.3*clamp(e.s0??1,.3,4),q=2**Math.ceil(Math.log2(px)),k=[e.emoji,e.shape,e.color,q].join();const o=this.tx.get(e.id);return o?.key===k?this.upload(e.id,k):this.upload(e.id,k,rasterSticker(e,q))}
  if(!m)return null;if(m.canvas)return this.upload('i'+m.id,1,m.canvas);
  const c=this.rd.get(e.id)?.cur;if(!c)return this.tx.get(e.id)?.t&&this.tx.get(e.id).src===e.src?this.tx.get(e.id):null;const r=this.upload(e.id,e.src+c.timestamp,c.canvas);r.src=e.src;return r}
 fetch(e,lt,exact){if(e.kind!=='video')return;const m=media.get(e.src);if(!m)return;let r=this.rd.get(e.id);if(r&&r.m!==m){r.kill();r=null}if(!r)this.rd.set(e.id,r=new Reader(m,this.opt.readMax||960));r.used=this.frameNo;const s=srcAt(e,lt);return r.want(e.rev?s-1e-3:s,e.rev)}
 active(p,t){const a=[];for(const c of p.clips)if(t>=c._s-1e-6&&t<c._s+dur(c)-1e-6)a.push(c);if(!a.length&&p.clips.length&&t>=p._main-1e-6&&p._dur<=p._main+1e-6)a.push(p.clips.at(-1));return a.slice(0,2)}
 layer(e,lt,ex={}){const g=this.g,x=this.tex(e,lt);if(!x)return;const D=dur(e),q=ex.geom||this.geom(e,lt,D),cr=e.kind==='text'||e.kind==='sticker'?[0,0,1,1]:e.crop||[0,0,1,1];this.use('layer');this.bind(0,x.t,'t');this.f('M',this.mat(q.cx,q.cy,q.w,q.h,q.r),'m3');this.f('fl',[e.fh?-1:1,e.fv?-1:1]);this.f('crop',cr);this.f('px',[1/x.w/cr[2],1/x.h/cr[3]].map((z,i)=>Math.max(z,1/(i?q.h:q.w)||0)));this.f('op',ex.op??q.op);this.f('asp',q.bw/q.bh);this.f('beauty',(e.beauty?.s||0)/100);this.f('white',(e.beauty?.w||0)/100);
  const k=e.key;this.f('useK',k&&!ex.noKey?1:0,'i');if(k){this.f('key',[...k.c,k.a/100]);this.f('keyS',(k.s??20)/100)}const m=e.mask;this.f('mk',m&&!ex.noMask?m.t:0,'i');if(m){this.f('mp',[.5+m.x,.5+m.y,m.w,m.h]);this.f('mq',[m.r*Math.PI/180,m.f/100,(m.c||0)/100]);this.f('mi',m.i?1:0,'i')}
  this.grade(ex.plain?{}:e);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);this.quad();g.disable(g.BLEND)}
 clipFrame(p,c,t,f){const g=this.g,lt=clamp(t-c._s,0,Math.max(0,dur(c)-1e-4)),bg=c.bg||p.bg||{t:'color',c:'#000000'};
  if(bg.t==='blur'&&this.tex(c,lt)){const w=Math.max(16,this.W>>3),h=Math.max(16,this.H>>3),s=this.fbo('s1',w,h),z=this.fbo('s2',w,h),W=this.W,H=this.H;this.to(s);g.clearColor(0,0,0,1);g.clear(g.COLOR_BUFFER_BIT);this.W=w;this.H=h;const q=this.geom(c,lt,dur(c),1),k=Math.max(w/q.bw,h/q.bh)*1.08;this.layer(c,lt,{geom:{cx:w/2,cy:h/2,w:q.bw*k,h:q.bh*k,r:0,op:1,bw:q.bw,bh:q.bh},op:1,noKey:1,noMask:1});this.W=W;this.H=H;const n=1+Math.round((bg.a??50)/25);for(let i=0;i<n;i++){this.to(z);this.use('blur');this.bind(0,s.t,'t');this.f('d',[(1+i*.6)/w,0]);this.quad();this.to(s);this.use('blur');this.bind(0,z.t,'t');this.f('d',[0,(1+i*.6)/h]);this.quad()}this.to(f);this.use('copy');this.bind(0,s.t,'t');this.f('dim',.82);this.quad()}
  else{this.to(f);const h=(bg.t==='color'?bg.c:'#000000');g.clearColor(...[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),1);g.clear(g.COLOR_BUFFER_BIT)}
  this.layer(c,lt)}
 overlay(e,lt,ref){const g=this.g;if(e.kind==='fx'){const T=ref.b,A=ref.a;this.to(T);if(e.fx){const F=FX.find(x=>x.id===e.fx);if(!F)return;this.use('fx:'+F.id,HEAD+`uniform sampler2D t;uniform float tt,am,ra;uniform vec2 R;uniform int ar;uniform vec4 az;uniform float an;vec4 S0(vec2 u){return texture(t,clamp(u,vec2(.001),vec2(.999)));}vec4 F(vec2 u){${F.g}}void main(){o=F(v);o.a=1.;if(ar>0){vec2 p=(v-az.xy)*vec2(ra,1);p=mat2(cos(an),-sin(an),sin(an),cos(an))*p;vec2 z=az.zw*vec2(ra,1)*.5;float d=ar==1?max(abs(p.x)-z.x,abs(p.y)-z.y):(length(p/z)-1.)*min(z.x,z.y);o=mix(o,S0(v),smoothstep(-.004,.004,d));}}`);this.bind(0,A.t,'t');this.f('tt',lt*(e.sp??1));this.f('am',(e.am??70)/100);this.f('ra',this.W/this.H);this.f('R',[this.W,this.H]);this.f('ar',e.area||0,'i');if(e.area){const q=this.geom(e,lt,dur(e));this.f('az',[q.cx/this.W,q.cy/this.H,q.w/this.W,q.h/this.H]);this.f('an',-q.r)}}
   else{this.use('grade');this.bind(0,A.t,'t');this.f('px',[1/this.W,1/this.H]);this.grade(e,Math.min(1,e.am==null?1:e.am/100))}this.quad();ref.a=T;ref.b=A;return}
  if(!e.bl){this.to(ref.a);this.layer(e,lt);return}
  const l=this.fbo('lay');this.to(l);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);this.layer(e,lt);this.to(ref.b);this.use('blend');this.bind(0,l.t,'t');this.bind(1,ref.a.t,'b');this.f('m',e.bl,'i');this.quad();[ref.a,ref.b]=[ref.b,ref.a]}
 order(p,t){const z={video:0,image:0,fx:1,sticker:2,text:2};return p.els.filter(e=>t>=e.start-1e-6&&t<e.start+dur(e)-1e-6&&e.id!==this.hide).sort((a,b)=>z[a.kind]-z[b.kind]||(a.track||0)-(b.track||0))}
 /* exact: waits for the right frames (export). Otherwise draws what is ready (preview). */
 async render(p,t,exact){layout(p);const w=[],near=exact?0:.8;for(const c of p.clips){const a=c._s,b=a+dur(c);if(t>=a-near&&t<b+1e-6){w.push(this.fetch(c,clamp(t-a,0,dur(c)-1e-4)))}}
  if(!p.clips.some(c=>t<c._s+dur(c)-1e-6)&&p.clips.length){const c=p.clips.at(-1);w.push(this.fetch(c,dur(c)-1e-3))}
  for(const e of p.els)if(t>=e.start-near&&t<e.start+dur(e))w.push(this.fetch(e,Math.max(0,t-e.start)));
  if(exact)await Promise.all(w);if(!this.dead)this.draw(p,t);return w}
 draw(p,t){const g=this.g,W=this.cv.width,H=this.cv.height;this.W=W;this.H=H;this.t=t;this.frameNo++;let a=this.fbo('a'),b=this.fbo('b');const act=this.active(p,t);
  if(act.length===2){const[x,y]=act,fa=this.fbo('ta'),fb=this.fbo('tb');this.clipFrame(p,x,t,fa);this.clipFrame(p,y,t,fb);const T=TRANS.find(q=>q.id===x.trans?.id)||TRANS[0];this.to(a);this.use('tr:'+T.id,HEAD+`uniform sampler2D ta,tb;uniform float p,ra;vec4 A(vec2 u){return texture(ta,clamp(u,0.,1.));}vec4 B(vec2 u){return texture(tb,clamp(u,0.,1.));}vec4 T(vec2 u){${T.g}}void main(){o=vec4(T(v).rgb,1);}`);this.bind(0,fa.t,'ta');this.bind(1,fb.t,'tb');this.f('p',clamp((t-y._s)/Math.max(x._x,1e-3),0,1));this.f('ra',W/H);this.quad()}
  else if(act.length)this.clipFrame(p,act[0],t,a);else{this.to(a);g.clearColor(0,0,0,1);g.clear(g.COLOR_BUFFER_BIT)}
  const ref={a,b};for(const e of this.order(p,t))this.overlay(e,clamp(t-e.start,0,dur(e)-1e-4),ref);
  this.to(null);this.use('copy');this.f('fl',[1,-1]);this.bind(0,ref.a.t,'t');this.f('dim',1);this.quad();
  if(this.frameNo%60===0||exactGC(this)){for(const[k,r]of this.rd)if(this.frameNo-r.used>90){r.kill();this.rd.delete(k)}for(const[k,r]of this.tx)if(this.frameNo-r.used>240){g.deleteTexture(r.t);this.tx.delete(k)}}}
 pixel(x,y){const g=this.g,b=new Uint8Array(4);g.bindFramebuffer(g.FRAMEBUFFER,null);g.readPixels(x,this.H-1-y,1,1,g.RGBA,g.UNSIGNED_BYTE,b);return[b[0]/255,b[1]/255,b[2]/255]}
 forget(id){this.rd.get(id)?.kill();this.rd.delete(id)}
 kill(){this.dead=true;for(const r of this.rd.values())r.kill();this.rd.clear();this.g.getExtension('WEBGL_lose_context')?.loseContext()}
}
const exactGC=c=>c.rd.size>6;
/* move elements are hit-tested against */
export function hit(comp,p,t,x,y){const l=[...comp.order(p,t)].reverse().filter(e=>e.kind!=='fx'||e.area),a=comp.active(p,t);for(const e of[...l,...a.reverse()]){const s=startOf(e),q=comp.geom(e,clamp(t-s,0,dur(e)-1e-4),dur(e)),dx=x-q.cx,dy=y-q.cy,c=Math.cos(-q.r),n=Math.sin(-q.r),u=dx*c-dy*n,v=dx*n+dy*c,pad=e.kind==='text'?8:4;if(Math.abs(u)<=Math.abs(q.w)/2+pad&&Math.abs(v)<=Math.abs(q.h)/2+pad)return e}return null}
