'use strict';
// V1.1 组合筛选，选择项保留在网址中
let filterContext,disposeAtlas;
const dimensions=[['所在星座','天体类型','发现方法','发现年份','环绕天体','宿主星','发现设施','系统行星数','形态分类'],...Array.from({length:3},()=>['门','纲','目','科','属']),['式中元素','首次发现地','IMA 状态','晶系','陨石分类','岩石类型','所属材料'],['早期化石记录','科名','分类级别','地质年代'],['区域','地理分区','现象类型'],['元素类别','标准状态','组成元素']];

dimensions[1].push('食性','觅食环境','活动时段');
dimensions[2].push('原生分区','引入分区','生活型','典型生境');
dimensions[4].push('莫氏硬度','条痕','光泽','透明度');
function facetsFor(h,rows){
 if(h==null||!rows.length)return [];
 return dimensions[h].filter(k=>rows.some(r=>r.f[k]));
}
const splitKey=k=>['组成元素','式中元素','原生分区','引入分区','活动时段'].includes(k);
const valsOf=(r,k)=>!r.f[k]?[]:splitKey(k)?String(r.f[k]).split('、'):[String(r.f[k])];
function readFacets(s,fields,rows){
 const pairs=fields.filter(k=>s['f.'+k]).map(k=>[k,s['f.'+k]]);
 if(s.facet&&!pairs.length){let k=fields.find(k=>rows.some(r=>r.f[k]===s.facet));if(k)pairs.push([k,s.facet])}
 return pairs
}
const narrow=(rows,pairs)=>!pairs.length?rows:rows.filter(r=>pairs.every(([k,v])=>splitKey(k)?valsOf(r,k).includes(v):String(r.f[k]??'')===v));
const filterLink=(h,k,v)=>browse({h,['f.'+k]:v});
function fieldJump(r,k,v){
 if(!dimensions[r.h].includes(k))return esc(v);
 if(['原生分区','引入分区','活动时段'].includes(k)){
  const parts=valsOf(r,k),links=parts.map(t=>`<a class="jump" href="${filterLink(r.h,k,t)}">${esc(t)}</a>`).join('、');
  return parts.length>10?`<details class="geoMore"><summary>${esc(parts.slice(0,3).join('、'))}等 ${parts.length} 个分区</summary>${links}</details>`:links
 }
 if(splitKey(k))return valsOf(r,k).map(x=>{const it=groups[7].find(y=>y.n===x&&y.f.元素符号);return it?`<a class="jump" href="${detailUrl(it)}">${esc(x)}</a>`:esc(x)}).join('、');
 return `<a class="jump" title="查找相同${k}的条目" href="${filterLink(r.h,k,v)}">${esc(v)} ${I('next',13)}</a>`
}
const atlasMode=r=>r.f['赤经（J2000）']?'sky':r.xy?'earth':r.f.元素符号?'elements':'';
const atlasNames={sky:'天球星图',earth:'世界地图',elements:'元素周期表'};
const modeUrl=(mode,r)=>link('atlas',{mode,id:r?.id});
function mineralJump(r){
 if(!r?.f.元素符号)return '';
 const n=groups[4].filter(x=>valsOf(x,'式中元素').includes(r.n)).length;
 return n?`<a href="${filterLink(4,'式中元素',r.n)}">${I('gem',16)}式中含${esc(r.n)}的矿物 · ${num(n)} ${I('next',14)}</a>`:''
}
function entryLinks(r){
 const m=atlasMode(r);
 return m?`<div class="atlasJumps"><a href="${modeUrl(m,r)}">${I(m==='sky'?'stars':m==='earth'?'globe':'atom',17)}在${atlasNames[m]}中定位 ${I('next',14)}</a>${mineralJump(r)}</div>`:''
}
function newParams(pairs){
 const params={...state,facet:null,p:null};
 for(let k in params)if(k.startsWith('f.'))delete params[k];
 for(const [k,v] of pairs)params['f.'+k]=v;
 return params
}
function currentFilters(pairs,h){
 if(!pairs.length)return '';
 return `<div class="chosenFilters">${pairs.map(([k,v])=>`<a href="${browse(newParams(pairs.filter(t=>t[0]!==k)))}">${k} · ${esc(v)} ${I('close',14)}</a>`).join('')}</div>`
}
function openFilters(){
 const box=$('#filters'),{fields,applied,raw}=filterContext;
 const rows=raw.filter(r=>matchesKind(r,state.kind));
 let working=new Map(applied),key=fields[0];
 box.innerHTML=`<div class="filterHead"><h2>组合筛选</h2><button aria-label="关闭筛选" id="closeFilter">${I('close')}</button></div>
 <div id="fchip"></div><div class="filterBody"><div id="fnames"></div><div class="filterValues"><label>${I('search',16)}<input id="fsearch" placeholder="查找选项" aria-label="查找筛选值" maxlength="80" type="search"></label><div id="foptions"></div></div></div>
 <div class="filterEnd"><button id="resetF">全部重置</button><button class="primary" id="applyF"></button></div>`;
 let options=[],maxN,limit=100;
 function renderList(){
  const needle=norm($('#fsearch').value),sel=working.get(key);
  const matches=options.filter(([name])=>!needle||norm(name).includes(needle));
  $('#foptions').innerHTML=`<button data-set="" aria-pressed="${!sel}">全部${key}<span>${num(maxN)}</span></button>`+matches.slice(0,limit).map(([v,n])=>`<button data-set="${esc(v)}" aria-pressed="${sel===v}"><span>${esc(v)}</span><small>${num(n)}</small></button>`).join('')+(matches.length>limit?'<button id="moreOpts">显示更多选项</button>':!matches.length?'<p>没有匹配值，试试其他关键词。</p>':'')
 }
 function redraw(reset=true){
  if(reset){$('#fsearch').value='';limit=100;$('#foptions').scrollTop=0}
  $('#fchip').innerHTML=working.size?[...working].map(([k,v])=>`<button data-unset="${k}">${k} · ${esc(v.split(' · ')[0])} ${I('close',12)}</button>`).join(''):'选择多个条件，查看同时符合的条目。';
  $('#fnames').innerHTML=fields.map(k=>`<button aria-pressed="${key===k}" data-dim="${k}">${k}${working.has(k)?I('check',13):''}</button>`).join('');
  let result=narrow(rows,[...working]),base=working.has(key)?narrow(rows,[...working].filter(([k])=>k!==key)):result;
  let freq=new Map();for(let r of base)for(let v of valsOf(r,key))freq.set(v,(freq.get(v)||0)+1);
  maxN=base.length;
  const compare=new Intl.Collator('zh-CN',{numeric:true});
  options=[...freq].sort((a,b)=>key==='发现年份'?compare.compare(b[0],a[0]):b[1]-a[1]||compare.compare(a[0],b[0]));
  $('#applyF').textContent='查看 '+num(result.length)+' 条结果';$('#fsearch').placeholder='查找'+key+' · '+num(options.length)+' 项';renderList()
 }
 box.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;let d=b.dataset;
  if(b.id==='closeFilter')return box.close();
  if(b.id==='applyF'){box.close();setLocation(browse(newParams([...working])));return}
  if(b.id==='moreOpts'){limit+=150;renderList();return}
  if(b.id==='resetF')working.clear();
  if(d.dim)key=d.dim;
  if(d.unset)working.delete(d.unset);
  if(d.set!==undefined){if(d.set&&working.get(key)!==d.set)working.set(key,d.set);else working.delete(key)}
  redraw();
 };
 $('#fsearch').oninput=()=>{limit=100;$('#foptions').scrollTop=0;renderList()};redraw();box.showModal()
}


// 图谱中的坐标均来自条目本身，赤经由右至左。
function degrees(v){
 const [d,m=0,s=0]=String(v).replace(/[时°]/g,'').split(':').map(Number);
 return (d<0||String(v)[0]==='-'?-1:1)*(Math.abs(d)+m/60+s/3600)
}
let pointCache={},mapPath;
function pointsFor(mode){
 if(pointCache[mode])return pointCache[mode];
 const sky=mode==='sky',list=[];
 for(const r of order)if(atlasMode(r)===mode){
  const x=sky?1-degrees(r.f['赤经（J2000）'])/24:(180+r.xy[0])/360,y=(90-(sky?degrees(r.f['赤纬（J2000）']):r.xy[1]))/180;
  if(x>=0&&x<=1&&y>=0&&y<=1)list.push({r,x,y})
 }
 return pointCache[mode]=list
}
const skyColors={'恒星':'#ecf3ff','星系':'#89bfff','星团':'#ffca79','星云':'#ea9fbc'};
const earthColors={'水域':'#73c9ee','岛屿与海岸':'#7adbc0','地貌':'#e5c088'};
function terrain(r){
 return /湖|河|湾|海域|大洋|海峡|瀑布|湿地/.test(r.c)?'水域':/岛|海岸|岬角|礁/.test(r.c)?'岛屿与海岸':'地貌'
}
const atomColors={'过渡金属':'#82b5ef','碱金属':'#ffa478','碱土金属':'#e4c07c','后过渡金属':'#7fc6ce','类金属':'#91c6a2','非金属':'#acf1d5','卤素':'#c2aff6','稀有气体':'#f7b2d4','镧系':'#e79890','锕系':'#b1b3ef'};
const elements=()=>groups[7].filter(r=>r.f.元素符号).sort((a,b)=>+a.f.原子序数- +b.f.原子序数);
function atomPosition(z){
 if(z<=2)return [z===1?1:18,1];
 if(z<=18){let c=(z-3)%8+1;return [c<=2?c:c+10,z<11?2:3]}
 if(z<=54)return [(z-19)%18+1,z<=36?4:5];
 let row=z<=86?6:7,n=z-(row===6?54:86);
 return n<=2?[n,row]:n<=17?[n+1,row+3]:[n-14,row];
}
function atlasDoors(){
 return `<div class="sectionhead"><h2>交互图谱</h2></div>
 <div class="doors">${Object.entries(atlasNames).map(([key,name],i)=>`<a class="door d${i}" href="${modeUrl(key)}"><canvas data-mini="${key}" aria-hidden="true" width="440" height="220"></canvas><div><span>${['CELESTIAL','EARTH','ELEMENTS'][i]}</span><h3>${name} ${I('next',16)}</h3><small>${num(key==='elements'?elements().length:key==='sky'?groups[0].filter(t=>t.f['赤经（J2000）']).length:groups[6].filter(t=>t.xy).length)} ${['个天体','处地理标记 · 物种分布','种元素'][i]}</small></div></a>`).join('')}</div>`
}
function drawDoors(){
 for(const cv of $$('[data-mini]')){
  const ctx=cv.getContext('2d'),m=cv.dataset.mini;
  if(m==='earth'){
   ctx.save();ctx.scale(440/1800,220/900);ctx.fillStyle='#407e84';ctx.fill(mapPath??=new Path2D(world));ctx.restore()
  }
  if(m==='elements'){
   for(let r of elements()){let [x,y]=atomPosition(+r.f.原子序数);ctx.fillStyle=atomColors[r.f.元素类别];ctx.globalAlpha=.53;ctx.fillRect((x-1)*24,(y-1)*21,20,17)}
  }else for(let {x,y,r} of pointsFor(m)){
   ctx.fillStyle=m==='sky'?skyColors[r.c]:earthColors[terrain(r)];
   ctx.globalAlpha=m==='sky'&&r.c!=='恒星'?.4:.89;
   const k=m==='earth'?1.4:r.c==='恒星'?2.3:1.1;ctx.fillRect(x*440,y*220,k,k)
  }
 }
}

// 六类图谱共用同一栏，旧的图谱与物种直达链接仍可用。
function atlasHeading(active){
 const tabs=[['sky','宇宙探索','orbit'],['earth','世界地图','globe'],['elements','微观世界','atom'],['tree','生命之树','leaf'],['kin','亲缘比较','compare'],['time','地质年代轴','fossil']];
 const current=tabs.find(([k])=>k===active);
 return `${heading('交互图谱')}<div class="mapHead sharedAtlas"><h1>${current[1]}</h1>
  <div class="modes" role="navigation" aria-label="切换图谱">${tabs.map(([k,name,icon],i)=>{
   const url=k==='sky'?modeUrl('solar'):k==='elements'?modeUrl('molecules'):i<3?modeUrl(k):k==='tree'?'#life':link('life',{mode:k});
   return `<a class="${active===k?'pick':''}" href="${url}" ${active===k?'aria-current="page"':''}>${I(icon,17)}${name}</a>`
  }).join('')}</div></div>`
}

function showAtlas(){
 const mode=['earth','elements'].includes(state.mode)?state.mode:'sky',sky=mode==='sky',periodic=mode==='elements';
 const list=periodic?elements():pointsFor(mode).map(p=>p.r);
 const chosen=ids.get(state.id);
 let focus=chosen&&list.includes(chosen)?chosen:byName.get(periodic?'铁':sky?'仙女座星系':'冰岛');
 if(!list.includes(focus))focus=list[0];
 document.title=atlasNames[mode]+' · 万象志';
 const options=[...new Set(list.map(r=>periodic?r.f.元素类别:r.c))];
 const colors=periodic?atomColors:sky?skyColors:earthColors;
 app.innerHTML=`<div class="wrap page atlas">${atlasHeading(mode)}
 ${mode==='earth'?nature15.switcher(false):sky?space160.bar('sky'):periodic?micro17.bar('elements'):''}
 <div class="mapTools"><div class="mapFind"><label>${I('search',17)}<input id="mq" type="search" aria-label="图内查找" autocomplete="off" maxlength="70" placeholder="${periodic?'搜索元素、符号或原子序数':sky?'定位天体，如 M31、天狼星':'定位地名，如 长江、冰岛'}"></label><div id="mapHits" hidden></div></div>
 <select id="mc" aria-label="图谱类型">${opt('',periodic?'全部元素类别':sky?'全部天体类型':'全部地理类型','')}${options.map(c=>opt(c,c,'')).join('')}</select>
 <span class="mcount" id="mcount"></span></div>
 ${mode==='earth'?world151.tools():''}
 <div class="atlasLayout ${periodic?'periodic':''}"><section class="plot">
 ${periodic?'<div class="atomLine"><span id="atomSummary"></span><button id="scaleAtoms">放大表格</button></div><div class="atomScroll fitAtoms"><div id="periodic"></div></div>':`<div class="sheet"><canvas id="mapBoard" tabindex="0" aria-label="${atlasNames[mode]}。可拖动、点选，使用加减键缩放或方向键平移。"></canvas>
 <div class="mag"><button aria-label="放大" id="zoomIn">${I('plus',18)}</button><button aria-label="缩小" id="zoomOut">−</button><button id="resetMap">全图</button></div>
 <div id="tipMap" hidden></div></div>`}
 ${mode==='earth'?'<div class="cartStrip"><output id="mapProbe">在地图上点选位置，查看经纬度</output></div>'+world151.keyHtml():''}
 <div class="legend">${Object.entries(colors).map(([k,c])=>`<span style="--c:${c}">${k}</span>`).join('')}</div>
 <p class="mapHint">${periodic?'点选元素查看参数。<span class="atomHint">双指捏合或滚轮缩放，拖动平移。</span>镧系与锕系在表下方单列。':sky?'点选天体，拖动平移，<span class="gHintTouch">双指捏合或点按按钮缩放。</span><span class="gHintMouse">滚轮或按钮缩放。</span>横轴为赤经，向左递增，纵轴为赤纬。按 J2000 坐标绘制，点的大小仅区分类别，不代表亮度或当晚观测条件。':'拖动平移，<span class="gHintTouch">双指捏合或点按按钮缩放。</span><span class="gHintMouse">滚轮或按钮缩放。</span>图鉴标记表示大致位置。'} <a href="#about">查看来源</a></p></section>
 <aside id="mapInfo" aria-live="polite"></aside>${mode==='earth'?'<aside id="cartInfo" hidden aria-live="polite"></aside>':''}</div></div>`;
 const box=$('#mapInfo'),mq=$('#mq'),hits=$('#mapHits'),mc=$('#mc');
 let visible=list,renderer=null;
 function select(r,center=true,write=true){
  if(!r)return;focus=r;
  if(write)history.replaceState({...history.state},'',link('atlas',{mode,id:r.id,c:mc.value||null,...(mode==='earth'?world151.params():{})}));
  const info=periodic?[['原子序数',r.f.原子序数],['类别',r.f.元素类别],['标准状态',r.f.标准状态],['电子排布',r.f.电子排布],['电负性',r.f.电负性]]:
   sky?[['所在星座',r.f.所在星座],['赤经',r.f['赤经（J2000）']],['赤纬',r.f['赤纬（J2000）']],['星表编号',r.f.星表编号],['视星等',r.f.视星等||r.f['视星等（V 波段）']]]:
   [['经度',Math.abs(r.xy[0]).toFixed(2)+'° '+(r.xy[0]<0?'W':'E')],['纬度',Math.abs(r.xy[1]).toFixed(2)+'° '+(r.xy[1]<0?'S':'N')],['区域',r.f.区域],['地理分区',r.f.地理分区]];
  box.innerHTML=`<div class="mapTitle">${periodic?`<strong style="color:${atomColors[r.f.元素类别]}">${esc(r.f.元素符号)}</strong>`:r.m?smallIcon(r):I(sky?'stars':'globe',32)}<div><div class="miniMeta">${esc(r.c)}</div><h2>${esc(r.n)}</h2></div>${bm(r)}</div>${r.e!==r.n?`<p>${esc(r.e)}</p>`:''}
  <dl>${info.filter(([,v])=>v).map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  <a class="primary" href="${detailUrl(r)}">${I('book',16)}查看图鉴</a>
  <div class="atlasJumps">${periodic?micro17.anchor(r)+mineralJump(r):sky&&r.f.所在星座?`<a href="${filterLink(0,'所在星座',r.f.所在星座)}">更多${esc(r.f.所在星座)}天体 ${I('next',14)}</a>`:`<a href="${browse({h:r.h,c:r.c})}">探索更多${esc(r.c)} ${I('next',14)}</a>`}</div>
  <div class="stepObj"><button data-step="-1">${I('prev',15)}上一个</button><button data-step="1">下一个${I('next',15)}</button></div>`;
  if(periodic){
   $('#atomSummary').textContent=r.f.原子序数+' · '+r.f.元素符号+'　'+r.n.split(' (')[0]+'　'+r.f.元素类别;
   $$('#periodic button').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.atom===r.id))});
   if(center)renderer.focus($('#periodic [aria-pressed=true]'));
  }else renderer.focus(r,center)
 }
 box.onclick=e=>{const b=e.target.closest('[data-step]');if(b)select(visible[(visible.indexOf(focus)+Number(b.dataset.step)+visible.length)%visible.length])};
 function update(){
  const category=mc.value;
  visible=list.filter(r=>!category||category===(periodic?r.f.元素类别:r.c));
  $('#mcount').textContent=(periodic?'显示元素':sky?'图上显示':'地理条目')+' · '+num(visible.length)+' / '+num(list.length);
  if(periodic){
   $('#periodic').innerHTML=Array.from({length:18},(_,i)=>`<small style="grid-column:${i+1};grid-row:1">${i+1}</small>`).join('')+
    list.map(r=>{let z=+r.f.原子序数,[x,y]=atomPosition(z);
     return `<button data-atom="${r.id}" style="grid-column:${x};grid-row:${y+1};--c:${atomColors[r.f.元素类别]}" aria-label="${z} ${esc(r.n)} ${esc(r.f.元素符号)}" ${visible.includes(r)?'':'disabled'}><small>${z}</small><b>${esc(r.f.元素符号)}</b><span>${esc(r.n.split(' (')[0])}</span></button>`
    }).join('')+'<em style="grid-area:7/3">57–71</em><em style="grid-area:8/3">89–103</em><em style="grid-area:10/1/11/4">镧系</em><em style="grid-area:11/1/12/4">锕系</em>';
   $('#periodic').onclick=e=>{const b=e.target.closest('[data-atom]');if(b&&!b.disabled)select(ids.get(b.dataset.atom),false)}
  }else renderer.filter(category)
 }
 if(!periodic)renderer=mapRenderer(mode,select,jump);
 else {
  const area=$('.atomScroll'),button=$('#scaleAtoms');
  const compact=window.matchMedia('(max-width:710px)');
  let controls=null;
  function fitTable(){
   controls?.dispose();controls=null;area.classList.remove('g14-details');
   button.hidden=!compact.matches;
   if(!compact.matches)return;
   controls=omniZoom14.frame(area,$('#periodic'),{max:5,onChange(z){
    area.classList.toggle('g14-details',z>=1.45);
    button.textContent=z>1?'查看全表':'放大表格';
    button.title='当前倍率 '+z.toFixed(1)+'×'
   }});
  }
  renderer={focus(el){controls?.focus(el)},dispose(){compact.removeEventListener('change',fitTable);controls?.dispose()}};
  compact.addEventListener('change',fitTable);fitTable();
  button.onclick=()=>{
   if(!controls)return;
   if(controls.scale>1)controls.reset();
   else controls.zoomBy(Math.max(1.45,850/area.clientWidth));
   select(focus,true,false)
  }
 }
 if(options.includes(state.c))mc.value=state.c;
 update();select(visible.includes(focus)?focus:visible[0],!!chosen||periodic,false);
 mc.onchange=()=>{mq.value='';hits.hidden=true;update();select(visible.includes(focus)?focus:visible[0],periodic)};
 let timer;
 function results(){
  const t=mq.value.trim();
  if(!t){hits.hidden=true;return}
  const all=periodic&&/^\d+$/.test(t)?list.filter(r=>r.f.原子序数===t):find(t,list);
  hits.hidden=false;
  hits.innerHTML=all.slice(0,7).map(r=>`<button class="short" data-hit="${r.id}">${smallIcon(r)}<span><b>${esc(r.n)}</b><small>${esc(sub(r))}</small></span><em>${esc(r.c)}</em></button>`).join('')||`<div class="nohit">本图未收录此对象。<a class="jump" href="${browse({q:t})}">搜索全馆</a></div>`;
 }
 function jump(r){
  mq.value='';hits.hidden=true;if(!visible.includes(r)){mc.value='';update()}select(r)
 }
 mq.oninput=()=>{clearTimeout(timer);timer=setTimeout(results,100)};mq.onfocus=results;
 mq.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){clearTimeout(timer);results();const b=hits.querySelector('button');if(mq.value.trim()&&b)jump(ids.get(b.dataset.hit))}else if(e.key==='Escape'){hits.hidden=true;mq.blur()}};
 hits.onclick=e=>{const b=e.target.closest('[data-hit]');if(b)jump(ids.get(b.dataset.hit))};
 const clear=e=>{if(!e.target.closest('.mapFind')){hits.hidden=true;clearTimeout(timer)}};
 document.addEventListener('click',clear);
 disposeAtlas=()=>{clearTimeout(timer);document.removeEventListener('click',clear);renderer?.dispose()}
}

function mapRenderer(mode,select,locate){
 const cv=$('#mapBoard'),ctx=cv.getContext('2d'),bubble=$('#tipMap'),sky=mode==='sky',all=pointsFor(mode);
 const points=new Map(all.map(p=>[p.r,p]));
 let labels=[],visible=all,selected,category='',width=0,height=0,z=1,cx=.5,cy=.5,raf=0;
 const pad=sky?26:0,clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const ext=()=>{const w=(width-2*pad)*z,h=(height-2*pad)*z;return {w,h,x:width/2-cx*w,y:height/2-cy*h}};
 const color=p=>sky?skyColors[p.r.c]||'#a7cbff':earthColors[terrain(p.r)];
 function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
 function draw(){
  raf=0;bubble.hidden=true;
  const dpr=Math.min(2,window.devicePixelRatio||1);
  width=cv.clientWidth;height=cv.clientHeight;
  if(!width||!height)return;
  if(cv.width!==Math.round(width*dpr)||cv.height!==Math.round(height*dpr)){
   cv.width=Math.round(width*dpr);cv.height=Math.round(height*dpr);
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const margin=.5/z;cx=clamp(cx,margin,1-margin);cy=clamp(cy,margin,1-margin);
  const {x,y,w,h}=ext();
  ctx.clearRect(0,0,width,height);ctx.lineWidth=1;
  ctx.save();ctx.beginPath();ctx.rect(pad,pad,width-2*pad,height-2*pad);ctx.clip();
  if(!sky)world151.paint(ctx,{x,y,w,h});
  const grid=sky||world151.active('grid'),places=sky||world151.active('places');
  const step=z<1.6?(width<480?60:30):z<3?15:z<7?10:z<12?5:2;
  let xt=[],yt=[];
  for(let a=-180;grid&&a<=180;a+=step){
   const X=x+w*(a+180)/360;if(X<pad-1||X>width-pad+1)continue;
   ctx.fillStyle='#c1dcef22';ctx.fillRect(X,0,1,height);
   let ra=(180-a)/15,hh=Math.floor(ra),mm=Math.round((ra-hh)*60);
   xt.push([sky?hh+'ʰ'+(mm?String(mm).padStart(2,'0')+'ᵐ':''):Math.abs(a)+'°'+(a<0?'W':a?'E':''),X])
  }
  for(let a=-90;grid&&a<=90;a+=step===60?45:step){
   const Y=y+h*(90-a)/180;if(Y<pad-1||Y>height-pad+1)continue;
   if(!sky&&a===0&&world151.active('zones'))continue;
   ctx.fillStyle=a===0?'#c1dcef55':'#c1dcef22';ctx.fillRect(0,Y,width,1);
   yt.push([(a>0?'+':'')+a+'°',Y])
  }
  if(!sky)world151.latitudes(ctx,{x,y,w,h},0,width);
  if(places)for(let i=visible.length-1;i>=0;i--){
   const p=visible[i],X=x+p.x*w,Y=y+p.y*h;
   if(X<pad||Y<pad||X>width-pad||Y>height-pad)continue;
   const size=(sky?(p.r.c==='恒星'?1.55:p.r.c==='星系'?.85:1.2):1.35)+(z>2?.5:0)+(category?.3:0);
   ctx.fillStyle=color(p);ctx.globalAlpha=z>2||category?.95:p.r.c==='星系'?.63:.84;
   if(!sky&&world151.base!=='standard'){ctx.strokeStyle='#11233c';ctx.lineWidth=1}
   ctx.beginPath();ctx.arc(X,Y,size,0,Math.PI*2);ctx.fill();if(!sky&&world151.base!=='standard')ctx.stroke()
  }
  ctx.globalAlpha=1;
  const boxes=[];labels=[];
  function label(p,active){
   const X=x+p.x*w,Y=y+p.y*h;
   if(X<pad-.5||Y<pad-.5||X>width-pad+.5||Y>height-pad+.5)return false;
   ctx.font=(active?'600 13px':'12px')+' system-ui, sans-serif';
   let name=p.r.n;if(name.length>22)name=name.slice(0,19)+'…';
   let size=ctx.measureText(name).width+14;
   const X0=clamp(X+12+size>width-pad?X-size-12:X+12,pad,width-pad-size),Y0=clamp(Y-11,pad,height-pad-22);
   if(!active&&boxes.some(([l,t,r,b])=>l<X0+size+12&&r>X0-12&&t<Y0+26&&b>Y0-4))return false;
   boxes.push([X0,Y0,X0+size,Y0+22]);labels.push({x:X0,y:Y0,size,p});
   ctx.fillStyle=active?'#f5d49b':'#091725cf';ctx.beginPath();ctx.roundRect(X0,Y0,size,22,5);ctx.fill();
   ctx.fillStyle=active?'#12202b':'#d6e0ec';ctx.fillText(name,X0+7,Y0+15);
   ctx.beginPath();ctx.arc(X,Y,active?4:2.3,0,2*Math.PI);ctx.fillStyle=active?'#ffd58d':color(p);ctx.fill();
   if(active){ctx.strokeStyle='#ffd58d';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(X,Y,9,0,2*Math.PI);ctx.stroke()}
   return true
  }
  if(!sky&&pin&&!places){
   const px=x+w*pin.x,py=y+h*pin.y;
   ctx.beginPath();ctx.arc(px,py,7,0,2*Math.PI);ctx.strokeStyle='#0a1d2b';ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle='#fff7d9';ctx.lineWidth=2;ctx.stroke();
   ctx.beginPath();ctx.arc(px,py,2.5,0,2*Math.PI);ctx.fillStyle='#101c2a';ctx.fill()
  }
  if(selected&&(places||explicit))label(selected,true);
  if(places)for(const p of visible){if(boxes.length>=(width<480?3:8))break;if(selected!==p&&(p.r.rank>10||z>1||category))label(p,false)}
  ctx.restore();ctx.fillStyle='#9cb2c9';ctx.font='10px system-ui,sans-serif';ctx.textAlign='center';
  if(!sky){
   ctx.save();ctx.shadowColor='#000';ctx.shadowBlur=3;ctx.fillStyle='#f3f7fa';
   for(let [lab,X] of xt)if(X>=20&&X<width-20)ctx.fillText(lab,X,height-6);
   ctx.textAlign='right';
   for(let [lab,Y] of yt)if(Y>10&&Y<height-11)ctx.fillText(lab,width-4,Y+3);
   ctx.restore();ctx.textAlign='left';
   cv.dataset.zoom=String(+z.toFixed(3));$('#zoomIn').disabled=z>=32;$('#zoomOut').disabled=z<=1;
   return
  }
  for(let [lab,X] of xt)ctx.fillText(lab,X,height-8);
  ctx.textAlign='right';for(let [lab,Y] of yt)ctx.fillText(lab,pad-3,Y+3);
  ctx.textAlign='left';ctx.font='11px Georgia,serif';ctx.fillText((sky?'J2000   ·   RA / DEC':'NATURAL EARTH')+'     /     '+z.toFixed(1)+'×',pad,16);
  cv.dataset.zoom=String(+z.toFixed(3));$('#zoomIn').disabled=z>=32;$('#zoomOut').disabled=z<=1;
 }
 function nearest(px,py){
  for(const l of labels)if(px>=l.x&&px<=l.x+l.size&&py>=l.y&&py<=l.y+22)return l.p;
  if(!sky&&!world151.active('places'))return null;
  let best=16*16,out=null;const {x,y,w,h}=ext();
  for(let p of visible){
   let X=x+p.x*w,Y=y+p.y*h;
   if(X<pad||X>width-pad||Y<pad||Y>height-pad)continue;
   let dist=(X-px)**2+(Y-py)**2;if(dist<best){best=dist;out=p}
  }
  return out
 }
 function zoom(scale,px=width/2,py=height/2){
  const {w,h}=ext(),nz=clamp(z*scale,1,32);
  if(!w||!h||nz===z)return;
  cx+=(px-width/2)*(1-z/nz)/w;cy+=(py-height/2)*(1-z/nz)/h;z=nz;schedule()
 }
 function reset(){z=1;cx=.5;cy=.5;schedule()}
 let explicit=false,pin=null;
 const panel=sky?null:$('#cartInfo');
 function info(){
  if(sky)return;
  const show=world151.active('places')||explicit;
  $('#mapInfo').hidden=!show;panel.hidden=show;
  if(!show)panel.innerHTML=world151.panel(pin);
  $('#mapProbe').textContent=pin&&!show?world151.sample(pin.x,pin.y):'点选位置，查看经纬度'+(world151.base==='relief'?'和区域高程':world151.base==='climate'?'和多年平均气温':'')
 }
 function unpin(){
  explicit=false;pin=null;
  const current=Object.fromEntries(new URLSearchParams(location.hash.split('?')[1]));
  delete current.id;
  history.replaceState({...history.state},'',link('atlas',current))
 }
 if(!sky){
  panel.onclick=e=>{
   const el=e.target.closest('button');if(!el)return;
   if(el.id==='clearPoint'){pin=null;info();schedule()}
   if(el.dataset.locate)locate(ids.get(el.dataset.locate))
  };
  $('[data-overlay="places"]').addEventListener('change',e=>{if(!e.target.checked)unpin();else pin=null})
 }
 function probe(px,py){
  if(sky)return;
  const {x,y,w,h}=ext();
  if(w&&h&&!pin)$('#mapProbe').textContent=world151.sample((px-x)/w,(py-y)/h)
 }
 const unbind=omniZoom14.bind(cv,{
  start(){bubble.hidden=true},
  move(a,b,k){
   if(a===b&&z===1&&k<1)return false;
   const {w,h}=ext();
   if(!w||!h)return false;
   const nz=z*k<1.00001?1:clamp(z*k,1,32);
   // 将变化前双指中点指向的世界坐标映射到移动后的中点。
   cx=clamp(cx+((a.x-width/2)-(b.x-width/2)*z/nz)/w,.5/nz,1-.5/nz);
   cy=clamp(cy+((a.y-height/2)-(b.y-height/2)*z/nz)/h,.5/nz,1-.5/nz);
   z=nz;schedule();return z>1||k!==1
  },
  tap({x,y}){
   probe(x,y);const p=nearest(x,y);
   if(p){explicit=true;pin=null;select(p.r,false);return}
   if(!sky&&!world151.active('places')){
    const v=ext();unpin();pin={x:clamp((x-v.x)/v.w,0,1),y:clamp((y-v.y)/v.h,0,1)};
    info();schedule()
   }
  },
  hover({x,y}){
   probe(x,y);const p=nearest(x,y);bubble.hidden=!p;
   cv.style.cursor=p?'pointer':z>1?'grab':'crosshair';
   if(p){bubble.textContent=p.r.n+' · '+p.r.c;bubble.style.left=clamp(x+10,5,width-bubble.offsetWidth-6)+'px';bubble.style.top=Math.max(4,y-42)+'px'}
  }
 });
 cv.onpointerleave=()=>bubble.hidden=true;
 cv.onkeydown=e=>{
  if(!['+','=','-','0','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();if(e.key==='0')return reset();if(e.key.length===1)return zoom(e.key==='-'?1/1.6:1.6);
  if(e.key==='ArrowLeft')cx-=.15/z;if(e.key==='ArrowRight')cx+=.15/z;if(e.key==='ArrowUp')cy-=.15/z;if(e.key==='ArrowDown')cy+=.15/z;schedule()
 };
 $('#zoomIn').onclick=()=>zoom(1.65);$('#zoomOut').onclick=()=>zoom(1/1.65);$('#resetMap').onclick=reset;
 const obs=new ResizeObserver(schedule);obs.observe(cv);
 if(!sky)$('#mapProbe').parentElement.append($('.mag'));
 const off=sky?null:world151.attach(()=>{
   if(world151.active('places'))pin=null;
   info();schedule()
 });
 return {
  filter(c){explicit=!!c;pin=null;category=c;visible=c?all.filter(p=>p.r.c===c):all;reset()},
  focus(r,center){selected=points.get(r);if(center&&selected){explicit=true;pin=null;cx=selected.x;cy=selected.y;z=Math.max(z,3.4)}info();schedule()},
  dispose(){off?.();unbind();obs.disconnect();cancelAnimationFrame(raf)}
 }
}

