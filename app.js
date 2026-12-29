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
function tip(t){$('#notice').textContent=t;$('#notice').className='live';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#notice').className='',2200)}
function save(k,v){try{localStorage.setItem('omn1.'+k,JSON.stringify(v))}catch{tip('浏览器未开放存储，本次更改仅在当前页面保留')}}
function hash(s){let r=2166136261;for(const c of s)r=Math.imul(r^c.codePointAt(0),16777619);return (r>>>0).toString(36)}
const isDeep=r=>!!r.d&&!r.f.确认状态;
const radius=r=>r.c==='系外行星'&&parseFloat(r.f.半径)>0?parseFloat(r.f.半径):0;
const hasPlot=r=>!!(radius(r)||r.xy||r.f['赤纬（J2000）']||r.f.元素符号||r.f.化学式);
const ready=['土星','大熊猫','银杏','毒蝇伞','紫水晶','霸王龙','极光','碳','火星','仙女座星系','地球','哈雷彗星','北极狐','莲','香菇','赤铁矿','三角龙','喜马拉雅山脉','水','人马座 A*','天狼星','蟹状星云','太阳','月球','木星','海王星','石英','西方蜜蜂','绿萝','积雨云','铁','猎豹','银河系','玫瑰','金刚石','三叶虫','青藏高原','氧','比邻星 b','石墨','氢','长江','黑脉金斑蝶','铁线蕨','蓝鲸','火山喷发','积云','太平洋','翠鸟'];
const priority=new Map(ready.map((n,i)=>[n,500-i]));
A.forEach((r,i)=>{
 r.id=hash([r.h,r.n,r.e].join('~'));ids.set(r.id,r);if(!byName.has(r.n))byName.set(r.n,r);groups[r.h].push(r);
 let m=counts[r.h];m.set(r.c,(m.get(r.c)||0)+1);
 r.rank=priority.get(r.n)||((isDeep(r)?24:0)+(r.m?10:0)+(hasPlot(r)?3:0));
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
 $('#nav').innerHTML=keys.map((k,i)=>`<a href="#${k}" class="${(route==='entry'?'browse':route)===k?'current':''}">${I(navIcons[i],18)}<span>${labels[i]}</span>${k==='compare'&&batch.length?`<b>${batch.length}</b>`:''}</a>`).join('');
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
 <div class="wrap homebody"><div class="sectionhead"><h2>探索图鉴</h2><span class="num">8 个分馆 <em>·</em> ${num(A.length)} 条记录</span><a href="#browse" class="quiet">${I('grid',16)}全部条目</a></div>
 <div class="hallgrid">${halls.map((n,h)=>`<a class="hall h${h}" href="${browse({h})}"><img src="img/${covers[h]}.svg" alt=""><div class="tagicon">${I(marks[h],20)}</div><div class="hallname"><h3>${n}</h3><span>${num(groups[h].length)} 条</span></div></a>`).join('')}</div>
 ${atlasDoors()}
 ${hist.length?`<div class="sectionhead"><h2>继续探索</h2><a class="quiet" href="#saved?tab=hist">浏览足迹</a></div><div class="items">${hist.slice(0,4).map(id=>tile(ids.get(id))).join('')}</div>`:''}
 <div class="sectionhead"><h2>精选图鉴</h2><button class="quiet" id="refresh">${I('random',19)}换一组</button></div>
 <div class="items" id="special"></div>
 <a class="sourceNote" href="#about">${I('info',17)}馆封使用主题插画与观测影像，查看资料来源及署名</a></div>`;
 feature();special(true);requestAnimationFrame(()=>{if(route==='home')drawDoors()})
}
function special(first=false){
 let picked=first?['火星','北极狐','紫水晶','霸王龙','蟹状星云','银杏','毒蝇伞','极光'].map(n=>byName.get(n)):order.filter(r=>r.m&&isDeep(r)).map(r=>[Math.random(),r]).sort((a,b)=>a[0]-b[0]).slice(0,8).map(a=>a[1]);
 $('#special').innerHTML=picked.filter(Boolean).map(tile).join('')
}
let indexed=0;
function indexChunk(limit){
 const stop=Math.min(A.length,limit);
 while(indexed<stop){
 const r=A[indexed++];
 r.name=norm(r.n);r.en=norm(r.e);r.alias=norm(r.a);r.more=norm([r.c,halls[r.h],r.d,...Object.values(r.f)].join('|'));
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
function smallIcon(r){return r.m?`<img class="tiny" alt="" src="img/${r.m[0]}.svg">`:`<i class="tiny h${r.h}">${I(marks[r.h])}</i>`}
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

document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','SELECT'].includes(document.activeElement.tagName)&&!$('#zoom').open&&!$('#filters').open){e.preventDefault();q.focus();q.select()}if(e.key==='Escape')closeSearch();if(e.key==='ArrowDown'&&document.activeElement===q){let a=$('#suggest a');if(a){e.preventDefault();a.focus()}}});
window.addEventListener('resize',drawStars);


function chart(r,full=false){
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
function media(r,full=false){
 return `<div class="visual h${r.h} ${r.m?'haspic':''} ${r.h===0?'space':''}">${r.m?`<img loading="${full?'eager':'lazy'}" src="img/${r.m[0]}.svg" alt="${esc(r.n)}">`:chart(r,full)}${full&&r.m?`<button id="openZoom" aria-label="查看大图">${I('expand')}</button>`:''}</div>`
}
function tile(r){
 let on=batch.includes(r.id),all=r.f.确认状态,main=r.f['地质年代']||r.f['科名']||r.f.科?.split(' · ')[0]||r.f.发现方法||r.f['所在星座']||r.f.晶系||r.f.元素类别||r.f.区域;
 return `<article class="tile h${r.h}"><a href="${detailUrl(r)}">${media(r)}<div class="tinfo"><div class="miniMeta">${esc(r.c)}${all?' · <span class="warn">存在争议</span>':main?' · '+esc(main):''}</div><h3 title="${esc(r.n)}">${esc(r.n)}</h3><p>${esc(sub(r))}</p></div></a>${bm(r)}<button data-cmp="${r.id}" aria-label="${on?'移出对比':'加入对比'}${esc(r.n)}" class="tcompare ${on?'on':''}" title="${on?'移出对比':'加入对比'}">${I(on?'check':'compare',16)}</button></article>`
}
function empty(title,txt,target='#browse',name='探索全部图鉴'){
 return `<div class="empty">${I('compass',40)}<h3>${title}</h3><p>${txt}</p><a href="${target}" class="linebtn">${name}</a></div>`
}
function heading(t){return `<div class="breadcrumb"><a href="#home">首页</a> ${I('next',13)} ${t}</div>`}
function layout(){return `<div class="switch">${['grid','list'].map((v,i)=>`<button data-view="${v}" aria-pressed="${view===v}" title="${i?'列表':'网格'}" aria-label="${i?'列表':'网格'}视图">${I(v,18)}</button>`).join('')}</div>`}
function opt(k,v,sel){return `<option value="${esc(k)}" ${String(k)===String(sel)?'selected':''}>${esc(v)}</option>`}
function sel(id,options,value,text){return `<select aria-label="${text}" data-param="${id}">${options.map(([k,v])=>opt(k,v,value)).join('')}</select>`}
function routeLink(changed={}){return link(route,{...state,p:null,...changed})}
function pages(results){
 const n=results.length,sz=24,total=Math.ceil(n/sz),page=Math.max(1,Math.min(+state.p||1,total)),items=results.slice((page-1)*sz,page*sz);
 let ns=[...new Set([1,page-2,page-1,page,page+1,page+2,total].filter(v=>v>0&&v<=total))].sort((a,b)=>a-b);
 return `<div class="items ${view==='list'?'rowlist':''}">${items.map(tile).join('')}</div>${total>1?`<div class="pagination">${page>1?`<a rel="prev" href="${routeLink({p:page-1})}" aria-label="上一页">${I('prev',17)}</a>`:''}${ns.map((v,i)=>(v-ns[i-1]>1?'<span>…</span>':'')+`<a class="${v===page?'active':''}" href="${routeLink({p:v})}">${v}</a>`).join('')}${page<total?`<a rel="next" href="${routeLink({p:page+1})}" aria-label="下一页">${I('next',17)}</a>`:''}</div>`:''}`
}
let activeResults=[];
function catalog(){
 let h=+state.h,hasH=!!halls[h],txt=state.q||'',cat=state.c||'',a=txt?find(txt):order;
 const total=a.length,lens=halls.map((_,i)=>a.reduce((n,r)=>n+(i===r.h),0));
 if(hasH)a=a.filter(r=>r.h===h);
 let cats=[...new Set(a.map(r=>r.c))];
 if(cat)a=a.filter(r=>r.c===cat);
 const raw=a,fields=facetsFor(hasH?h:null,raw);
 const applied=readFacets(state,fields,raw);
 a=narrow(raw,applied);
 filterContext={raw,fields,applied};
 const facet=fields.length?`<button class="filterBtn" id="chooseFilters">${I('list',17)}组合筛选${applied.length?' · '+applied.length:''}</button>`:'';
 if(state.kind==='photo')a=a.filter(r=>r.m);
 if(state.kind==='added')a=a.filter(r=>r.added);
 if(state.kind==='text')a=a.filter(isDeep);
 if(state.kind==='plot')a=a.filter(hasPlot);
 if(state.kind==='disputed')a=a.filter(r=>r.f.确认状态);
 if(state.sort==='az')a=a.slice().sort((x,y)=>x.n.localeCompare(y.n,'zh-CN'));
 if(state.sort==='en')a=a.slice().sort((x,y)=>x.e.localeCompare(y.e,'en',{numeric:true}));
 if(state.sort==='recent')a=a.slice().sort((x,y)=>parseInt(y.f.发现年份||0)-parseInt(x.f.发现年份||0));
 activeResults=a;
 let name=txt?'搜索结果':hasH?halls[h]:'探索图鉴';
 let title=txt?`“${esc(txt)}”`:hasH?halls[h]:'探索图鉴';
 const kinds=[['','全部资料'],['photo','附有影像'],['text','科普精选'],['plot','数据图示'],['added','本版新增']];
 if(!hasH||h===0)kinds.push(['disputed','存在争议']);
 const sorts=[['',txt?'相关度优先':'精选优先'],['az','按中文名'],['en','按英文名']];
 if(h===0||h===7)sorts.push(['recent','按发现年份']);
 app.innerHTML=`<div class="wrap page">${heading(hasH?`<a href="#browse">探索</a>${I('next',13)}${name}`:name)}
 <div class="pagehead"><div><h1>${title}</h1><p>${txt?'从名称、别名、学名、编号及资料字段中查找':hasH?intro[h]:'选择分馆，或用中文名、学名、化学式和天体编号搜索。'}</p></div>
 <button class="linebtn" id="random" ${a.length?'':'disabled'}>${I('random',18)}随机探索</button></div>
 <div class="tabs halls">${['全部',...halls].map((name,i)=>`<a class="${(i===0&&!hasH)||h===i-1?'active':''}" href="${browse({q:txt,h:i?i-1:null})}">${name}${txt?'<small>'+num(i?lens[i-1]:total)+'</small>':''}</a>`).join('')}</div>
 ${hasH&&cats.length?`<div class="types">${['',...cats].map(c=>`<a class="${c===cat?'active':''}" href="${browse({q:txt,h,c,sort:state.sort,kind:state.kind})}">${esc(c||'全部类型')}</a>`).join('')}</div>`:''}
 ${currentFilters(applied,hasH?h:null)}
 <div class="toolbar"><div class="count">共 <b>${num(a.length)}</b> 条</div>${txt||cat||applied.length||state.kind?`<a class="clear" href="${browse({h:hasH?h:null})}">清除筛选</a>`:''}<div class="controls">${facet}${sel('kind',kinds,state.kind,'资料类型')}${sel('sort',sorts,state.sort,'排序')}${layout()}</div></div>
 ${a.length?pages(a):empty('没有符合条件的记录','试试其他名称，或减少筛选条件。',browse({h:hasH?h:null}),'清空查询条件')}</div>`
}
function saved(){
 const log=state.tab==='hist',ls=log?hist:fav;
 let a=ls.map(id=>ids.get(id));if(halls[+state.h])a=a.filter(r=>r.h===+state.h);
 app.innerHTML=`<div class="wrap page">${heading('我的收藏')}<div class="pagehead"><div><h1>我的图鉴</h1><p>收藏和最近浏览的 100 条记录保存在当前浏览器中。</p></div></div>
 <div class="tabs"><a href="#saved" class="${!log?'active':''}">收藏夹 · ${fav.length}</a><a href="#saved?tab=hist" class="${log?'active':''}">浏览足迹 · ${hist.length}</a></div>
 <div class="toolbar">${log&&hist.length?'<button id="clearHist" class="clear">清空足迹</button>':'<span></span>'}<div class="controls">${sel('h',[['','全部分馆'],...halls.map((n,h)=>[h,n])],state.h,'分馆')}${layout()}</div></div>
 ${a.length?pages(a):empty(ls.length?'这个馆还没有记录':log?'还没有足迹':'还没有收藏','翻开一张图鉴，点击书签就能把它留在这里。')}</div>`
}
function credit(r){
 if(!r.m){
  if(radius(r))return '半径比例示意 · 蓝色为地球，金色为该天体。颜色仅用于区分。';
  if(r.xy)return '地理位置示意 · 标记取自 Natural Earth 图形内的代表点，仅供定位。';
  if(r.f['赤纬（J2000）'])return 'J2000 赤道坐标示意 · 横轴为赤经，纵轴为赤纬。';
  if(r.f.化学式)return '化学式 · 按来源所列组成展示';
  if(r.h===7)return '元素符号 · 左上角数字为原子序数';
  return '分类标识 · 此条目未附实物影像';
 }
 const [,a,l,u,lu]=r.m;
 if(r.h===6||r.h===0)return esc(l)+' · '+outside(u,a)+(lu?' · '+outside(lu,'CC BY 4.0'):'');
 const lic=lu||({'CC0':'https://creativecommons.org/publicdomain/zero/1.0/','CC BY':'https://creativecommons.org/licenses/by/4.0/','CC BY-SA':'https://creativecommons.org/licenses/by-sa/4.0/'})[l];
 return (r.h===5?'馆藏或复原展示':r.h===4?'标本':'物种影像')+' · '+outside(u,a)+' · '+(lic?outside(lic,l):esc(l))
}
const ties=[
 ['银河系','人马座 A*','人马座 A* 位于银河系中心。','https://www.eso.org/public/news/eso2208-eht-mw/'],
 ['室女座 A 星系','M87*','这是室女座 A 星系中心的超大质量黑洞。','https://www.eso.org/public/news/eso1907/'],
 ['闪电','雷','闪电通道中空气迅速膨胀产生声波。','https://cloudatlas.wmo.int/zh-hans/thunder.html'],
 ['火星','赤铁矿','机会号在火星子午线高原发现了含赤铁矿的小球。','https://science.nasa.gov/resource/meridiani-planum-2/'],
 ['赤铁矿','氧化铁','赤铁矿的化学式为 Fe₂O₃。','https://pubs.usgs.gov/sir/2017/5118/elements/Hematite/Hmtt_txt.html'],
 ['赤铁矿','铁矿石','赤铁矿是重要的铁矿石矿物。','https://www.usgs.gov/centers/national-minerals-information-center/iron-ore-statistics-and-information'],
 ['赤铁矿','铁','赤铁矿可作为提取铁的矿物原料。','https://pubs.usgs.gov/sir/2017/5118/elements/Hematite/Hmtt_txt.html'],
 ['石英','紫水晶','紫水晶是紫色的石英。','https://www.gia.edu/amethyst'],
 ['土星','土卫六','土卫六是土星最大的卫星。','https://science.nasa.gov/saturn/moons/titan/'],
 ['地球','月球','月球是地球唯一的天然卫星。','https://science.nasa.gov/moon/facts/'],
 ['地球','太平洋','从太空看，地球表面大部分被海洋覆盖。','https://science.nasa.gov/earth/facts/'],
 ['太阳','氢','太阳核心的氢聚变释放出能量。','https://science.nasa.gov/sun/facts/'],
 ['太阳','极光','太阳活动会影响地球上极光的强度和范围。','https://science.nasa.gov/sun/auroras/'],
 ['金刚石','石墨','相同的碳元素组成了两种不同的晶体结构。','https://pubchem.ncbi.nlm.nih.gov/element/6']
];
function neighbors(r){
 let matched=ties.filter(a=>a[0]===r.n||a[1]===r.n).map(([x,y,t,u])=>[byName.get(x===r.n?y:x),t,u]).filter(v=>v[0]);
 const seen=new Set([r.id,...matched.map(([m])=>m.id)]);
 const add=(it,t)=>{if(it&&!seen.has(it.id)&&matched.length<4){matched.push([it,t]);seen.add(it.id)}};
 if(r.f.环绕天体)add(byName.get(r.f.环绕天体),'它所环绕的天体');
 if(radius(r))add(byName.get('地球'),'半径对照基准');
 if(r.f.组成元素||r.f.式中元素)(r.f.组成元素||r.f.式中元素).split('、').forEach(n=>add(groups[7].find(x=>x.n===n&&x.f.元素符号),'式中元素'));
 if(r.f.元素符号)for(let it of groups[7])if(it.f.组成元素?.split('、').includes(r.n))add(it,'含有'+r.n+'元素');
 for(let k of ['宿主星','属','科','科名','所在星座','环绕天体','晶系','元素类别'])if(r.f[k])for(let it of groups[r.h])if(r.f[k]===it.f[k])add(it,'相同'+k+' · '+r.f[k].split(' · ')[0]);
 for(let it of order){if(matched.length>=4)break;if(it.h===r.h&&r.c===it.c)add(it,'同类 · '+r.c)}
 return matched.slice(0,4).map(([it,t,u])=>`<div class="rel">${shortItem(it)}<p>${esc(t)} ${u?outside(u,'依据'):''}</p></div>`).join('')
}


function showEntry(r){
 const h=r.h,selected=batch.includes(r.id);
 document.title=r.n+' · 万象志';
 hist=[r.id,...hist.filter(id=>id!==r.id)].slice(0,100);save('hist',hist);
 const pairs=Object.entries(r.f).map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${fieldJump(r,k,v)}</dd></div>`).join('');
 app.innerHTML=`<div class="wrap page details"><div class="breadcrumb">${history.state?.inside?'<button id="back">返回</button>':'<a href="#home">首页</a>'}${I('next',13)}<a href="${browse({h})}">${halls[h]}</a>${I('next',13)}<a href="${browse({h,c:r.c})}">${esc(r.c)}</a></div>
 <div class="spread"><div class="left"><figure>${media(r,true)}<figcaption>${credit(r)}</figcaption></figure>
 ${r.xy&&r.m?`<figure><div class="submap">${chart(r)}</div><figcaption>Natural Earth · 代表点仅供定位</figcaption></figure>`:''}</div>
 <div class="copy"><div class="miniMeta">${I(marks[h],18)}${esc(r.c)} <em>·</em> ${r.f.确认状态?'<span class="warn">存在争议</span>':isDeep(r)?'科普精选':r.m?'影像图鉴':'基础名录'}</div>
 <h1>${esc(r.n)}</h1>${r.e!==r.n?`<p class="latin">${esc(r.e)}</p>`:''}
 <div class="actions">${button('data-fav="'+r.id+'"',fav.includes(r.id)?'已收藏':'收藏图鉴','save','linebtn bookmark detailfav '+(fav.includes(r.id)?'chosen':''))}${button('data-cmp="'+r.id+'"',selected?'移出对比':'加入对比',selected?'check':'compare')}</div>
 ${entryLinks(r)}${r.d?`<p class="story">${esc(r.d)}</p>`:''}<dl>${pairs}${r.a&&r.a!==r.e?`<div class="alias"><dt>别名与检索词</dt><dd>${esc(r.a)}</dd></div>`:''}</dl>
 <div class="ref"><h3>资料来源</h3>${outside(r.url,r.s)}${r.extra?outside(r.extra[1],r.extra[0]):''}<small>整理于 2026 年 12 月 · <a href="#about">收录与署名说明</a></small></div>
 </div></div><div class="sectionhead"><h2>关联探索</h2></div><div class="related">${neighbors(r)}</div></div>`
}
function compare(){
 let b=batch.map(id=>ids.get(id)),fields=[...new Set(b.flatMap(r=>Object.keys(r.f)))];
 fields.sort((x,y)=>b.filter(r=>r.f[y]).length-b.filter(r=>r.f[x]).length);
 app.innerHTML=`<div class="wrap page">${heading('对比')}<div class="pagehead"><div><h1>万物对比</h1><p>选择 2 至 4 条图鉴。优先展示共有参数，横线表示未收录或不适用。</p></div>${b.length?button('data-empty','清空对比','close'):''}</div>
 <div class="pickers">${b.map(r=>`<div class="chosenObj">${smallIcon(r)}<span>${esc(r.n)}</span><button data-cmp="${r.id}" aria-label="移出${esc(r.n)}">${I('close',16)}</button></div>`).join('')}${b.length<4?'<button class="linebtn" id="addNew">'+I('plus',18)+'添加条目</button>':''}</div>
 ${b.length<4?`<div class="comparefind" ${b.length>=2&&!addMode?'hidden':''}><label>${I('search',18)}<input type="search" id="cq" autocomplete="off" placeholder="在全部图鉴中查找" aria-label="搜索对比条目" maxlength="100"></label><div id="comparehits"></div></div>`:''}
 ${b.length<2?`<div class="sectionhead"><h2>试试这些对比</h2></div><div class="examples">${[['地球','火星'],['赤铁矿','磁铁矿'],['大熊猫','小熊猫'],['金','银']].map(ls=>`<button data-example="${ls.map(n=>byName.get(n).id).join(',')}">${smallIcon(byName.get(ls[0]))}${ls.join('　与　')}${smallIcon(byName.get(ls[1]))}</button>`).join('')}</div>`:
 `<div class="tablewrap"><table><thead><tr><th>图鉴</th>${b.map(r=>`<th><a href="${detailUrl(r)}">${media(r)}${esc(r.n)}</a></th>`).join('')}</tr></thead><tbody><tr><th>类型</th>${b.map(r=>`<td>${esc(r.c)}</td>`).join('')}</tr>${fields.map(k=>`<tr><th>${esc(k)}</th>${b.map(r=>`<td>${esc(r.f[k]??'—')}</td>`).join('')}</tr>`).join('')}<tr><th>资料来源</th>${b.map(r=>`<td>${outside(r.url,r.s)}</td>`).join('')}</tr></tbody></table></div>`}</div>`;
 if($('#cq')){
 const f=()=>{let a=find($('#cq').value).filter(r=>!batch.includes(r.id));if(b.length&&!$('#cq').value)a.sort((x,y)=>Number(y.c===b[0].c)-Number(x.c===b[0].c));
 $('#comparehits').innerHTML=a.slice(0,6).map(r=>`<button data-cmp="${r.id}" class="short">${smallIcon(r)}<span>${esc(r.n)}<small>${esc(r.c)}</small></span>${I('plus',17)}</button>`).join('')||'<p>没有找到可添加的条目</p>'};
 f();$('#cq').oninput=f;$('#addNew').onclick=()=>{$('.comparefind').hidden=false;$('#cq').focus()};
 }
}
function about(){
 const src=[
 ['天体','太阳系参数主要来自 NASA/JPL。系外行星采用 NASA Exoplanet Archive 的行星系统资料，保留有争议标记和可用的论文链接。天体目录有名称和坐标的差异，检索时也可使用编号。','https://ssd.jpl.nasa.gov/planets/phys_par.html','JPL','https://exoplanetarchive.ipac.caltech.edu/','系外行星档案'],
 ['恒星与深空','部分数据由 David Nash 的 HYG 4.1、Mattia Verga 的 OpenNGC 及 Karrie Berglund、Sun Shuwei 的 Stellarium 中国星官资料筛选、翻译、换算。相应衍生数据沿用 CC BY-SA 4.0，星位图仅标出赤道坐标，系外行星大小图使用有明确半径值的记录。','https://github.com/astronexus/HYG-Database','HYG','https://github.com/mattiaverga/OpenNGC','OpenNGC','https://github.com/Stellarium/stellarium/blob/master/skycultures/chinese/index.json','Stellarium'],
 ['生物','使用 iNaturalist 2026 年 12 月 1 日分类名录的选录。中文俗名和分类在不同地区、不同名录间可能有差异。物种名称可查不代表在特定地区有观测记录。','https://www.inaturalist.org/taxa','iNaturalist','https://www.inaturalist.org/taxa/inaturalist-taxonomy.dwca.zip','分类数据包'],
 ['矿物与古生物','国际矿物学协会 IMA–CNMNC《The New IMA List of Minerals》（2026 年 11 月），摘录整理名称、化学式、状态与首次发现地，改编部分沿用 CC BY-SA 3.0。未收录标记为 Q 或 A ? 的记录。无可靠中文名的矿物保留原名。式中元素按目录化学式提取，可能含可替代组分。岩石和矿石另列。古生物记录来自 PBDB，含属、种和其他分类阶元。部分中英文术语及少数岩石释义参考维基百科，适用 CC BY-SA 4.0。','https://cnmnc.units.it/files/editor/IMA_Master_List_(2026-11).pdf','IMA 矿物表','https://www.bgs.ac.uk/discovering-geology/rocks-and-minerals/','BGS','https://paleobiodb.org/','PBDB'],
 ['交互图谱','星图依据 J2000 赤道坐标绘制，赤经向左递增。地理图采用等距圆柱投影，坐标仅用于识别代表点。元素周期表将镧系和锕系单列，数据与类别来自 PubChem。','https://iupac.org/what-we-do/periodic-table-of-elements/','IUPAC','https://www.naturalearthdata.com/','Natural Earth'],
 ['地球与自然','地理名称、代表点和底图来自 Natural Earth。示意图仅供大致定位，河流的标记只代表其中一段。云属依据世界气象组织《国际云图集》整理。','https://www.naturalearthdata.com/downloads/10m-physical-vectors/','Natural Earth','https://cloudatlas.wmo.int/zh-hans/principles-of-cloud-classification-genera.html','世界气象组织'],
 ['元素与物质','化学元素及部分无机物、有机物来自美国国家医学图书馆 PubChem。以原子序数和化合物 CID 区分条目，预测值按来源标注。','https://pubchem.ncbi.nlm.nih.gov/periodic-table/','PubChem'],
 ['图片与许可','图鉴影像出处、作者和可用的许可链接见图下署名，照片经缩放和格式转换，缩略图可能裁切。生物图采用 CC0、CC BY 4.0 或 CC BY-SA 4.0。馆藏图片含标本、装架和复原展示。动物、植物、真菌、矿物、古生物、元素馆的封面为 AI 创作的主题插画，仅用于导航。','https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/3.0/','CC BY-SA 3.0'],
 ['首页影像','今日万象的图像经过版面旋转、裁切与背景合成，星点为装饰。土星来自 NASA/JPL/Space Science Institute，银河系中心背景来自 NASA/JPL-Caltech/ESA/CXC/STScI。宇宙馆为仙女座星系紫外合成影像，地球馆为国际空间站拍摄的喜马拉雅山脉。其余署名见相应图鉴。','https://images.nasa.gov/details/PIA06193','土星','https://images.nasa.gov/details/PIA12348','银河系中心','https://images.nasa.gov/details/PIA15416','NASA/JPL-Caltech','https://images.nasa.gov/details/iss069e003192','NASA/JSC']
 ];
 app.innerHTML=`<div class="wrap page about">${heading('关于万象志')}<h1>资料与署名</h1><p>万象志 V1.1 · 2026 年 12 月整理。此版为在本地检索的数据快照，按图鉴条目计数，并未覆盖所有已知自然对象。资料会随研究进展发生变化，请以所列原始记录及最新文献为准。</p>
 <div class="figures">${[['收录条目',A.length],['含来源影像',A.filter(r=>r.m).length],['行星半径图',A.filter(radius).length],['地理示意',A.filter(r=>r.xy).length],['天球坐标',A.filter(r=>r.f['赤纬（J2000）']).length],['科普精选',A.filter(isDeep).length]].map(([t,n])=>`<span><b>${num(n)}</b>${t}</span>`).join('')}</div>
 <p>各项统计可重叠。基础名录列出有出处的字段，科普精选另有中文解说。物种、观测源、矿物、地名等采用各自的分类单位。</p>${src.map(([t,d,...links])=>`<section><h2>${t}</h2><p>${d}</p>${links.map((u,i)=>i%2?'':outside(u,links[i+1])).join('')}</section>`).join('')}</div>`
}
function basket(){
 let box=$('#basket');box.hidden=!batch.length||route==='compare';box.innerHTML=`<a href="#compare">${I('compare',18)}对比 ${batch.length} / 4</a><button data-empty title="清空对比" aria-label="清空对比">${I('close',18)}</button>`
}
function syncActions(){
 nav();basket();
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
 if(disposeAtlas){disposeAtlas();disposeAtlas=null}
 closeSearch();nav();document.title='万象志 · 宇宙自然图鉴';
 if(route==='entry'&&ids.has(p.split('/')[1]))showEntry(ids.get(p.split('/')[1]));
 else if(route==='browse')catalog();
 else if(route==='atlas')showAtlas();
 else if(route==='saved')saved();
 else if(route==='about')about();
 else if(route==='compare')compare();
 else home();basket();
 if(!window.OMN_OK&&!$('#failure')){const box=document.createElement('div');box.id='failure';box.innerHTML='扩充名录未完整加载，当前仅显示可用条目。 <button type="button">重新加载</button>';box.querySelector('button').onclick=()=>location.reload();app.prepend(box)}
}
let pos=0;
history.scrollRestoration='manual';
window.addEventListener('scroll',()=>{pos=scrollY},{passive:true});
function setLocation(url){
 if(url===location.hash){window.scrollTo(0,0);return}
 history.replaceState({...history.state,y:scrollY},'');history.pushState({inside:true},'',url);load();window.scrollTo(0,0)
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
 if(d.fav){let id=d.fav,remove=fav.includes(id);fav=remove?fav.filter(s=>s!==id):[id,...fav];save('fav',fav);if(route==='saved'&&state.tab!=='hist')saved();syncActions();tip(remove?'已取消收藏':'已收藏「'+ids.get(id).n+'」')}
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
 if(el.id==='refresh')special();
 if(el.id==='back')history.back();
 if(el.id==='up')window.scrollTo({top:0,behavior:'smooth'});
 if(el.id==='clearHist'){if(el.textContent==='清空足迹'){el.textContent='确认清空全部足迹';return}hist=[];save('hist',hist);saved()}
 if(el.id==='openZoom'){
 const r=ids.get(location.hash.split('/')[1].split('?')[0]),dlg=$('#zoom');dlg.innerHTML=`<button id="closeZoom" aria-label="关闭大图">${I('close')}</button><img src="img/${r.m[0]}.svg" alt="${esc(r.n)}"><figcaption>${credit(r)}</figcaption>`;dlg.showModal()
 }
 if(el.id==='closeZoom')$('#zoom').close();
});
let touch;
app.addEventListener('touchstart',e=>{touch=e.target.closest('#hero')?e.changedTouches[0]:null},{passive:true});
app.addEventListener('touchend',e=>{if(!touch||!$('#hero'))return;let dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy)){heroIndex=(heroIndex+slides.length+(dx<0?1:-1))%slides.length;feature()}touch=null},{passive:true});

$('#q').disabled=false;
$('#findBtn').disabled=false;
load();
setTimeout(warmup,80);
