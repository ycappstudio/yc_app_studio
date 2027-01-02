/* Light & Shade V1.4 - Copyright (c) 2026 YC APP STUDIO. All rights reserved. */
const $ = id => document.getElementById(id), clamp = (v, a, b) => v < a ? a : v > b ? b : v, R = Math.round;
const MOBILE = matchMedia('(pointer:coarse)').matches;
const MAXPX = MOBILE ? 8.3e6 : 16e6, PROXY = 1600;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, R(w)); c.height = Math.max(1, R(h)); return c; };
const free = c => { if (c && c.getContext) { c.width = 1; c.height = 1; } };
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- words ---------- */
const T = {
en: { open:'Open photo', camera:'Take photo', resume:'Continue last edit', sample:'Try a sample photo', private:'Your photos stay on this device.', help:'Help', contact:'Contact me', install:'Install app', save:'Save', lang:'English',
 back:'Back to start', undo:'Undo', redo:'Redo', cmp:'Hold to see the original', no:'Discard', ok:'Apply', close:'Close', cancel:'Cancel',
 erase:'AI erase', adjust:'Adjust', filter:'Filters', beauty:'Retouch', heal:'Blemish', shape:'Reshape', crop:'Crop', text:'Text', frame:'Frame',
 paint:'Brush', lasso:'Outline', rub:'Unmark', clear:'Clear', size:'Brush size', go:'Remove and fill', eraseTip:'Paint over what you want to remove', lassoTip:'Draw a line around what you want to remove', quality:'Detail', fast:'Fast', std:'Standard', high:'High',
 dlT:'Get the AI fill', dlP:'AI fill needs a one-time download of about 80 MB. After that it runs on this device, also offline, and your photo is never uploaded.', dl:'Download', dling:'Downloading AI', starting:'Preparing AI', running:'Filling the background', part:'Area {a} of {b}', slow:'This can take from a few seconds to a minute on a phone.',
 errDl:'The AI could not be downloaded. Check your connection and try again.', errRun:'The AI ran out of room on this device. Choose Fast under Detail, or close other apps, and try again.', filled:'Done. Mark more, or tap the check mark.',
 auto:'Auto', reset:'Reset', exp:'Brightness', con:'Contrast', hi:'Highlights', sh:'Shadows', sat:'Saturation', vib:'Vibrance', temp:'Warmth', tint:'Tint', sharp:'Sharpness', fade:'Fade', vig:'Vignette', grain:'Grain', strength:'Strength',
 smooth:'Smooth skin', bright:'Brighten skin', rosy:'Rosy skin', beautyHint:'Works on skin tones in the whole photo.', healTip:'Tap a spot to remove it', healHint:'Best for spots and small marks. Match the brush to the spot.',
 push:'Push', shrink:'Slim', grow:'Enlarge', restore:'Restore', pushTip:'Drag to move an area', shrinkTip:'Tap or drag to make an area smaller', growTip:'Tap or drag to make an area larger', restoreTip:'Paint to bring back the original shape',
 free:'Free', orig:'Original', rot:'Rotate', fh:'Mirror', fv:'Flip', ang:'Straighten',
 textPh:'Type your text', newText:'Text', addText:'Add text', delText:'Delete', textTip:'Drag to move. Use the round handle to resize and turn.', tsize:'Size', turn:'Turn', shadow:'Shadow', outline:'Outline', plate:'Label', sans:'Sans', serif:'Serif', hand:'Script', mono:'Mono',
 none:'None', white:'White', black:'Black', polaroid:'Instant', round:'Rounded', film:'Film', blur:'Blurred', inset:'Inset line', width:'Width', shape_:'Shape', keep:'Same as photo',
 saveT:'Save photo', format:'Format', jpg:'JPEG, smaller file', png:'PNG, no quality loss', saveBtn:'Save to device', shareBtn:'Save or share', saved:'Photo saved', saveFail:'Saving did not work. Try the other format.', shareHint:'To put it in Photos on iPhone, choose Save Image in the next menu.',
 bad:'This file could not be opened as a photo. Try a JPEG or PNG.', small:'Resized to {a} so editing stays smooth.', leaveT:'Leave this photo?', leaveP:'You can come back with Continue last edit.', leave:'Leave', nothing:'Mark an area first', opening:'Opening',
 contactP:'Questions, ideas or problems are welcome:', mailBtn:'Write an email', copy:'Copy address', copied:'Address copied', noGl:'This browser cannot run this tool (WebGL is off).' },
zh: { open:'打开照片', camera:'拍照', resume:'继续上次编辑', sample:'试用示例照片', private:'照片只留在本机，不会上传。', help:'帮助', contact:'联系我', install:'安装应用', save:'保存', lang:'中文',
 back:'返回首页', undo:'撤销', redo:'重做', cmp:'按住查看原图', no:'放弃', ok:'应用', close:'关闭', cancel:'取消',
 erase:'智能消除', adjust:'调色', filter:'滤镜', beauty:'美颜', heal:'祛痘', shape:'塑形', crop:'裁剪', text:'文字', frame:'边框',
 paint:'涂抹', lasso:'圈选', rub:'擦除标记', clear:'清空', size:'画笔大小', go:'消除并补全背景', eraseTip:'涂抹要去掉的部分', lassoTip:'沿要去掉的部分画一圈', quality:'精细度', fast:'快速', std:'标准', high:'精细',
 dlT:'下载智能补全组件', dlP:'智能补全需要一次性下载约 80 MB。之后在本机运行，断网也能用，照片不会上传。', dl:'下载', dling:'正在下载组件', starting:'正在准备', running:'正在补全背景', part:'第 {a} 处，共 {b} 处', slow:'手机上可能需要几秒到一分钟。',
 errDl:'组件下载失败，请检查网络后重试。', errRun:'本机内存不足。请把精细度改为“快速”，或关闭其他应用后重试。', filled:'已完成。可以继续涂抹，或点对勾应用。',
 auto:'自动', reset:'重置', exp:'亮度', con:'对比度', hi:'高光', sh:'阴影', sat:'饱和度', vib:'自然饱和度', temp:'色温', tint:'色调', sharp:'锐化', fade:'褪色', vig:'暗角', grain:'颗粒', strength:'强度',
 smooth:'磨皮', bright:'美白', rosy:'红润', beautyHint:'对整张照片中的肤色区域生效。', healTip:'点一下痘印即可去除', healHint:'适合痘印和小瑕疵。画笔大小略大于瑕疵即可。',
 push:'推移', shrink:'瘦身', grow:'放大', restore:'还原', pushTip:'拖动以推移局部', shrinkTip:'点按或拖动以缩小局部', growTip:'点按或拖动以放大局部', restoreTip:'涂抹以恢复原来的形状',
 free:'自由', orig:'原比例', rot:'旋转', fh:'左右翻转', fv:'上下翻转', ang:'拉直',
 textPh:'输入文字', newText:'文字', addText:'添加文字', delText:'删除', textTip:'拖动可移动，圆形手柄可缩放和旋转', tsize:'大小', turn:'角度', shadow:'阴影', outline:'描边', plate:'底色', sans:'黑体', serif:'宋体', hand:'楷体', mono:'等宽',
 none:'无', white:'白边', black:'黑边', polaroid:'拍立得', round:'圆角', film:'胶片', blur:'模糊背景', inset:'内框线', width:'宽度', shape_:'画幅', keep:'与照片一致',
 saveT:'保存照片', format:'格式', jpg:'JPEG，文件较小', png:'PNG，画质无损', saveBtn:'保存到本机', shareBtn:'保存或分享', saved:'照片已保存', saveFail:'保存失败，请换另一种格式再试。', shareHint:'在 iPhone 上，请在接下来的菜单中选择“存储图像”，即可存入相册。',
 bad:'无法打开这个文件，请换用 JPEG 或 PNG 照片。', small:'已缩小到 {a}，以保证编辑流畅。', leaveT:'离开这张照片？', leaveP:'之后可以点“继续上次编辑”回来。', leave:'离开', nothing:'请先标记要去掉的部分', opening:'正在打开',
 contactP:'欢迎提出问题、建议或反馈：', mailBtn:'写邮件', copy:'复制地址', copied:'地址已复制', noGl:'此浏览器无法使用该功能（WebGL 未开启）。' }
};
const HELP = {
en: [['Start', [['Open photo','Choose a photo from this device.'],['Take photo','Open the camera and edit the new photo.'],['Continue last edit','Go back to the photo you edited last.'],['Install app','Put Light & Shade on the home screen, so it opens like any other app and works offline. The guide has its own steps for iPhone and for Android. On Android you can also hold the icon for shortcuts, or share a photo from the gallery to Light & Shade.']]],
 ['Top bar', [['Undo, Redo','Step back or forward. In AI erase, Undo first removes the last stroke you marked.'],['Compare','Hold to see the original photo.'],['Save','Save as JPEG or PNG, or share. Then go back to the photo, edit another one or close.']]],
 ['Tools', [['AI erase','Mark something with Brush or Outline, then tap Remove and fill. AI rebuilds the background from the rest of the photo. Unmark wipes off part of the marking. Works best on sky, grass, walls, water and ground. Large areas, faces, lettering and regular buildings may look soft or wrong. Mark the shadow of the object too.'],
  ['Adjust','Auto sets a starting point. Sliders change light, color, sharpness, fade, vignette and grain.'],['Filters','Choose a look, then set its strength.'],['Retouch','Smooth, brighten or add color to skin tones.'],['Blemish','Tap a spot. It is covered with nearby skin or texture.'],
  ['Reshape','Push moves an area, Slim makes it smaller, Enlarge makes it larger, Restore brings the original shape back.'],['Crop','Drag the corners or choose a ratio. Rotate, mirror, flip or straighten.'],['Text','Add one or more texts. Drag to move, use the round handle to resize and turn. The font library has 60 open fonts in groups. My fonts imports a font file of your own.'],['Frame','Add a border, or fit the photo to a square or story shape without cutting it.']]],
 ['Gestures', [['Two fingers','Zoom and move the photo in any tool.'],['One finger','Move the photo when no tool is open. Use the tool when one is open.'],['Panel handle','Drag to make the panel taller or shorter.'],['Check mark and cross','Apply or discard what you did in the tool.']]],
 ['AI and privacy', [['On this device','All editing, including the AI, runs on this device. Photos are not uploaded.'],['Detail','Fast uses the least memory. High keeps finer texture and is slower.'],['Licenses','AI fill uses LaMa by Suvorov et al. (Apache License 2.0) and ONNX Runtime Web (MIT License). Sample photo by Rachel Michetti (public domain).']]]],
zh: [['开始', [['打开照片','从本机选择一张照片。'],['拍照','打开相机，拍完直接编辑。'],['继续上次编辑','回到上次编辑的照片。'],['安装应用','把光影放到桌面，像普通应用一样打开，断网也能用。iPhone 和安卓各有一份步骤。安卓还可以长按图标使用快捷入口，或从相册把照片分享到光影。']]],
 ['顶部按钮', [['撤销、重做','后退或前进一步。在智能消除中，撤销会先去掉最后一笔标记。'],['对比','按住查看原图。'],['保存','保存为 JPEG 或 PNG，也可以分享。之后可以返回当前照片、编辑另一张或关闭。']]],
 ['工具', [['智能消除','用“涂抹”或“圈选”标记要去掉的部分，再点“消除并补全背景”，会根据照片其余部分自动补上环境。“擦除标记”可去掉多涂的部分。天空、草地、墙面、水面和地面效果最好；大面积、人脸、文字和规则建筑可能会模糊或变形。请把物体的影子也一起标记。'],
  ['调色','“自动”先给出一个起点，再用滑块调整光线、颜色、锐化、褪色、暗角和颗粒。'],['滤镜','选择一种风格，再调整强度。'],['美颜','对肤色区域磨皮、美白或增加红润。'],['祛痘','点一下瑕疵，用附近的皮肤或纹理覆盖。'],
  ['塑形','“推移”移动局部，“瘦身”缩小局部，“放大”放大局部，“还原”恢复原来的形状。'],['裁剪','拖动四角或选择比例，也可以旋转、翻转和拉直。'],['文字','可添加多段文字。拖动可移动，圆形手柄可缩放和旋转。字体库有 60 款开源字体，按类别分组。“我的字体”可以导入您自己的字体文件。'],['边框','添加边框，或在不裁掉内容的情况下把照片放进方形或竖屏画幅。']]],
 ['手势', [['双指','在任何工具中缩放和移动照片。'],['单指','没有打开工具时移动照片，打开工具时使用工具。'],['面板横条','上下拖动可调整面板高度。'],['对勾和叉','应用或放弃当前工具中的修改。']]],
 ['智能补全与隐私', [['本机运行','包括智能补全在内的所有处理都在本机完成，照片不会上传。'],['精细度','“快速”占用内存最少；“精细”保留更多纹理，但更慢。'],['许可','智能补全使用 LaMa（Suvorov 等，Apache License 2.0）和 ONNX Runtime Web（MIT License）。示例照片由 Rachel Michetti 拍摄（公有领域）。']]]]
};
const store = { get(k) { try { return localStorage.getItem('ls_' + k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('ls_' + k, v); } catch (e) {} } };
let L = (() => { const q = new URLSearchParams(location.search), a = q.get('lang'), b = q.get('first'), ok = v => v === 'zh' || v === 'en'; if (ok(a)) store.set('lang', a); else if (ok(b) && !store.get('lang')) store.set('lang', b); return store.get('lang') === 'zh' ? 'zh' : 'en'; })(); // ?lang= from a link, ?first= from the home screen icon
const t = (k, o) => { let s = T[L][k] ?? k; if (o) for (const x in o) s = s.replace('{' + x + '}', o[x]); return s; };

/* ---------- small ui ---------- */
let toastT; const toast = m => { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('toast').hidden = true, 2800); };
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
function ask(title, body, buttons, build) {
  return new Promise(res => {
    const d = $('dlg'); d.textContent = ''; d.append(el('h2', '', title)); if (body) d.append(el('p', '', body));
    if (build) build(d);
    const b = el('div', 'btns'); buttons.forEach(([k, label, cls]) => { const x = el('button', cls || 'sec', label); x.onclick = () => { d.onclose = null; d.close(); res(k); }; b.append(x); });
    d.append(b); d.onclose = () => { if (!d.open) res(null); }; if (d.open) d.close(); d.showModal();
  });
}
let busyD = null;
function busy(title, sub, p) {
  const d = $('dlg');
  if (!busyD) { if (d.open) { d.onclose = null; d.close(); } d.textContent = ''; busyD = { h: el('h2'), b: el('div', 'bar'), i: el('i'), s: el('p') }; busyD.b.append(busyD.i); busyD.s.style.margin = '10px 0 0'; d.append(busyD.h, busyD.b, busyD.s); d.oncancel = e => e.preventDefault(); d.onclose = null; d.showModal(); }
  busyD.h.textContent = title; busyD.s.textContent = sub || ''; busyD.b.classList.toggle('spin', p == null); busyD.i.style.width = p == null ? '' : R(p * 100) + '%';
}
function idle() { if (busyD) { busyD = null; $('dlg').oncancel = null; $('dlg').close(); } }
const ICON = {
 erase:'<path d="M4 20c5-1 4-6 8-8"/><path d="M12 12l6.500-6.500a2 2 0 0 1 2.800 2.800L15 15z"/><path d="M6 3v4M4 5h4M19 16v4M17 18h4"/>',
 adjust:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
 filter:'<circle cx="12" cy="8.500" r="5"/><circle cx="8" cy="15" r="5"/><circle cx="16" cy="15" r="5"/>',
 beauty:'<circle cx="12" cy="12" r="9"/><path d="M8.500 14.500c1.800 2.300 5.200 2.300 7 0M9 9.500v.1M15 9.500v.1"/>',
 heal:'<rect x="1.500" y="8" width="21" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="M12 10.500v.1M10.500 12v.1M13.500 12v.1M12 13.500v.1"/>',
 shape:'<path d="M8 3c0 5-3 5-3 9s3 4 3 9M16 3c0 5 3 5 3 9s-3 4-3 9"/><path d="M9.500 12h5"/>',
 crop:'<path d="M7 2v15h15M2 7h15v15"/>', text:'<path d="M5 7V4.500h14V7M12 4.500v15M9 19.500h6"/>',
 frame:'<rect x="3" y="3" width="18" height="18" rx="1.500"/><rect x="7" y="7" width="10" height="10"/>',
 rot:'<path d="M20 11a8 8 0 1 0-2.300 6"/><path d="M20 5v6h-6"/>', fh:'<path d="M12 3v18M9 7L3 17h6zM15 7l6 10h-6z"/>', fv:'<path d="M3 12h18M7 9l10-6v6zM7 15l10 6v-6z"/>',
 paint:'<path d="M4 20c5-1 4-6 8-8l6.500-6.500a2 2 0 0 1 2.800 2.800L15 15"/>', lasso:'<path d="M12 4c5 0 9 2.500 9 6s-4 6-9 6-9-2.500-9-6 4-6 9-6zM7 15.500c-1 2 0 4 2 4.500" stroke-dasharray="3 2.500"/>', rub:'<path d="M8 20l-5-5L14 4l6 6-10 10zM9 9l6 6M8 20h12"/>'
};
const icon = k => { const s = el('span'); s.innerHTML = '<svg class="i" viewBox="0 0 24 24">' + ICON[k] + '</svg>'; return s.firstChild; };
const chip = (label, on, fn, ic) => { const b = el('button', 'chip' + (on ? ' on' : '')); if (ic) b.append(icon(ic)); b.append(label); b.setAttribute('aria-pressed', !!on); b.onclick = fn; return b; };
const row = (...k) => { const r = el('div', 'row'); r.append(...k); return r; };
function slider(label, min, max, val, fn, step, bg) {
  const w = el('label', 'sl'), i = el('input'), o = el('output'); i.type = 'range'; i.min = min; i.max = max; i.step = step || 1; i.value = val; o.textContent = val;
  i.oninput = () => { o.textContent = i.value; fn(+i.value); }; i.setAttribute('aria-label', label); if (bg) i.style.setProperty('--tr', bg); i.onchange = () => { if (tool && tool.mark) tool.mark(); }; w.append(el('span', '', label), i, o);
  w.ondblclick = () => { if (min < 0) { i.value = 0; i.oninput(); i.onchange(); } }; return w;
}

/* ---------- photo state and history ---------- */
let cur = null, pxy = null, first = null, name = 'photo', hist = [], hi = -1, tool = null, lock = false;
const small = c => { const s = Math.min(1, PROXY / Math.max(c.width, c.height)), p = mk(c.width * s, c.height * s), x = p.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, p.width, p.height); return p; };
const toBlob = (c, type = 'image/png', q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('encode')), type, q));
function setCur(c) { if (cur && cur !== c) free(cur); cur = c; free(pxy); pxy = small(c); draw(); }
function snap() {
  const e = { blob: null, job: null }; e.job = toBlob(cur).then(b => { e.blob = b; saveLast(b); }).catch(() => {});
  hist.splice(hi + 1); hist.push(e); if (hist.length > 16) hist.shift(); hi = hist.length - 1; bar();
}
function commit(c) { setCur(c); snap(); }
async function step(d) {
  if (lock) return;
  if (tool) { if (tool.undo && d < 0) tool.undo(); if (tool.redo && d > 0) tool.redo(); return; }
  const n = hi + d; if (n < 0 || n >= hist.length) return; lock = true;
  try { await hist[n].job; const im = await createImageBitmap(hist[n].blob), same = im.width === cur.width && im.height === cur.height, c = mk(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); im.close(); hi = n; setCur(c); if (!same) fit(); saveLast(hist[n].blob); }
  catch (e) {} lock = false; bar();
}
function bar() { $('undo').disabled = tool ? !(tool.canUndo && tool.canUndo()) : hi <= 0; $('redo').disabled = tool ? !(tool.canRedo && tool.canRedo()) : hi >= hist.length - 1; $('save').disabled = !!tool; $('rubb').hidden = !(tool && tool.eraser); $('cmp').hidden = !!(tool && tool.noCmp); }
const idb = () => new Promise((ok, no) => { const r = indexedDB.open('lightshade', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function saveLast(b) { try { const d = await idb(), x = d.transaction('s', 'readwrite'); x.objectStore('s').put({ b, name }, 'last'); x.oncomplete = () => d.close(); } catch (e) {} }
async function readLast() { try { const d = await idb(); return await new Promise(ok => { const r = d.transaction('s').objectStore('s').get('last'); r.onsuccess = () => { ok(r.result); d.close(); }; r.onerror = () => ok(null); }); } catch (e) { return null; } }

async function load(blob, nm) {
  busy(t('opening'));
  try {
    let im, w, h, url;
    try { im = await createImageBitmap(blob); w = im.width; h = im.height; }
    catch (e) { url = URL.createObjectURL(blob); im = new Image(); im.src = url; await im.decode(); w = im.naturalWidth; h = im.naturalHeight; }
    const s = Math.min(1, Math.sqrt(MAXPX / (w * h)), 8000 / Math.max(w, h)), c = mk(w * s, h * s), x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
    if (im.close) im.close(); if (url) URL.revokeObjectURL(url);
    name = (nm || 'photo').replace(/\.[^.]*$/, ''); leaveTool(); lastColl = lastPost = null; hist = []; hi = -1; $('home').hidden = true; $('ed').hidden = false;
    setCur(c); free(first); first = small(c); sub = null; splitOn = false; $('cmp').classList.remove('act'); showTools(); fit(); snap(); idle(); if (quick) { if (quick[1]) openTab = quick[1]; const k = quick[0]; quick = null; if (k[0] === '>') { sub = k.slice(1); menu(); } else openTool(k); }
    if (s < 1) toast(t('small', { a: c.width + ' × ' + c.height }));
  } catch (e) { idle(); toast(t('bad')); }
}

/* ---------- view ---------- */
const V = $('view'), vx = V.getContext('2d'); let vw = 1, vh = 1, dpr = 1, sc = 1, ox = 0, oy = 0, cmp = false, splitOn = false, splitX = .5, raf = 0, loupe = null, ring = null;
const dim = () => tool && tool.dim ? tool.dim() : [cur.width, cur.height];
function resize() { const r = $('stage').getBoundingClientRect(); if (!r.width) return; const mx = ox - vw / 2, my = oy - vh / 2, was = vw > 1; vw = r.width; vh = r.height; dpr = Math.min(3, devicePixelRatio || 1); V.width = R(vw * dpr); V.height = R(vh * dpr); if (cur) { if (was && zoomed) { ox = mx + vw / 2; oy = my + vh / 2; draw(); } else fit(); } }
let zoomed = false;
function fit() { if (!cur) return; const [w, h] = dim(), p = tool && tool.pad || 14; sc = Math.min((vw - 2 * p) / w, (vh - 2 * p) / h); ox = (vw - w * sc) / 2; oy = (vh - h * sc) / 2; zoomed = false; draw(); }
function draw() { if (!raf) raf = requestAnimationFrame(paint); }
function paint() {
  raf = 0; if (!cur || $('ed').hidden) return;
  vx.setTransform(1, 0, 0, 1, 0, 0); vx.clearRect(0, 0, V.width, V.height); vx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const [w, h] = dim(); let src = cmp ? first : tool && tool.src ? tool.src() : (sc * dpr * cur.width > pxy.width * 1.15 ? cur : pxy);
  vx.imageSmoothingEnabled = sc * dpr < 3; vx.imageSmoothingQuality = 'high';
  if (cmp && Math.abs(first.width / first.height - w / h) > .01) { const s = Math.min(w / first.width, h / first.height) * sc; vx.drawImage(first, ox + (w * sc - first.width * s) / 2, oy + (h * sc - first.height * s) / 2, first.width * s, first.height * s); }
  else vx.drawImage(src, ox, oy, w * sc, h * sc);
  if (cmp) return;
  if (splitOn) splitView(w, h);
  if (tool && tool.over) { vx.save(); tool.over(vx); vx.restore(); }
  if (ring) { vx.beginPath(); vx.arc(ring.x, ring.y, ring.r, 0, 7); vx.lineWidth = 3; vx.strokeStyle = '#0008'; vx.stroke(); vx.lineWidth = 1.5; vx.strokeStyle = '#fff'; vx.stroke(); }
  if (loupe && ring) {
    const r = 54, z = 2, left = loupe.x < 150 && loupe.y < 150, cx = left ? vw - r - 12 : r + 12, cy = r + 12, c = V; // magnifier: copies the drawn view
    vx.save(); vx.beginPath(); vx.arc(cx, cy, r, 0, 7); vx.fillStyle = '#0f1115'; vx.fill(); vx.clip();
    const q = r / z; vx.drawImage(c, (loupe.x - q) * dpr, (loupe.y - q) * dpr, 2 * q * dpr, 2 * q * dpr, cx - r, cy - r, 2 * r, 2 * r); vx.restore();
    vx.beginPath(); vx.arc(cx, cy, r, 0, 7); vx.lineWidth = 2; vx.strokeStyle = '#ebe5d6'; vx.stroke();
  }
}
const beforeImg = (w, h) => tool ? (tool.dim ? null : pxy) : Math.abs(first.width / first.height - w / h) < .01 ? first : null;
function splitView(w, h) { const b = beforeImg(w, h); if (!b) return; const X = clamp(splitX, .04, .96) * vw; vx.save(); vx.beginPath(); vx.rect(0, 0, X, vh); vx.clip(); vx.fillStyle = '#0f1115'; vx.fillRect(0, 0, X, vh); vx.drawImage(b, ox, oy, w * sc, h * sc); vx.restore(); vx.fillStyle = '#fff'; vx.fillRect(X - .75, 0, 1.5, vh);
  vx.font = '500 13px ' + SANS; vx.textBaseline = 'middle'; for (const [s, x, al] of [[t('before'), X - 12, 1], [t('after'), X + 12, 0]]) { const q = vx.measureText(s).width + 20, l = al ? x - q : x; vx.fillStyle = '#16181dcc'; vx.beginPath(); vx.roundRect ? vx.roundRect(l, 14, q, 26, 13) : vx.rect(l, 14, q, 26); vx.fill(); vx.fillStyle = '#fff'; vx.textAlign = 'left'; vx.fillText(s, l + 10, 27.5); }
  vx.fillStyle = '#ebe5d6'; vx.beginPath(); vx.roundRect ? vx.roundRect(X - 27, vh - 42, 54, 28, 14) : vx.rect(X - 27, vh - 42, 54, 28); vx.fill(); vx.fillStyle = '#16181d'; for (const s of [-1, 1]) { vx.beginPath(); vx.moveTo(X + s * 19, vh - 28); vx.lineTo(X + s * 11, vh - 33); vx.lineTo(X + s * 11, vh - 23); vx.fill(); } }
const toImg = (x, y) => [(x - ox) / sc, (y - oy) / sc];

/* ---------- gestures ---------- */
const pts = new Map(); let pin = null, act = null;
const pos = e => { const r = V.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
function zoomAt(x, y, k) { const [w, h] = dim(), lo = Math.min(vw / w, vh / h) * .5, n = clamp(sc * k, lo, Math.max(12, lo * 2)); ox = x - (x - ox) * n / sc; oy = y - (y - oy) * n / sc; sc = n; zoomed = true; draw(); }
V.addEventListener('pointerdown', e => {
  if (lock || !cur) return; try { V.setPointerCapture(e.pointerId); } catch (x) {} const p = pos(e); pts.set(e.pointerId, p);
  if (pts.size === 2) { if (act === 'tool' && tool.cancel) tool.cancel(); const [a, b] = [...pts.values()], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (tool && tool.pinch && tool.pinch('start', mx, my)) { act = 'tpinch'; loupe = ring = null; pin = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), x: mx, y: my, a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; return; } }
  if (pts.size === 2) { act = 'pinch'; loupe = ring = null; const [a, b] = [...pts.values()]; pin = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; draw(); return; }
  if (pts.size > 1) return; if (tool && tool.noCmp) tip(null);
  if (splitOn && beforeImg(...dim()) && Math.abs(p[0] - splitX * vw) < 40 && p[1] > vh - 62) { act = 'split'; return; }
  if (tool && tool.down && e.button !== 1) { act = 'tool'; const q = toImg(...p); if (tool.down(q[0], q[1], p[0], p[1]) === false) act = 'pan'; else setRing(p, e); } else act = 'pan';
});
function setRing(p, e) { if (tool && tool.brush) { ring = { x: p[0], y: p[1], r: tool.brush() * sc }; loupe = e.pointerType !== 'mouse' && act === 'tool' && !tool.noLoupe ? { x: p[0], y: p[1] } : null; draw(); } }
V.addEventListener('pointermove', e => {
  const p = pos(e), o = pts.get(e.pointerId);
  if (!o) { if (e.pointerType === 'mouse') setRing(p, e); return; }
  pts.set(e.pointerId, p);
  if (act === 'pinch' && pts.size >= 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; ox += x - pin.x; oy += y - pin.y; zoomAt(x, y, d / (pin.d || 1)); pin = { d, x, y }; }
  else if (act === 'tpinch' && pts.size >= 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, an = Math.atan2(b[1] - a[1], b[0] - a[0]); let da = an - pin.a; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; tool.pinch('move', x, y, d / (pin.d || 1), da, x - pin.x, y - pin.y); pin = { d, x, y, a: an }; }
  else if (act === 'split') { splitX = clamp(p[0] / vw, .04, .96); draw(); }
  else if (act === 'pan') { ox += p[0] - o[0]; oy += p[1] - o[1]; zoomed = true; draw(); }
  else if (act === 'tool') { const q = toImg(...p); if (tool && tool.move) tool.move(q[0], q[1], p[0], p[1]); setRing(p, e); }
});
const up = e => { if (!pts.delete(e.pointerId)) return; if (act === 'tpinch' && tool && tool.pinch) tool.pinch('end'); if (act === 'tool' && tool) { const q = toImg(...pos(e)); e.type === 'pointercancel' && tool.cancel ? tool.cancel() : tool.up && tool.up(q[0], q[1]); } loupe = null; if (e.pointerType !== 'mouse') ring = null; if (!pts.size) act = null; else act = 'wait'; bar(); draw(); };
V.addEventListener('pointerup', up); V.addEventListener('pointercancel', up); V.addEventListener('pointerleave', () => { if (!pts.size) { ring = null; draw(); } });
V.addEventListener('wheel', e => { e.preventDefault(); if (cur && !lock) zoomAt(...pos(e), Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015))); }, { passive: false });
V.addEventListener('dblclick', () => { if (!tool) fit(); });
for (const g of ['gesturestart', 'gesturechange']) document.addEventListener(g, e => e.preventDefault());

/* ---------- WebGL: light, color, filters, skin ---------- */
const FS = `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 sz;uniform float P[17];uniform vec3 sT,hT;
float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float skin(vec3 c){float cb=.5-.169*c.r-.331*c.g+.5*c.b,cr=.5+.5*c.r-.419*c.g-.081*c.b;
 return smoothstep(.515,.55,cr)*(1.-smoothstep(.67,.73,cr))*smoothstep(.27,.33,cb)*(1.-smoothstep(.495,.52,cb))*smoothstep(.12,.28,L(c));}
void main(){vec3 o=texture2D(t,v).rgb,c=o;float m=min(sz.x,sz.y);
 if(P[13]+P[14]+P[15]>.001){vec3 s=c;float w=1.;vec3 b=c;
  float rad=m*.013;float a=hash(gl_FragCoord.xy)*.6;
  for(int i=0;i<48;i++){float k=sqrt((float(i)+.5)/48.)*rad;a+=2.39996;vec3 q=texture2D(t,v+vec2(cos(a),sin(a))*k/sz).rgb;float d=L(q)-L(o);float g=exp(-d*d/.011);s+=q*g;w+=g;}
  b=s/w;float k=skin(b);c=mix(c,b+(o-b)*.22,P[13]*k);
  float l=L(c);c=mix(c,1.-pow(1.-c,vec3(1.55)),P[14]*k*.75);c=mix(c,vec3(L(c)),P[14]*k*.12);
  c+=P[15]*k*vec3(.075,-.012,.012)*(1.-l*.5);}
 if(P[8]!=0.){vec2 e=max(vec2(1.),vec2(m/1100.))/sz;vec3 b=(texture2D(t,v+vec2(e.x,0.)).rgb+texture2D(t,v-vec2(e.x,0.)).rgb+texture2D(t,v+vec2(0.,e.y)).rgb+texture2D(t,v-vec2(0.,e.y)).rgb)*.25;c+=(o-b)*P[8]*1.8;}
 c=clamp(c,0.,1.);
 c=pow(c,vec3(exp2(-P[0]*.9)));
 c=(c-.5)*(1.+P[1]*(P[1]>0.?.8:.6))+.5;c=clamp(c,0.,1.);
 float l=L(c);
 c+=P[2]*.32*smoothstep(.45,1.,l)*(P[2]>0.?(1.-c)*2.+.25:vec3(1.));
 c+=P[3]*.42*(1.-smoothstep(0.,.6,l))*(P[3]>0.?sqrt(max(c,0.))*1.3+.05:c*1.6);
 c*=vec3(1.+P[6]*.17,1.+P[6]*.02,1.-P[6]*.19);c*=vec3(1.+P[7]*.06,1.-P[7]*.09,1.+P[7]*.06);
 c=clamp(c,0.,1.);l=L(c);
 float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),st=mx-mn;
 c=mix(vec3(l),c,max(0.,1.+P[4]*(P[4]>0.?.9:1.)+P[5]*.9*(1.-st)));
 c+=sT*(1.-l)*(1.-l)+hT*l;
 c=c*(1.-P[9]*.26)+P[9]*.13;
 vec2 d=(v-.5)*vec2(min(1.,sz.x/sz.y*.5+.5),min(1.,sz.y/sz.x*.5+.5));c*=1.-P[10]*1.15*smoothstep(.22,.8,length(d)*1.25);
 if(P[11]>0.){float g=hash(floor(v*sz/max(1.,m/900.)))-.5;c+=g*P[11]*.2*(1.-abs(l-.5)*.8);}
 gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
const KEYS = ['exp', 'con', 'hi', 'sh', 'sat', 'vib', 'temp', 'tint', 'sharp', 'fade', 'vig', 'grain', '_', 'smooth', 'bright', 'rosy', '__'];
let G = null;
function gl() {
  if (G && !G.g.isContextLost()) return G; const c = mk(4, 4), g = c.getContext('webgl', { preserveDrawingBuffer: true, antialias: true }); if (!g) return null;
  const prog = (vs, fs) => { const p = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); g.attachShader(p, o); } g.bindAttribLocation(p, 0, 'a'); g.bindAttribLocation(p, 1, 'b'); g.linkProgram(p); return p; };
  const vs = 'attribute vec2 a;attribute vec2 b;varying vec2 v;void main(){v=b;gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0.,1.);}';
  G = { g, c, max: g.getParameter(g.MAX_TEXTURE_SIZE), color: prog(vs, FS), mesh: prog(vs, 'precision mediump float;varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}'), buf: g.createBuffer(), idx: g.createBuffer(), tex: g.createTexture(), src: null };
  g.enableVertexAttribArray(0); g.enableVertexAttribArray(1); return G;
}
function upload(src) { const { g, tex } = G; g.bindTexture(g.TEXTURE_2D, tex); if (G.src === src) return; g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); G.src = src; }
function limit(src) { const m = Math.min(G.max, 8192), s = Math.min(1, m / Math.max(src.width, src.height)); if (s === 1) return src; const c = mk(src.width * s, src.height * s); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c; }
function copy(c, w, h) { const o = mk(w || c.width, h || c.height); o.getContext('2d').drawImage(c, 0, 0, o.width, o.height); return o; }
function grade(src, p, w, h) { // draws src with settings p, returns the shared GL canvas
  if (!gl()) return null; const { g, c } = G; src = limit(src); w = w || src.width; h = h || src.height; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } g.viewport(0, 0, w, h); g.useProgram(G.color); upload(src);
  g.bindBuffer(g.ARRAY_BUFFER, G.buf); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1, 1, 1, 1]), g.STREAM_DRAW); g.vertexAttribPointer(0, 2, g.FLOAT, false, 16, 0); g.vertexAttribPointer(1, 2, g.FLOAT, false, 16, 8);
  const u = k => g.getUniformLocation(G.color, k); g.uniform2f(u('sz'), w, h); g.uniform1fv(u('P[0]'), KEYS.map(k => (p[k] || 0) / 100)); g.uniform3fv(u('sT'), p.sT || [0, 0, 0]); g.uniform3fv(u('hT'), p.hT || [0, 0, 0]); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); return c;
}
/* ---------- tools ---------- */
const TOOLS = {};
function openTool(k) {
  if (lock) return; if (PREP[k] && !PREP.ok) { prepare(k); return; } const x = TOOLS[k](); if (!x) { toast(t('noGl')); return; } tool = x; tool.k = k; $('tools').hidden = true; $('panel').hidden = false; tip(tool.tip); ring = null; openPanel(); bar(); relayout();
}
const tName = k => ({ blur: 'blurT', grad: 'gradT', brush: 'brushT' }[k] || k);
let pKey = '', pDef = 0; // every panel remembers its own height
function openPanel() { const k = tool.hk || tool.k, d = tool.hd || 296; pKey = 'ph_' + k; pDef = d; const v = Math.min(+store.get(pKey) || d, innerHeight * .56); root.setProperty('--panel', v + 'px'); panel(); $('pb').scrollTop = 0; }
function relayout() { requestAnimationFrame(() => { zoomed = false; resize(); }); }
function panel() { if (!tool) return; const p = $('pt'); if (tool.tabs) { const l = p.scrollLeft, had = p.classList.contains('tabs'); p.className = 'tabs'; p.textContent = ''; let onB; for (const [, label, on, fn] of tool.tabs()) { const q = el('button', on ? 'on' : '', label); q.setAttribute('aria-pressed', on); q.onclick = fn; p.append(q); if (on) onB = q; } p.scrollLeft = had ? l : 0; if (onB) { const a = onB.offsetLeft - p.offsetLeft; if (a < p.scrollLeft || a + onB.offsetWidth > p.scrollLeft + p.clientWidth) p.scrollLeft = a - (p.clientWidth - onB.offsetWidth) / 2; } } else { p.className = ''; p.textContent = t(tName(tool.k)); }
  const b = $('pb'), y = b.scrollTop; b.textContent = ''; b.append(...tool.ui().filter(Boolean)); b.scrollTop = y; }
let tipT; function tip(m) { clearTimeout(tipT); $('tip').hidden = !m; if (m) { $('tip').textContent = m; tipT = setTimeout(() => $('tip').hidden = true, 4200); } }
async function closeTool(ok) {
  if (lock || !tool) return; const x = tool; let c = null;
  if (!ok && x.fresh) { if (await ask(t('leavePT'), t('leavePP'), [['y', t('leave'), 'pri'], ['n', t('cancel')]]) !== 'y' || tool !== x) return; if (x.end) x.end(); tool = null; ring = loupe = null; tip(null); goHome(); return; }
  if (ok && x.k === 'batch') { x.apply(); return; }
  if (ok && x.apply) { lock = true; busy(t(tName(x.k))); await wait(30); try { c = await x.apply(); } catch (e) { console.error(e); } idle(); lock = false; }
  if (x.end) x.end(); if (x.back) { x.back(c); return; } tool = null; ring = loupe = null; if (c && x.fresh) { hist = []; hi = -1; setCur(c); free(first); first = small(c); snap(); } else if (c) commit(c); showTools();
}
let sub = null; function showTools() { menu(); $('panel').hidden = true; $('tools').hidden = false; tip(null); bar(); relayout(); }

function auto(c) {
  const s = mk(160, 160 * c.height / c.width), x = s.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, s.width, s.height); const d = x.getImageData(0, 0, s.width, s.height).data, H = new Uint32Array(256); let r = 0, b = 0, g = 0, n = d.length / 4;
  for (let i = 0; i < d.length; i += 4) { H[(d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114) | 0]++; r += d[i]; g += d[i + 1]; b += d[i + 2]; }
  const pc = q => { let a = 0; for (let i = 0; i < 256; i++) { a += H[i]; if (a >= q * n) return i / 255; } return 1; }, lo = pc(.02), hi = pc(.98), md = clamp(pc(.5), .04, .96);
  const e = clamp(Math.log2(Math.log(md) / Math.log(.47)) / .9 * 55, -35, 50), con = clamp((.92 - (hi - lo)) * 90, -8, 35), wb = clamp((b - r) / (r + g + b) * 160, -18, 18);
  return { exp: R(e), con: R(con), sh: lo < .04 ? 14 : 4, hi: hi > .97 ? -14 : 0, temp: R(wb), vib: 14, sharp: 12 };
}
/* blemish: copy the best matching nearby patch and blend its edge into place */
function healAt(c, cx, cy, r) {
  r = Math.max(3, R(r)); cx = R(cx); cy = R(cy); const far = R(r * 3.2), x0 = clamp(cx - far - r, 0, c.width), y0 = clamp(cy - far - r, 0, c.height), x1 = clamp(cx + far + r + 1, 0, c.width), y1 = clamp(cy + far + r + 1, 0, c.height), W = x1 - x0, H = y1 - y0; if (W < 4 || H < 4) return;
  const X = c.getContext('2d'), im = X.getImageData(x0, y0, W, H), d = im.data, src = new Uint8ClampedArray(d), px = cx - x0, py = cy - y0, N = 40, rg = [];
  for (let i = 0; i < N; i++) { const a = i / N * 6.2832; rg.push([Math.cos(a), Math.sin(a)]); }
  const at = (x, y, k) => src[(clamp(R(y), 0, H - 1) * W + clamp(R(x), 0, W - 1)) * 4 + k];
  let best = 1e18, bx = r * 2, by = 0;
  for (let q = 1.9; q <= 3.1; q += .4) for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832 + q, dx = Math.cos(a) * r * q, dy = Math.sin(a) * r * q; if (px + dx - r < 0 || py + dy - r < 0 || px + dx + r >= W || py + dy + r >= H) continue; let e = 0, mean = [0, 0, 0], sq = 0;
    for (const [u, v] of rg) for (let k = 0; k < 3; k++) { const f = at(px + u * r * 1.05, py + v * r * 1.05, k) - at(px + dx + u * r * 1.05, py + dy + v * r * 1.05, k); e += f * f; const s = at(px + dx + u * r * .55, py + dy + v * r * .55, k); mean[k] += s; sq += s * s; }
    const va = sq - (mean[0] ** 2 + mean[1] ** 2 + mean[2] ** 2) / N; e += va * .7; if (e < best) { best = e; bx = dx; by = dy; } }
  const df = rg.map(([u, v]) => [0, 1, 2].map(k => { let s = 0; for (const g of [1, 1.12, 1.24]) s += at(px + u * r * g, py + v * r * g, k) - at(px + bx + u * r * g, py + by + v * r * g, k); return s / 3; }));
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const D = Math.hypot(x, y) / r; if (D > 1) continue; const X2 = px + x, Y2 = py + y; if (X2 < 0 || Y2 < 0 || X2 >= W || Y2 >= H) continue;
    let w = 0, s = [0, 0, 0]; for (let i = 0; i < N; i++) { const a = x / r - rg[i][0], b = y / r - rg[i][1], z = 1 / (a * a + b * b + .02); w += z; s[0] += df[i][0] * z; s[1] += df[i][1] * z; s[2] += df[i][2] * z; }
    const f = D < .75 ? 1 : 1 - ((D - .75) / .25) ** 2, o = (Y2 * W + X2) * 4; for (let k = 0; k < 3; k++) d[o + k] = d[o + k] * (1 - f) + (at(X2 + bx, Y2 + by, k) + s[k] / w) * f; }
  X.putImageData(im, x0, y0);
}
TOOLS.heal = () => {
  const work = mk(cur.width, cur.height); work.getContext('2d', { willReadFrequently: true }).drawImage(cur, 0, 0); let pv = small(work), r = clamp(+store.get('heal') || 28, 6, 100), st = []; const rad = () => r / 1000 * Math.max(cur.width, cur.height) * .45;
  return { tip: t('healTip'), src: () => sc * dpr * work.width > pv.width * 1.15 ? work : pv, brush: rad,
    ui: () => [slider(t('size'), 6, 100, r, v => { r = v; store.set('heal', v); ring = { x: vw / 2, y: vh / 2, r: rad() * sc }; draw(); }), el('p', 'hint', t('healHint'))],
    down() {}, up(x, y) { if (x < 0 || y < 0 || x > work.width || y > work.height) return; const q = rad(), z = Math.ceil(q) + 2, bx = clamp(R(x - z), 0, work.width - 1), by = clamp(R(y - z), 0, work.height - 1), X = work.getContext('2d'); st.push([X.getImageData(bx, by, Math.min(2 * z, work.width - bx), Math.min(2 * z, work.height - by)), bx, by]); if (st.length > 40) st.shift(); healAt(work, x, y, q); free(pv); pv = small(work); },
    canUndo: () => st.length > 0, undo() { const s = st.pop(); if (s) work.getContext('2d').putImageData(...s); free(pv); pv = small(work); bar(); draw(); }, apply: () => st.length ? copy(work) : null, end() { free(work); free(pv); } };
};

/* crop, rotate, straighten */
TOOLS.crop = () => {
  let q = 0, fh = 1, fv = 1, a = 0, ratio = 'free', c = null, pv = null, drag = null; const od = () => q % 2 ? [cur.height, cur.width] : [cur.width, cur.height];
  const RT = [['free'], ['orig'], ['1:1', 1], ['4:5', 4 / 5], ['3:4', 3 / 4], ['4:3', 4 / 3], ['2:3', 2 / 3], ['3:2', 3 / 2], ['9:16', 9 / 16], ['16:9', 16 / 9]];
  const rat = () => ratio === 'free' ? 0 : ratio === 'orig' ? od()[0] / od()[1] : RT.find(r => r[0] === ratio)[1];
  function orient(src, w, h) { const o = mk(w, h), x = o.getContext('2d'), z = Math.abs(a) * Math.PI / 180, s = Math.cos(z) + Math.sin(z) * Math.max(w / h, h / w), sw = q % 2 ? h : w, sh = q % 2 ? w : h; x.imageSmoothingQuality = 'high'; x.translate(w / 2, h / 2); x.rotate(a * Math.PI / 180); x.scale(s * fh, s * fv); x.rotate(q * Math.PI / 2); x.drawImage(src, -sw / 2, -sh / 2, sw, sh); return o; }
  const redo = () => { const k = pxy.width / cur.width, [w, h] = od(); free(pv); pv = orient(pxy, w * k, h * k); draw(); };
  function box() { const [w, h] = od(), r = rat(); if (!r) c = { x: 0, y: 0, w, h }; else { const W = Math.min(w, h * r), H = W / r; c = { x: (w - W) / 2, y: (h - H) / 2, w: W, h: H }; } draw(); }
  box(); redo();
  return { pad: 26, dim: od, src: () => pv,
    ui: () => [row(...RT.map(([k]) => chip(T[L][k] || k, k === ratio, () => { ratio = k; box(); const l = $('pb').firstChild.scrollLeft; panel(); $('pb').firstChild.scrollLeft = l; }))), row(chip(t('rot'), false, () => { q = (q + (fh * fv > 0 ? 1 : 3)) % 4; redo(); box(); fit(); }, 'rot'), chip(t('fh'), false, () => { fh = -fh; a = -a; redo(); panel(); }, 'fh'), chip(t('fv'), false, () => { fv = -fv; a = -a; redo(); panel(); }, 'fv')), slider(t('ang'), -30, 30, a, v => { a = v; redo(); }, .5)],
    over(x) { const [w, h] = od(), X = ox + c.x * sc, Y = oy + c.y * sc, W = c.w * sc, H = c.h * sc; x.fillStyle = '#0f1115b8'; x.beginPath(); x.rect(ox - 1, oy - 1, w * sc + 2, h * sc + 2); x.rect(X, Y, W, H); x.fill('evenodd'); x.strokeStyle = '#ffffff70'; x.lineWidth = 1; x.beginPath(); for (let i = 1; i < 3; i++) { x.moveTo(X + W * i / 3, Y); x.lineTo(X + W * i / 3, Y + H); x.moveTo(X, Y + H * i / 3); x.lineTo(X + W, Y + H * i / 3); } x.stroke(); x.strokeStyle = '#ebe5d6'; x.lineWidth = 1.5; x.strokeRect(X, Y, W, H); x.lineWidth = 4; const n = Math.min(22, W / 3, H / 3); x.beginPath(); for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const p = X + W * i, s = Y + H * j, d = i ? -1 : 1, e = j ? -1 : 1; x.moveTo(p + n * d, s); x.lineTo(p, s); x.lineTo(p, s + n * e); } x.stroke(); },
    down(x, y) { const g = 34 / sc, l = Math.abs(x - c.x) < g, r = Math.abs(x - c.x - c.w) < g, T0 = Math.abs(y - c.y) < g, b = Math.abs(y - c.y - c.h) < g, iy = y > c.y - g && y < c.y + c.h + g, ix = x > c.x - g && x < c.x + c.w + g; drag = { x, y, c: { ...c }, l: l && iy, r: r && iy && !(l && x < c.x + c.w / 2), t: T0 && ix, b: b && ix && !(T0 && y < c.y + c.h / 2) }; if (drag.r && drag.l) drag.l = false; if (drag.b && drag.t) drag.t = false; },
    move(x, y) { if (!drag) return; const [w, h] = od(), o = drag.c, dx = x - drag.x, dy = y - drag.y, m = Math.max(24, Math.min(w, h) * .06), r = rat(); let X = o.x, Y = o.y, X1 = o.x + o.w, Y1 = o.y + o.h;
      if (!(drag.l || drag.r || drag.t || drag.b)) { X = clamp(o.x + dx, 0, w - o.w); Y = clamp(o.y + dy, 0, h - o.h); c = { x: X, y: Y, w: o.w, h: o.h }; draw(); return; }
      if (drag.l) X = clamp(o.x + dx, 0, X1 - m); if (drag.r) X1 = clamp(X1 + dx, X + m, w); if (drag.t) Y = clamp(o.y + dy, 0, Y1 - m); if (drag.b) Y1 = clamp(Y1 + dy, Y + m, h);
      if (r) { let W = X1 - X, H = Y1 - Y; if (drag.l || drag.r) H = W / r; else W = H * r; const mw = drag.l ? X1 : w - X, mh = drag.t ? Y1 : h - Y, k = Math.min(1, mw / W, mh / H); W *= k; H *= k; if (drag.l) X = X1 - W; if (drag.t) Y = Y1 - H; X1 = X + W; Y1 = Y + H; }
      c = { x: X, y: Y, w: X1 - X, h: Y1 - Y }; draw(); }, up() { drag = null; }, cancel() { if (drag) c = drag.c; drag = null; },
    apply() { const [w, h] = od(); if (!q && fh > 0 && fv > 0 && !a && c.w > w - 1 && c.h > h - 1) return null; const f = orient(cur, w, h), o = mk(c.w, c.h); o.getContext('2d').drawImage(f, -R(c.x), -R(c.y)); free(f); return o; }, end() { free(pv); } };
};

/* text */
const FONTS = { sans: '600 {s}px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif', serif: '600 {s}px Georgia,"Songti SC","SimSun","Noto Serif SC",serif', hand: 'italic 500 {s}px "Snell Roundhand","Segoe Script","Dancing Script","Kaiti SC",KaiTi,STKaiti,cursive', mono: '500 {s}px ui-monospace,Menlo,Consolas,"PingFang SC",monospace' };
TOOLS.text = () => {
  const W = cur.width, H = cur.height, COL = ['#ffffff', '#16181d', '#ebe5d6', '#e5484d', '#f2a33a', '#f4d94e', '#4aa96c', '#3f8fd8', '#7f63c9', '#ee86ad']; let it = [], s = null, g = null;
  const add = () => { s = { t: t('newText'), x: W / 2, y: H * (.5 + (it.length % 4) * .12), z: Math.min(W, H) * .12, a: 0, c: '#ffffff', f: 'sans', shadow: true, outline: false, plate: false }; it.push(s); draw(); }; add();
  const lines = o => (o.t || ' ').split('\n'); const size = o => { vx.save(); vx.font = FONTS[o.f].replace('{s}', o.z); const w = Math.max(...lines(o).map(l => vx.measureText(l).width), o.z * .4); vx.restore(); return [w, lines(o).length * o.z * 1.22]; };
  const loc = (o, x, y) => { const a = -o.a, dx = x - o.x, dy = y - o.y; return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)]; };
  function put(x, o) { const [w, h] = size(o), ls = lines(o), light = parseInt(o.c.slice(1, 3), 16) * .3 + parseInt(o.c.slice(3, 5), 16) * .59 + parseInt(o.c.slice(5, 7), 16) * .11 > 128; x.save(); x.translate(o.x, o.y); x.rotate(o.a); x.font = FONTS[o.f].replace('{s}', o.z); x.textAlign = 'center'; x.textBaseline = 'middle';
    if (o.plate) { x.fillStyle = light ? '#16181dd0' : '#ffffffe0'; const p = o.z * .28; x.beginPath(); x.roundRect ? x.roundRect(-w / 2 - p, -h / 2 - p * .5, w + 2 * p, h + p, o.z * .22) : x.rect(-w / 2 - p, -h / 2 - p * .5, w + 2 * p, h + p); x.fill(); }
    ls.forEach((l, i) => { const y = (i - (ls.length - 1) / 2) * o.z * 1.22; if (o.outline) { x.lineJoin = 'round'; x.lineWidth = o.z * .14; x.strokeStyle = light ? '#16181d' : '#ffffff'; x.strokeText(l, 0, y); } if (o.shadow && !o.plate) { x.shadowColor = light ? '#000a' : '#fffa'; x.shadowBlur = o.z * .12 * (x === vx ? sc * dpr : 1); x.shadowOffsetY = o.z * .03 * (x === vx ? sc * dpr : 1); } x.fillStyle = o.c; x.fillText(l, 0, y); x.shadowColor = 'transparent'; }); x.restore(); }
  return { tip: t('textTip'), over(x) { x.save(); x.beginPath(); x.rect(ox, oy, W * sc, H * sc); x.clip(); x.translate(ox, oy); x.scale(sc, sc); it.forEach(o => put(x, o)); x.restore(); if (s) { const [w, h] = size(s); x.translate(ox + s.x * sc, oy + s.y * sc); x.rotate(s.a); const a = w * sc / 2 + 12, b = h * sc / 2 + 8; x.strokeStyle = '#ebe5d6'; x.lineWidth = 1.5; x.setLineDash([5, 4]); x.strokeRect(-a, -b, 2 * a, 2 * b); x.setLineDash([]); x.beginPath(); x.arc(a, b, 11, 0, 7); x.fillStyle = '#ebe5d6'; x.fill(); x.beginPath(); x.arc(a, b, 4, 0, 7); x.fillStyle = '#16181d'; x.fill(); } },
    ui() { if (!s) return [row(chip(t('addText'), false, () => { add(); panel(); }))]; const a = el('textarea'); a.id = 'txt'; a.value = s.t === T.en.newText || s.t === T.zh.newText ? '' : s.t; a.placeholder = t('textPh'); a.oninput = () => { s.t = a.value || t('newText'); draw(); };
      const cp = el('input'); cp.type = 'color'; cp.value = s.c; cp.style.cssText = 'width:44px;height:36px;border:0;background:none;padding:0'; cp.oninput = () => { s.c = cp.value; draw(); };
      return [a, ...fontUI(s.f, f => { s.f = f; fontReady(f, s.t).then(draw); panel(); draw(); }), row(...COL.map(c => { const b = el('button', 'sw' + (c === s.c ? ' on' : '')); b.style.background = c; b.setAttribute('aria-label', c); b.onclick = () => { s.c = c; panel(); draw(); }; return b; }), cp), row(chip(t('addText'), false, () => { add(); panel(); }), chip(t('delText'), false, () => { it = it.filter(o => o !== s); s = it[it.length - 1] || null; panel(); draw(); }), ...['shadow', 'outline', 'plate'].map(k => chip(t(k), s[k], () => { s[k] = !s[k]; panel(); draw(); }))), slider(t('tsize'), 2, 60, R(s.z / Math.min(W, H) * 100), v => { s.z = v / 100 * Math.min(W, H); draw(); }), slider(t('turn'), -180, 180, R(s.a * 57.2958), v => { s.a = v / 57.2958; draw(); })]; },
    down(x, y) { if (s) { const [w, h] = size(s), p = loc(s, x, y), a = w / 2 + 12 / sc, b = h / 2 + 8 / sc; if (Math.hypot(p[0] - a, p[1] - b) < 30 / sc) { g = { k: 'z', d: Math.hypot(x - s.x, y - s.y), an: Math.atan2(y - s.y, x - s.x), z: s.z, a: s.a }; return; } }
      const hit = [...it].reverse().find(o => { const [w, h] = size(o), p = loc(o, x, y); return Math.abs(p[0]) < w / 2 + 16 / sc && Math.abs(p[1]) < h / 2 + 12 / sc; }); if (hit) { if (hit !== s) { s = hit; panel(); } g = { k: 'm', x: x - s.x, y: y - s.y }; draw(); } else g = null; },
    move(x, y) { if (!g || !s) return; if (g.k === 'm') { s.x = clamp(x - g.x, 0, W); s.y = clamp(y - g.y, 0, H); } else { s.z = clamp(g.z * Math.hypot(x - s.x, y - s.y) / (g.d || 1), Math.min(W, H) * .02, Math.min(W, H)); s.a = g.a + Math.atan2(y - s.y, x - s.x) - g.an; if (Math.abs(Math.sin(s.a * 2)) < .06) s.a = R(s.a / (Math.PI / 2)) * Math.PI / 2; } draw(); },
    up() { if (g && g.k === 'z') panel(); g = null; }, cancel() { g = null; }, apply() { const l = it.filter(o => o.t.trim() && o.t !== t('newText')); if (!l.length) return null; const c = copy(cur), x = c.getContext('2d'); l.forEach(o => put(x, o)); return c; } };
};

/* frames */
TOOLS.frame = () => {
  let k = 'white', w = 30, r = 'keep', pv = null, d = [cur.width, cur.height]; const RT = { keep: 0, '1:1': 1, '4:5': .8, '9:16': 9 / 16, '16:9': 16 / 9 };
  function build(src, f) { // f: output pixels per full-size pixel
    const W = src.width, H = src.height, m = Math.min(W, H), b = k === 'round' || k === 'inset' ? 0 : m * w / 100 * .25; let l = b, tp = b, bt = b; if (k === 'none') l = tp = bt = 0; if (k === 'polaroid') { l = tp = Math.max(b * .7, m * .02); bt = tp + m * .15; } if (k === 'film') { l = b * .35; tp = bt = m * .07 + b * .5; }
    let ow = W + 2 * l, oh = H + tp + bt; const q = RT[r]; if (q) { if (ow / oh > q) { const n = ow / q; tp += (n - oh) / 2; oh = n; } else { const n = oh * q; l += (n - ow) / 2; ow = n; } }
    const z = Math.min(1, 8000 * f / Math.max(ow, oh), Math.sqrt(MAXPX * 1.5) * f / Math.sqrt(ow * oh)), c = mk(ow * z, oh * z), x = c.getContext('2d'); x.scale(z, z); x.imageSmoothingQuality = 'high';
    if (k === 'blur') { const s = mk(48, 48 * oh / ow), y = s.getContext('2d'), e = Math.max(s.width / W, s.height / H) * 1.08; y.drawImage(src, (s.width - W * e) / 2, (s.height - H * e) / 2, W * e, H * e); let p = s; for (let i = 0; i < 4; i++) { const n = mk(p.width * 2, p.height * 2), X = n.getContext('2d'); X.imageSmoothingQuality = 'high'; X.globalAlpha = 1; X.drawImage(p, 0, 0, n.width, n.height); X.globalAlpha = .5; for (const [i2, j] of [[2, 0], [0, 2], [-2, 0], [0, -2]]) X.drawImage(p, i2, j, n.width, n.height); p = n; } x.drawImage(p, 0, 0, ow, oh); x.fillStyle = '#0003'; x.fillRect(0, 0, ow, oh); x.shadowColor = '#0008'; x.shadowBlur = m * .04 * z; }
    else { x.fillStyle = k === 'black' || k === 'film' ? '#0d0d0f' : k === 'polaroid' ? '#f8f6f0' : '#ffffff'; x.fillRect(0, 0, ow, oh); }
    if (k === 'round') { x.beginPath(); x.save(); const e = m * w / 100 * .5; x.roundRect ? x.roundRect(l, tp, W, H, e) : x.rect(l, tp, W, H); x.clip(); x.drawImage(src, l, tp); x.restore(); } else x.drawImage(src, l, tp); x.shadowColor = 'transparent';
    if (k === 'inset') { const e = m * .045; x.strokeStyle = '#fff'; x.lineWidth = Math.max(1, m * w / 100 * .03); x.strokeRect(l + e, tp + e, W - 2 * e, H - 2 * e); }
    if (k === 'film') { x.fillStyle = '#e9e6dd'; const h = m * .032, s = m * .062, y1 = tp - m * .052, y2 = tp + H + m * .02, n = Math.floor(ow / s); for (let i = 0; i < n; i++) for (const y of [y1, y2]) { x.beginPath(); const X = (ow - n * s) / 2 + i * s + s * .2; x.roundRect ? x.roundRect(X, y, s * .6, h, h * .2) : x.rect(X, y, s * .6, h); x.fill(); } }
    d = [ow / f, oh / f]; return c; }
  const redo = () => { free(pv); pv = build(pxy, pxy.width / cur.width); fit(); }; redo();
  return { dim: () => d, src: () => pv, ui: () => [row(...['none', 'white', 'black', 'polaroid', 'blur', 'film', 'round', 'inset'].map(n => chip(t(n), n === k, () => { k = n; redo(); panel(); }))), row(...Object.keys(RT).map(n => chip(n === 'keep' ? t('keep') : n, n === r, () => { r = n; redo(); panel(); }))), k === 'none' ? null : slider(t('width'), 0, 100, w, v => { w = v; redo(); })], apply: () => k === 'none' && r === 'keep' ? null : build(cur, 1), end() { free(pv); } };
};

/* AI erase */
let W = null, jobs = 0, aiStage = null, ready = store.get('ai') === '1';
function infer(S, rgba, mask, note) {
  return new Promise((ok, no) => {
    if (!W) W = new Worker('worker.js'); const id = ++jobs;
    W.onerror = e => { W.terminate(); W = null; no(new Error(aiStage === 'load' ? 'download' : 'crash')); };
    W.onmessage = e => { const m = e.data; if (m.t === 'load') { aiStage = 'load'; note('load', m.p); } else if (m.t === 'start') { aiStage = 'start'; note('start'); } else if (m.t === 'run') { aiStage = 'run'; note('run'); } else if (m.id !== id) return; else if (m.t === 'done') ok(m.out); else { W.terminate(); W = null; no(new Error(m.m)); } };
    W.postMessage({ id, S, rgba, mask }, [rgba.buffer, mask.buffer]);
  });
}
function regions(m, w, h) { // boxes around separate marks, near ones joined
  const seen = new Uint8Array(w * h), out = [], q = new Int32Array(w * h); for (let s = 0; s < w * h; s++) { if (!m[s] || seen[s]) continue; let a = 0, b = 0, x0 = w, y0 = h, x1 = 0, y1 = 0; q[b++] = s; seen[s] = 1; while (a < b) { const p = q[a++], x = p % w, y = (p / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (const n of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (n >= 0 && n < w * h && m[n] && !seen[n]) { seen[n] = 1; q[b++] = n; } } out.push([x0, y0, x1 + 1, y1 + 1]); }
  const gap = Math.max(w, h) * .04; for (let again = true; again;) { again = false; for (let i = 0; i < out.length && !again; i++) for (let j = i + 1; j < out.length; j++) { const A = out[i], B = out[j]; if (out.length > 6 || A[0] - gap < B[2] && B[0] - gap < A[2] && A[1] - gap < B[3] && B[1] - gap < A[3]) { out[i] = [Math.min(A[0], B[0]), Math.min(A[1], B[1]), Math.max(A[2], B[2]), Math.max(A[3], B[3])]; out.splice(j, 1); again = true; break; } } } return out;
}
/* fills one box of the photo; the drawn-in result only replaces marked pixels */
async function fillBox(work, grown, [cx, cy, cw, ch], S, edge, sub, post) {
  const W0 = work.width, ms = grown.width / W0, k = S / Math.max(cw, ch), iw = R(cw * k), ih = R(ch * k), a = mk(S, S), ax = a.getContext('2d', { willReadFrequently: true }); ax.imageSmoothingQuality = 'high';
  if (k < .5) { const mid = mk(cw * k * 2, ch * k * 2), q = mid.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(work, cx, cy, cw, ch, 0, 0, mid.width, mid.height); ax.drawImage(mid, 0, 0, iw, ih); free(mid); } else ax.drawImage(work, cx, cy, cw, ch, 0, 0, iw, ih);
  if (iw < S) { ax.save(); ax.translate(2 * iw, 0); ax.scale(-1, 1); ax.drawImage(a, 0, 0, iw, S, 0, 0, iw, S); ax.restore(); for (let u = 2 * iw; u < S; u += 2 * iw) ax.drawImage(a, 0, 0, 2 * iw, S, u, 0, 2 * iw, S); } if (ih < S) { ax.save(); ax.translate(0, 2 * ih); ax.scale(1, -1); ax.drawImage(a, 0, 0, S, ih, 0, 0, S, ih); ax.restore(); for (let u = 2 * ih; u < S; u += 2 * ih) ax.drawImage(a, 0, 0, S, 2 * ih, 0, u, S, 2 * ih); } // mirror into unused space
  const mc = mk(S, S), mx = mc.getContext('2d', { willReadFrequently: true }); mx.drawImage(grown, cx * ms, cy * ms, cw * ms, ch * ms, 0, 0, iw, ih); const md = mx.getImageData(0, 0, S, S).data, mb = new Uint8Array(S * S); let any = 0; for (let j = 0; j < mb.length; j++) if (md[j * 4 + 3] > 20) any = mb[j] = 1; if (!any) { free(a); free(mc); return; }
  const out = await infer(S, ax.getImageData(0, 0, S, S).data, mb, (s, p) => busy(s === 'load' ? t('dling') : s === 'start' ? t('starting') : t('running'), sub, s === 'load' ? p : null));
  ready = true; store.set('ai', '1'); let oc = mk(S, S); oc.getContext('2d').putImageData(new ImageData(out, S, S), 0, 0); if (post) { const c = copyBox(oc, iw, ih); free(oc); oc = await post(c); } else { const c = copyBox(oc, iw, ih); free(oc); oc = c; }
  const lay = mk(cw, ch), lx = lay.getContext('2d'); lx.imageSmoothingQuality = 'high'; lx.drawImage(oc, 0, 0, cw, ch); lx.globalCompositeOperation = 'destination-in'; const fz = ms * (.06 + (edge / 100) ** 2 * .5), soft = mk(Math.max(6, cw * fz), Math.max(6, ch * fz)); soft.getContext('2d').drawImage(grown, cx * ms, cy * ms, cw * ms, ch * ms, 0, 0, soft.width, soft.height); lx.drawImage(soft, 0, 0, cw, ch);
  work.getContext('2d').drawImage(lay, cx, cy); [a, mc, oc, lay, soft].forEach(free);
}
const copyBox = (c, w, h) => { const o = mk(w, h); o.getContext('2d').drawImage(c, 0, 0); return o; };
async function aiFill(work, M, m, boxes, S, edge) { // M: mark canvas, m: the same as 0/1, boxes in mark pixels
  const w = M.width, h = M.height, W0 = work.width, H0 = work.height, ms = w / W0, grown = mk(w, h), gx = grown.getContext('2d'), e = Math.max(2, w * .0035); for (let i = 0; i < 12; i++) gx.drawImage(M, Math.cos(i / 12 * 6.283) * e, Math.sin(i / 12 * 6.283) * e); gx.drawImage(M, 0, 0); // widen the mark a little so no edge is left
  busy(t('starting'), t('slow')); for (let i = 0; i < boxes.length; i++) { const b = boxes[i].map(v => v / ms), bw = b[2] - b[0], bh = b[3] - b[1], side = Math.min(Math.max(bw, bh) * 2 + 40, Math.max(W0, H0)), need = Math.max(side, S * .75), cw = Math.min(need, W0), ch = Math.min(need, H0), cx = clamp((b[0] + b[2] - cw) / 2, 0, W0 - cw), cy = clamp((b[1] + b[3] - ch) / 2, 0, H0 - ch); await fillBox(work, grown, [cx, cy, cw, ch], S, edge, boxes.length > 1 ? t('part', { a: i + 1, b: boxes.length }) : t('slow')); } free(grown);
}
const aiError = async (k, e) => { console.error(e); const net = /download|fetch|network|Load failed|importScripts/i.test(e.message); idle(); lock = false; await ask(t(k), t(net ? 'errDl' : 'errRun'), [['k', t('close')]]); };
const askFill = async () => ready || await ask(t('dlT'), t('dlP'), [['y', t('dl'), 'pri'], ['n', t('cancel')]]) === 'y';
TOOLS.erase = () => {
  let work = copy(cur), pv = small(work), mode = store.get('emode') || 'paint', r = clamp(+store.get('er') || 40, 5, 100), ops = [], live = null, undoB = [], edge = clamp(+store.get('edge') || 70, 0, 100), qk = store.get('q') || (MOBILE ? 'std' : 'high'); const W0 = cur.width, H0 = cur.height, ms = pxy.width / W0, M = mk(pxy.width, pxy.height), X = M.getContext('2d', { willReadFrequently: true });
  const rad = () => r / 100 * Math.min(W0, H0) * .16 + 2;
  function stroke(x, o) { x.save(); x.scale(ms, ms); x.globalCompositeOperation = o.m === 'rub' ? 'destination-out' : 'source-over'; x.fillStyle = x.strokeStyle = '#e8505b'; x.lineCap = x.lineJoin = 'round'; x.lineWidth = o.r * 2; x.beginPath(); o.p.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); if (o.m === 'lasso') { x.closePath(); x.fill(); } else { if (o.p.length === 1) x.lineTo(o.p[0][0] + .1, o.p[0][1]); x.stroke(); } x.restore(); }
  const redo = () => { X.clearRect(0, 0, M.width, M.height); ops.forEach(o => stroke(X, o)); if (live && live.m !== 'lasso') stroke(X, live); draw(); };
  async function run() {
    const w = M.width, h = M.height, d = X.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h); let n = 0; for (let i = 0; i < m.length; i++) if (d[i * 4 + 3] > 90) { m[i] = 1; n++; } if (!n) { toast(t('nothing')); return; }
    if (!ready) { if (await ask(t('dlT'), t('dlP'), [['y', t('dl'), 'pri'], ['n', t('cancel')]]) !== 'y') return; }
    lock = true; const back = copy(work); let ok = false;
    try {
      await aiFill(work, M, m, regions(m, w, h), { fast: 256, std: 384, high: 512 }[qk], edge);
      ok = true; undoB.push({ img: await toBlob(back), ops }); if (undoB.length > 8) undoB.shift(); ops = []; free(pv); pv = small(work); redo();
    } catch (e) { console.error(e); work.getContext('2d').drawImage(back, 0, 0); const net = /download|fetch|network|Load failed|importScripts/i.test(e.message); idle(); lock = false; await ask(t('erase'), t(net ? 'errDl' : 'errRun'), [['k', t('close')]]); }
    free(back); idle(); lock = false; bar(); draw(); if (ok) toast(t('filled'));
  }
  async function putBack(o) { lock = true; try { const b = await toBlob(work), m = mk(M.width, M.height); stroke(m.getContext('2d'), { ...o, m: 'paint' }); const l = mk(W0, H0), y = l.getContext('2d'); y.drawImage(m, 0, 0, W0, H0); y.globalCompositeOperation = 'source-in'; y.drawImage(cur, 0, 0); work.getContext('2d').drawImage(l, 0, 0); free(l); free(m); undoB.push({ img: b, ops }); if (undoB.length > 8) undoB.shift(); free(pv); pv = small(work); } catch (e) {} lock = false; bar(); draw(); }
  const setMode = k => { if (k === 'back' && !undoB.length) { toast(t('backNone')); return; } mode = k; if (k !== 'rub' && k !== 'back') store.set('emode', k); tip(t(k === 'lasso' ? 'lassoTip' : k === 'rub' ? 'rub' : k === 'back' ? 'backTip' : 'eraseTip')); x.brush = k === 'lasso' ? null : rad; ring = null; panel(); };
  const x = { hd: 300, tip: t(mode === 'lasso' ? 'lassoTip' : 'eraseTip'), src: () => sc * dpr * W0 > pv.width * 1.15 ? work : pv, brush: mode === 'lasso' ? null : rad,
    ui() { const b = el('button', 'pri big', t('go')); b.id = 'go'; b.onclick = run; return [row(chip(t('paint'), mode === 'paint', () => setMode('paint'), 'paint'), chip(t('lasso'), mode === 'lasso', () => setMode('lasso'), 'lasso'), chip(t('rub'), mode === 'rub', () => setMode('rub'), 'rub'), chip(t('back_'), mode === 'back', () => setMode('back'), 'back_'), chip(t('clear'), false, () => { ops = []; redo(); bar(); }), chip(t('resetE'), false, () => { work.getContext('2d').drawImage(cur, 0, 0); ops = []; undoB = []; if (mode === 'back') setMode('paint'); free(pv); pv = small(work); redo(); bar(); }, 'reset')), b, mode === 'lasso' ? null : slider(t('size'), 5, 100, r, v => { r = v; store.set('er', v); ring = { x: vw / 2, y: vh / 2, r: rad() * sc }; draw(); }), slider(t('hard'), 0, 100, edge, v => { edge = v; store.set('edge', v); }), row(el('span', 'hint', t('quality')), ...['fast', 'std', 'high'].map(k => chip(t(k), k === qk, () => { qk = k; store.set('q', k); panel(); })))]; },
    over(v) { v.globalAlpha = .55; v.drawImage(M, ox, oy, W0 * sc, H0 * sc); v.globalAlpha = 1; if (live && live.m === 'lasso') { v.beginPath(); live.p.forEach((p, i) => i ? v.lineTo(ox + p[0] * sc, oy + p[1] * sc) : v.moveTo(ox + p[0] * sc, oy + p[1] * sc)); v.lineWidth = 2.5; v.strokeStyle = '#fff'; v.stroke(); v.fillStyle = '#e8505b55'; v.fill(); } },
    down(a, b) { live = { m: mode, r: rad(), p: [[a, b]] }; redo(); }, move(a, b) { if (!live) return; live.p.push([a, b]); redo(); }, up() { if (live && live.m === 'back') { const o = live; live = null; redo(); putBack(o); return; } if (live && (live.m !== 'lasso' || live.p.length > 3)) ops.push(live); live = null; redo(); }, cancel() { live = null; redo(); },
    canUndo: () => ops.length + undoB.length > 0, async undo() { if (ops.length) { ops.pop(); redo(); bar(); return; } const u = undoB.pop(); if (!u) return; lock = true; const im = await createImageBitmap(u.img); work.getContext('2d').drawImage(im, 0, 0); im.close(); ops = u.ops; free(pv); pv = small(work); lock = false; redo(); bar(); },
    apply: () => undoB.length ? copy(work) : null, end() { free(work); free(pv); free(M); undoB = []; if (W && MOBILE) { W.terminate(); W = null; } } };
  return x;
};

/* ---------- save ---------- */
Object.assign(T.en, { svDone: 'Done', svBack: 'Back to this photo', svBackN: 'Back to these photos', svNew: 'Edit another photo', svClose: 'Close', svBye: 'You can close this page now.', svSwipe: 'Swipe up from the bottom to close the app.', nShare: 'Share' });
Object.assign(T.zh, { svDone: '完成', svBack: '返回当前照片', svBackN: '返回这些照片', svNew: '编辑另一张', svClose: '关闭', svBye: '现在可以关闭这个页面了。', svSwipe: '从屏幕底部向上滑，即可关闭应用。', nShare: '分享' });
Object.assign(ICON, { svBack: '<path d="M9 7L4 12l5 5M4.500 12H15a5 5 0 0 1 5 5v1"/>', svNew: '<rect x="3" y="5" width="18" height="14" rx="2.500"/><circle cx="8.500" cy="10" r="1.500"/><path d="M4 17l5-4 3.500 2.500L16 12l5 4.500"/>', svClose: '<path d="M6 6l12 12M18 6L6 18"/>' });
async function afterSave(title, many) { // three ways to go on after a photo is saved
  $('toast').hidden = true; const k = await ask(t(title), null, [['b', t(many ? 'svBackN' : 'svBack'), 'pri'], ['o', t('svNew')], ['x', t('svClose')]], d => queueMicrotask(() => { const b = d.querySelectorAll('.btns button'); ['svBack', 'svNew', 'svClose'].forEach((n, i) => { b[i].classList.add('icb'); b[i].prepend(icon(n)); }); b[0].focus(); }));
  if (k === 'o') { quick = null; if (window.LSApp && LSApp.pick) LSApp.pick(); else $('fi').click(); } if (k === 'x') closeApp();
}
function leaveTool() { if (tool) { tool.end && tool.end(); tool = null; ring = loupe = null; tip(null); } }
async function closeApp() { const j = hist[hi] && hist[hi].job; try { await j; } catch (e) {} if (window.LSApp) { await wait(150); LSApp.call('exit').catch(() => {}); return; } window.close(); await wait(400); leaveTool(); $('panel').hidden = true; goHome(); toast(t(solo ? 'svSwipe' : 'svBye')); } // a web page may not always close itself
async function save() {
  let f = store.get('fmt') || 'jpg'; const can = MOBILE && navigator.canShare, cd = await capDownloads;
  const k = await ask(t('saveT'), null, [['s', t(can && !cd ? 'shareBtn' : 'saveBtn'), 'pri'], ...(cd && cd.share ? [['h', t('nShare')]] : []), ['n', t('cancel')]], d => { const w = el('div', 'row'); const go = () => { w.textContent = ''; for (const m of ['jpg', 'png']) w.append(chip(t(m), m === f, () => { f = m; store.set('fmt', m); go(); })); }; go(); w.style.cssText = 'flex-wrap:wrap;margin:0 0 4px;padding:0'; d.append(w, el('p', 'hint', cur.width + ' × ' + cur.height)); if (can && !cd && /iP(hone|ad|od)|Mac/.test(navigator.userAgent)) d.append(el('p', 'hint', t('shareHint'))); });
  if (k !== 's' && k !== 'h') return; const type = f === 'png' ? 'image/png' : 'image/jpeg', fn = name.replace(/[^\p{L}\p{N} ._-]/gu, '') + '-light-shade.' + f;
  try {
    const enc = toBlob(cur, type, .94);
    if (k === 'h') { await cd.share({ filename: fn, data: await enc }); return; }
    if (cd) { await cd.save({ filename: fn, data: await enc }); afterSave('saved'); return; }
    if (!can && window.showSaveFilePicker) { let h; try { h = await showSaveFilePicker({ suggestedName: fn, types: [{ accept: { [type]: ['.' + f] } }] }); } catch (e) { if (e.name === 'AbortError') return; } if (h) { const w = await h.createWritable(); await w.write(await enc); await w.close(); afterSave('saved'); return; } }
    const b = await enc;
    if (can) { const file = new File([b], fn, { type }); if (navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); afterSave('svDone'); return; } catch (e) { if (e.name === 'AbortError') return; } } }
    const a = el('a'); a.href = URL.createObjectURL(b); a.download = fn; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); afterSave('saved');
  } catch (e) { console.error(e); toast(t('saveFail')); }
}
const inFrame = window.claude && claude.use; const capDownloads = inFrame ? Promise.race([claude.use('downloads').catch(() => null), wait(6000).then(() => null)]) : Promise.resolve(null);

/* ---------- wiring ---------- */
const MAIN = [['crop'], ['edit'], ['erase'], ['sky'], ['fix'], ['partial'], ['portrait'], ['cutout'], ['creative'], ['text'], ['frame'], ['idphoto'], ['collage'], ['poster'], ['splitUp']];
const SUBS = { partial: [['erase', 'remove', 'removeT'], ['blur', 'blur', 'blurT'], ['grad', 'grad', 'gradT'], ['brush', 'brush', 'brushT']], portrait: [['face'], ['beauty'], ['touch'], ['heal'], ['shape'], ['flash']], creative: [['art'], ['doodle'], ['fringe'], ['planet']], fix: [['enhance'], ['restoreP'], ['extend'], ['concert']] };
function menu() { const l = sub ? [['backM'], ...SUBS[sub]] : MAIN; $('tools').textContent = ''; $('tools').className = sub ? 'sub' : ''; for (const [k, ic, lb] of l) { const b = el('button', k === 'backM' ? 'bk' : ''); b.dataset.k = k; b.append(icon(ic || k), t(lb || k)); b.onclick = () => { if (k === 'backM' || SUBS[k]) { sub = k === 'backM' ? null : k; menu(); } else if (k === 'collage') menuCollage(); else openTool(k); }; $('tools').append(b); } $('tools').scrollLeft = 0; }
let quick = null; const QUICK = [['homeErase', 'erase', 'erase'], ['homePre', 'filter', 'edit', 'presets'], ['homePort', 'portrait', '>portrait'], ['homeCrea', 'creative', '>creative'], ['homeColl', 'collage', '*collage'], ['homePost', 'poster', '*poster'], ['homeBatch', 'batch', '*batch'], ['homeSplit', 'splitUp', 'splitUp'], ['homeCut', 'cutout', 'cutout'], ['homeId', 'idphoto', 'idphoto'], ['homeFlash', 'flash', 'flash'], ['homeOver', 'lux', 'edit', 'overlay'], ['homeSky', 'sky', 'sky'], ['homeEnh', 'enhance', 'enhance'], ['homeRes', 'restoreP', 'restoreP'], ['homeExt', 'extend', 'extend']];
function homeCards() { const q = $('quick'); q.textContent = ''; for (const [n, ic, k, tb] of QUICK) { const b = el('button'); b.append(icon(ic), el('span', '', t(n))); b.onclick = () => { if (k[0] === '*') { startMany(k.slice(1)); return; } quick = [k, tb]; $('fi').click(); }; q.append(b); } }
function langUI(box) { box.textContent = ''; for (const [k, n] of [['en', 'English'], ['zh', '中文']]) { const b = el('button', k === L ? 'on' : '', n); b.lang = k; b.setAttribute('aria-pressed', k === L); b.onclick = () => setLang(k); box.append(b); } }
function setLang(k) { if (k === L || lock) return; const h = $('help').open; L = k; store.set('lang', L); words(); if (tool) openPanel(); if (h) { $('help').close(); help(); } }
function words() {
  document.documentElement.lang = L === 'zh' ? 'zh-CN' : 'en'; document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t)); langUI($('langs')); document.title = L === 'zh' ? '光影' : 'Light & Shade'; $('mf').href = L === 'zh' ? 'manifest-zh.webmanifest' : 'manifest.webmanifest'; $('at').content = document.title; $('kofi').hidden = L === 'zh'; $('wx').hidden = L !== 'zh';
  $('rubb').setAttribute('aria-label', t('eraser')); $('rubb').title = t('eraser'); for (const k of ['back', 'undo', 'redo', 'cmp', 'no', 'ok']) { $(k).setAttribute('aria-label', t(k)); $(k).title = t(k); } $('eh').setAttribute('aria-label', t('help')); $('eh').title = t('help');
  menu(); homeCards();
}
function help() { const d = $('help'); d.textContent = ''; d.append(el('h2', '', t('help'))); { const s = el('div', 'langs'); langUI(s); d.append(s); } for (const [h, l] of HELP[L]) { const q = el('dl'); for (const [a, b] of l) { const g = el('div'); g.append(el('dt', '', a), el('dd', '', b)); q.append(g); } d.append(el('h3', '', h), q); } const b = el('div', 'btns'), c = el('button', 'sec', t('close')); c.onclick = () => d.close(); b.append(c); d.append(b); d.showModal(); d.scrollTop = 0; }
$('hb').onclick = $('eh').onclick = help; $('wx').onclick = () => $('tipd').showModal();
$('cb').onclick = async () => { const m = 'ycappstudio@gmail.com', k = await ask(t('contact'), t('contactP'), [['m', t('mailBtn'), 'pri'], ['c', t('copy')], ['n', t('close')]], d => { const p = el('p', '', m); p.id = 'mail'; d.append(p); }); if (k === 'm') location.href = 'mailto:' + m + '?subject=Light%20%26%20Shade'; if (k === 'c') try { await navigator.clipboard.writeText(m); toast(t('copied')); } catch (e) { toast(m); } };
$('open').onclick = () => { quick = null; $('fi').click(); }; $('cam').onclick = () => { quick = null; $('fc').click(); }; for (const i of ['fi', 'fc']) $(i).onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) load(f, f.name); };
$('sample').onclick = async () => { quick = null; try { load(await (await fetch('assets/sample.jpg')).blob(), 'sample'); } catch (e) { toast(t('bad')); } };
$('resume').onclick = async () => { const s = await readLast(); if (s) load(s.b, s.name); }; const chk = async () => { $('resume').hidden = !(await readLast()); }; chk();
$('back').onclick = async () => { if (lock) return; if (tool && (tool.back || tool.fresh)) { closeTool(false); return; } if (hist.length > 1 || tool) { if (await ask(t('leaveT'), t('leaveP'), [['y', t('leave'), 'pri'], ['n', t('cancel')]]) !== 'y') return; } if (tool) { tool.end && tool.end(); tool = null; } const j = hist[hi] && hist[hi].job; $('ed').hidden = true; $('home').hidden = false; chk(); await j; setTimeout(chk, 400); };
$('undo').onclick = () => step(-1); $('redo').onclick = () => step(1); $('save').onclick = save; $('no').onclick = () => closeTool(false); $('ok').onclick = () => closeTool(true);
{ const C = $('cmp'); let ht = 0; const start = () => { clearTimeout(ht); ht = setTimeout(() => { ht = 0; cmp = true; draw(); }, 230); }, stop = tap => { if (ht) { clearTimeout(ht); ht = 0; if (tap) { splitOn = !splitOn; splitX = .5; C.classList.toggle('act', splitOn); } } cmp = false; draw(); };
C.onpointerdown = e => { start(); try { C.setPointerCapture(e.pointerId); } catch (x) {} }; C.onpointerup = () => stop(true); C.onpointercancel = () => stop(false); C.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); splitOn = !splitOn; C.classList.toggle('act', splitOn); draw(); } }; C.oncontextmenu = e => e.preventDefault(); }
$('rubb').onclick = () => { if (tool && tool.eraser && !lock) tool.eraser(); };
document.addEventListener('keydown', e => { if ($('ed').hidden || /TEXTAREA|INPUT/.test(e.target.tagName) && e.target.type !== 'range' || document.querySelector('dialog[open]')) return; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); step(e.shiftKey ? 1 : -1); } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (!tool) save(); } else if (e.key === 'Escape' && tool) closeTool(false); else if (e.key === 'Enter' && tool && e.target === document.body) closeTool(true); });
document.addEventListener('dragover', e => { e.preventDefault(); $('home').classList.add('drop'); }); document.addEventListener('dragleave', () => $('home').classList.remove('drop')); document.addEventListener('drop', e => { e.preventDefault(); $('home').classList.remove('drop'); const f = e.dataTransfer.files[0]; if (f && $('ed').hidden) load(f, f.name); });
document.addEventListener('paste', e => { const f = [...(e.clipboardData?.files || [])].find(f => f.type.startsWith('image/')); if (f && $('ed').hidden) load(f, 'photo'); });
const root = document.documentElement.style; const dragger = (h, fn) => { h.onpointerdown = e => { h.setPointerCapture(e.pointerId); h.onpointermove = fn; }; h.onpointerup = h.onpointercancel = () => h.onpointermove = null; };
dragger($('grip'), e => { const r = $('panel').getBoundingClientRect(), v = clamp(r.bottom - e.clientY, 150, innerHeight * .56); root.setProperty('--panel', v + 'px'); if (pKey) store.set(pKey, v); }); dragger($('pz'), e => { const v = clamp(innerWidth - e.clientX - 4, 280, innerWidth * .55); root.setProperty('--side', v + 'px'); store.set('side', v); });
if (+store.get('side')) root.setProperty('--side', store.get('side') + 'px');
const ro = new ResizeObserver(resize); ro.observe($('stage'));

/* install and offline */
let inst = null; const solo = matchMedia('(display-mode:standalone)').matches || navigator.standalone; if (!solo && !inFrame && window.isSecureContext) $('ib').hidden = false;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); inst = e; });
if ('serviceWorker' in navigator && !inFrame && window.isSecureContext) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(async () => { // one quiet reload on the first visit turns on multi-core AI
  await wait(300); let done = '1'; try { done = sessionStorage.getItem('ls_iso'); sessionStorage.setItem('ls_iso', '1'); } catch (e) {} if (!self.crossOriginIsolated && !done && !cur) location.reload(); }).catch(() => {});
