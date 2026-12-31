// Light & Motion - looks, transitions, effects, animations, text styles. (c) 2026 YC APP STUDIO
export const clamp=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, uid=()=>Math.random().toString(36).slice(2,10);
export const S={lang:'en'}; export const L=(en,zh)=>S.lang==='zh'?zh:en, N=a=>a[S.lang==='zh'?1:0];

/* ---------- filters: id, [en,zh], category, params ---------- */
export const FCATS=[['portrait','Portrait','人像'],['scene','Scenery','风景'],['food','Food','美食'],['film','Film','胶片'],['night','Night','夜景'],['retro','Retro','复古'],['mono','B&W','黑白']];
export const FILTERS=[
['clear',['Clear','清透'],'portrait',{e:.14,c:1.04,s:1.05,hi:[.01,.015,.03]}],
['cream',['Cream','奶油'],'portrait',{e:.12,c:.93,s:.92,hi:[.05,.03,-.02],f:.04}],
['peach',['Peach','蜜桃'],'portrait',{e:.1,c:.98,s:1.06,sh:[.03,0,.01],hi:[.05,.01,.01]}],
['porcelain',['Porcelain','冷白'],'portrait',{e:.18,c:1,s:.86,hi:[-.02,.01,.05]}],
['natural',['Natural','原生'],'portrait',{e:.05,c:1.06,s:1.02,hi:[.02,.01,-.01]}],
['fresh',['Fresh','清新'],'scene',{e:.1,c:1.02,s:1.15,sh:[-.02,.02,.03],hi:[0,.02,.01]}],
['bluesky',['Blue sky','晴空'],'scene',{e:.04,c:1.08,s:1.22,sh:[-.03,0,.05],hi:[-.02,.01,.04]}],
['forest',['Forest','森林'],'scene',{c:1.06,s:.95,sh:[-.02,.035,.01],hi:[.02,.02,-.04]}],
['sunset',['Sunset','落日'],'scene',{c:1.06,s:1.18,sh:[.04,-.01,.03],hi:[.09,.03,-.07]}],
['autumn',['Autumn','秋日'],'scene',{c:1.05,s:1.1,t:.1,sh:[.03,.01,-.02],hi:[.06,.02,-.06]}],
['tasty',['Tasty','可口'],'food',{e:.12,c:1.08,s:1.25,t:.05,hi:[.03,.015,-.02]}],
['bakery',['Bakery','烘焙'],'food',{e:.08,c:1.02,s:1.08,t:.1,hi:[.05,.03,-.04],f:.02}],
['crisp',['Crisp','鲜脆'],'food',{e:.06,c:1.14,s:1.2,hi:[-.01,.02,.01]}],
['cinema',['Teal & amber','青橙'],'film',{c:1.12,s:1.02,sh:[-.05,.015,.05],hi:[.08,.025,-.06]}],
['gold',['Gold film','金色胶片'],'film',{e:.03,c:1.02,s:1.08,sh:[.02,.01,-.01],hi:[.06,.035,-.06],f:.05}],
['coolfilm',['Cool film','冷调胶片'],'film',{c:1.04,s:.86,sh:[-.02,.02,.05],hi:[-.01,.02,.02],f:.06}],
['bleach',['Silver','银盐'],'film',{c:1.3,s:.45,e:.03}],
['blockbuster',['Blockbuster','大片'],'film',{e:-.08,c:1.2,s:.9,sh:[-.03,.01,.04],hi:[.04,.01,-.03]}],
['soft',['Soft film','柔和胶片'],'film',{e:.05,c:.88,s:.85,sh:[.02,.02,.03],hi:[.02,.01,-.02],f:.08}],
['neon',['Neon','霓虹'],'night',{c:1.15,s:1.3,sh:[.03,-.03,.1],hi:[.06,-.02,.06]}],
['bluehour',['Blue hour','蓝调'],'night',{c:1.06,s:.9,sh:[-.03,0,.09],hi:[-.02,.01,.03]}],
['streetlamp',['Street lamp','街灯'],'night',{c:1.12,s:1.05,sh:[-.02,-.01,.03],hi:[.12,.05,-.08]}],
['cyber',['Cyber','赛博'],'night',{c:1.18,s:1.15,sh:[.05,-.04,.12],hi:[-.04,.05,.08]}],
['vhs',['Old tape','录像带'],'retro',{c:.95,s:.8,sh:[.04,.01,.05],hi:[.03,.03,-.03],f:.08}],
['seventies',['Seventies','七十年代'],'retro',{c:.96,s:.9,t:.14,sh:[.05,.02,-.02],hi:[.05,.02,-.08],f:.07}],
['hongkong',['Old Hong Kong','港风'],'retro',{e:-.02,c:1.1,s:1.12,sh:[-.01,.03,.02],hi:[.08,.02,-.05],f:.03}],
['faded',['Faded','褪色'],'retro',{c:.85,s:.65,sh:[.03,.03,.05],hi:[.03,.02,-.01],f:.1}],
['mono',['Mono','黑白'],'mono',{s:0,c:1.08}],
['noir',['Noir','高反差'],'mono',{s:0,c:1.42,e:-.04}],
['sepia',['Sepia','怀旧'],'mono',{s:0,c:1,sh:[.13,.05,-.05],hi:[.1,.03,-.13],f:.03}]
].map(([id,n,cat,p])=>({id,n,cat,p}));
export function filterFn(p){const {e=0,c=1,s=1,sh=[0,0,0],hi=[0,0,0],f=0,t=0}=p,g=2**e;
 return (r,G,b)=>{let v=[r*g*(1+t),G*g,b*g*(1-t)].map(x=>(x-.5)*c+.5);let l=clamp(.3*v[0]+.59*v[1]+.11*v[2],0,1);
  return v.map((x,i)=>{x=l+(x-l)*s;x+=sh[i]*(1-l)*(1-l)*1.6+hi[i]*l*l*1.4;x=f+x*(1-f*1.2);return clamp(x,0,1)})}}
export function bakeLut(fn,n=17){const d=new Uint8Array(n*n*n*4);let i=0;for(let b=0;b<n;b++)for(let g=0;g<n;g++)for(let r=0;r<n;r++){const o=fn(r/(n-1),g/(n-1),b/(n-1));d[i++]=o[0]*255+.5;d[i++]=o[1]*255+.5;d[i++]=o[2]*255+.5;d[i++]=255}return{n,d}}
export function parseCube(txt){let n=0,v=[];for(const l of txt.split(/\r?\n/)){const m=l.match(/^LUT_3D_SIZE\s+(\d+)/);if(m){n=+m[1];continue}if(/^\s*-?[\d.]/.test(l)){const a=l.trim().split(/\s+/).map(Number);if(a.length>=3&&a.every(isFinite))v.push(a)}}
 if(!n||n>65||v.length<n*n*n)throw Error('cube');const d=new Uint8Array(n*n*n*4);for(let i=0;i<n*n*n;i++){for(let k=0;k<3;k++)d[i*4+k]=clamp(v[i][k],0,1)*255+.5;d[i*4+3]=255}return{n,d}}

/* ---------- adjust ---------- */
export const ADJ=[['br',['Brightness','亮度']],['ct',['Contrast','对比度']],['st',['Saturation','饱和度']],['vb',['Vibrance','自然饱和度']],['hl',['Highlights','高光']],['sh',['Shadows','阴影']],['tp',['Temperature','色温']],['tn',['Tint','色调']],['hu',['Hue','色相']],['sp',['Sharpen','锐化'],0],['dn',['Denoise','画面降噪'],0],['fd',['Fade','褪色'],0],['vg',['Vignette','暗角'],0],['gr',['Grain','颗粒'],0]];
export const HUES=[['#ff4d4d',['Red','红']],['#ff9a3d',['Orange','橙']],['#ffe04d',['Yellow','黄']],['#4dd964',['Green','绿']],['#3fd6d0',['Aqua','青']],['#4d8dff',['Blue','蓝']],['#9b5cff',['Purple','紫']],['#ff5cc8',['Magenta','洋红']]];

/* ---------- transitions: vec4 T(vec2 u) with A(u) B(u) p ra ---------- */
export const TRANS=[
['dissolve',['Dissolve','叠化'],'basic','return mix(A(u),B(u),p);'],
['black',['Fade to black','闪黑'],'basic','return p<.5?A(u)*(1.-p*2.):B(u)*(p*2.-1.);'],
['white',['Flash white','闪白'],'basic','return p<.5?mix(A(u),vec4(1),p*2.):mix(vec4(1),B(u),p*2.-1.);'],
['blur',['Blur','模糊'],'basic','float k=sin(p*3.1416)*.05;vec4 c=vec4(0);for(int i=0;i<16;i++){float a=float(i)*2.4,r=sqrt(float(i)/16.)*k;vec2 o=vec2(cos(a),sin(a)*ra)*r;c+=mix(A(u+o),B(u+o),smoothstep(.3,.7,p));}return c/16.;'],
['left',['Push left','左移'],'move','float q=E(p);return u.x<1.-q?A(u+vec2(q,0)):B(u+vec2(q-1.,0));'],
['right',['Push right','右移'],'move','float q=E(p);return u.x>q?A(u-vec2(q,0)):B(u+vec2(1.-q,0));'],
['up',['Push up','上移'],'move','float q=E(p);return u.y<1.-q?A(u+vec2(0,q)):B(u+vec2(0,q-1.));'],
['down',['Push down','下移'],'move','float q=E(p);return u.y>q?A(u-vec2(0,q)):B(u+vec2(0,1.-q));'],
['cover',['Cover','覆盖'],'move','float q=E(p);vec2 b=u-vec2(1.-q,0);float s=smoothstep(-.12,0.,b.x);return b.x>=0.?B(b):A(u+vec2(q*.3,0))*(1.-s*.45);'],
['whip',['Whip pan','甩镜头'],'camera','float q=E(p),k=sin(p*3.1416)*.16;vec4 c=vec4(0);for(int i=0;i<14;i++){float x=u.x+q+(float(i)/13.-.5)*k;c+=x<1.?A(vec2(x,u.y)):B(vec2(x-1.,u.y));}return c/14.;'],
['zoomin',['Zoom in','推近'],'camera','float q=E(p);vec4 c=vec4(0);for(int i=0;i<12;i++){float k=float(i)/11.*.09*sin(p*3.1416);vec2 a=(u-.5)/(1.+q*1.6+k)+.5,b=(u-.5)/(.45+.55*q+k)+.5;c+=mix(A(a),B(b),smoothstep(.35,.65,p));}return c/12.;'],
['zoomout',['Zoom out','拉远'],'camera','float q=E(p);vec4 c=vec4(0);for(int i=0;i<12;i++){float k=float(i)/11.*.09*sin(p*3.1416);vec2 a=(u-.5)*(1.+q*.6+k)+.5,b=(u-.5)/(2.2-1.2*q+k)+.5;c+=mix(A(a),B(b),smoothstep(.35,.65,p));}return c/12.;'],
['spin',['Spin','旋转'],'camera','vec4 c=vec4(0);for(int i=0;i<12;i++){float a=(E(p)+(float(i)/11.-.5)*.18*sin(p*3.1416))*3.1416;vec2 v=(u-.5)*vec2(ra,1);float aa=p<.5?a:a-3.1416;v=mat2(cos(aa),-sin(aa),sin(aa),cos(aa))*v/(1.+sin(p*3.1416)*.6);v=v/vec2(ra,1)+.5;c+=p<.5?A(v):B(v);}return c/12.;'],
['cube',['Cube','立方体'],'camera','float q=E(p),z=1.-.18*sin(p*3.1416);vec2 v=(u-.5)/z+.5;if(v.y<0.||v.y>1.||v.x<0.||v.x>1.)return vec4(0,0,0,1);float e=1.-q;bool a=v.x<e;float x=a?v.x/max(e,.001):(v.x-e)/max(q,.001);float w=a?1.-q*.35*(1.-x):1.-e*.35*x;float y=(v.y-.5)/w+.5;if(y<0.||y>1.)return vec4(0,0,0,1);return a?A(vec2(x,y))*(1.-q*.6):B(vec2(x,y))*(1.-e*.6);'],
['flip',['Flip','翻转'],'camera','float a=p*3.1416,c=abs(cos(a));float x=(u.x-.5)/max(c,.001)+.5;if(x<0.||x>1.)return vec4(0,0,0,1);return (p<.5?A(vec2(x,u.y)):B(vec2(x,u.y)))*(.5+.5*c);'],
['circle',['Circle open','圆形'],'shape','float d=length((u-.5)*vec2(ra,1)),r=E(p)*length(vec2(ra,1))*.52;return mix(B(u),A(u),smoothstep(r-.01,r+.01,d));'],
['clock',['Clock','时钟'],'shape','float a=atan(u.x-.5,.5-u.y)/6.2832;a=a<0.?a+1.:a;return mix(B(u),A(u),smoothstep(p*1.02-.01,p*1.02,a));'],
['wipe',['Wipe','擦除'],'shape','float x=u.x*.8+u.y*.2,q=p*1.2-.1;return mix(B(u),A(u),smoothstep(q-.08,q+.08,x));'],
['blinds',['Blinds','百叶窗'],'shape','return fract(u.y*8.)<E(p)?B(u):A(u);'],
['squares',['Mosaic tiles','方格'],'shape','vec2 g=floor(u*vec2(9.*ra,9.));return H(g)<p*1.02?B(u):A(u);'],
['heart',['Heart','爱心'],'shape','vec2 v=(u-.5)*vec2(ra,-1)/max(E(p)*3.4*max(ra,1.),.001);v.y+=.5;v.x=abs(v.x);float d=v.y+v.x>1.*.5?length(v-vec2(.125,.375))-.177:min(length(v-vec2(0,.5)),length(v-.5*max(v.x+v.y,0.)))*sign(v.x-v.y);return d<0.?B(u):A(u);'],
['glitch',['Glitch','故障'],'style','float k=sin(p*3.1416);float r=H(vec2(floor(u.y*24.),floor(p*18.)));vec2 o=vec2((r-.5)*.22*k*step(.45,r),0);vec4 a=mix(A(u+o),B(u+o),step(.5,p));vec4 b=mix(A(u+o+vec2(.025*k,0)),B(u+o+vec2(.025*k,0)),step(.5,p));return vec4(b.r,a.g,mix(A(u-o),B(u-o),step(.5,p)).b,1);'],
['pixel',['Pixelate','像素化'],'style','float n=mix(160.,9.,sin(p*3.1416));vec2 g=vec2(n*ra,n);vec2 v=(floor(u*g)+.5)/g;return mix(A(v),B(v),smoothstep(.45,.55,p));'],
['ripple',['Ripple','水波'],'style','vec2 d=(u-.5)*vec2(ra,1);float l=length(d);vec2 o=d/max(l,.001)*sin(l*42.-p*22.)*.03*sin(p*3.1416);return mix(A(u+o),B(u+o),smoothstep(.25,.75,p));'],
['burn',['Film burn','胶片灼烧'],'style','float n=V(u*vec2(3.*ra,3.)+p),q=p*1.3-.15,m=smoothstep(q-.18,q,n);vec4 c=mix(B(u),A(u),m);float g=smoothstep(.0,.12,m)*smoothstep(1.,.3,m);return c+vec4(1.,.45,.1,0)*g*1.4;'],
['ink',['Ink','水墨'],'style','float n=V(u*vec2(4.*ra,4.))*.6+V(u*vec2(11.*ra,11.))*.25+length((u-.5)*vec2(ra,1))*.3,q=p*1.25-.1;return mix(B(u),A(u),smoothstep(q-.06,q+.02,n));']
].map(([id,n,cat,g])=>({id,n,cat,g}));
export const TCATS=[['basic','Basic','基础'],['move','Slide','运动'],['camera','Camera','运镜'],['shape','Shape','形状'],['style','Style','特效']];

/* ---------- effects: vec4 F(vec2 u) with S0(u) tt am R ---------- */
export const FX=[
['mosaic',['Mosaic','马赛克'],'cover','float n=mix(90.,10.,am);vec2 g=vec2(n*ra,n);return S0((floor(u*g)+.5)/g);'],
['blurfx',['Blur','模糊'],'cover','vec4 c=vec4(0);for(int i=0;i<40;i++){float a=float(i)*2.4,r=sqrt(float(i)/40.)*.07*am;c+=S0(u+vec2(cos(a)/ra,sin(a))*r);}return c/40.;'],
['open',['Cinema open','电影开幕'],'basic','float h=.5*clamp(tt*1.2,0.,1.);h=mix(h,.5-.13*am,step(.5-.13*am,h));return abs(u.y-.5)<h?S0(u):vec4(0,0,0,1);'],
['bars',['Cinema bars','电影黑边'],'basic','return abs(u.y-.5)<.5-.16*am?S0(u):vec4(0,0,0,1);'],
['focus',['Soft focus','柔光'],'basic','vec4 c=vec4(0),o=S0(u);for(int i=0;i<24;i++){float a=float(i)*2.4,r=sqrt(float(i)/24.)*.045;c+=S0(u+vec2(cos(a)/ra,sin(a))*r);}c/=24.;return vec4(1.-(1.-o.rgb)*(1.-c.rgb*.55*am),1);'],
['glow',['Glow','发光'],'light','vec3 g=vec3(0);vec4 o=S0(u);for(int i=0;i<32;i++){float a=float(i)*2.4,r=sqrt(float(i)/32.)*.08;vec3 s=S0(u+vec2(cos(a)/ra,sin(a))*r).rgb;g+=s*smoothstep(.55,.95,dot(s,vec3(.33)));}return vec4(o.rgb+g/32.*2.*am,1);'],
['leak',['Light leak','漏光'],'light','vec4 o=S0(u);float a=V(vec2(u.x*1.4+tt*.35,u.y*.9-tt*.2)),b=V(vec2(u.x*1.1-tt*.25,u.y*1.3+7.));vec3 l=vec3(1.,.45,.12)*pow(a,2.5)*1.7+vec3(1.,.15,.35)*pow(b,3.)*1.1;l*=smoothstep(.1,.9,abs(u.x-.5)*2.+.25);return vec4(1.-(1.-o.rgb)*(1.-clamp(l*am,0.,1.)),1);'],
['bokeh',['Bokeh','光斑'],'light','vec4 o=S0(u);vec3 l=vec3(0);for(int i=0;i<18;i++){float f=float(i);vec2 c=vec2(H(vec2(f,1.)),fract(H(vec2(f,2.))-tt*(.02+.03*H(vec2(f,3.)))));float r=.03+.06*H(vec2(f,4.)),d=length((u-c)*vec2(ra,1));l+=mix(vec3(1.,.75,.4),vec3(1.,.5,.75),H(vec2(f,5.)))*(smoothstep(r,r*.85,d)*(.35+.65*smoothstep(r*.5,r,d)))*(.2+.25*sin(tt*1.5+f*2.));}return vec4(1.-(1.-o.rgb)*(1.-clamp(l*am*1.4,0.,1.)),1);'],
['sparkle',['Sparkle','星闪'],'light','vec4 o=S0(u);vec3 l=vec3(0);for(int i=0;i<22;i++){float f=float(i),k=floor(tt*1.6+H(vec2(f,9.))*3.),ph=fract(tt*1.6+H(vec2(f,9.))*3.);vec2 d=(u-vec2(H(vec2(f,k)),H(vec2(k,f+3.))))*vec2(ra,1);float s=sin(ph*3.1416);l+=vec3(1.,.95,.8)*s*(.0009/(abs(d.x)*abs(d.y)*18.+.0009)*smoothstep(.07*s,.0,length(d)));}return vec4(o.rgb+l*am*1.3,1);'],
['strobe',['Strobe','闪光'],'dynamic','vec4 o=S0(u);float k=pow(1.-fract(tt*3.),3.);return vec4(o.rgb+k*.75*am,1);'],
['shake',['Shake','抖动'],'dynamic','vec2 o=vec2(sin(tt*41.)+sin(tt*67.),cos(tt*53.)+sin(tt*31.))*.012*am;return S0((u-.5)*(1.-.05*am)+.5+o);'],
['pulse',['Heartbeat','心跳'],'dynamic','float k=pow(1.-fract(tt*1.6),4.)*.14*am;vec4 c=vec4(0);for(int i=0;i<8;i++)c+=S0((u-.5)/(1.+k*(1.+float(i)*.05))+.5);return c/8.;'],
['soul',['Ghost zoom','灵魂出窍'],'dynamic','float k=fract(tt*1.3);vec4 o=S0(u),g=S0((u-.5)/(1.+k*.6)+.5);return mix(o,g,(1.-k)*.5*am);'],
['zoomblur',['Zoom blur','径向模糊'],'dynamic','vec4 c=vec4(0);for(int i=0;i<18;i++)c+=S0((u-.5)*(1.-float(i)/18.*.28*am)+.5);return c/18.;'],
['spinblur',['Spin blur','旋转模糊'],'dynamic','vec4 c=vec4(0);vec2 v=(u-.5)*vec2(ra,1);for(int i=0;i<18;i++){float a=(float(i)/18.-.5)*.35*am;c+=S0(mat2(cos(a),-sin(a),sin(a),cos(a))*v/vec2(ra,1)+.5);}return c/18.;'],
['rgb',['Color split','色差'],'glitch','float k=.018*am*(1.+.6*sin(tt*7.));return vec4(S0(u+vec2(k,0)).r,S0(u).g,S0(u-vec2(k,0)).b,1);'],
['glitchfx',['Glitch','故障'],'glitch','float k=step(.55,H(vec2(floor(tt*9.),1.)));float r=H(vec2(floor(u.y*22.),floor(tt*16.)));float o=(r-.5)*.24*am*k*step(.62,r),s=.014*am*k;return vec4(S0(u+vec2(o+s,0)).r,S0(u+vec2(o,0)).g,S0(u+vec2(o-s,0)).b,1);'],
['tv',['CRT screen','老电视'],'glitch','vec2 v=u*2.-1.;v*=1.+.09*am*dot(v.yx,v.yx);v=v*.5+.5;if(v.x<0.||v.x>1.||v.y<0.||v.y>1.)return vec4(0,0,0,1);vec4 o=vec4(S0(v+vec2(.003*am,0)).r,S0(v).g,S0(v-vec2(.003*am,0)).b,1);float s=.5+.5*sin(v.y*900.);return vec4(o.rgb*(1.-.28*am*s)*(1.+.05*sin(tt*50.)),1);'],
['tape',['VHS','录像带'],'glitch','float w=(H(vec2(floor(u.y*240.),floor(tt*24.)))-.5)*.006*am,b=smoothstep(.93,1.,fract(u.y*.6-tt*.22))*.05*am;vec2 v=u+vec2(w+b*sin(u.y*90.),0);vec4 o=vec4(S0(v+vec2(.008*am,0)).r,S0(v).g,S0(v-vec2(.008*am,0)).b,1);float n=H(u*vec2(700.,400.)+tt);return vec4(mix(o.rgb,vec3(n),.09*am)+vec3(.03,0.,.04)*am,1);'],
['oldfilm',['Old film','老电影'],'retro','vec2 v=u+vec2(0,(H(vec2(floor(tt*12.),3.))-.5)*.008*am);vec4 o=S0(v);float g=dot(o.rgb,vec3(.3,.59,.11));vec3 c=mix(o.rgb,vec3(g*1.08,g*.98,g*.8),am);float k=floor(tt*12.);float x=H(vec2(k,5.));c+=smoothstep(.0018,.0,abs(u.x-x))*.3*am*step(.5,H(vec2(k,6.)));c+=(H(u*vec2(500.,500.)+k)-.5)*.2*am;c*=1.-.6*am*pow(length(u-.5)*1.3,2.5);c*=1.+(H(vec2(k,8.))-.5)*.1*am;return vec4(c,1);'],
['dust',['Dust','胶片灰尘'],'retro','vec4 o=S0(u);float k=floor(tt*10.),d=0.;for(int i=0;i<10;i++){float f=float(i);vec2 c=vec2(H(vec2(f,k)),H(vec2(k,f+20.)));d+=smoothstep(.004*(.4+H(vec2(f,k+2.))),0.,length((u-c)*vec2(ra,.5+H(vec2(f,3.)))));}return vec4(mix(o.rgb,vec3(.95),clamp(d,0.,1.)*am)+(H(u*600.+k)-.5)*.09*am,1);'],
['negative',['Negative','负片'],'retro','vec4 o=S0(u);return vec4(mix(o.rgb,1.-o.rgb,am),1);'],
['snow',['Snow','飘雪'],'nature','vec4 o=S0(u);float s=0.;for(int j=0;j<4;j++){float z=1.+float(j)*.9;vec2 g=u*vec2(ra,1)*6.*z;g.y-=tt*(1.4+.4*float(j));g.x+=sin(g.y*.7+float(j))*.3;vec2 i=floor(g),f=fract(g)-.5;vec2 r=vec2(H(i+float(j)*7.),H(i+31.))-.5;s+=smoothstep(.13,.03,length(f-r*.7))*(.95-.17*float(j))*step(.45,H(i+3.));}return vec4(mix(o.rgb,vec3(1),clamp(s,0.,1.)*am),1);'],
['rain',['Rain','下雨'],'nature','vec4 o=S0(u);float s=0.;for(int j=0;j<3;j++){float z=1.+float(j)*.7;vec2 g=vec2(u.x*ra+u.y*.08,u.y)*vec2(34.*z,2.4*z);g.y-=tt*(9.+3.*float(j))+H(vec2(floor(g.x),j))*9.;vec2 i=floor(g),f=fract(g);s+=smoothstep(.1,.0,abs(f.x-.5))*smoothstep(.0,.6,f.y)*smoothstep(1.,.9,f.y)*step(.55,H(i));}return vec4(o.rgb*(1.-.15*am)+s*.28*am,1);'],
['petal',['Petals','花瓣'],'nature','vec4 o=S0(u);vec3 c=o.rgb;for(int i=0;i<22;i++){float f=float(i),sp=.07+.09*H(vec2(f,1.));vec2 q=vec2(fract(H(vec2(f,2.))+tt*.05+.05*sin(tt+f)),fract(H(vec2(f,3.))+tt*sp)*1.2-.1);vec2 d=(u-q)*vec2(ra,1);float a=tt*(1.+H(vec2(f,4.)))+f;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;d.y*=1.6+1.1*sin(tt*2.+f);float r=.012+.012*H(vec2(f,6.));c=mix(c,vec3(1.,.72+.12*H(vec2(f,7.)),.8),smoothstep(r,r*.75,length(d+vec2(abs(d.y)*.5,0)))*.92*am);}return vec4(c,1);'],
['wave',['Underwater','水下'],'nature','vec2 v=u+vec2(sin(u.y*14.+tt*2.),cos(u.x*12.+tt*1.7))*.012*am;vec4 o=S0(v);return vec4(mix(o.rgb,o.rgb*vec3(.65,1.,1.12),am*.5),1);'],
['fog',['Fog','雾气'],'nature','vec4 o=S0(u);float n=V(u*vec2(2.*ra,2.)+vec2(tt*.12,0))*.6+V(u*vec2(5.*ra,5.)-vec2(tt*.1,0))*.4;return vec4(mix(o.rgb,vec3(.86,.89,.92),clamp(n*1.1*(.35+.65*u.y),0.,1.)*.8*am),1);'],
['split2',['Two screens','两屏'],'split','return S0(vec2(u.x,fract(u.y*2.)*.5+.25));'],
['split3',['Three screens','三屏'],'split','return S0(vec2(u.x,fract(u.y*3.)/3.+.333));'],
['split4',['Four screens','四屏'],'split','return S0(fract(u*2.));'],
['split9',['Nine screens','九屏'],'split','return S0(fract(u*3.));'],
['mirrorx',['Mirror','镜像'],'split','return S0(vec2(u.x<.5?u.x:1.-u.x,u.y));'],
['kaleido',['Kaleidoscope','万花筒'],'split','vec2 v=(u-.5)*vec2(ra,1);float a=atan(v.y,v.x)+tt*.25,r=length(v),k=6.2832/8.;a=abs(mod(a,k)-k*.5);return S0(vec2(cos(a),sin(a))*r/vec2(ra,1)+.5);'],
['comic',['Comic','漫画'],'art','vec2 e=1.6/R;vec3 c=S0(u).rgb;float a=0.;vec3 w=vec3(.3,.59,.11);float l=dot(S0(u-vec2(e.x,0)).rgb,w),r=dot(S0(u+vec2(e.x,0)).rgb,w),t=dot(S0(u-vec2(0,e.y)).rgb,w),b=dot(S0(u+vec2(0,e.y)).rgb,w);a=length(vec2(r-l,b-t));vec3 q=floor(c*5.+.5)/5.;q=mix(vec3(dot(q,w)),q,1.35);return vec4(mix(c,q*(1.-smoothstep(.08,.22,a)),am),1);'],
['sketch',['Sketch','素描'],'art','vec2 e=1.3/R;vec3 w=vec3(.3,.59,.11);float c=dot(S0(u).rgb,w),m=0.;for(int i=0;i<12;i++){float a=float(i)*.5236;m+=dot(S0(u+vec2(cos(a),sin(a))*e*3.).rgb,w);}m/=12.;float k=clamp(1.-(m-c)*9.,0.,1.);k*=.82+.18*smoothstep(.1,.6,c);return vec4(mix(S0(u).rgb,vec3(k),am),1);'],
['edge',['Neon edges','霓虹描边'],'art','vec2 e=1.6/R;vec3 a=S0(u+vec2(e.x,0)).rgb-S0(u-vec2(e.x,0)).rgb,b=S0(u+vec2(0,e.y)).rgb-S0(u-vec2(0,e.y)).rgb;float g=smoothstep(.08,.5,length(a)+length(b));vec3 h=.5+.5*cos(6.2832*(u.x+u.y*.5+tt*.25+vec3(0,.33,.67)));return vec4(mix(S0(u).rgb,S0(u).rgb*.18+h*g*1.5,am),1);'],
['halftone',['Halftone','半调网点'],'art','float n=90.;vec2 g=u*vec2(ra,1)*n;g=mat2(.866,-.5,.5,.866)*g;vec2 f=fract(g)-.5;vec3 c=S0(u).rgb;float l=dot(c,vec3(.3,.59,.11));float d=smoothstep(.02,-.02,length(f)-.68*sqrt(1.-l));return vec4(mix(c,mix(vec3(.98,.96,.9),c*.35,d),am),1);'],
['thermal',['Thermal','热成像'],'art','float l=dot(S0(u).rgb,vec3(.3,.59,.11));vec3 c=clamp(vec3(l*3.-1.1,sin(l*3.1416)*1.05-.15*step(.9,l),cos(l*4.2)*.9),0.,1.);return vec4(mix(S0(u).rgb,c,am),1);'],
['fisheye',['Fisheye','鱼眼'],'art','vec2 v=(u-.5)*vec2(ra,1);float r=length(v),k=mix(1.,.55+.9*r*r,am);return S0(v*k/vec2(ra,1)+.5);']
].map(([id,n,cat,g])=>({id,n,cat,g}));
export const XCATS=[['basic','Basic','基础'],['cover','Cover up','遮挡'],['light','Light','光影'],['dynamic','Dynamic','动感'],['glitch','Glitch','故障'],['retro','Retro','复古'],['nature','Nature','自然'],['split','Split','分屏'],['art','Art','艺术']];

/* ---------- animation: e = 1 (away) .. 0 (settled) ---------- */
const bk=e=>{const x=1-e,c=1.9;return 1-(1+(c+1)*(x-1)**3+c*(x-1)**2)};
export const ANIM=[
['fade',['Fade','渐显'],e=>({op:1-e})],
['up',['Slide up','上滑'],e=>({dy:e*e*.45,op:1-e})],['down',['Slide down','下滑'],e=>({dy:-e*e*.45,op:1-e})],
['left',['From right','从右侧'],e=>({dx:e*e*e*1.1,op:1-e*e})],['right',['From left','从左侧'],e=>({dx:-e*e*e*1.1,op:1-e*e})],
['zoomin',['Zoom in','放大'],e=>({s:1-e*e*.8,op:1-e})],['zoomout',['Zoom out','缩小'],e=>({s:1+e*e*1.1,op:1-e})],
['pop',['Pop','弹出'],e=>({s:Math.max(0,1-bk(e)),op:Math.min(1,(1-e)*4)})],
['spin',['Spin','旋转'],e=>({r:-e*e*200,s:1-e*.7,op:1-e})],
['swing',['Swing','摇摆'],e=>({r:Math.sin((1-e)*14)*e*e*38,op:Math.min(1,(1-e)*3)})],
['drop',['Drop','掉落'],e=>{const x=1-e;const b=x<.6?1-(x/.6)**2:Math.abs(Math.sin((x-.6)/.4*Math.PI))*.12*(1-x)/.4;return{dy:-b*.9,op:Math.min(1,x*5)}}],
['flip',['Flip','翻转'],e=>({sx:Math.cos(e*Math.PI/2),op:Math.min(1,(1-e)*3)})],
['flash',['Flicker','闪烁'],e=>({op:e<=0?1:(Math.floor((1-e)*9)%2?1:.15)})],
['type',['Typewriter','打字机'],null,1],['chup',['Letters rise','逐字上升'],null,1],['chpop',['Letters pop','逐字弹出'],null,1],['chfade',['Letters fade','逐字渐显'],null,1]
].map(([id,n,f,ch])=>({id,n,f,ch}));
export const LOOPS=[
['breathe',['Breathe','呼吸'],t=>({s:1+.05*Math.sin(t*3)})],['pulse',['Pulse','脉动'],t=>({s:1+.14*Math.max(0,1-(t*1.7%1)*3)})],
['float',['Float','漂浮'],t=>({dy:.018*Math.sin(t*2.4),dx:.01*Math.sin(t*1.7)})],['swing',['Swing','摇摆'],t=>({r:7*Math.sin(t*3.2)})],
['spin',['Spin','旋转'],t=>({r:t*90%360})],['shake',['Shake','抖动'],t=>({dx:.006*Math.sin(t*47),dy:.006*Math.sin(t*61)})],
['jump',['Jump','跳动'],t=>({dy:-.05*Math.abs(Math.sin(t*5))})],['blink',['Blink','闪烁'],t=>({op:.55+.45*Math.sin(t*6)})],
['slowin',['Slow zoom','缓慢推近'],(t,d)=>({s:1+.18*t/Math.max(d,.1)})],['slowout',['Slow pull','缓慢拉远'],(t,d)=>({s:1.18-.18*t/Math.max(d,.1)})],
['wavech',['Letter wave','逐字波浪'],null,1],['karaoke',['Karaoke','卡拉OK'],null,1],['rainbow',['Rainbow','彩虹'],null,1]
].map(([id,n,f,ch])=>({id,n,f,ch}));

/* ---------- blend, masks, speed curves, ratios ---------- */
export const BLEND=[['Normal','正常'],['Screen','滤色'],['Multiply','正片叠底'],['Overlay','叠加'],['Soft light','柔光'],['Hard light','强光'],['Lighten','变亮'],['Darken','变暗'],['Add','线性减淡'],['Color burn','颜色加深'],['Difference','差值']];
export const MASKS=[['None','无'],['Linear','线性'],['Mirror','镜面'],['Circle','圆形'],['Rectangle','矩形'],['Heart','爱心'],['Star','星形']];
export const CURVES=[['montage',['Montage','蒙太奇'],[[0,1.2],[.25,4],[.5,.5],[.75,4],[1,1.2]]],['hero',['Hero','英雄时刻'],[[0,4],[.3,4],[.45,.4],[.6,.4],[.75,4],[1,4]]],['bullet',['Bullet','子弹时间'],[[0,5],[.35,5],[.45,.25],[.6,.25],[.7,5],[1,5]]],['jump',['Jump cut','跳接'],[[0,1],[.4,1],[.5,6],[.6,1],[1,1]]],['flashin',['Flash in','闪进'],[[0,1],[.4,1],[.65,3],[1,6]]],['flashout',['Flash out','闪出'],[[0,6],[.35,3],[.6,1],[1,1]]],['custom',['Custom','自定义'],[[0,1],[.25,1],[.5,1],[.75,1],[1,1]]]].map(([id,n,p])=>({id,n,p}));
export const RATIOS=[['orig',['Original','原比例']],['9:16',['9:16','9:16']],['16:9',['16:9','16:9']],['1:1',['1:1','1:1']],['3:4',['3:4','3:4']],['4:3',['4:3','4:3']],['4:5',['4:5','4:5']],['2:1',['2:1','2:1']],['21:9',['21:9','21:9']]];
export const COLORS=['#ffffff','#000000','#ebe5d6','#f5d04c','#ff8a3d','#ff4d4d','#ff6fa8','#b06bff','#4d8dff','#38cfe0','#3ecf7a','#8b6b4a'];

/* ---------- text ---------- */
export const FONTS=[['sans',['Sans','黑体'],'-apple-system,"PingFang SC","Noto Sans SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'],['serif',['Serif','宋体'],'"Songti SC","Noto Serif SC","Noto Serif CJK SC",SimSun,Georgia,serif'],
['kuaile',['Happy','快乐体'],'"LM kuaile"','zcool-kuaile'],['brush',['Brush','毛笔'],'"LM brush"','ma-shan-zheng'],['xiaowei',['Elegant','小薇体'],'"LM xiaowei"','zcool-xiaowei'],['hand',['Handwriting','手写'],'"LM hand"','long-cang'],
['bebas',['Poster','海报英文'],'"LM bebas"','bebas-neue'],['playfair',['Classic','经典英文'],'"LM playfair"','playfair-display'],['vibes',['Script','花体英文'],'"LM vibes"','great-vibes'],['pacifico',['Casual','随性英文'],'"LM pacifico"','pacifico']].map(([id,n,css,file])=>({id,n,css,file}));
export const TSTYLE=[
{},{color:'#000000',plate:'#ffffff'},{color:'#ffffff',plate:'#000000',plateA:.6},{color:'#ffffff',stroke:'#000000',sw:12},{color:'#f5d04c',stroke:'#000000',sw:12},{color:'#ff4d4d',stroke:'#ffffff',sw:14},
{color:'#4d8dff',stroke:'#ffffff',sw:14},{color:'#ffffff',stroke:'#ff6fa8',sw:14},{color:'#ffe27a',color2:'#ff8a3d',stroke:'#7a2b00',sw:9},{color:'#ff9ad0',color2:'#8f7bff',stroke:'#ffffff',sw:12},{color:'#ffffff',glow:'#38cfe0'},{color:'#ffffff',glow:'#ff4fa0'},
{color:'#fff6cf',glow:'#ffb02e'},{color:'#eafff2',color2:'#3ecf7a',stroke:'#0c4d2b',sw:8},{color:'#ebe5d6',shadow:1,serif:1},{color:'#1b1b1b',plate:'#f5d04c'},{color:'#ffffff',plate:'#e23b3b'},{color:'#d9fbff',color2:'#4d8dff',stroke:'#0a1f4d',sw:10},{hollow:1,color:'#ffffff',stroke:'#ffffff',sw:5},{color:'#ffd9a0',color2:'#b9772e',shadow:1}];
export const TTPL=[
{n:['Big title','大标题'],x:['MY TRIP','我的旅行'],s:{size:15,font:'bebas',color:'#ffffff',shadow:1,sp:4},in:'zoomout',out:'fade'},
{n:['Film title','电影片名'],x:['A Quiet Afternoon','安静的午后'],s:{size:8,font:'serif',color:'#ebe5d6',sp:10},in:'chfade',out:'fade'},
{n:['Vlog cover','日常封面'],x:['Weekend Vlog','周末日常'],s:{size:11,font:'kuaile',color:'#ffffff',stroke:'#ff6fa8',sw:14},in:'pop',loop:'breathe'},
{n:['News strip','新闻条'],x:['Breaking: we baked bread','重磅：今天烤了面包'],s:{size:6,color:'#ffffff',plate:'#c81e2b',bold:1},y:.34,in:'right',out:'left'},
{n:['Name tag','人名条'],x:['Mia Chen | Baker','小米｜面包师'],s:{size:5,color:'#16181d',plate:'#ebe5d6',bold:1},y:.32,xo:-.15,in:'right',out:'fade'},
{n:['Neon sign','霓虹灯'],x:['OPEN','营业中'],s:{size:14,color:'#ffffff',glow:'#ff4fa0',font:'sans',bold:1},in:'flash',loop:'blink'},
{n:['Typed note','打字旁白'],x:['It started with a small idea.','一切从一个小想法开始。'],s:{size:6,color:'#ffffff',shadow:1},in:'type',out:'fade'},
{n:['Ink title','国风标题'],x:['Spring River','春江花月'],s:{size:14,font:'brush',color:'#ffffff',shadow:1},in:'chfade',out:'fade'},
{n:['Karaoke line','歌词'],x:['Sing along with me','跟着我一起唱'],s:{size:7,color:'#ffffff',stroke:'#1a1a1a',sw:10,bold:1},y:.33,loop:'karaoke'},
{n:['Wow','惊叹'],x:['WOW!','哇！'],s:{size:18,color:'#ffe27a',color2:'#ff8a3d',stroke:'#7a2b00',sw:12,bold:1},in:'pop',loop:'shake'},
{n:['Date stamp','日期'],x:['DEC 31, 2026','2026.12.31'],s:{size:4.5,color:'#ffb347',glow:'#ff7a1a',sp:3},y:.42,xo:.25,in:'fade'},
{n:['Ending','片尾'],x:['Thanks for watching','感谢观看'],s:{size:9,font:'vibes',color:'#ffffff',shadow:1},in:'chfade',out:'fade'}];
export const EMOJI='😀 😂 🥰 😍 😎 🤩 😭 😱 😡 🤔 🥳 😴 👍 👏 🙏 💪 👀 👋 ❤️ 💔 💯 🔥 ✨ ⭐ 🌈 ☀️ 🌙 ⛄ 🌸 🌻 🍁 🎉 🎁 🎂 🎈 🎵 🏆 🎬 📷 ✈️ 🚗 🏖️ 🍔 🍕 🍜 🍰 ☕ 🍺 🐶 🐱 🐼 🦄 👑 💡 💬 💤 ❓ ❗ ✅ ❌ ⬆️ ⬇️ ⬅️ ➡️'.split(' ');
export const SHAPES=['arrow','ring','box','star','heart','bubble','underline','burst','check','cross','frame','tape'];
export function drawShape(g,id,s,col){const c=s/2;g.save();g.strokeStyle=g.fillStyle=col;g.lineWidth=s*.07;g.lineCap=g.lineJoin='round';g.beginPath();
 if(id==='arrow'){g.moveTo(s*.15,s*.72);g.quadraticCurveTo(s*.4,s*.25,s*.82,s*.42);g.moveTo(s*.62,s*.26);g.lineTo(s*.84,s*.43);g.lineTo(s*.63,s*.62);g.stroke()}
 else if(id==='ring'){g.ellipse(c,c,s*.42,s*.3,-.12,0.3,6.9);g.stroke()}
 else if(id==='box'){g.roundRect(s*.08,s*.2,s*.84,s*.6,s*.06);g.stroke()}
 else if(id==='star'||id==='burst'){const n=id==='star'?5:12,q=id==='star'?.45:.74;for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,r=s*.45*(i%2?q:1);g.lineTo(c+Math.cos(a)*r,c+Math.sin(a)*r)}g.closePath();g.fill()}
 else if(id==='heart'){g.moveTo(c,s*.86);g.bezierCurveTo(-s*.12,s*.45,s*.2,s*.02,c,s*.32);g.bezierCurveTo(s*.8,s*.02,s*1.12,s*.45,c,s*.86);g.fill()}
 else if(id==='bubble'){g.roundRect(s*.06,s*.14,s*.88,s*.54,s*.16);g.fill();g.beginPath();g.moveTo(s*.26,s*.62);g.lineTo(s*.22,s*.88);g.lineTo(s*.48,s*.64);g.fill()}
 else if(id==='underline'){g.moveTo(s*.06,s*.5);g.quadraticCurveTo(c,s*.38,s*.94,s*.47);g.moveTo(s*.2,s*.64);g.quadraticCurveTo(c,s*.54,s*.82,s*.6);g.stroke()}
 else if(id==='check'){g.lineWidth=s*.12;g.moveTo(s*.16,s*.55);g.lineTo(s*.4,s*.78);g.lineTo(s*.86,s*.24);g.stroke()}
 else if(id==='cross'){g.lineWidth=s*.12;g.moveTo(s*.2,s*.2);g.lineTo(s*.8,s*.8);g.moveTo(s*.8,s*.2);g.lineTo(s*.2,s*.8);g.stroke()}
 else if(id==='frame'){const a=s*.08,b=s*.92,k=s*.24;for(const[x,y,dx,dy]of[[a,a,1,1],[b,a,-1,1],[a,b,1,-1],[b,b,-1,-1]]){g.moveTo(x+dx*k,y);g.lineTo(x,y);g.lineTo(x,y+dy*k)}g.stroke()}
 else if(id==='tape'){g.globalAlpha=.82;g.translate(c,c);g.rotate(-.12);g.fillRect(-s*.45,-s*.12,s*.9,s*.24)}
 g.restore()}
export const VOICES=[['none',['Original','原声'],{}],['child',['Child','萝莉'],{p:1.38}],['chip',['Chipmunk','花栗鼠'],{p:1.75}],['uncle',['Deep','大叔'],{p:.78}],['monster',['Monster','怪兽'],{p:.58,dr:.35}],['robot',['Robot','机器人'],{rb:1}],['phone',['Telephone','电话'],{lo:350,hi:3000,dr:.2}],['radio',['Old radio','收音机'],{lo:500,hi:2400,dr:.35}],['echo',['Echo','回声'],{ec:[.28,.45]}],['hall',['Hall','大厅'],{ec:[.075,.6]}],['under',['Underwater','水下'],{hi:520}]].map(([id,n,p])=>({id,n,p}));
