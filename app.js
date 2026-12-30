'use strict';
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q)), app=$('#app'), q=$('#q');
const esc=t=>String(t??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v])), num=n=>n.toLocaleString('en-US');
const halls=['宇宙天体','动物世界','植物王国','真菌与微生物','矿物与地质','古生物','地球与自然','元素与物质'], marks=['orbit','paw','leaf','fungi','gem','fossil','mount','atom'], covers=['PIA15416','cover0','cover1','cover2','cover3','cover4','iss069e003192','cover5'];
const intro=['从太阳系到遥远星系，按类型、星座和天体编号查阅。','从陆地到深海，沿着分类谱系寻找物种。','从苔藓到参天大树，查阅学名与亲缘分类。','观察菌物、微藻、细菌和微小的单细胞生物。','识别矿物的化学组成，查阅岩石、宝石和陨石。','从化石记录出发，回望曾经生活在地球上的生物。','辨认云的形态，查找山脉、河流与海洋的位置。','从元素符号和原子序数开始，了解组成物质的元素。'];
const keys=['home','browse','atlas','compare','saved'], labels=['首页','探索','图谱','对比','收藏'], navIcons=['home','compass','globe','compare','save'];
const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\s_\-·.]/g,'');
const byName=new Map(),ids=new Map(), groups=halls.map(()=>[]), counts=halls.map(()=>new Map());
const kv=(k,d)=>{try{return JSON.parse(localStorage.getItem('omn1.'+k))??d}catch{return d}};
let noticeTimer;
function tip(t,manage){
 const n=$('#notice');n.textContent=t;
 if(manage){
  const btn=document.createElement('button');btn.dataset.fileTo=manage;btn.textContent='选择收藏夹';n.append(btn);
 }
 n.className='live';clearTimeout(noticeTimer);
 noticeTimer=setTimeout(()=>{n.className='';n.replaceChildren()},manage?4800:2200)
}
function save(k,v){try{localStorage.setItem('omn1.'+k,JSON.stringify(v));return true}catch{tip('无法写入浏览器，本次更改仅在当前页面保留');return false}}
function hash(s){let r=2166136261;for(const c of s)r=Math.imul(r^c.codePointAt(0),16777619);return (r>>>0).toString(36)}
const isDeep=r=>!!(r.d||r.note15||r.note16||r.note19||r.feature)&&!r.f.确认状态;
const radius=r=>!r.m&&r.h===0&&parseFloat(r.f.平均半径)>0?Number((parseFloat(r.f.平均半径)/6371.0084).toPrecision(4)):r.c==='系外行星'&&parseFloat(r.f.半径)>0?parseFloat(r.f.半径):0;
const hasPlot=r=>!!(radius(r)||r.xy||r.f['赤纬（J2000）']||r.f.元素符号||r.f.化学式);
const ready=['土星','大熊猫','银杏','毒蝇伞','紫水晶','霸王龙','极光','碳','火星','仙女座星系','地球','哈雷彗星','北极狐','莲','香菇','赤铁矿','三角龙','喜马拉雅山脉','水','人马座 A*','天狼星','蟹状星云','太阳','月球','木星','海王星','石英','西方蜜蜂','绿萝','积雨云','铁','猎豹','银河系','玫瑰','金刚石','三叶虫','青藏高原','氧','比邻星 b','石墨','氢','长江','黑脉金斑蝶','铁线蕨','蓝鲸','火山喷发','积云','太平洋','翠鸟'];
const priority=new Map(ready.map((n,i)=>[n,500-i]));
A.forEach((r,i)=>{
 r.ix=i;r.id=hash([r.h,r.n,r.e].join('~'));ids.set(r.id,r);if(!byName.has(r.n))byName.set(r.n,r);groups[r.h].push(r);
 let m=counts[r.h];m.set(r.c,(m.get(r.c)||0)+1);
 r.rank=priority.get(r.n)||((r.feature?45:isDeep(r)?24:0)+(r.field19?2:r.m?10:0)+(hasPlot(r)?3:0));
});
const order=A.slice().sort((a,b)=>b.rank-a.rank);
const readList=k=>{const data=kv(k,[]);return Array.isArray(data)?data.filter(id=>ids.has(id)):[]};
let fav=readList('fav'),hist=readList('hist'),batch=readList('batch'), view=kv('layout','grid'),state={},route='',previous='',lastHome=0,heroIndex=0,addMode=false;
const link=(r='browse',obj={})=>'#'+r+(Object.keys(obj).length?'?'+new URLSearchParams(Object.entries(obj).filter(([k,v])=>v!==''&&v!=null)):'');
const browse=o=>link('browse',o),detailUrl=r=>'#entry/'+r.id;
function outside(u,t){return `<a class="outside" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}${I('link',15)}</a>`}
function bm(r,cn=''){let a=fav.includes(r.id);return `<button class="bookmark ${cn} ${a?'chosen':''}" data-fav="${r.id}" aria-pressed="${a}" aria-label="${a?'取消收藏':'收藏'}${esc(r.n)}" title="${a?'取消收藏':'收藏'}">${I('save',19)}</button>`}
function button(tag,txt,icon,cls='linebtn'){return `<button class="${cls}" ${tag}>${icon?I(icon,18):''}${txt}</button>`}
function nav(){
 $('#nav').innerHTML=keys.map((k,i)=>`<a href="#${k}" class="${(route==='entry'||route==='gallery'?'browse':route==='life'?'atlas':route)===k?'current':''}">${I(navIcons[i],18)}<span>${labels[i]}</span>${k==='compare'&&batch.length?`<b>${batch.length}</b>`:''}</a>`).join('');
}
function drawStars(){
 const cv=$('#stars');if(!cv)return;
 const w=cv.clientWidth,h=cv.clientHeight;cv.width=w*1.5;cv.height=h*1.5;const c=cv.getContext('2d');c.scale(1.5,1.5);
 let seed=358;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let j=0;j<w*h/350;j++){
  const x=w*rng(),y=h*rng(),a=rng(),r=.25+Math.pow(rng(),6)*1.05;
  c.fillStyle='rgba('+(a>.8?'245,213,171':a>.4?'190,218,255':'243,248,255')+','+(.15+rng()*.74)+')';
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  if(r>1.1&&a>.73){
   const g=c.createRadialGradient(x,y,0,x,y,7);g.addColorStop(0,'#accbff88');g.addColorStop(1,'#668deb00');c.fillStyle=g;c.fillRect(x-7,y-7,14,14);
  }
 }
}
const slides=[
 ['土星','Saturn','环绕土星的光环，远看像一张完整的唱片。飞近了看，才会发现它由无数冰块与岩石碎片组成。'],
 ['仙女座星系','Andromeda','此刻抵达地球的星光，在约 250 万年前就从这座旋涡星系出发了。'],
 ['地球','Earth','蓝色海洋覆盖了地球约 71% 的表面。这里也是迄今唯一确认存在生命的行星。'],
 ['极光','Aurora','当来自太空的带电粒子与高层大气相遇，极地夜空便亮起流动的彩色光带。'],
 ['木星','Jupiter','太阳系中体积最大的行星，自转一周只需约十小时。它的南半球有一场持续数百年的风暴。']
];
const dayNum=Math.floor((Date.now()+8*3600e3-Date.UTC(2026,11,29))/86400000);
heroIndex=((dayNum%slides.length)+slides.length)%slides.length;
function feature(){
 const [n,e,t]=slides[heroIndex],r=byName.get(n);
 $('#hero').className='slide'+heroIndex;
 $('#hero').innerHTML=`<div class="neb"></div><canvas id="stars" aria-hidden="true"></canvas><div class="cosmos"><img class="featureImg" fetchpriority="high" alt="${n}" src="img/${r.m[0]}.svg"></div><div class="veil"></div>
 <div class="wrap coverText"><div class="deck"><div class="kicker">${I('stars',20)}今日万象<span></span> DAILY FEATURE</div>
 <h1>${n}<i>${e}</i></h1>
 <p>${t}</p><div class="actions"><a class="primary" href="${detailUrl(r)}">${I('book',19)}查看图鉴</a>${bm(r,'big')}</div></div>
 <div class="pager"><button aria-label="上一张" data-slide="-1">${I('prev',16)}</button>${slides.map(([name],i)=>`<button aria-label="切换到${name}" data-dot="${i}" class="dot ${i===heroIndex?'on':''}"></button>`).join('')}<button aria-label="下一张" data-slide="1">${I('next',16)}</button></div>
 </div>`;drawStars();
}
function home(){
 app.innerHTML=`<section id="hero" aria-label="今日万象"></section>
 <div class="wrap homebody"><div class="sectionhead"><h2>探索图鉴</h2><span class="num">8 个分馆 <em>·</em> ${num(A.length)} 条记录</span><a class="g19door" href="#gallery">${I("expand",16)}影像图库</a><a href="#browse" class="quiet" aria-label="全部条目">${I('grid',16)}全部条目</a></div>
 <div class="hallgrid">${halls.map((n,h)=>`<a class="hall h${h}" href="${browse({h})}"><img src="img/${covers[h]}.svg" alt=""><div class="hallname"><h3>${n}</h3><span>${num(groups[h].length)} 条</span></div></a>`).join('')}</div>
 </div>`;
 feature()
}
function topics151(){
 document.title='专题索引 · 万象志';
 app.innerHTML=`<div class="wrap page topics151">${heading('专题索引')}<h1>专题索引</h1>
 <div class="topicLinks"><a href="#gallery">${I("grid",20)}影像图库${I("next",16)}</a>${[['plants15','植物与生境','leaf'],['animals15','动物生活资料','paw'],['rocks15','矿物鉴别','gem'],['notes15','自然札记','book']].map(([k,n,i])=>`<a href="#browse?kind=${k}">${I(i,20)}${n}${I('next',16)}</a>`).join('')}</div>
 ${libraryDoors()}
 <a class="sourceNote" href="#about">${I('info',17)}资料来源与图像署名</a></div>`
}
let indexed=0;
function indexChunk(limit){
 const stop=Math.min(A.length,limit);
 while(indexed<stop){
 const r=A[indexed++];
 r.name=norm(r.n);r.en=norm(r.e);r.alias=norm(r.a);r.more=norm([r.c,halls[r.h],r.d,r.note15,r.note16,r.note19,r.feature?.sections.map(([a,b])=>a+'|'+b).join('|'),...Object.values(r.f)].join('|'));
 r.codes=[r.name,r.en,r.alias];
 for(let k of ['元素符号','化学式','梅西耶编号','星表编号','英文名','矿物符号','国际代号','CAS 号','PGC 编号','彗星编号'])if(r.f[k])r.codes.push(norm(r.f[k]));

 }
}
function warmup(){
 if(indexed>=A.length)return;
 indexChunk(indexed+850);
 if(indexed<A.length){
  if(window.requestIdleCallback)requestIdleCallback(warmup,{timeout:400});
  else setTimeout(warmup,15)
 }
}
let lastQuery=null;
function find(txt,list=order){
 const terms=txt.trim().split(/\s+/).map(norm).filter(Boolean);
 if(!terms.length)return list;
 if(list===order&&lastQuery?.q===txt)return lastQuery.rows;
 indexChunk(A.length);
 const s=norm(txt),results=[];
 for(let r of list){
  let exact=r.codes.includes(s);
  if(!exact&&!terms.every(t=>r.name.includes(t)||r.en.includes(t)||r.alias.includes(t)||r.more.includes(t)))continue;
  let score=r.name===s?150:exact?130:r.name.startsWith(s)?90:r.en.startsWith(s)?75:r.name.includes(s)?70:r.alias.includes(s)?60:r.c===txt?55:r.en.includes(s)?50:0;
  results.push({r,score});
 }
 const rows=results.sort((a,b)=>b.score-a.score).map(a=>a.r);if(list===order)lastQuery={q:txt,rows};return rows
}
const sub=r=>r.e!==r.n?r.e:r.f['宿主星']?'宿主星 · '+r.f['宿主星']:r.f['所在星座']||r.c;
function shortItem(r){
 return `<a class="short" href="${detailUrl(r)}">${smallIcon(r)}<span><b>${esc(r.n)}</b><small>${esc(sub(r))}</small></span><em>${esc(r.c)}</em></a>`
}
function smallIcon(r){return r.m&&!r.remote&&!r.artTitle&&!isArt(r)?`<img class="tiny" alt="" title="${esc(r.m[1]+' · '+r.m[2])}" src="img/${r.m[0]}.svg">`:`<i class="tiny h${r.h}">${I(marks[r.h])}</i>`}
function suggest(){
 const t=q.value.trim(),box=$('#suggest');box.hidden=false;
 let p=t?find(t):hist.slice(0,4).map(id=>ids.get(id));
 box.innerHTML=t?(p.length?p.slice(0,5).map(shortItem).join('')+`<a class="searchAll" href="${browse({q:t})}">查看全部 ${num(p.length)} 条结果</a>`:`<div class="nohit">没有找到“${esc(t)}”，试试更短的名称或编号。</div>`):
 `<div class="choices"><strong>试试搜索</strong><div>${['星系','昆虫','水晶','霸王龙','赤铁矿','M31','Fe2O3','银杏'].map(n=>`<a href="${browse({q:n})}">${n}</a>`).join('')}</div></div>${p.length?'<strong>最近浏览</strong>':''}${p.map(shortItem).join('')}`;
}
function closeSearch(){$('#suggest').hidden=true;q.blur()}
$('#findBtn').innerHTML=I('search');
q.onfocus=suggest;let searchTimer;
q.oninput=()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>{if(document.activeElement===q)suggest()},100)};

document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','SELECT'].includes(document.activeElement.tagName)&&!$('#zoom').open&&!$('#filters').open&&!$('#folderBox').open){e.preventDefault();q.focus();q.select()}if(e.key==='Escape')closeSearch();if(e.key==='ArrowDown'&&document.activeElement===q){let a=$('#suggest a');if(a){e.preventDefault();a.focus()}}});
window.addEventListener('resize',drawStars);


function chart(r,full=false){
 if(r.struct||r.shells)return diagram(r);
 const [lng,lat]=r.xy||[];
 if(radius(r)){
  const k=radius(r),unit=54/Math.max(k,1);
  return `<svg class="sky" viewBox="0 0 360 180" aria-label="行星半径比例图"><path d="M21 75H339" stroke="#567398" stroke-dasharray="3 5"/><circle cx="95" cy="75" r="${unit}" fill="#80b9e2" stroke="#cae8ff" stroke-width="1.2"/><circle cx="265" cy="75" r="${k*unit}" fill="#dfb574" stroke="#ffe0ab" stroke-width="1.2"/><g fill="#dbebfe" text-anchor="middle" font-size="16"><text x="95" y="159">地球 · 1</text><text x="265" y="159">半径 · ${k} 倍</text></g></svg>`
 }
 if(r.xy){
 const x=Math.round((lng+180)*5),y=Math.round((90-lat)*5);
 return `<svg viewBox="0 0 1800 900" class="world" aria-label="地理位置示意图"><path d="${world}" fill="#377882"/><circle cx="${x}" cy="${y}" r="55" fill="#ffda804d"/><circle cx="${x}" cy="${y}" r="21" fill="#ffdc8f" stroke="#ffefcc" stroke-width="7"/></svg>`
 }
 if(r.f['赤纬（J2000）']){
  function dec(v){const [s,a=0,b=0]=v.replace(/[时°]/g,'').split(':').map(Number);return (s<0||v[0]==='-'?-1:1)*(Math.abs(s)+a/60+b/3600)}
  const ra=dec(r.f['赤经（J2000）']),d=dec(r.f['赤纬（J2000）']);
  const x=336-ra/24*312,y=86-d/90*70;
  return `<svg viewBox="0 0 360 183" class="sky" aria-label="天球坐标示意图"><g fill="none" stroke="#6585aa" stroke-opacity=".38" stroke-width=".8">${[0,1,2,3,4,5,6,7,8].map(j=>`<path d="M${24+j*39} 16v140"/>`).join('')}${[0,1,2,3,4].map(j=>`<path d="M24 ${16+35*j}h312"/>`).join('')}</g><path d="M24 ${y}H336 M${x} 16V156" stroke="#d4bb86" stroke-dasharray="3,5" opacity=".8"/><circle cx="${x}" cy="${y}" r="11" fill="#ebc98130"/><circle cx="${x}" cy="${y}" r="3.5" fill="#f5dfae"/><g fill="#98aac5" font-family="Georgia" font-size="11"><text x="20" y="173">24h</text><text x="169" y="173">12h</text><text x="328" y="173">0h</text><text x="4" y="19">90°</text><text x="8" y="89">0°</text><text x="0" y="157">-90°</text></g></svg>`
 }
 if(r.h===7&&r.f.元素符号)return `<div class="elBox"><span>${esc(r.f.原子序数)}</span><strong>${esc(r.f.元素符号)}</strong><small>${esc(r.f.元素类别)}</small></div>`;
 let formula=r.f['化学式'];
 if(formula)return `<div class="formula" style="font-size:${formula.length>24?'1rem':formula.length>13?'1.18rem':'1.8rem'}">${esc(formula)}</div>`;
 return `<div class="symbol">${I(marks[r.h],full?85:54)}<span>${esc((r.f.宿主星||r.f.所在星座||r.f.早期化石记录||r.f.地质年代||r.f.陨石分类||r.f.环绕天体||r.f.国际代号||r.f.现象类型||r.f['BGS 编码']||r.f.科?.split(' · ')[0]||r.f.目?.split(' · ')[0]||r.c))}</span></div>`
}
// 影像与数据图示分别计数。缩略图、图鉴和灯箱共用同一条署名。
const isArt=r=>!!r.reconstruction19||r.kind?.includes('艺术想象图');
function matchesKind(r,k){
 switch(k){
 case 'images193':return !!r.image193;
 case 'images192':return !!r.image192;
 case 'images191':return !!r.image191;
 case 'images19':return !!r.image19;
 case 'stars19':return !!r.star19;
 case 'notes19':return !!r.note19;
 case 'images17':return !!r.image17;
 case 'images16':return !!r.image16;
 case 'notes16':return !!r.note16;
 case 'species15':return !!r.new15;
 case 'images15':return !!r.image15;
 case 'notes15':return !!r.note15;
 case 'plants15':return !!r.kew15;
 case 'animals15':return !!(r.age15||r.elton15||r.areas15);
 case 'rocks15':return !!r.rock15;
 case 'images14':return !!r.photo14;
 case 'species14':return !!r.new14;
 case 'deep':return !!r.feature;
 case 'fresh':return !!r.fresh;
 case 'photo':return !!r.m&&!isArt(r);
 case 'local':return !!r.m&&!r.remote&&!isArt(r);
 case 'added':return !!r.added;
 case 'text':return isDeep(r);
 case 'plot':return hasPlot(r);
 case 'structure':return !!(r.struct||r.shells);
 case 'disputed':return !!r.f.确认状态;
 default:return true
 }
}
function picture(r,full,zoom=false){
 const src=r.remote||'img/'+r.m[0]+'.svg',large=zoom&&r.hd;
 const fallback=large?(large!==src?src:''):(r.image192||r.image193)&&r.hd&&r.hd!==src?r.hd:'';
 const photo=`<img ${r.image193&&!r.plate192?'data-source193="true"':''} data-img="${r.id}" ${fallback?'data-fallback="'+esc(fallback)+'"':''} referrerpolicy="no-referrer" loading="${full?'eager':'lazy'}" src="${esc(large||src)}" alt="${esc(r.n+(r.kind?' · '+r.kind:''))}">`;
 if(!r.plate192)return photo;
 const {x,y}=r.plate192;
 return `<i class="plate192${zoom?' wideDiagram':''}" style="--x:${100*(x+.5)/1024}%;--y:${100*(1023.5-y)/1024}%">${photo}<i class="mark192" aria-hidden="true"></i></i>`
}
document.addEventListener('error',e=>{
 const im=e.target,r=ids.get(im?.dataset?.img);
 if(!r)return;
 if(im.dataset.fallback){
   const path=im.dataset.fallback;delete im.dataset.fallback;im.src=path;return
 }
 if(!im.isConnected)return;
 const div=document.createElement('div');
 div.className='noImage';div.innerHTML=I(marks[r.h],36)+'<span>影像暂未载入</span>';
 if(im.closest('#zoom')||im.closest('.left')){
  div.innerHTML+='<button type="button" class="retry19">重试加载</button>'+outside(r.m[3],'查看来源页');
  div.querySelector('.retry19').onclick=()=>{const path=im.src;div.replaceWith(im);im.src=path}
 }
 im.replaceWith(div);
},true);
function caption(r){
 if(!r.m)return '';
 const [,a,l,u,lu] = r.m;
 const line=(!r.kind&&[0,6].includes(r.h))?(lu?'CC BY 4.0':''):l;
 return `<div class="byline ${r.artTitle||isArt(r)?'complete':''}"><a href="${esc(u)}" target="_blank" rel="noopener noreferrer" title="${esc(a)}">${esc(a)}</a>${l.startsWith('FAL')?`<a class="use191" href="${esc(lu)}" target="_blank" rel="noopener noreferrer">${esc(l)}</a>`:line?' <span>'+esc(line)+'</span>':''}</div>`
}
function media(r,full=false){
 const canOpen=r.m||r.struct||r.shells||radius(r);
 return `<div class="visual h${r.h} ${r.m?'haspic':''} ${r.h===0?'space':''}">${r.m?picture(r,full):chart(r,full)}${full&&canOpen?`<button id="openZoom" aria-label="查看大图">${I('expand')}</button>`:''}${r.field19||isArt(r)||r.plate192&&!full||r.image193&&r.h===7&&/化合物|合金/.test(r.kind)?`<span class="deepmark art">${typeof gallery19!=='undefined'?gallery19.label(r):esc(r.kind)}</span>`:!full&&r.feature?'<span class="deepmark">深度</span>':''}</div>`
}
function diagram(r){
 if(r.struct)return `<img class="mol" src="img/chem12/${r.struct}.svg" alt="${esc(r.n)}二维结构示意">`;
 const shells=r.shells,labels='KLMNOPQ',z=r.f.原子序数,sz=shells.length,dy=Math.min(27,148/sz);
 const spread=sz>1?66/(sz-1):0;
 return `<svg class="layers" role="img" aria-label="电子层分布，从内到外 ${shells.join('、')}" viewBox="0 0 358 204">
 <g transform="translate(111 102)">${shells.map((n,k)=>{
   const rad=sz===1?63:25+k*spread;
   return `<circle r="${rad}" stroke="#a2bcd6" stroke-opacity=".34" fill="none"/>${Array.from({length:n},(_,j)=>{const a=2*Math.PI*j/n+.34*k-1.57;return `<circle cx="${Math.cos(a)*rad}" cy="${Math.sin(a)*rad}" r="${n>20?2.5:3.3}" fill="${k===sz-1?'#f9cb82':'#90d6dc'}"/>`}).join('')}`
 }).join('')}<circle r="17" fill="#cee5ed1a"/><text text-anchor="middle" y="6" font-family="Georgia" font-size="17" fill="#f6e9c9">${esc(r.f.元素符号)}</text></g>
 <g font-size="14" fill="#afc4d9"><text x="226" y="25">Z = ${esc(z)}</text>${shells.map((n,i)=>`<g transform="translate(226 ${49+dy*i})"><text>${labels[i]}</text><rect x="18" y="-7" rx="2" width="${Math.max(4,n*2.4)}" height="5" fill="${i===sz-1?'#f9cb82':'#90d6dc'}"/><text text-anchor="end" x="119">${n}</text></g>`).join('')}</g></svg>`
}
function reading(r){
 if(!r.feature)return '';
 const {sections,refs}=r.feature;
 return `<section class="reader"><div class="readLabel">${I('book',17)}深度图鉴 <span>FIELD NOTES</span></div>
 ${sections.map(([title,body,k],i)=>`<div class="passage"><h3><i>0${i+1}</i>${esc(title)}<a class="cite" title="${esc(refs[k][0])}" aria-label="查看参考资料 ${k+1}" href="${esc(refs[k][1])}" target="_blank" rel="noopener noreferrer">[${k+1}]</a></h3><p>${esc(body)}</p></div>`).join('')}
 <div class="readRefs">${refs.map(([name,url],i)=>outside(url,'['+(i+1)+'] '+name)).join('')}</div></section>`
}
function libraryDoors(){
 if(!window.OMN_DEEP)return '';
 const picks=[['猎户座大星云','恒星诞生的地方'],['大熊猫','握住竹子的秘密'],['紫水晶','岩洞里的紫色晶簇'],['霸王龙','从化石读懂霸王龙']];
 return `<div class="sectionhead readHead"><h2>深度图鉴</h2><span class="rev">精选</span><a class="quiet" href="#browse?kind=deep">全部 ${A.filter(r=>r.feature).length} 篇 ${I('next',16)}</a></div>
 <div class="readGrid">${picks.map(([n,t])=>{
 const r=byName.get(n);if(!r?.feature)return '';
 return `<article class="readCard h${r.h}"><a href="${detailUrl(r)}"><div class="readCover">${r.m?picture(r,false):chart(r)}</div><div class="readTopic"><small>${halls[r.h]} · ${n}</small><h3>${t}</h3></div></a>${caption(r)}</article>`
 }).join('')}</div>
 <div class="photoDoors"><a href="#gallery?fresh=1">本次新增影像</a><a href="#browse?kind=stars19">亮星名录</a><a href="#browse?kind=notes19">恐龙导读</a><a href="#browse?kind=images17">生物与矿物影像 <b>${num(A.filter(r=>r.image17).length)}</b></a><a href="#browse?kind=images16">天文影像</a><a href="#browse?kind=notes16">天文导读</a><a href="#browse?kind=images15">${I('grid',16)}V1.5 影像 <b>${num(A.filter(r=>r.image15).length)}</b></a><a href="#browse?kind=species15">新增物种</a><a href="#browse?kind=photo">全部影像</a><a href="#browse?kind=structure">微观图示</a><a href="#credits">配图与许可</a></div>`
}
function zoomEntry(r){
 const dlg=$('#zoom');
 dlg.innerHTML=`<button id="closeZoom" aria-label="关闭大图">${I('close')}</button>${r.m?picture(r,true,true):`<div class="wideDiagram h7">${chart(r,true)}</div>`}<figcaption><b>${esc(r.n)}</b> · ${credit(r)}</figcaption>`;
 if(!dlg.open)dlg.showModal();
 const controls=window.omniZoom14.dialog(dlg);
 if(r.plate192&&controls){
  const plate=dlg.querySelector('.plate192'),mark=plate.querySelector('.mark192');
  const buttons=document.createElement('div');
  buttons.className='locate192';
  buttons.innerHTML=`<button type="button" data-aim>${I('search',15)}定位彗星</button><button type="button" data-mark aria-pressed="true">隐藏标记</button><small>SOHO-${r.plate192.id} · ${r.plate192.stamp}</small>`;
  dlg.querySelector('.g14-media').after(buttons);
  const show=buttons.querySelector('[data-mark]');
  function toggle(on){
   mark.style.visibility=on?'visible':'hidden';
   show.setAttribute('aria-pressed',String(on));show.textContent=on?'隐藏标记':'显示标记'
  }
  show.onclick=()=>toggle(show.getAttribute('aria-pressed')!=='true');
  buttons.querySelector('[data-aim]').onclick=()=>{
   toggle(true);controls.zoomBy(5/controls.scale);controls.focus(mark)
  }
 }
}

function tile(r){
 let on=batch.includes(r.id),all=r.f.确认状态,main=r.f['地质年代']||r.f['科名']||r.f.科?.split(' · ')[0]||r.f.发现方法||r.f['所在星座']||r.f.晶系||r.f.元素类别||r.f.区域;
 return `<article class="tile h${r.h}"><a href="${detailUrl(r)}">${media(r)}<div class="tinfo"><div class="miniMeta">${esc(r.c)}${all?' · <span class="warn">存在争议</span>':main?' · '+esc(main):''}</div><h3 title="${esc(r.n)}">${esc(r.n)}</h3><p>${esc(sub(r))}</p></div></a>${caption(r)}${bm(r)}${route==='saved'&&state.tab!=='hist'?shelf141.card(r):''}<button data-cmp="${r.id}" aria-label="${on?'移出对比':'加入对比'}${esc(r.n)}" class="tcompare ${on?'on':''}" title="${on?'移出对比':'加入对比'}">${I(on?'check':'compare',16)}</button></article>`
}
function empty(title,txt,target='#browse',name='探索全部图鉴'){
 return `<div class="empty">${I('compass',40)}<h3>${title}</h3><p>${txt}</p><a href="${target}" class="linebtn">${name}</a></div>`
}
function heading(t){return `<div class="breadcrumb"><a href="#home">首页</a> ${I('next',13)} ${t}</div>`}
function layout(){return `<div class="switch">${['grid','list'].map((v,i)=>`<button data-view="${v}" aria-pressed="${view===v}" title="${i?'列表':'网格'}" aria-label="${i?'列表':'网格'}视图">${I(v,18)}</button>`).join('')}</div>`}
function opt(k,v,sel){return `<option value="${esc(k)}" ${String(k)===String(sel)?'selected':''}>${esc(v)}</option>`}
function sel(id,options,value,text){return `<select aria-label="${text}" data-param="${id}">${options.map(([k,v])=>opt(k,v,value)).join('')}</select>`}
function routeLink(changed={}){return link(route,{...state,p:null,...changed})}
function imageRegistry(){
 const query=(state.q||'').trim(),words=query.split(/\s+/).map(norm);
 const images=order.filter(r=>r.m);
 const rows=query?images.filter(r=>{
   const line=norm([r.n,r.e,r.kind,r.artTitle,r.m[1],r.m[2],r.m[3]].join('|'));
   return words.every(w=>line.includes(w))
 }):images;
 app.innerHTML=`<div class="wrap page credits">${heading('<a href="#about">资料与署名</a>'+I('next',13)+'配图索引')}
 <div class="pagehead"><div><h1>配图与许可</h1><p>收录 ${num(images.length)} 条配图记录。按署名、图鉴名称、照片编号或许可检索，查看原图和使用条件。</p></div><a href="#gallery" class="linebtn">${I("grid",17)}影像图库</a></div>
 <form id="byAuthor" role="search"><input type="search" aria-label="查询配图与许可" placeholder="例如 NASA、大熊猫、CC BY-SA" value="${esc(query)}" maxlength="120"><button class="linebtn">${I('search',16)}查询</button></form>
 <div class="creditTags">${['CC0','CC BY-SA','ESA/Hubble','Public domain','艺术想象图'].map(v=>`<a href="${link('credits',{q:v})}">${v}</a>`).join('')}${query?'<a href="#credits">查看全部</a>':''}</div>
 <div class="count">共 <b>${num(rows.length)}</b> 条</div>
 ${rows.length?pages(rows,true):empty('未找到对应的配图','可以试试更短的作者名或物种学名。','#credits','查看全部署名')}</div>`;
 $('#byAuthor').onsubmit=e=>{e.preventDefault();setLocation(link('credits',{q:$('#byAuthor input').value.trim()}))}
}
function creditRow(r){
 return `<article class="creditRow h${r.h}"><a href="${detailUrl(r)}"><strong>${esc(r.n)}</strong><small>${esc(sub(r))}</small></a><div>${credit(r)}</div></article>`
}

function pages(results,registry=false,renderImage=null){
 const n=results.length,sz=24,total=Math.ceil(n/sz),page=Math.max(1,Math.min(Math.floor(+state.p)||1,total)),items=results.slice((page-1)*sz,page*sz);
 let ns=[...new Set([1,page-2,page-1,page,page+1,page+2,total].filter(v=>v>0&&v<=total))].sort((a,b)=>a-b);
 return `<div class="${renderImage?'g19grid':registry?'registry':'items '+(view==='list'?'rowlist':'')}">${items.map(renderImage?(r,i)=>renderImage(r,(page-1)*sz+i):registry?creditRow:tile).join('')}</div>${total>1?`<div class="pagination">${page>1?`<a rel="prev" href="${routeLink({p:page-1})}" aria-label="上一页">${I('prev',17)}</a>`:''}${ns.map((v,i)=>(v-ns[i-1]>1?'<span>…</span>':'')+`<a class="${v===page?'active':''}" href="${routeLink({p:v})}">${v}</a>`).join('')}${page<total?`<a rel="next" href="${routeLink({p:page+1})}" aria-label="下一页">${I('next',17)}</a>`:''}</div>`:''}`
}
let activeResults=[];
function catalog(){
 let h=+state.h,hasH=!!halls[h],txt=state.q||'',cat=state.c||'',a=txt?find(txt):order;
 const scope=life14.scope(state);if(scope)a=a.filter(r=>scope.set.has(r));
 if(state.kind)a=a.filter(r=>matchesKind(r,state.kind));
 const total=a.length,lens=halls.map((_,i)=>a.reduce((n,r)=>n+(i===r.h),0));
 if(hasH)a=a.filter(r=>r.h===h);
 let cats=[...new Set(a.map(r=>r.c))];
 if(cat)a=a.filter(r=>r.c===cat);
 const raw=a,fields=facetsFor(hasH?h:null,raw);
 const applied=readFacets(state,fields,raw);
 a=narrow(raw,applied);
 filterContext={raw,fields,applied};
 const facet=fields.length?`<button class="filterBtn" id="chooseFilters">${I('list',17)}组合筛选${applied.length?' · '+applied.length:''}</button>`:'';
 if(state.sort==='az')a=a.slice().sort((x,y)=>x.n.localeCompare(y.n,'zh-CN'));
 if(state.sort==='en')a=a.slice().sort((x,y)=>x.e.localeCompare(y.e,'en',{numeric:true}));
 if(state.sort==='recent')a=a.slice().sort((x,y)=>parseInt(y.f.发现年份||0)-parseInt(x.f.发现年份||0));
 activeResults=a;
 let name=txt?'搜索结果':hasH?halls[h]:'探索图鉴';
 let title=txt?`“${esc(txt)}”`:hasH?halls[h]:'探索图鉴';
 const topics={images193:['馆藏、观测与形状模型','本次新增的主图。点击条目可核对图版、原始记录与使用条件。'],images192:['馆藏与观测新图','汇集 V1.9.2 补图的条目，查看图鉴可核对署名、使用条件和观测记录。'],images191:['馆藏与观测补图','仅列出 V1.9.1 补入主图的条目。打开图鉴可核查署名、原始记录、观测对象和对应的使用条件。'],stars19:['亮星名录','收录 HYG 4.1 中新补入、视星等不超过 6 的恒星。可按 HIP、HD、HR 编号查询。'],notes19:['恐龙导读','从头骨、牙齿和足迹读懂恐龙的身体构造与生活方式。各篇列有伦敦自然史博物馆的资料链接。'],images19:['V1.9 新增影像','包括开放许可影像、古生物图解与按坐标取景的天区图、区域图。'],images17:['生物与矿物影像','来自 iNaturalist 和 Wikimedia Commons 的开放许可照片。每幅图都附有作者、原始页面和许可链接。'],images16:['天文影像','来自 NASA 图库的天体影像。部分为增强色、局部或多波段合成，打开条目查看原始图注和出处。'],notes16:['天文导读','从卫星的表面到遥远星系，每篇短文均附资料出处。'],species15:['新增物种','在新增名录中查找中文名和学名，打开条目查看分类与原始出处。'],images15:['新增影像','本版首次配图的物种。照片按需联网加载，点击条目可查作者、原图及许可。'],notes15:['自然札记','从野外习性到矿物特征，打开图鉴阅读新增的观察短文。'],plants15:['植物与生境','全球维管植物名录中的匹配记录。原生与引入分区分别展示。'],animals15:['动物生活资料','参考体重、主要食性、觅食环境、分布或有记录的个体寿命，具体覆盖项目因物种而异。'],rocks15:['矿物鉴别','按名称查看硬度、条痕等资料，部分矿物另附产地举例和辨识线索。'],species14:['V1.4 新增物种','从动物、植物、真菌和微生物中选录，可查阅物种原始分类记录。'],images14:['V1.4 补图','按分馆查看首次配图的条目。点开图鉴可查原图、署名和授权说明，部分图片需联网。'],deep:['深度图鉴','从观察特征、形成过程和发现故事中认识自然。点击段落编号，查阅原始资料。'],fresh:['V1.2 补图','V1.2 首次配图的条目。艺术想象图另有标记。部分物种照片需要联网，点击图鉴可查看署名、许可和原图出处。'],photo:['影像图鉴','按分馆浏览照片、观测合成图与馆藏展示。影像类型和来源见图下说明。'],structure:['微观图示','从电子层到化学键，探索元素和物质的结构。图示依据 PubChem 数据绘制。'],local:['内置影像','这些照片和观测图随站点提供。高清版本与来源页可能需要另外联网。']};
 const topic=Object.hasOwn(topics,state.kind)?topics[state.kind]:null;
 if(!hasH&&!txt&&topic)name=title=topic[0];
 const sorts=[['',txt?'相关度优先':'精选优先'],['az','按中文名'],['en','按英文名']];
 if(h===0||h===7)sorts.push(['recent','按发现年份']);
 app.innerHTML=`<div class="wrap page">${heading(hasH?`<a href="#browse">探索</a>${I('next',13)}${name}`:name)}
 <div class="pagehead"><div><h1>${title}</h1><p>${txt?'从名称、学名、编号、深度解说及资料字段中查找':hasH?intro[h]:topic?topic[1]:'选择分馆，或用中文名、学名、化学式和天体编号搜索。'}</p></div>
 <button class="linebtn" id="random" ${a.length?'':'disabled'}>${I('random',18)}随机探索</button></div>
 ${scope?`<div class="chosenFilters"><a aria-label="移除范围筛选" href="${routeLink({branch:null,epoch:null})}">${esc(scope.name)} ${I("close",14)}</a></div>`:''}
 <div class="tabs halls">${['全部',...halls].map((name,i)=>`<a class="${(i===0&&!hasH)||h===i-1?'active':''}" href="${browse({branch:state.branch,epoch:state.epoch,q:txt,h:i?i-1:null,kind:state.kind,sort:state.sort})}">${name}${txt||topic||scope?'<small>'+num(i?lens[i-1]:total)+'</small>':''}</a>`).join('')}</div>
 ${hasH&&cats.length?`<div class="types">${['',...cats].map(c=>`<a class="${c===cat?'active':''}" href="${browse({branch:state.branch,epoch:state.epoch,q:txt,h,c,sort:state.sort,kind:state.kind})}">${esc(c||'全部类型')}</a>`).join('')}</div>`:''}
 ${currentFilters(applied,hasH?h:null)}
 <div class="toolbar"><div class="count">共 <b>${num(a.length)}</b> 条</div>${txt||cat||applied.length||state.kind?`<a class="clear" href="${browse({h:hasH?h:null})}">清除筛选</a>`:''}<div class="controls">${facet}${sel('sort',sorts,state.sort,'排序')}${layout()}</div></div>
 ${a.length?pages(a):empty('没有符合条件的记录','试试其他名称，或减少筛选条件。',browse({h:hasH?h:null}),'清空查询条件')}</div>`
}
function saved(){shelf141.render()}
function credit(r){
 if(!r.m){
  if(r.struct)return '二维结构示意 · 依据 '+outside(r.url,'PubChem CID '+r.struct)+' 的 SMILES 数据，以 RDKit 绘制。部分碳、氢原子按惯例省略，平面布局不代表真实空间构型。';
  if(r.shells)return '电子层示意 · 中性原子各层电子数从内到外为 '+r.shells.join('、')+'。圆环表示分层，不表示电子的实际运动轨迹。'+(r.f.电子排布.includes('预测')?'该排布为预测值。':'');
  if(radius(r))return '半径比例示意 · 蓝色为地球，金色为该天体。'+(r.f.平均半径?'以平均半径比较，仅示大小，不能反映不规则外形。地球半径取自 '+outside('https://ssd.jpl.nasa.gov/planets/phys_par.html','JPL 行星物理参数')+'。':'颜色仅用于区分。');
  if(r.xy)return '地理位置示意 · 标记取自 Natural Earth 图形内的代表点，仅供定位。';
  if(r.f['赤纬（J2000）'])return 'J2000 赤道坐标示意 · 横轴为赤经，纵轴为赤纬。';
  if(r.f.化学式)return '化学式 · 按来源所列组成展示';
  if(r.h===7)return '元素符号 · 左上角数字为原子序数';
  return '分类标识 · 此条目未附实物影像';
 }
 const [,a,l,u,lu]=r.m;
 const old=!r.kind&&(r.h===6||r.h===0),type=r.kind||(old?l:r.h===5?'馆藏或复原展示':r.h===4?'标本照片':'物种照片');
 const cc=old?'CC BY 4.0':({'CC BY':'CC BY 4.0','CC BY-SA':'CC BY-SA 4.0','CC0':'CC0 1.0'})[l]||l;
 const lic=lu||({'CC0':'https://creativecommons.org/publicdomain/zero/1.0/','CC BY':'https://creativecommons.org/licenses/by/4.0/','CC BY-SA':'https://creativecommons.org/licenses/by-sa/4.0/'})[l];
 const terms=lic?outside(lic,cc):old?outside('https://www.nasa.gov/nasa-brand-center/images-and-media/','NASA 影像指引'):esc(cc);
 const author=/^https:\/\//.test(r.byURL19||'')?outside(r.byURL19,a):esc(a);
 const subject=r.model193?'':r.plate192?'圆环指示 Sungrazer 项目记录的近似位置。日冕、恒星和成像噪声也在画面中，彗星可能只有几个像素或难以分辨。标记仅供辨认。':r.field19?fields19.info(r):r.h===4&&(r.wikidata17||r.image19||r.image191||r.image192||r.image193)?'标本可能包含共生矿物。':r.h===0&&r.artTitle?'画面可能为局部或多波段合成。':r.h===5&&(r.image19||r.image191||r.image192||r.image193)?'按属对应，图中可能仅展示该属的一种。'+(r.reconstruction19?'图解或复原包含推断。':''):r.h===6&&r.image19?'画面展示该地或周边的局部景观。':'';
 const notes=[r.mediaNote193?esc(r.mediaNote193):'',r.mediaNote192?esc(r.mediaNote192):'',r.mediaNote191?esc(r.mediaNote191):'',subject,l.startsWith('FAL')?'本图依自由艺术许可展示。可从原图出处获取独立原件，预览仅按版面缩放。':'',r.remote?'在线载入，未在本站存储原图。':'本站预览经过缩放或格式转换。',cc.startsWith('CC BY-SA')?'图像版本沿用原许可。':''].join('');
 return `<span class="kindLabel">${esc(type)}</span> ${r.artTitle?esc(r.artTitle)+'<br>':''}${author}<div class="rights">${outside(u,r.field19?'影像来源':'原图出处')} ${terms} ${r.model193?outside(r.model193,r.model193.includes('/references/')?'模型文献':'模型库说明'):''} ${r.plate192?outside(r.plate192.table,'编号对照')+' '+outside(r.plate192.log,'像素位置记录'):''} ${r.field19==='sky'?outside(fields19.irsa,'2MASS')+' '+outside(fields19.skySrc,'CDS 取景服务'):''} ${/^https:\/\/www\.inaturalist\.org\/observations\/\d+$/.test(r.obsURL191||'')?outside(r.obsURL191,'iNaturalist 观测'):''} ${r.wikidata17?outside(r.wikidata17,'对应记录'):r.photoGBIF17?outside(r.photoGBIF17,'GBIF 观测记录'):''}${(route==='entry'&&!r.m[1].includes('未列个人署名'))?' <a href="'+link('credits',{q:a.slice(0,120).replace(/[\uD800-\uDBFF]$/,'')})+'">查同署名</a>':''} ${r.hd?outside(r.hd,'大尺寸影像'):''}</div><small class="imgnote">${notes}</small>`
}
function showEntry(r){
 const h=r.h,selected=batch.includes(r.id);
 document.title=r.n+' · 万象志';
 hist=[r.id,...hist.filter(id=>id!==r.id)].slice(0,100);save('hist',hist);
 const pairs=Object.entries(r.f).map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${fieldJump(r,k,v)}</dd></div>`).join('');
 app.innerHTML=`<div class="wrap page details"><div class="breadcrumb">${history.state?.inside?'<button id="back">返回</button>':'<a href="#home">首页</a>'}${I('next',13)}<a href="${browse({h})}">${halls[h]}</a>${I('next',13)}<a href="${browse({h,c:r.c})}">${esc(r.c)}</a></div>
 <div class="spread"><div class="left"><figure>${media(r,true)}<figcaption>${credit(r)}</figcaption></figure>
 ${r.m&&r.f['赤纬（J2000）']?`<details class="position"><summary>查看天球坐标示意</summary><div class="visual h0">${chart(r,true)}</div><small>J2000 赤道坐标 · 横轴为赤经，纵轴为赤纬</small></details>`:''}
 ${r.m&&r.struct?`<details class="position"><summary>查看分子结构示意</summary><div class="visual h7">${diagram(r)}</div><small>依据 ${outside(r.url,'PubChem CID '+r.struct)} 的 SMILES 数据，用 RDKit 绘制二维示意。平面布局无法反映真实空间构型。</small></details>`:''}
 ${r.m&&r.shells?`<details class="position"><summary>查看电子分层示意</summary><div class="visual h7">${diagram(r)}</div><small>中性原子各层电子数为 ${r.shells.join('、')}。圆环仅表示分层。</small></details>`:''}
 ${typeof fields19==='undefined'?'':fields19.extra(r)}
 ${r.xy&&r.m?`<figure><div class="submap">${chart(r)}</div><figcaption>Natural Earth · 代表点仅供定位</figcaption></figure>`:''}</div>
 <div class="copy"><div class="miniMeta">${I(marks[h],18)}${esc(r.c)} <em>·</em> ${r.f.确认状态?'<span class="warn">存在争议</span>':r.feature?'深度图鉴':isDeep(r)?'科普精选':r.m?'影像图鉴':'基础名录'}</div>
 <h1>${esc(r.n)}</h1>${r.e!==r.n?`<p class="latin">${esc(r.e)}</p>`:''}
 <div class="actions">${button('data-fav="'+r.id+'"',fav.includes(r.id)?'已收藏':'收藏图鉴','save','linebtn bookmark detailfav '+(fav.includes(r.id)?'chosen':''))}${shelf141.action(r)}${button('data-cmp="'+r.id+'"',selected?'移出对比':'加入对比',selected?'check':'compare')}</div>
 ${life14.entry(r)}
 ${micro17.entry(r)}${space160.entry(r)}${entryLinks(r)}${r.d?`<p class="story">${esc(r.d)}</p>`:''}${r.note19?`<section class="fieldNote"><h3>${I('fossil',17)}恐龙导读</h3><p>${esc(r.note19)}</p>${(r.refs19||[]).map(([n,u])=>outside(u,n)).join(' ')}</section>`:''}${r.note16?`<section class="fieldNote"><h3>${I('stars',17)}天文导读</h3><p>${esc(r.note16)}</p>${r.refs16.map(([n,u])=>outside(u,n)).join(' ')}</section>`:''}${nature15.note(r)}${reading(r)}<dl>${pairs}${r.a&&r.a!==r.e?`<div class="alias"><dt>别名与检索词</dt><dd>${esc(r.a)}</dd></div>`:''}</dl>
 ${nature15.context(r)}<div class="ref"><h3>资料来源</h3>${outside(r.url,r.s)}${r.taxUrl?outside(r.taxUrl,'iNaturalist · 分类'):''}${r.extra?outside(r.extra[1],r.extra[0]):''}${nature15.cite(r)}${(r.refs16||[]).map(([n,u])=>outside(u,n)).join(" ")}<small>整理于 2026 年 12 月 · <a href="#about">收录与署名说明</a></small></div>
 </div></div></div>`
}
function compare(){
 let b=batch.map(id=>ids.get(id)),fields=[...new Set(b.flatMap(r=>Object.keys(r.f)))];
 fields.sort((x,y)=>b.filter(r=>r.f[y]).length-b.filter(r=>r.f[x]).length);
 app.innerHTML=`<div class="wrap page">${heading('对比')}<div class="pagehead"><div><h1>万物对比</h1><p>选择 2 至 4 条图鉴。优先展示共有参数，横线表示未收录或不适用。</p></div>${b.length?button('data-empty','清空对比','close'):''}</div>
 ${space160.jump(b)}<div class="pickers">${b.map(r=>`<div class="chosenObj">${smallIcon(r)}<span>${esc(r.n)}</span><button data-cmp="${r.id}" aria-label="移出${esc(r.n)}">${I('close',16)}</button></div>`).join('')}${b.length<4?'<button class="linebtn" id="addNew">'+I('plus',18)+'添加条目</button>':''}</div>
 ${b.length<4?`<div class="comparefind" ${b.length>=2&&!addMode?'hidden':''}><label>${I('search',18)}<input type="search" id="cq" autocomplete="off" placeholder="在全部图鉴中查找" aria-label="搜索对比条目" maxlength="100"></label><div id="comparehits"></div></div>`:''}
 ${b.length<2?`<div class="sectionhead"><h2>试试这些对比</h2></div><div class="examples">${[['地球','火星'],['赤铁矿','磁铁矿'],['大熊猫','小熊猫'],['金','银']].map(ls=>`<button data-example="${ls.map(n=>byName.get(n).id).join(',')}">${smallIcon(byName.get(ls[0]))}${ls.join('　与　')}${smallIcon(byName.get(ls[1]))}</button>`).join('')}</div>`:
 `<div class="tablewrap"><table><thead><tr><th>图鉴</th>${b.map(r=>`<th><a href="${detailUrl(r)}">${media(r)}${esc(r.n)}</a>${caption(r)}</th>`).join('')}</tr></thead><tbody><tr><th>类型</th>${b.map(r=>`<td>${esc(r.c)}</td>`).join('')}</tr>${fields.map(k=>`<tr><th>${esc(k)}</th>${b.map(r=>`<td>${esc(r.f[k]??'—')}</td>`).join('')}</tr>`).join('')}<tr><th>资料来源</th>${b.map(r=>`<td>${outside(r.url,r.s)}${r.taxUrl?outside(r.taxUrl,'iNaturalist · 分类'):''}${nature15.cite(r)}${(r.refs16||[]).map(([n,u])=>outside(u,n)).join(" ")}</td>`).join('')}</tr></tbody></table></div>`}</div>`;
 if($('#cq')){
 const f=()=>{let a=find($('#cq').value).filter(r=>!batch.includes(r.id));if(b.length&&!$('#cq').value)a.sort((x,y)=>Number(y.c===b[0].c)-Number(x.c===b[0].c));
 $('#comparehits').innerHTML=a.slice(0,6).map(r=>`<button data-cmp="${r.id}" class="short">${smallIcon(r)}<span>${esc(r.n)}<small>${esc(r.c)}</small></span>${I('plus',17)}</button>`).join('')||'<p>没有找到可添加的条目</p>'};
 f();$('#cq').oninput=f;$('#addNew').onclick=()=>{$('.comparefind').hidden=false;$('#cq').focus()};
 }
}
function about(){
 const src=[
 ['V1.9 · 自然影像','点击大图可核对作者、原始记录及逐项许可。iNaturalist 与 GBIF 的研究级观测按物种匹配，Commons 图像按学名、分类或数据标识核对。史密森尼学会矿物标本取自 NMNH 开放馆藏的 CC0 影像。图像可能因网络、作者调整分享状态或源站迁移而不可用。','https://doi.org/10.15468/ab3s5x','GBIF · iNaturalist','https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia','Commons','https://www.si.edu/openaccess','Smithsonian Open Access'],
 ['V1.9 · 化石与复原','新增古生物图片按属匹配，分列化石、骨架装架、复制件、结构图解与复原插画。恐龙导读依据伦敦自然史博物馆的属级条目整理，每篇可逐一查阅。','https://www.nhm.ac.uk/discover/dino-directory','恐龙名录','https://www.wikidata.org/wiki/Property:P225','分类单元名称'],
 ['V1.9 · 星表与天区图','David Nash 的 HYG 4.1 补入视星等不超过 6 的 HIP 恒星记录，按原许可 CC BY-SA 4.0 提供。天区图由 CDS HiPS2FITS 按需生成。2MASS 由马萨诸塞大学与加州理工学院 IPAC 合作实施，获 NASA、NSF 资助。HiPS 制作人为 CDS 的 A. Oberto、T. Boch。数据库 © CNRS/Unistra，ODbL 1.0 适用于数据库，观测产品另依来源说明使用。','https://github.com/astronexus/HYG-Database','HYG','https://www.ipac.caltech.edu/project/2mass','2MASS','https://alasky.cds.unistra.fr/2MASS/Color/properties','HiPS 元数据','https://alasky.cds.unistra.fr/hips-image-services/hips2fits','HiPS2FITS'],
 ['V1.9 · 地表影像','NASA Earth Observatory 的 Blue Marble 数据经 GIBS 调用，制图署名 Reto Stöckli / NASA GSFC。按 Natural Earth 代表点选取附近视场，叠加地形、水深晕渲。非实时影像，不能据此判断当前天气、边界或精确面积。','https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/','Blue Marble','https://nasa-gibs.github.io/gibs-api-docs/','GIBS','https://www.nasa.gov/nasa-brand-center/images-and-media/','使用指引'],
 ['V1.9.3 · 馆藏与研究图版','含史密森尼国家自然历史博物馆等机构的馆藏及开放论文。馆藏影像可能只显示局部或切片，论文图版请按标出的分图和原文图注辨认。具体使用条件见各图。','https://www.si.edu/openaccess','史密森尼开放馆藏','https://pmc.ncbi.nlm.nih.gov/','PubMed Central'],
 ['V1.9.3 · 小行星形状','查理大学天文研究所 DAMIT 数据库，Ďurech、Sidorin 与 Kaasalainen（2010）。形状根据光度等观测数据反演，模型表面的明暗为模拟光照。各图链接到模型档案，原库列有论文的另附文献链接。','https://damit.cuni.cz/projects/damit/pages/about_damit','DAMIT','https://creativecommons.org/licenses/by/4.0/','CC BY 4.0'],
 ['V1.9.3 · 彗星影像','取自 ZTF、NEOWISE、Spitzer、2MASS 等项目的公开观测，保留各自的原始署名。红外图像可使用合成色。致谢 NASA/IPAC Infrared Science Archive（IRSA），由加州理工学院在 NASA 支持下运行。','https://irsa.ipac.caltech.edu/data_use_terms.html','IRSA 使用说明','https://irsa.ipac.caltech.edu/ack.html','项目致谢'],
 ['V1.9.2 · 日冕仪观测','SOHO (ESA & NASA) · LASCO。按美国海军研究实验室 Sungrazer 的彗星编号、观测时间、相机与像素坐标核对原始视场。圆环仅供定位，不代表彗星大小。此处用于非商业科普，其他用途请先查阅 SOHO 使用说明。','https://sungrazer.nrl.navy.mil/soho-discoveries','Sungrazer','https://soho.nascom.nasa.gov/data/summary/copyright.html','SOHO 使用说明'],
 ['V1.9.2 · 馆藏与图版','取自博物馆、标本馆、观测档案及开放论文。按标本编号、分类记录或论文图注对应，保留每幅图各自的署名和使用条件。馆藏可能只展示物种的一部分，显微图请结合图注阅读。','https://www.gbif.org/occurrence/search','GBIF'],
 ['V1.9.1 · 主图复核','生物影像以物种、学名、分类编号和原始档案交叉核对。实拍、观测图、标本与展陈按来源标注。仅为视场、局部或混合样本的图像不能替代实物鉴定。部分图注另附分类记录、标本号或观测编号。','https://www.inaturalist.org/','iNaturalist','https://www.gbif.org/occurrence/search','GBIF 馆藏与观测','https://www.si.edu/openaccess','史密森尼开放馆藏','https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia','Commons'],
 ['V1.9.1 · 观测与样品','天体图以观测对象和目录编号核对。合影可能含多个目标，光点、轨迹和盘结构不代表实际轮廓。元素及物质图片会注明放电、样品瓶、溶液或水合物等情况。FAL 图像按原页列出的自由艺术许可提供，作品独立可取用，图下可查看作者、原始页面与许可。','https://www.eso.org/public/copyright/','ESO 影像说明','https://www.nasa.gov/nasa-brand-center/images-and-media/','NASA 使用指引','https://irsa.ipac.caltech.edu/data_use_terms.html','IRSA 数据使用说明','https://artlibre.org/licence/lal/en/','自由艺术许可 1.3'],
 ...space160.resources,
 ['V1.7 · 原子与分子','中性原子使用已有 PubChem 电子排布，氢原子轨道按概率密度取样。分子模型由 PubChem3D 的计算构象绘制，不能替代实验测量。','https://pubchem.ncbi.nlm.nih.gov/docs/pubchem3d','PubChem3D','https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest','数据接口','https://www.chem.uci.edu/~potma/pictures/quantum2006.pdf#page=51','氢原子轨道'],
 ['V1.7 · 晶体与细胞','晶胞结构按 COD 晶体记录或结构原型与矿物手册的参数绘制，具体记录见各模型。细胞和微生物结构图为原创示意，参考教材及研究机构资料，链接随图列出。','https://www.crystallography.net/cod/','COD · CC0','https://aflow.org/prototype-encyclopedia/','AFLOW','https://handbookofmineralogy.org/','Handbook of Mineralogy','https://openstax.org/details/books/biology-2e','OpenStax Biology 2e'],
 ['V1.7 · 生物与矿物影像','生物图片依据 iNaturalist 逐图授权，部分经 GBIF 的 iNaturalist 研究级观测匹配。矿物按名录英文名、矿物符号与 Wikidata 图片记录对应，并核对 Commons 的文件名、作者和逐图许可。本站按需调用来源提供的预览图，大图可查看原文件。','https://registry.opendata.aws/inaturalist-open-data/','iNaturalist Open Data','https://doi.org/10.15468/ab3s5x','GBIF · iNaturalist','https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia','Commons','https://www.wikidata.org/wiki/Property:P18','Wikidata · P18'],
 ['V1.6 · 天文导读与影像','天文导读按条目所列的 NASA、ESA/Hubble 和系外行星档案等资料独立撰写。新增影像来自 NASA Image and Video Library，保留原始标题、PIA 编号及机构署名。图像可能包含增强色、多波段合成、拼接与局部特写。原始权利和使用条件见每幅图的资料页。收录不表示相关机构认可或背书。','https://images.nasa.gov/','NASA 图库','https://www.nasa.gov/nasa-brand-center/images-and-media/','NASA 使用指引','https://www.jpl.nasa.gov/jpl-image-use-policy/','JPL 使用指引'],
 ...world151.sources,
 ...nature15.sources,
 ['生命之树','按 iNaturalist 选录物种的界、门、纲、目、科、属与种分层。未定阶元会跳过，比较会核对完整分类路径。同一阶元内的排列不代表亲缘远近。','https://www.inaturalist.org/taxa','iNaturalist','https://openstax.org/books/biology/pages/20-key-terms','OpenStax · 分类与系统发育'],
 ['地质年代轴','国际地层委员会（ICS）2026 年 6 月版国际年代地层表，节选并译为中文，省略年龄误差。按早期化石记录或目录年代的起始段归组。年龄范围跨纪且无法确定时保留原始区间。','https://stratigraphy.org/chart/','International Commission on Stratigraphy, 2026','https://creativecommons.org/licenses/by/4.0/','CC BY 4.0','https://paleobiodb.org/','PBDB'],
 ['天体','太阳系参数主要来自 NASA/JPL。系外行星采用 NASA Exoplanet Archive 的行星系统资料，保留有争议标记和可用的论文链接。天体目录有名称和坐标的差异，检索时也可使用编号。','https://ssd.jpl.nasa.gov/planets/phys_par.html','JPL','https://exoplanetarchive.ipac.caltech.edu/','系外行星档案'],
 ['恒星与深空','部分数据由 David Nash 的 HYG 4.1、Mattia Verga 的 OpenNGC 及 Karrie Berglund、Sun Shuwei 的 Stellarium 中国星官资料筛选、翻译、换算。相应衍生数据沿用 CC BY-SA 4.0，星位图仅标出赤道坐标，系外行星大小图使用有明确半径值的记录。','https://github.com/astronexus/HYG-Database','HYG','https://github.com/mattiaverga/OpenNGC','OpenNGC','https://github.com/Stellarium/stellarium/blob/master/skycultures/chinese/index.json','Stellarium'],
 ['生物','使用 iNaturalist 2026 年 12 月 1 日分类名录的选录。中文俗名和分类在不同地区、不同名录间可能有差异。物种名称可查不代表在特定地区有观测记录。','https://www.inaturalist.org/taxa','iNaturalist','https://www.inaturalist.org/taxa/inaturalist-taxonomy.dwca.zip','分类数据包'],
 ['矿物与古生物','国际矿物学协会 IMA–CNMNC《The New IMA List of Minerals》（2026 年 11 月），摘录整理名称、化学式、状态与首次发现地，改编部分沿用 CC BY-SA 3.0。未收录标记为 Q 或 A ? 的记录。无可靠中文名的矿物保留原名。式中元素按目录化学式提取，可能含可替代组分。岩石和矿石另列。古生物记录来自 PBDB，含属、种和其他分类阶元。部分中英文术语及少数岩石释义参考维基百科，适用 CC BY-SA 4.0。','https://cnmnc.units.it/files/editor/IMA_Master_List_(2026-11).pdf','IMA 矿物表','https://www.bgs.ac.uk/discovering-geology/rocks-and-minerals/','BGS','https://paleobiodb.org/','PBDB'],
 ['交互图谱','星图依据 J2000 赤道坐标绘制，赤经向左递增。地理图采用等距圆柱投影，坐标仅用于识别代表点。元素周期表将镧系和锕系单列，数据与类别来自 PubChem。','https://iupac.org/what-we-do/periodic-table-of-elements/','IUPAC','https://www.naturalearthdata.com/','Natural Earth'],
 ['地球与自然','地理名称、代表点和底图来自 Natural Earth。示意图仅供大致定位，河流的标记只代表其中一段。云属依据世界气象组织《国际云图集》整理。','https://www.naturalearthdata.com/downloads/10m-physical-vectors/','Natural Earth','https://cloudatlas.wmo.int/zh-hans/principles-of-cloud-classification-genera.html','世界气象组织'],
 ['元素与物质','化学元素及部分无机物、有机物来自美国国家医学图书馆 PubChem。以原子序数和化合物 CID 区分条目，预测值按来源标注。','https://pubchem.ncbi.nlm.nih.gov/periodic-table/','PubChem'],
 ['深度图鉴','中文解说按主题分段编写，段落编号和末尾的参考资料链接指向相应依据。新加入的深度解说也可以通过全馆搜索找到。','https://science.nasa.gov/','NASA 科学','https://nationalzoo.si.edu/','史密森尼国家动物园','https://www.gia.edu/','美国宝石研究院','https://www.nhm.ac.uk/','伦敦自然史博物馆'],
 ['微观图示','按 PubChem 的电子排布统计中性原子各层电子数，并核对总数与原子序数。二维化学结构以 PubChem CID 对应的 SMILES 数据和 RDKit 绘制，含预测值的条目另有标明。','https://pubchem.ncbi.nlm.nih.gov/','PubChem','https://www.rdkit.org/','RDKit','https://periodic-table.rsc.org/','英国皇家化学会'],
 ['影像使用说明','点击图鉴查看作者、来源链接与相应许可。新收录的 ESA/Hubble 图像依 CC BY 4.0 使用，保留原图标题与署名。部分太空图是多波段合成或局部特写。NASA 图像依各来源的具体条件使用。标本、化石、复原和装架按原记录说明。使用开放许可的图像及其缩放转码版本沿用对应许可。公有领域状态请结合原始文件页及使用地核对。转载时请逐图核对，本站的收录不代表作者或机构背书。','https://esahubble.org/copyright/','ESA/Hubble 授权条款','https://www.nasa.gov/nasa-brand-center/images-and-media/','NASA 影像指引','https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia','Wikimedia Commons'],
 ['网络影像','部分新配图直接加载自 iNaturalist 开放数据存储。浏览这些图片时浏览器会连接图像服务器，资源移动或网络不通时可改查来源页。可选择「内置影像」只看带有本站预览的条目。','https://www.inaturalist.org/pages/help','iNaturalist','https://registry.opendata.aws/inaturalist-open-data/','开放影像库'],
 ['图片与许可','图鉴影像出处、作者和可用的许可链接见图下署名，照片经缩放和格式转换，缩略图可能裁切。阋神星、鸟神星配图由欧洲南方天文台（ESO）发布，属于艺术想象图，未计入「附有影像」筛选。生物图采用 CC0、CC BY 或 CC BY-SA 等开放许可，具体版本详见逐图链接。馆藏图片含标本、装架和复原展示。动物、植物、真菌、矿物、古生物、元素馆的封面为 AI 创作的主题插画，仅用于导航。','https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/3.0/','CC BY-SA 3.0'],
 ['首页影像','今日万象的图像经过版面旋转、裁切与背景合成，星点为装饰。土星来自 NASA/JPL/Space Science Institute，银河系中心背景来自 NASA/JPL-Caltech/ESA/CXC/STScI。宇宙馆为仙女座星系紫外合成影像，地球馆为国际空间站拍摄的喜马拉雅山脉。其余署名见相应图鉴。','https://images.nasa.gov/details/PIA06193','土星','https://images.nasa.gov/details/PIA12348','银河系中心','https://images.nasa.gov/details/PIA15416','NASA/JPL-Caltech','https://images.nasa.gov/details/iss069e003192','NASA/JSC']
 ];
 app.innerHTML=`<div class="wrap page about">${heading('关于万象志')}<h1>资料与署名</h1><p>万象志 V1.9.3「自然影像」 · 2026 年 12 月整理。此版为在本地检索的数据快照，按图鉴条目计数，并未覆盖所有已知自然对象。资料会随研究进展发生变化，请以所列原始记录及最新文献为准。</p>
 <div class="photoDoors"><a href="#gallery?fresh=1">本次补入的主图</a><a href="#credits">查询原图与许可</a></div>
 <section><h2>各馆主图覆盖</h2><p>每个条目只计一次，包含天区图、区域图、彗星观测视场及已标注的图版、复原图和小行星反演模型。同一张系统合影可能对应多颗行星。缺图表示本站仍未收录可核验的主图，相关对象可能另有未检索到的影像。</p>
 <div class="audit191">${groups.map((rs,i)=>{const n=rs.filter(r=>r.m).length;return `<a href="#gallery?h=${i}"><span>${halls[i]}</span><b>${num(n)} / ${num(rs.length)}</b><meter aria-label="${halls[i]}已配图" min="0" max="${rs.length}" value="${n}"></meter><small>本次 +${num(rs.filter(r=>r.image193).length)} · 缺 ${num(rs.length-n)}</small></a>`}).join('')}</div></section>
 <div class="figures">${[['收录条目',A.length],['树中物种',A.filter(life14.valid).length],['已配图条目',A.filter(r=>r.m).length],['本次补入主图',A.filter(r=>r.image193).length],['小行星反演模型',A.filter(r=>r.model193).length],['V1.9.2 补图',A.filter(r=>r.image192).length],['彗星观测视场',A.filter(r=>r.plate192).length],['V1.9.1 补图',A.filter(r=>r.image191).length],['仍缺主图',A.filter(r=>!r.m).length],['V1.9 新增配图',A.filter(r=>r.image19).length],['V1.9 来源图片',A.filter(r=>r.image19&&!r.field19).length],['近红外天区图',A.filter(r=>r.field19==='sky').length],['卫星区域主图',A.filter(r=>r.field19==='ground').length],['新增亮星',A.filter(r=>r.star19).length],['恐龙导读',A.filter(r=>r.note19).length],['V1.7 补图',A.filter(r=>r.image17).length],['三维分子',Object.keys(molecules17).length],['晶体结构',Object.keys(crystals17).length],['V1.6 天文补图',A.filter(r=>r.image16).length],['天文导读',A.filter(r=>r.note16).length],['V1.5 新增物种',A.filter(r=>r.new15).length],['V1.5 补图',A.filter(r=>r.image15).length],['自然札记',A.filter(r=>r.note15).length],['植物资料',A.filter(r=>r.kew15).length],['动物资料',A.filter(r=>r.elton15||r.age15||r.areas15).length],['观测样本',A.reduce((n,r)=>n+(r.obs15?.length||0),0)],['矿物物性增补',A.filter(r=>r.rock15).length],['V1.4 补图',A.filter(r=>r.photo14).length],['含来源配图',A.filter(r=>r.m).length],['行星半径图',A.filter(radius).length],['地理示意',A.filter(r=>r.xy).length],['天球坐标',A.filter(r=>r.f['赤纬（J2000）']).length],['深度图鉴',A.filter(r=>r.feature).length],['V1.2 补图',A.filter(r=>r.fresh).length],['微观图示',A.filter(r=>r.struct||r.shells).length]].map(([t,n])=>`<span><b>${num(n)}</b>${t}</span>`).join('')}</div>
 <div class="photoDoors"><a href="#gallery">影像图库</a><a href="#credits">${I("search",16)}查询配图署名与许可</a></div><p>各项统计可重叠。配图按条目计数，包括来源图片、插画、按坐标联网生成的天区图和区域图。基础名录列出有出处的字段，科普精选另有中文解说。物种、观测源、矿物、地名等采用各自的分类单位。</p>${src.map(([t,d,...links])=>`<section><h2>${t}</h2><p>${d}</p>${links.map((u,i)=>i%2?'':outside(u,links[i+1])).join('')}</section>`).join('')}</div>`
}
function basket(){
 let box=$('#basket');box.hidden=!batch.length||route==='compare';box.innerHTML=`<a href="#compare">${I('compare',18)}对比 ${batch.length} / 4</a><button data-empty title="清空对比" aria-label="清空对比">${I('close',18)}</button>`
}
function syncActions(){
 nav();basket();shelf141.sync();
 $$('[data-fav]').forEach(btn=>{
 const r=ids.get(btn.dataset.fav),on=fav.includes(r.id);btn.classList.toggle('chosen',on);btn.setAttribute('aria-pressed',on);btn.title=(on?'取消收藏':'收藏')+r.n;btn.setAttribute('aria-label',btn.title);
 if(btn.classList.contains('detailfav'))btn.innerHTML=I('save',18)+(on?'已收藏':'收藏图鉴')
 });
 $$('[data-cmp]').forEach(btn=>{
 const r=ids.get(btn.dataset.cmp),on=batch.includes(r.id);if(!r||route==='compare')return;
 const tag=on?'移出对比':'加入对比';btn.classList.toggle('on',on);btn.title=tag+r.n;btn.setAttribute('aria-label',btn.title);btn.innerHTML=I(on?'check':'compare',17)+(btn.classList.contains('tcompare')?'':tag)
 });
}
function load(){
 const [p,args]=location.hash.slice(1).split('?');previous=route;route=(p||'home').split('/')[0];state=Object.fromEntries(new URLSearchParams(args||''));q.value=route==='browse'?(state.q||''):'';
 if($('#zoom').open)$('#zoom').close();
 if($('#filters').open)$('#filters').close();
 if($('#folderBox').open)$('#folderBox').close();
 if(disposeAtlas){disposeAtlas();disposeAtlas=null}
 closeSearch();nav();document.title='万象志 · 宇宙自然图鉴';
 if(route==='entry'&&ids.has(p.split('/')[1]))showEntry(ids.get(p.split('/')[1]));
 else if(route==='browse')catalog();
 else if(route==='life'&&window.OMN_SPECIES)life14.render();
 else if(route==='atlas'&&(!state.mode||['solar','size','scale','era'].includes(state.mode)))space160.render();
 else if(route==='atlas'&&state.mode!=='elements'&&micro17.modes.includes(state.mode))micro17.render();
 else if(route==='atlas'&&state.mode==='range')nature15.render();
 else if(route==='atlas')showAtlas();
 else if(route==='saved')saved();
 else if(route==='gallery'&&typeof gallery19!=='undefined')gallery19.render();
 else if(route==='credits')imageRegistry();
 else if(route==='about')about();
 else if(route==='topics')topics151();
 else if(route==='compare')compare();
 else home();basket();
 if((!window.OMN_OK||!window.OMN_DEEP||!window.OMN_SPECIES||!window.OMN_ERAS||!window.OMN_MEDIA||!window.OMN_15||!window.OMN_IMAGES15||!window.OMN_RECORDS15||!window.OMN_GEO15||!window.OMN_TRAITS15||!window.OMN_ROCKS15||!window.OMN_NOTES15||!window.OMN_IMAGES16||!window.OMN_ESSAY16||!window.OMN_ANIMAL17||!window.OMN_PLANTPICS17||!window.OMN_MIN17||!window.OMN_STARS19||!window.OMN_ANIMAL19||!window.OMN_PLANTPICS19||!window.OMN_PALEOPICS19||!window.OMN_PALEONOTES19||!window.OMN_OBJECTS19||!window.OMN_ANIMAL191||!window.OMN_PLANT191||!window.OMN_MINERAL191||!window.OMN_SPECIMEN191||!window.OMN_MINERAL192||!window.OMN_ANIMAL192||!window.OMN_PLANT192||!window.OMN_SPECIMEN192||!window.OMN_LASCO192||!window.OMN_MINERAL193||!window.OMN_ANIMAL193||!window.OMN_PLANT193||!window.OMN_SPECIMEN193||!window.OMN_LASCO193||typeof fields19==='undefined'||typeof gallery19==='undefined')&&!$('#failure')){const box=document.createElement('div');box.id='failure';box.innerHTML='扩充名录未完整加载，当前仅显示可用条目。 <button type="button">重新加载</button>';box.querySelector('button').onclick=()=>location.reload();app.prepend(box)}
}
let pos=0;
history.scrollRestoration='manual';
window.addEventListener('scroll',()=>{pos=scrollY},{passive:true});
function setLocation(url){
 if(url===location.hash){window.scrollTo(0,0);return}
 history.replaceState({...history.state,y:scrollY},'');history.pushState({inside:true},'',url);load();window.scrollTo(0,0);
}
window.addEventListener('popstate',()=>{load();window.scrollTo(0,history.state?.y||0)});
$('#searchBar').onsubmit=e=>{e.preventDefault();let txt=q.value.trim();closeSearch();setLocation(browse({q:txt}))};
document.addEventListener('change',e=>{
 const k=e.target.dataset.param;if(!k)return;let updated={[k]:e.target.value};setLocation(routeLink(updated))
});
document.addEventListener('click',e=>{
 let el=e.target.closest('button,a');
 if(!e.target.closest('#finder')||e.target.closest('#finder a'))closeSearch();
 if(e.target.id==='zoom')$('#zoom').close();
 if(!el)return;
 if(el.tagName==='A'&&el.getAttribute('href')?.startsWith('#')&&!e.metaKey&&!e.ctrlKey){
  e.preventDefault();addMode=false;setLocation(el.getAttribute('href'));return
 }
 const d=el.dataset;
 if(d.fav){shelf141.toggle(d.fav);return}
 if(d.fileTo){shelf141.assign(d.fileTo);return}
 if(d.cmp||'empty' in d||d.example){
  const id=d.cmp;
  if(d.example)batch=d.example.split(',');
  else if('empty' in d)batch=[];
  else if(batch.includes(id))batch=batch.filter(s=>s!==id);
  else if(batch.length===4){tip('最多对比 4 条，请先移出一条');return}
  else batch.push(id);
  save('batch',batch);addMode=false;if(route==='compare')compare();syncActions()
 }
 if(d.slide||d.dot!=null){heroIndex=d.slide?(heroIndex+slides.length+Number(d.slide))%slides.length:+d.dot;feature()}
 if(d.view){view=d.view;save('layout',view);if(route==='saved')saved();else catalog()}
 if(el.id==='chooseFilters')openFilters();
 if(el.id==='random'&&activeResults.length)setLocation(detailUrl(activeResults[Math.floor(Math.random()*activeResults.length)]));

 if(el.id==='back')history.back();
 if(el.id==='up')window.scrollTo({top:0,behavior:'smooth'});
 if(el.id==='clearHist'){if(el.textContent==='清空足迹'){el.textContent='确认清空全部足迹';return}hist=[];save('hist',hist);setLocation('#saved?tab=hist');saved()}
 if(el.id==='openZoom'){
 zoomEntry(ids.get(location.hash.split('/')[1].split('?')[0]));
 }
 if(el.id==='closeZoom')$('#zoom').close();
});
let touch;
app.addEventListener('touchstart',e=>{touch=e.target.closest('#hero')?e.changedTouches[0]:null},{passive:true});
app.addEventListener('touchend',e=>{if(!touch||!$('#hero'))return;let dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy)){heroIndex=(heroIndex+slides.length+(dx<0?1:-1))%slides.length;feature()}touch=null},{passive:true});

shelf141.init();
$('#q').disabled=false;
$('#findBtn').disabled=false;
load();
setTimeout(warmup,80);
