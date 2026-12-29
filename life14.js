'use strict';
const life14=(()=>{
 const levels='界门纲目科属种',valid=r=>!!r&&r.h>=1&&r.h<=3&&!!r.f.界&&!!r.f.属;
 const tree=o=>link('life',o),kin=(a,b)=>tree({mode:'kin',a:a?.id,b:b?.id}),time=period=>tree({mode:'time',period});
 const modes=[['','分类树','leaf','从六个界逐层找到一个物种'],['kin','亲缘比较','compare','大熊猫和小熊猫同科吗？'],['time','地质年代轴','fossil','沿着化石记录，回望生命演化']];
 const art=i=>{
  const bars=i===2?Array.from({length:6},(_,j)=>`<path opacity="${1-j*.12}" d="M5 ${21+j*10} Q25 ${j*6} 55 ${23+j*8} T125 ${7+j*9}"/>`).join(''):i===1?
  '<path d="M60 74V57C60 34 24 50 24 17M60 57C60 34 96 50 96 17"/><circle cx="24" cy="14" r="7"/><circle cx="96" cy="14" r="7"/><circle cx="60" cy="57" r="4"/>':
  '<path d="M60 76V60Q60 48 32 41T12 16M60 60Q60 49 80 44T108 16M32 41Q23 32 38 15M80 44Q92 35 76 20M60 60V10"/>'+[[12,16],[38,15],[60,10],[76,20],[108,16],[60,60],[32,41],[80,44]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.6" fill="currentColor"/>`).join('');
  return `<svg class="lArt" viewBox="0 0 120 80" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4">${bars}</svg>`
 };
 function door(){
  return `<section class="lDoors"><div class="sectionhead"><h2>生命之树</h2><span class="num">V1.4 <em>·</em> ${num(A.filter(valid).length)} 个物种</span><a href="#browse?kind=species14" class="quiet">新增物种 ${I('next',14)}</a></div>
   <div class="lTrip">${modes.map(([mode,name,icon,desc],i)=>`<a href="${tree(mode?{mode}:{})}">${art(i)}<b>${name} ${I('next',14)}</b><span>${desc}</span></a>`).join('')}</div></section>`
 }
 function entry(r){
  if(valid(r))return `<div class="lEntry"><a href="${tree({id:r.id})}">${I('leaf',17)}在生命之树定位</a><a href="${kin(r)}">${I('compare',17)}亲缘比较</a></div>`;
  return r.h!==5?'':`<div class="lEntry"><a href="${time(r.epoch14)}">${I('fossil',17)}地质年代轴 · ${window.OMN_ERAS?.[r.epoch14]?.name||'年代区间待定'}</a></div>`
 }
 const hall=h=>`<div class="lEntry">${h===5?`<a href="${time()}">${I('fossil',17)}地质年代轴</a>`:`<a href="#life">${I('leaf',17)}生命之树</a><a href="${kin()}">${I('compare',17)}亲缘比较</a>`}</div>`;
 let root,nodes,paths;
 function build(){
  if(root)return;
  root={id:'root',name:'生命之树',latin:'',rows:[],children:new Map(),level:-1};
  nodes=new Map([[root.id,root]]);paths=new Map();
  for(const r of order){
   if(!valid(r))continue;
   root.rows.push(r);
   let node=root,key='',path=[];
   for(let i=0;i<6;i++){
    const label=r.f[levels[i]];
    if(!label)continue;
    const parts=label.split(' · '),name=parts[0],latin=parts.at(-1);
    key+='/'+i+':'+latin;
    let next=node.children.get(key);
    if(!next){
     let id=hash(key);while(nodes.has(id))id+='x';
     next={id,parent:node,name,latin:latin===name?'':latin,level:i,rows:[],children:new Map(),search:norm(label)};
     nodes.set(id,next);node.children.set(key,next);
    }
    path[i]=node=next;node.rows.push(r)
   }
   paths.set(r.id,path);
  }
 }
 const isPeriod=k=>Object.hasOwn(window.OMN_ERAS||{},k)&&/^\d+$/.test(k);
 const branch=n=>n===root?'#life':tree({branch:n.id});
 function scope(o){
  if(o.branch){
   build();const n=nodes.get(o.branch);
   if(n)return {name:n.name,url:branch(n),set:new Set(n.rows)}
  }
  if(isPeriod(o.epoch))return {name:OMN_ERAS[o.epoch].name,url:time(o.epoch),set:new Set(groups[5].filter(r=>r.epoch14===+o.epoch))};
 }
 function search(label,placeholder,side='tree'){
  return `<form class="lFind" role="search" data-side="${side}" autocomplete="off"><label>${I('search',17)}<input type="search" placeholder="${placeholder}" aria-label="${label}" maxlength="90"></label><div hidden></div></form>`
 }
 function bindSearch(pair){
  for(let form of $$('.lFind')){
   const input=form.querySelector('input'),results=form.querySelector('div'),side=form.dataset.side;
   const hide=()=>results.hidden=true;
   function fill(){
    let txt=input.value.trim(),word=norm(txt);
    if(!word){hide();return}
    let matches=find(txt,root.rows).slice(0,8);
    const track=r=>side==='tree'?tree({id:r.id}):side==='a'?kin(r,pair[1]):kin(pair[0],r);
    const taxa=side==='tree'?Array.from(nodes.values()).filter(n=>n.search?.includes(word)).sort((x,y)=>Number(norm(y.name)===word||norm(y.latin)===word)-Number(norm(x.name)===word||norm(x.latin)===word)||y.rows.length-x.rows.length).slice(0,4):[];
    const species=matches.map(r=>`<a href="${track(r)}">${smallIcon(r)}<span>${esc(r.n)}<small>${esc(r.e)}</small></span></a>`);
    const links=taxa.map(n=>`<a href="${branch(n)}">${I('leaf',17)}<span>${esc(n.name)} · ${num(n.rows.length)} 种<small>${esc(n.latin)} · ${esc(n.parent.name)}</small></span></a>`);
    if(matches[0]&&[norm(matches[0].n),norm(matches[0].e)].includes(word))links.unshift(species.shift());
    results.innerHTML=links.concat(species).slice(0,8).join('')||'<p>未找到物种，请尝试中文名或学名。</p>';results.hidden=false;
   }
   input.oninput=input.onfocus=fill;
   form.onsubmit=e=>{e.preventDefault();results.querySelector('a')?.click()};
   form.onfocusout=e=>{if(!form.contains(e.relatedTarget))setTimeout(()=>{if(!form.contains(document.activeElement))hide()},150)};
   form.onkeydown=e=>{
    if(e.key==='Escape'){input.blur();hide()}
    if(['ArrowDown','ArrowUp'].includes(e.key)&&!results.hidden){
     const items=[input,...results.querySelectorAll('a')];e.preventDefault();
     items[(items.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus();
    }
   }
  }
 }
 function note(){
  return `<p class="lNote">分类来自 ${outside('https://www.inaturalist.org/taxa','iNaturalist')} 2026 年 12 月选录。数字表示本站收录的物种数。分类树按名录层级展开，缺失的阶元跳过，枝长和排列顺序不表示演化时间或亲缘远近。<a href="#about">收录说明</a></p>`
 }
 const lineage=n=>n?[...lineage(n.parent),n]:[];
 const namePair=(name,latin)=>`<span><b>${esc(name)}</b>${latin&&latin!==name?`<small>${esc(latin)}</small>`:''}</span>`;
 function photo(r){
  return `<div class="lPhoto"><a href="${detailUrl(r)}">${media(r)}</a>${r.m?caption(r):'<span class="lNo">暂无实拍图片</span>'}</div>`
 }
 function taxonomy(){
  const rec=ids.get(state.id),selected=valid(rec)?rec:null,n=selected?paths.get(selected.id)[5]:nodes.get(state.branch)||root;
  const path=lineage(n),leaves=n.level===5;
  const list=leaves?n.rows:[...n.children.values()].sort((x,y)=>y.rows.length-x.rows.length);
  // 每组最多八项，均分余项，避免末组只剩一项。
  let filtered=list;
  const pageCount=()=>Math.max(1,Math.ceil(filtered.length/8));
  let page=selected?Math.floor(list.indexOf(selected)*pageCount()/list.length):0;
  const photos=n.rows.filter(r=>r.m),reps=photos.length?photos:n.rows;
  let item=selected||reps[0];
  const jump=n=>`<a href="${branch(n)}">${esc(n===root?'全部':n.name)}</a>`;
  $('#lBody').innerHTML=`<div class="lQuery">${search('搜索物种或类群','查找物种、分类或学名')}<div class="lTry">${['大熊猫','西方蜜蜂','银杏','毒蝇伞'].map(name=>`<a href="${tree({id:byName.get(name).id})}">${name}</a>`).join('')}</div></div>
   <div class="lPath">${path.map(jump).join(I('next',12))}${selected?I('next',12)+esc(selected.n):''}</div>
   <div class="lGrid"><section class="lBoard">
    <div class="lRow">${n.parent?`<a href="${branch(n.parent)}">${I('prev',13)} 上一级</a>`:'<b>选择分支</b>'}${list.length>6?'<input id="lFilter" type="search" placeholder="筛选分支" maxlength="80" aria-label="筛选当前分支">':''}<output id="lCount"></output></div>
    <div class="lView"></div><div id="lPage" class="lTools" hidden></div>
   </section><aside class="lPanel"></aside></div>
   ${note()}`;
  function panel(){
   $('.lPanel').innerHTML=`<div class="lRow"><b>${selected?'已定位物种':'分支中的物种'}</b>${!selected&&reps.length>1?`<button id="lSwap">${I('random',15)}换一个</button>`:''}</div>
    ${photo(item)}<div class="lSample"><a href="${detailUrl(item)}">${namePair(item.n,item.e)}${I('next',16)}</a>
    <p>${esc(item.d?.slice(0,83)||[item.c,item.f.目,item.f.科].filter(Boolean).map(s=>s.split(' · ')[0]).join(' · '))}${item.d?.length>83?'…':''}</p>
    <div class="lTry"><a href="${detailUrl(item)}">查看图鉴</a>${selected?'':`<a href="${tree({id:item.id})}">定位物种</a>`}<a href="${kin(item)}">亲缘比较</a></div></div>
    <a class="lAll" href="${browse({branch:n.id})}">浏览本分支 ${num(n.rows.length)} 种 ${I('next',15)}</a>`;
   if($('#lSwap'))$('#lSwap').onclick=()=>{item=reps[(reps.indexOf(item)+1)%reps.length];panel()}
  }
  function draw(){
   const max=pageCount(),cut=i=>Math.ceil(i*filtered.length/max);
   const sub=filtered.slice(cut(page),cut(page+1));
   $('#lPage').hidden=max<=1;
   $('#lCount').textContent=num(filtered.length)+(leaves?' 种':' 个分支');
   $('#lPage').innerHTML=max<=1?'':`<button aria-label="上一组">${I('prev',15)}</button>${page+1} / ${max}<button aria-label="下一组">${I('next',15)}</button>`;
   $$('#lPage button').forEach((btn,i)=>{btn.disabled=i?page===max-1:page===0;btn.onclick=()=>{
    page+=i?1:-1;draw();
    const buttons=$$('#lPage button');
    buttons[buttons[i].disabled?1-i:i].focus({preventScroll:true});
   }});
   $('.lView').innerHTML=`<div class="lDiagram${sub.length<=3?' lCompact':sub.length>=7?' lMany':''}">${sub.length?`<div class="lRoot"><small>${n===root?'全部物种':levels[n.level]}</small>${namePair(n.name,n.latin)}<em>${num(n.rows.length)} 种</em></div>
    <div class="lBranches">${sub.map(v=>{
     const m=leaves?v.n:v.name,l=leaves?v.e:v.latin,url=leaves?(selected===v?detailUrl(v):tree({id:v.id})):branch(v);
     return `<div><a class="${selected===v?'isHere':''}" href="${url}"><i>${leaves?'种':levels[v.level]}</i>${namePair(m,l)}<em>${leaves?'':num(v.rows.length)+' 种'} ${I('next',12)}</em></a></div>`
    }).join('')}</div>`:'<p>分支中没有匹配项，请换个名称。</p>'}</div>`;
  }
  if($('#lFilter'))$('#lFilter').oninput=e=>{
   let val=norm(e.target.value);filtered=list.filter(v=>leaves?norm(v.n+v.e).includes(val):v.search.includes(val));page=0;draw()
  };
  panel();draw();bindSearch()
 }
 function compareKin(){
  const pairs=[['大熊猫','小熊猫'],['大熊猫','北极熊'],['虎','雪豹'],['西方蜜蜂','七星瓢虫'],['银杏','水杉']];
  const pick=(key,fallback)=>valid(ids.get(key))?ids.get(key):byName.get(fallback);
  const a=pick(state.a,'大熊猫'),b=pick(state.b,a.n==='小熊猫'?'大熊猫':'小熊猫'),both=[a,b];
  const x=paths.get(a.id),y=paths.get(b.id),same=a===b;
  const last=x.filter((n,i)=>n&&y[i]===n).at(-1);
  const cell=n=>n?`<a href="${branch(n)}">${namePair(n.name,n.latin)}</a>`:'<span>名录未列</span>';
  const label=same?'选择了同一物种':last?`最细共同阶元为 <a href="${branch(last)}">${esc(last.name)}${last.name.endsWith(levels[last.level])?'':'（'+levels[last.level]+'）'}</a>`:'分属不同的界';
  $('#lBody').innerHTML=`<div class="lTry lPairs">${pairs.map(p=>`<a href="${kin(...p.map(s=>byName.get(s)))}">${p.join(' × ')}</a>`).join('')}</div>
   <div class="lCompare"><div class="lPortraits">${both.map((r,i)=>`<article>
    ${search(i?'更换右侧物种':'更换左侧物种',i?'搜索右侧物种':'搜索左侧物种',i?'b':'a')}
    ${photo(r)}<a href="${detailUrl(r)}">${namePair(r.n,r.e)}${I('next',14)}</a>
    </article>`).join('')}</div>
    <div class="lResult"><h2>${label}</h2><p>${same?'在上方搜索框更换其中一个物种。':last?'高亮部分是两个物种在本名录中共有的分类。':'所展示的七级分类里没有共同阶元。'}点击分类名称可展开分支。</p></div>
    <div class="lRanks">${[...levels].map((k,i)=>{
     const common=i===6?same:x[i]&&x[i]===y[i];
     const node=(r,n)=>i===6?`<a href="${tree({id:r.id})}">${namePair(r.n,r.e)}</a>`:cell(n);
     return `<div class="${common?'shared':''}">${node(a,x[i])}<b>${k}</b>${node(b,y[i])}</div>`
    }).join('')}</div>
    <div class="lCite">${both.map(r=>outside(r.taxUrl||r.url, r.n+' · 分类来源')).join('')}</div>
    <p class="lNote">比较的是共同分类阶元，无法据此推算 DNA 相似度、共同祖先的年代或精确的亲缘距离。</p></div>${note()}`;
  bindSearch(both)
 }
 function panTimeline(){
  // 触屏和触控板使用浏览器的原生滚动，只为鼠标补充横向拖动。
  const view=$('.lAges .lView'),strip=view.firstElementChild,active=strip.querySelector('[aria-current]');
  const center=el=>{view.scrollLeft=el.offsetLeft+(el.offsetWidth-view.clientWidth)/2};
  function fit(){
   const wide=view.scrollWidth>view.clientWidth+1;
   view.classList.toggle('lPannable',wide);
   if(wide)center(active);
  }
  fit();
  const observer=new ResizeObserver(fit);observer.observe(view);
  disposeAtlas=()=>observer.disconnect();
  let pointer=null,moved=false;
  view.onpointerdown=e=>{
   moved=false;
   if(e.pointerType!=='mouse'||e.button!==0||!view.classList.contains('lPannable'))return;
   pointer={id:e.pointerId,x:e.clientX,left:view.scrollLeft};
   // 捕获在链接上，单击仍会命中同一年代。
   e.target.setPointerCapture(e.pointerId)
  };
  view.onpointermove=e=>{
   if(pointer?.id!==e.pointerId)return;
   const dx=e.clientX-pointer.x;
   if(!moved&&Math.abs(dx)<5)return;
   moved=true;view.classList.add('lMoving');
   view.scrollLeft=pointer.left-dx
  };
  view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>{
   if(pointer?.id===e.pointerId){pointer=null;view.classList.remove('lMoving')}
  };
  view.addEventListener('click',e=>{
   if(moved&&e.detail!==0){e.preventDefault();e.stopPropagation()}
  },true);
  strip.onkeydown=e=>{
   const link=e.target.closest('a');
   if(!link||e.altKey||e.metaKey||e.ctrlKey)return;
   const neighbor={ArrowLeft:link.previousElementSibling,ArrowRight:link.nextElementSibling,Home:strip.firstElementChild,End:strip.lastElementChild}[e.key];
   if(neighbor){e.preventDefault();neighbor.focus({preventScroll:true});center(neighbor)}
  }
 }
 function chronology(){
  if(!window.OMN_ERAS){$('#lBody').textContent='年代资料暂未加载。';return}
  const k=isPeriod(state.period)?+state.period:OMN_ERAS.findIndex(t=>t.name==='侏罗纪'),t=OMN_ERAS[k];
  const all=groups[5].filter(r=>r.epoch14===k);
  const examples=[...new Set([...t.examples.map(i=>A[i]),...all])].sort((a,b)=>Number(!!b.m)-Number(!!a.m)).slice(0,4);
  const colors=['#b5a4d2','#cf9ba4','#d9a597','#87bb99','#75bfba','#89cbbc','#dab989','#89babc','#d58e87','#b8a2d9','#73cfda','#a9ce82','#ebae7b','#ecd188','#f0ddaa'];
  const age=p=>p.end?p.start+' – '+p.end:p.start+' – 现在';
  $('#lBody').innerHTML=`<section class="lBoard lAges">
   <div class="lRow"><select id="lSelect" aria-label="选择地质年代">${OMN_ERAS.map((v,i)=>opt(i,v.era+' · '+v.name,k)).join('')}</select><span>距今百万年（Ma） · 各段等宽，时长不等</span><div class="lStep">${[k-1,k+1].map((i,p)=>OMN_ERAS[i]?`<a href="${time(i)}" aria-label="${p?'下一时期':'上一时期'}，${OMN_ERAS[i].name}">${I(p?'next':'prev',17)}</a>`:'').join('')}</div></div>
   <div class="lView" role="region" aria-label="地质年代"><div class="lStrip">${OMN_ERAS.map((v,i)=>`<a draggable="false" style="--era:${colors[i]}" href="${time(i)}" ${i===k?'aria-current="true"':''}><small>${v.era}</small><b>${v.name}</b><span>${age(v).replace(' – ','–')}</span></a>`).join('')}</div></div>
   </section>
   <section class="lAgeDetail" style="--era:${colors[k]}"><div><small>${t.era} · ${age(t)} Ma</small><h2>${t.name}</h2><p>${esc(t.desc)}</p></div><div class="lEvents">${t.events.map(([title,info,source,url])=>`<article><h3>${esc(title)}</h3><p>${esc(info)}</p>${outside(url,source)}</article>`).join('')}</div></section>
   ${all.length?`<div class="sectionhead"><h2>化石记录</h2><a class="quiet" href="${browse({epoch:k,h:5})}">全部 ${num(all.length)} 条 ${I('next',14)}</a></div><div class="items">${examples.map(tile).join('')}</div>`:'<p class="lNote">本馆暂无可归入这一时期的化石记录。</p>'}
   <p class="lNote">按 ${outside('https://paleobiodb.org/','PBDB')} 早期化石记录或原目录地质年代的起始段归组。化石发现仅反映已知记录，无法据此确定起源、灭绝时间或完整生存范围。12 条年龄跨界的记录保留在 <a href="#browse?h=5">古生物馆</a>，未强行分配时期。</p>
   <p class="lNote">年代界线约值译自 ${outside('https://stratigraphy.org/chart/','国际年代地层表')}，© International Commission on Stratigraphy 2026，v2026/06 · ${outside('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')}。节选并省略误差范围，前寒武纪按宙展示，显生宙按纪展示。</p>`;
  $('#lSelect').onchange=e=>setLocation(time(e.target.value));panTimeline()
 }
 function render(){
  const mode=modes.find(v=>v[0]===state.mode)||modes[0];
  document.title=(mode[0]?mode[1]:'生命之树')+' · 万象志';
  app.innerHTML=`<div class="wrap page life">${atlasHeading(mode[0]||'tree')}<div id="lBody"></div></div>`;
  if(mode[0]==='time')chronology();
  else{build();if(mode[0]==='kin')compareKin();else taxonomy()}
 }
 return {door,entry,hall,render,valid,scope}
})();

