// Light & Motion - font library: bundled, online (downloaded when used) and the person's own. (c) 2026 YC APP STUDIO
import {FONTS,uid} from './lib.js';
import {EN} from './fonts-en.js';
import {idb} from './ui.js';
export {EN};
const HOSTS=['https://cdn.jsdelivr.net/npm/','https://fastly.jsdelivr.net/npm/','https://unpkg.com/'],SANS=FONTS[0].css;
const fs=(p,v,w,it)=>({url:`@fontsource/${p}@${v}/${w}${it?'-italic':''}.css`}),cf=(p,v,d)=>({url:`@chinese-fonts/${p}@${v}/dist/${d}/result.css`});
export const ZH=[...FONTS.slice(0,2),
{id:'z:heiti',n:['Source Han Sans Heavy','思源黑体 特粗'],heavy:1,...fs('noto-sans-sc','6.0.2',900)},{id:'z:song',n:['Source Han Serif Heavy','思源宋体 特粗'],heavy:1,...fs('noto-serif-sc','6.0.2',900)},
{id:'z:douyin',n:['Douyin Sans','抖音美好体'],heavy:1,...cf('dymh','3.0.0','DouyinSansBold')},{id:'z:smiley',n:['Smiley Sans','得意黑'],...fs('smiley-sans','6.0.3',400,1)},{id:'z:huangyou',n:['QingKe HuangYou','站酷庆科黄油体'],...fs('zcool-qingke-huangyou','6.0.1',400)},
{id:'z:huayou',n:['Lubrifont','滑油字'],...fs('wdxl-lubrifont-sc','6.0.1',400)},{id:'z:chill',n:['Chill Round','寒蝉全圆体'],heavy:1,...cf('hcqyt','2.0.0','ChillRoundFBold')},{id:'z:goround',n:['Chiron GoRound','昭源环方 特粗'],heavy:1,...fs('chiron-goround-tc','6.0.1',900)},
{id:'z:wenkai',n:['LXGW WenKai','霞鹜文楷'],...cf('lywkpmydb','2.0.0','LXGWWenKaiScreen')},{id:'z:marker',n:['LXGW Marker Gothic','霞鹜漫黑'],...fs('lxgw-marker-gothic','6.0.1',400)},{id:'z:yozai',n:['Yozai','悠哉字体'],heavy:1,...cf('yozai','3.0.0','Yozai-Bold')},{id:'z:xiaolai',n:['Xiaolai','小赖字体'],...cf('xiaolai','3.0.0','Xiaolai')},
...FONTS.slice(2,6),{id:'z:zhimang',n:['Zhi Mang Xing','志莽行书'],...fs('zhi-mang-xing','6.0.1',400)},{id:'z:maocao',n:['Liu Jian Mao Cao','刘建毛草'],...fs('liu-jian-mao-cao','6.0.1',400)},{id:'z:tiejili',n:['Tiejili','铁蒺藜体'],...cf('tjl','3.0.0','Tiejili_Regular')},
{id:'z:shijin',n:['Assorted','猫啃什锦黑'],...cf('mksjh','3.0.0','MaokenAssortedSans')},{id:'z:pixel',n:['Pixel 9×9','精品点阵体'],...cf('jpdzt','3.0.0','BoutiqueBitmap9x9_1_6')}];
export const POP="lobster bebas-neue anton oswald montserrat poppins playfair-display abril-fatface dancing-script pacifico great-vibes caveat permanent-marker press-start-2p monoton righteous orbitron cinzel bangers creepster luckiest-guy satisfy sacramento shadows-into-light special-elite rye unifrakturmaguntia rubik-glitch rubik-wet-paint bungee bungee-shade faster-one fredoka comfortaa lora cormorant-garamond raleway space-grotesk black-ops-one audiowide nosifer codystar alfa-slab-one passion-one titan-one staatliches".split(' ').map(p=>'g:'+p);
const map=new Map([...FONTS,...ZH,...EN].map(f=>[f.id,f]));
export const fontOf=id=>map.get(id||'sans')||FONTS[0];
const alias=f=>f.css&&f.file?f.css.replace(/"/g,'').split(',')[0]:'LM '+f.id.replace(/[^a-z0-9]/gi,'_');
export const fontCss=id=>{const f=fontOf(id);return f.css&&!f.file?f.css:`"${alias(f)}",${SANS}`};
let ep=0;const subs=new Set();export const epoch=()=>ep,onFont=f=>subs.add(f);const bump=()=>{ep++;subs.forEach(f=>f())};
/* A style sheet is read for its file list; every face is then registered under this app's own name, so nothing on the page changes by accident. */
function sheet(path){let n=0;return new Promise((ok,no)=>{const go=()=>{if(n>=HOSTS.length)return no(Error('font network'));const l=document.createElement('link'),href=HOSTS[n++]+path;l.rel='stylesheet';l.crossOrigin='anonymous';l.media='print';const end=f=>{clearTimeout(t);l.onload=l.onerror=null;f();l.remove()},t=setTimeout(()=>end(go),12000);l.onload=()=>end(()=>{try{const r=[...l.sheet.cssRules].filter(x=>x.style?.getPropertyValue('src')).map(x=>{const u=x.style.getPropertyValue('src').match(/url\(["']?([^"')]+)["']?\)/);return u&&{u:new URL(u[1],href).href,r:x.style.getPropertyValue('unicode-range')}}).filter(Boolean);r.length?ok(r):go()}catch(e){go()}});l.onerror=()=>end(go);l.href=href;document.head.append(l)};go()})}
const faces=new Map();
function register(f,bold){const k=f.id+(bold?'|b':'');if(!faces.has(k)){const p=(async()=>{const fam=alias(f);
  if(f.blob||f.user){const b=await idb('media','get',f.id);if(!b)throw Error('missing');const x=new FontFace(fam,await b.blob.arrayBuffer());await x.load();document.fonts.add(x);return}
  if(f.file){const cn=['kuaile','brush','xiaowei','hand'].includes(f.id);const l=[new FontFace(fam,`url(fonts/${f.file}-latin.woff2)`,cn?{unicodeRange:'U+0-24F,U+2000-206F'}:{})];if(cn)l.push(new FontFace(fam,`url(fonts/${f.file}.woff2)`,{unicodeRange:'U+2E80-9FFF,U+FF00-FFEF,U+3000-303F'}));l.forEach(x=>document.fonts.add(x));return}
  const url=f.url||`@fontsource/${f.p}@${f.v}/${bold?f.b:f.w}${f.it?'-italic':''}.css`;for(const x of await sheet(url)){const q=new FontFace(fam,`url("${x.u}")`,{weight:bold?'700':f.heavy?'100 900':f.b?'400':'normal',...(x.r?{unicodeRange:x.r}:{})});document.fonts.add(q)}})();faces.set(k,p);p.catch(()=>faces.delete(k))}return faces.get(k)}
const done=new Set(),busy=new Map(),bad=new Map();
export const isReady=(id,text,bold)=>{const f=fontOf(id);if(f.css&&!f.file)return true;return done.has(key(f,text,bold))};
const key=(f,text,bold)=>f.id+(bold&&f.b?'|b|':'||')+[...new Set(String(text||' '))].sort().join('');
/* Makes sure the parts of the font that this text needs are on the device. */
export function ensure(id,text=' ',bold){const f=fontOf(id);if(f.css&&!f.file)return Promise.resolve(true);const b=bold&&f.b,k=key(f,text,b);if(done.has(k))return Promise.resolve(true);if(busy.has(k))return busy.get(k);if(bad.has(k)&&performance.now()-bad.get(k)<8000)return Promise.resolve(false);
 const p=(async()=>{try{await register(f,b);await document.fonts.load(`${b?700:400} 40px "${alias(f)}"`,String(text)||' ');done.add(k);bad.delete(k);bump();return true}catch(e){console.warn('font',id,e);bad.set(k,performance.now());return false}finally{busy.delete(k)}})();busy.set(k,p);return p}
/* own fonts */
export const mine=[];
const put=x=>{const f={id:x.id,n:[x.name,x.name],user:1,added:x.added};const i=mine.findIndex(m=>m.id===f.id);i<0?mine.push(f):mine[i]=f;map.set(f.id,f);return f};
export const loadMine=()=>idb('font','getAll').then(l=>l.sort((a,b)=>b.added-a.added).forEach(put)).catch(()=>{});
export async function addFonts(files){const r={added:0,same:0,bad:0,full:0,ids:[]},have=await idb('font','getAll').catch(()=>[]);navigator.storage?.persist?.().catch(()=>{});for(const file of files){if(have.some(x=>x.file===file.name&&x.bytes===file.size)){r.same++;continue}try{await new FontFace('LM test',await file.arrayBuffer()).load()}catch(e){r.bad++;continue}
  const x={id:'u:'+uid(),name:file.name.replace(/\.[^.]+$/,''),file:file.name,bytes:file.size,added:Date.now()+r.added};try{await idb('media','put',{id:x.id,name:x.name,kind:'font',blob:file});await idb('font','put',x)}catch(e){console.warn(e);await idb('media','delete',x.id).catch(()=>{});r.full++;break}const f=put(x);mine.splice(mine.indexOf(f),1);mine.unshift(f);r.added++;r.ids.push(x.id);have.push(x)}return r}
export async function renameFont(id,name){const x=await idb('font','get',id);x.name=name;await idb('font','put',x);put(x)}
export async function delFont(id){await idb('font','delete',id);await idb('media','delete',id);const i=mine.findIndex(m=>m.id===id);if(i>=0)mine.splice(i,1);map.delete(id);for(const k of[...done])if(k.startsWith(id+'|'))done.delete(k);faces.delete(id);bump()}
