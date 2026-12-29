'use strict';
// 万物关联。资料关系进入路径检索，共同分类只给出浏览线索。
const network13=(()=>{
const types={space:'天体关系',food:'食物网',habitat:'栖息分布',ecology:'生态关系',geology:'地质关系',composition:'物质组成',process:'自然过程',location:'地理位置',classification:'类别归属',similar:'共同特征'};
const tagIcon=(s=19)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.6" aria-hidden="true"><path d="M9 5 5 15m1 1 12 2M12 5l6 11M4 15l14-6"/><circle cx="10" cy="4" r="2.6"/><circle cx="4.5" cy="16" r="2.7"/><circle cx="19" cy="18" r="3"/><circle cx="19" cy="8.5" r="1.7"/></svg>`;
let graph,segments,stats;
const categoryKey=(r,k)=>r.h+'/'+k+'/'+(k==='类别'?r.c:r.f[k]);
const fieldKeys=r=> r.h===0?['宿主星','所在星座','环绕天体']:r.h<4?['属','科','目']:r.h===4?['所属材料','陨石分类','晶系']:r.h===5?['科名','早期化石记录']:r.h===6?['区域','地理分区']:['元素类别'];

const defaultStar='https://science.nasa.gov/solar-system/solar-system-facts/';
function index(){
 if(graph)return;
 const edges=new Map(),g=new Map(),segmentsMap=new Map();
 function join(i,j,l,rev,why,author,url,type,manual=false){
  if(!A[i]||!A[j]||i===j||!why||!l||!rev||!/^https:\/\//.test(url))return;
  const key=Math.min(i,j)*A.length+Math.max(i,j);
  if(edges.has(key))return;
  const data={i,j,l,rev,why,author,url,type,manual};
  edges.set(key,data);
  for(const [a,b,label] of [[i,j,l],[j,i,rev]]){
   if(!g.has(a))g.set(a,[]);
   g.get(a).push({j:b,label,data})
  }
 }
 for(let params of (window.OMN_RELATIONS||[]))join(...params,true);
 const elementsByName=new Map(groups[7].filter(r=>r.f.元素符号).map(r=>[r.n,r.ix]));
 const starByName=new Map(groups[0].filter(r=>r.c==='恒星').map(r=>[r.e,r]));
 const solarHosts=new Map(groups[0].filter(r=>r.c==='行星'||r.c==='矮行星').map(r=>[r.n,r]));
 starByName.set('Proxima Cen',byName.get('比邻星'));
 for(let i=0;i<A.length;i++){
  const r=A[i],f=r.f;
  if(r.h===0){
   if(r.c==='行星'||r.c==='矮行星'||r.c==='小行星'){
    const src=r.c==='小行星'?'https://science.nasa.gov/solar-system/asteroids/facts/':defaultStar;
    join(i,1,'围绕运行',r.c,`${r.n}是太阳系中的${r.c}，沿轨道绕太阳运行。${f.公转周期?'其公转周期为'+f.公转周期+'。':''}`,r.extra?.[0]||'NASA · 太阳系',r.extra?.[1]||src,'space')
   }
   if(r.c==='彗星'&&f.近日点距离)join(i,1,'近日点参照','彗星轨道',`${r.n}的近日点距离为 ${f.近日点距离}，即轨道上最靠近太阳时的距离。轨道参数以原始记录的历元为准。`,r.s,r.url,'space');
   if(r.c==='卫星'&&solarHosts.has(f.环绕天体))join(i,solarHosts.get(f.环绕天体).ix,'围绕运行','天然卫星',`${r.n}是${f.环绕天体}的天然卫星。`,r.s,r.url,'space');
   const host=starByName.get(f.宿主星);
   if(host&&!f.确认状态)join(i,host.ix,'宿主恒星','系外行星',`NASA 系外行星档案将 ${f.宿主星}（${host.n}）列为 ${r.n} 的宿主星。`,r.s,r.url,'space')
  }
  const field=r.h===4?'式中元素':r.h===7?'组成元素':null;
  if(field&&f[field]&&f.化学式){
   for(const name of f[field].split('、')){
    const j=elementsByName.get(name);
    if(j==null)continue;
    join(i,j,'式中元素',r.h===4?'相关矿物':'相关物质',`${r.n}的化学式 ${f.化学式} 列有${name}（${A[j].f.元素符号}）。${r.h===4&&/[,(，]/.test(f.化学式)?'矿物式可能列有可替代的组分，实际标本以检测为准。':''}`,r.s,r.url,'composition')
   }
  }
  if(r.h===4&&f.所属材料){
   const mat=byName.get(f.所属材料);
   if(mat&&mat.h===4)join(i,mat.ix,'所属材料','宝石品种',`图鉴将${r.n}的所属材料列为${mat.n}。`,r.s,r.url,'geology')
  }
  if(r.h===6&&r.xy&&r.f['Natural Earth ID'])join(i,4,'所在地','地理实体',`${r.n}是地球上的${r.c}。Natural Earth 地图记录号 ${r.f['Natural Earth ID']}，图中坐标只表示一个代表点。`,r.s,r.url,'location');
  if(r.h===3&&r.c==='硅藻'&&i!==46423)join(i,46423,'所属类群','收录成员',`${r.n}（${r.e}）归入图鉴的硅藻类目。`,r.s,r.url,'classification');
 }
 for(let r of order){
  for(let field of [...fieldKeys(r),'类别']){
   if(field!=='类别'&&(!r.f[field]||/未知|未定|未详/.test(r.f[field])))continue;
   const key=categoryKey(r,field);if(!segmentsMap.has(key))segmentsMap.set(key,[]);
   segmentsMap.get(key).push(r.ix)
  }
 }
 for(let a of g.values())a.sort((x,y)=>Number(y.data.manual)-Number(x.data.manual)||A[y.j].rank-A[x.j].rank||x.j-y.j);
 graph=g;segments=segmentsMap;
 let cross=0,manual=0;
 for(const e of edges.values()){if(A[e.i].h!==A[e.j].h)cross++;if(e.manual)manual++}
 stats={direct:edges.size,nodes:g.size,cross,manual}
}
function next(i){index();return graph.get(i)||[]}
function arc(i,j){return next(i).find(e=>e.j===j)}
function path(from,to){
 index();
 if(from===to)return [from];
 if(!graph.has(from)||!graph.has(to))return null;
 const prev=new Int32Array(A.length).fill(-1),queue=[from];prev[from]=from;
 for(let k=0;k<queue.length;k++){
   const cur=queue[k];
   for(const {j} of graph.get(cur)||[]){
    if(prev[j]!==-1)continue;
    prev[j]=cur;
    if(j===to){let out=[j];for(let t=j;t!==from;){t=prev[t];out.push(t)}return out.reverse()}
    queue.push(j)
   }
 }
 return null
}
function related(r){
 const direct=next(r.ix),seen=new Set([r.ix,...direct.map(e=>e.j)]),other=[];
 for(const field of [...fieldKeys(r),'类别']){
  const list=segments.get(categoryKey(r,field))||[];
  const val=field==='类别'?r.c:r.f[field];
  if(!val||!list.length)continue;
  if(field==='类别'&&other.length)break;
  for(const j of list){
   if(seen.has(j))continue;
   seen.add(j);
   const label=({属:'同属',科:'同科',目:'同目',所在星座:'同星座方向',类别:'同类条目',环绕天体:'同一主星',科名:'同科',宿主星:'同一宿主星'})[field]||'同'+field;
   other.push({j,label,data:{i:r.ix,j,type:'similar',field,val,why:`两条记录的「${field}」均为${val}。${field==='所在星座'?'仅表示在天球上方向相近，不说明实际距离。':field==='宿主星'&&[A[j],r].some(t=>t.f.确认状态)?'部分记录有争议，请查看确认状态。':'仅供同类比较。'}`,url:r.url,author:'本条记录',other:A[j].url}});
  }
  if(other.length>=12)break
 }
 return [...direct,...other]
}
const url=r=>link('network',{from:r.id});
function stepLink(r,j){
 const seen=[...historyOf(r),r.ix],prev=seen.indexOf(j),ls=(prev===-1?seen:seen.slice(0,prev)).slice(-10);
 return link('network',{from:A[j].id,trail:ls.map(i=>A[i].id).join('.')||null})
}
function historyOf(r){
 const list=String(state.trail||'').split('.').slice(-10).map(id=>ids.get(id)?.ix).filter(i=>i!=null);
 return list.length&&list[list.length-1]!==r.ix?list:[]
}
const evidence=e=>`<p>${esc(e.data.why)}</p><div class="netRefs">${outside(e.data.url,e.data.other?'记录一':e.data.author)}${e.data.other?outside(e.data.other,'记录二'):''}</div>`;
const kind=e=>e.data.type==='similar'?'浏览线索':e.data.manual?'专题资料':'条目数据';
function preview(r){
 const rows=related(r),exact=next(r.ix).length;
 const show=rows.slice(0,4);
 return `<div class="sectionhead netEntry"><h2>万物关联</h2><a href="${url(r)}" class="quiet">${tagIcon()}打开关系图 ${I('next',15)}</a></div>
 <div class="entryTools">${exact?'有 '+num(exact)+' 个直接关联，可继续追踪或查询两者之间的路径。':'暂未收录直接关联。可从共同特征继续浏览。'}</div>
 <div class="netRelated">${show.map(e=>`<article class="h${A[e.j].h}"><div class="relLabel">${esc(e.label)}<small>${kind(e)}</small></div>${shortItem(A[e.j])}${evidence(e)}<a class="netOn" href="${link('network',{from:A[e.j].id,trail:r.id})}">以此为中心 ${I('next',14)}</a></article>`).join('')}</div>`
}
const tours=[
 ['sea','从太阳到蓝鲸','追踪海洋食物网',[1,4,14943,8929,46420,46421],8929],
 ['mars','火星上的铁','寻找行星与矿物的联系',[1,5,11564,16317],5],
 ['ice','跨越太阳系的水','从极光到冰封卫星',[4,13707,20,16410,28,16306],13707],
 ['stars','银河系的邻居','探索本星系群',[1,0,1240,1358],1240],
 ['silica','帝企鹅与紫水晶','顺着硅藻的外壳找矿物',[9140,46420,46423,16432,11577,11578],9140],
 ['cloud','从积云到始祖鸟','追寻水与岩石的联系',[13705,13706,13722,13724,16410,16429,11610,12079],12079]
];
function door(){
 return `<div class="sectionhead netEntry"><h2>万物关联</h2><span class="rev">V1.3</span><a class="quiet" href="#network">${tagIcon()}自由探索 ${I('next',16)}</a></div>
 <div class="netTours">${tours.map(([k,n,t,route,i])=>`<article class="h${A[i].h}"><a href="#network?tour=${k}"><span class="netCover">${photo(A[i])}</span><div><small>${route.length} 站 · ${t}</small><h3>${n} ${I('next',15)}</h3></div></a>${canPhoto(A[i])?caption(A[i]):''}</article>`).join('')}</div>`
}
function canPhoto(r){return r.m&&!r.artTitle&&!isArt(r)}
function photo(r){return canPhoto(r)?picture(r,false):r.f.元素符号?`<b class="netSymbol">${esc(r.f.元素符号)}</b>`:I(marks[r.h],45)}


function routeStrip(list,pos,base,title){
 const goto=i=>link('network',{...base,step:i});
 const steps=list.map((k,i)=>`${i?`<span>${esc(arc(list[i-1],k).label)} ${I('next',13)}</span>`:''}<a class="h${A[k].h} ${pos===i?'netHere':''}" href="${goto(i)}" ${pos===i?'aria-current="step"':''}>${esc(A[k].n)}</a>`).join('');
 const transition=pos===0?0:pos-1;
 const e=arc(list[transition],list[transition+1]);
 return `<section class="netPath">
 <div class="netLead"><h3>${esc(title)}</h3><small>第 ${pos+1} / ${list.length} 站</small><a href="${url(A[list[pos]])}">自由探索 ${I('next',13)}</a></div>
 <div class="netStops">${steps}</div>
 <div class="netGuide"><div><strong>${esc(A[list[transition]].n)}　${esc(e.label)}　${esc(A[e.j].n)}</strong>${evidence(e)}</div>
 <div class="netStepBtns">${pos?`<a href="${goto(pos-1)}" class="linebtn">${I('prev',15)}上一站</a>`:''}<a class="primary" href="${pos===list.length-1?url(A[list[pos]]):goto(pos+1)}">${pos===list.length-1?'继续探索':'下一站'} ${I('next',15)}</a></div></div>
 </section>`
}
function journey(list,r){
 if(!list.length)return '';
 const prev=A[list[list.length-1]];
 const e=related(prev).find(x=>x.j===r.ix);
 if(!e)return '';
 return `<section class="netTrail"><div class="netStops">${list.map((k,i)=>`<a href="${link('network',{from:A[k].id,trail:list.slice(0,i).map(t=>A[t].id).join('.')||null})}">${esc(A[k].n)}</a>${I('next',14)}`).join('')}<b>${esc(r.n)}</b><a href="${url(r)}" class="clearTrail">清空路线</a></div><div class="trailFact"><strong>${esc(prev.n)} · ${esc(e.label)} · ${esc(r.n)}</strong>${evidence(e)}</div></section>`
}
function graphHTML(r,items,go){
 const points={
 1:[[85,50]],2:[[15,50],[85,50]],
 3:[[18,18],[84,50],[18,82]],
 4:[[19,17],[81,17],[19,83],[81,83]],
 5:[[19,17],[81,17],[15,50],[19,83],[81,83]],
 6:[[20,16],[80,16],[14,50],[86,50],[20,84],[80,84]]
 }[items.length]||[];
 const lines=points.map(([x,y],i)=>`<path d="M50 50 Q${x*.56+22} ${y*.86+7} ${x} ${y}" class="${items[i].data.type==='similar'?'dotted':'full'}" vector-effect="non-scaling-stroke"/>`).join('');
 const nodes=points.map(([x,y],i)=>{
   const e=items[i],t=A[e.j];
   return `<a class="netNode h${t.h} ${e.data.type==='similar'?'dotted':''}" style="--x:${x}%;--y:${y}%" href="${go(e.j)}" data-sel="${i}" title="${esc(t.n+' · '+t.c+' · '+e.data.why)}"><i>${I(marks[t.h],18)}</i><b>${esc(t.n)}</b><small>${esc(e.label)}</small></a>`
 }).join('');
 return `<div class="netOrbit h${r.h}"><div class="netStage">
 <svg class="netWires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>
 <a class="netHub" href="${detailUrl(r)}"><span>${photo(r)}</span><b>${esc(r.n)}</b><small>查看图鉴 ${I('next',12)}</small></a>${nodes}</div>
 <div class="netFooter">${canPhoto(r)?caption(r):''}<div class="netKey"><span>直接关联</span><span>共同特征</span></div></div></div>`
}
function edgeList(r,items,go){
 return `<div class="netPane" aria-label="关联依据"><div class="netPaneHead"><a href="${detailUrl(r)}">${esc(r.n)} ${I('next',15)}</a>${bm(r)}</div>
 <div class="netPaneBody">${items.map((e,i)=>`<details data-sel="${i}" ${i===0?'open':''}><summary><span>${esc(e.label)}</span><b>${esc(A[e.j].n)}</b>${I('next',15)}</summary>
 <div class="netDetail"><small>${types[e.data.type]} · ${kind(e)}</small>${evidence(e)}<div class="edgeActions"><a href="${detailUrl(A[e.j])}">查看图鉴</a><a href="${go(e.j)}">以此为中心 ${I('next',13)}</a></div></div></details>`).join('')||'<p class="netNone">没有匹配的关联。试试其他名称或关系类型。</p>'}</div></div>`
}
function searchBox(a,b){
 const field=(k,r,t)=>`<div class="netInput"><label><span>${t}</span><input id="net${k}" type="search" value="${esc(r?.n||'')}" placeholder="${k==='From'?'名称、学名或编号':'可选，填写后查找路径'}" data-key="${r?.id||''}" maxlength="120" autocomplete="off"></label><div class="netHints" hidden></div></div>`;
 return `<form class="netForm" autocomplete="off">${field('From',a,'从')}<button id="flipNet" aria-label="交换起点和终点" type="button" title="交换起点和终点">⇄</button>${field('To',b,'到')}<button type="submit" class="primary">${I('search',17)}<span>${b?'查找路径':'探索关系'}</span></button></form>`
}
function bindSearch(){
 const from=$('#netFrom'),to=$('#netTo');
 function update(){$('.netForm .primary span').textContent=to.value.trim()?'查找路径':'探索关系'}
 const hide=()=>$$('.netHints').forEach(h=>h.hidden=true);
 for(const inp of [from,to]){
   const hints=inp.closest('.netInput').querySelector('.netHints');
   function pick(r){inp.value=r.n;inp.dataset.key=r.id;hide();update()}
   inp.onfocus=()=>inp.select();
   inp.oninput=()=>{
    inp.dataset.key='';update();hide();const txt=inp.value.trim();if(!txt)return;
    const hits=find(txt).slice(0,7);
    hints.innerHTML=hits.map(r=>`<button type="button" class="short" data-target="${r.id}">${smallIcon(r)}<span><b>${esc(r.n)}</b><small>${esc(sub(r))}</small></span><em>${esc(r.c)}</em></button>`).join('')||'<p>没有匹配的条目</p>';
    hints.hidden=false
   };
   hints.onclick=e=>{const item=e.target.closest('button');if(item)pick(ids.get(item.dataset.target))};
   inp.onkeydown=e=>{if(e.key==='ArrowDown'&&!hints.hidden){e.preventDefault();hints.querySelector('button')?.focus()}if(e.key==='Escape')hide()};
   hints.onkeydown=e=>{
    if(['ArrowDown','ArrowUp','Escape'].includes(e.key)){e.preventDefault();if(e.key==='Escape'){hide();inp.focus()}else if(e.key==='ArrowDown')e.target.nextElementSibling?.focus();else (e.target.previousElementSibling||inp).focus()}
   }
 }
 document.querySelector('.netForm').addEventListener('focusout',e=>{if(!e.currentTarget.contains(e.relatedTarget))setTimeout(()=>{if(!document.activeElement?.closest('.netForm'))hide()},100)});
 $('#flipNet').onclick=()=>{
   [to.value,from.value]=[from.value,to.value];[to.dataset.key,from.dataset.key]=[from.dataset.key,to.dataset.key];hide();update();
   if(!from.value)from.focus()
 };
 function read(inp){const val=inp.value.trim();return ids.get(inp.dataset.key)||(val?find(val)[0]:null)}
 $('.netForm').onsubmit=e=>{
   e.preventDefault();let x=read(from),y=read(to);
   if(!x||(!y&&to.value.trim())){tip('请从下拉列表选择已收录的条目');(!x?from:to).focus();return}
   if(x===y){tip('请选择两个不同的条目');to.focus();return}
   hide();setLocation(link('network',{from:x.id,to:y?.id}));
 };
}
function render(){
 index();
 document.title='万物关联 · 万象志';
 const tour=tours.find(t=>t[0]===state.tour);
 const source=ids.get(state.from)||A[1],target=ids.get(state.to);
 let list=tour?.[3]||(target?path(source.ix,target.ix):null);
 const pos=list?Math.max(0,Math.min(list.length-1,parseInt(state.step)||0)):0;
 let r=list?A[list[pos]]:source;
 const base=tour?{tour:tour[0]}:{from:source.id,to:target?.id};
 const steps=list?.length>1?routeStrip(list,pos,base,tour?tour[1]:'最短关联路径'):target?`<p class="netNotice">${target===source?'请选择不同的终点。':'现有资料中还没有连接这两个条目的路径。你可以换一个终点，或从下方关系图继续浏览。'}</p>`:journey(historyOf(r),r);
 const all=related(r),direct=next(r.ix).length;
 const options=[...new Set(all.map(it=>it.data.type))];
 const category=options.includes(state.type)||state.type==='direct'&&direct&&all.length>direct?state.type:'';
 const search=String(state.match||'').trim();
 let filtered=all.filter(e=>(!category||category===e.data.type||(category==='direct'&&e.data.type!=='similar'))&&(!search||norm(A[e.j].n+'|'+A[e.j].e+'|'+A[e.j].a+'|'+e.label).includes(norm(search))));
 const nextId=list?.[pos+1],stepForward=filtered.find(e=>e.j===nextId);
 if(stepForward)filtered=[stepForward,...filtered.filter(e=>e!==stepForward)];
 const pages=Math.ceil(filtered.length/6),page=Math.min(Math.max(1,parseInt(state.page)||1),pages||1);
 const items=filtered.slice((page-1)*6,page*6);
 const pageUrl=change=>link('network',{...state,page:null,...change});
 const go=j=>j===nextId?link('network',{...base,step:pos+1}):stepLink(r,j);
 const panel=items.length?graphHTML(r,items,go)+edgeList(r,items,go):`<div class="netNotice">没有匹配的关联。<a href="${pageUrl({type:null,match:null})}">清除筛选</a></div>`;
 app.innerHTML=`<div class="wrap page netPage">
 <div class="netHeading"><h1>万物关联</h1><a href="#atlas">${I('globe',16)}交互图谱</a></div>
 <p class="netIntro">选择一个条目，点击周围的节点继续探索。输入两个条目，可查询连接它们的最短路径。</p>
 ${searchBox(tour?r:source,tour?null:target)}
 <div class="tourNav"><b>主题路线</b>${tours.map(([k,n])=>`<a class="${k===tour?.[0]?'chosen':''}" href="#network?tour=${k}">${n}</a>`).join('')}</div>
 ${steps}
 <div class="netToolbar"><h2>${esc(r.n)}</h2><span>${num(direct)} 个直接关联${all.length>direct?' · '+num(all.length-direct)+' 条浏览线索':''}</span>
 <div class="netControls"><select id="netType" aria-label="筛选关系类型">${opt('','全部关系',category)}${direct&&all.length>direct?opt('direct','仅直接关联',category):''}${options.map(t=>opt(t,types[t]+' · '+num(all.filter(e=>e.data.type===t).length),category)).join('')}</select>
 <form id="netNarrow"><input type="search" value="${esc(search)}" aria-label="在关联中查找" placeholder="在关联中查找" maxlength="90"><button aria-label="筛选关联">${I('search',15)}</button></form>
 ${pages>1?`<div class="netFlip"><a aria-label="上一组" href="${pageUrl({page:page>1?page-1:pages})}">${I('prev',15)}</a><small>${page} / ${num(pages)}</small><a aria-label="下一组" href="${pageUrl({page:page<pages?page+1:1})}">${I('next',15)}</a></div>`:''}</div>
 </div>
 <div class="netBoard">${panel}</div>
 <div class="netHint">${I('info',16)}<span>实线表示有出处的直接关联，虚线表示共同特征。最短路径只沿实线逐步查找，允许双向浏览。路径用于串联资料，不能据此推断首尾之间存在因果关系。</span></div>
 <div class="netBottom"><a href="#about">资料与方法 ${I('next',14)}</a><a href="#browse?kind=linked">查看已关联条目 ${I('next',14)}</a><button type="button" id="netShare">${I('link',15)}复制当前链接</button></div>
 </div>`;
 bindSearch();
 $('#netType').onchange=e=>setLocation(pageUrl({type:e.target.value||null,match:null}));
 $('#netNarrow').onsubmit=e=>{e.preventDefault();setLocation(pageUrl({match:$('#netNarrow input').value.trim()||null}))};
 $('#netNarrow input').oninput=e=>{if(!e.target.value&&search)setLocation(pageUrl({match:null}))};
 $('#netShare').onclick=async()=>{
  try{await navigator.clipboard.writeText(location.href);tip('已复制当前链接')}catch{const input=document.createElement('input');input.readOnly=true;input.value=location.href;input.setAttribute('aria-label','当前链接');$('.netBottom').append(input);input.select();tip('选中链接后即可复制')}
 };
 for(let el of $$('.netBoard [data-sel]')){
  const mark=on=>$$('.netBoard [data-sel="'+el.dataset.sel+'"]').forEach(n=>n.classList.toggle('lit',on));
  el.onpointerenter=el.onfocus=()=>mark(true);el.onpointerleave=el.onblur=()=>mark(false)
 }
 for(let panel of $$('.netPane details'))panel.ontoggle=()=>{if(panel.open)for(let d of $$('.netPane details'))if(d!==panel)d.open=false};
 if(tour)requestAnimationFrame(()=>{const pick=$('.tourNav .chosen');if(pick)pick.parentElement.scrollLeft=pick.offsetLeft-pick.parentElement.offsetLeft-14});
 if(list)requestAnimationFrame(()=>{const strip=$('.netStops'),cur=$('.netHere');if(cur&&strip)strip.scrollLeft=cur.getBoundingClientRect().left-strip.getBoundingClientRect().left-strip.clientWidth/2+cur.offsetWidth/2});
}
function summary(){index();return stats}
return {render,door,preview,url,tagIcon,summary,next,path,related,tours,arc}
})();

