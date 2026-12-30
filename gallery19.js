'use strict';
// 只索引有来源的图像。独立于全站的搜索、分页和排序。
const gallery19=(()=>{
 const types=[['','全部影像类型'],['photo','实物与观测影像'],['lasco','彗星观测视场'],['sky','近红外天区图'],['ground','卫星区域图'],['model','小行星反演模型'],['art','插画与图解']];
 const terms=[['','全部许可与来源'],['zero','CC0'],['by','CC BY'],['sa','CC BY-SA'],['pd','公有领域标记'],['fal','自由艺术许可'],['irsa','IRSA 公开观测数据'],['soho','SOHO 教育与非商业使用'],['source','其他机构使用说明']];
 const tags={sky:'天区图',ground:'区域图',art:'插画与图解'};
 const type=r=>r.model193?'model':r.plate192?'lasco':r.field19||(isArt(r)?'art':'photo');
 function license(r){
  const l=r.m[2],u=r.m[4]||'';
  if(r.model193)return 'by';
  if(l==='IRSA 公开观测数据')return 'irsa';
  if(r.plate192)return 'soho';
  if(l.startsWith('FAL'))return 'fal';
  if(/CC0/.test(l)||u.includes('/zero/'))return 'zero';
  if(/CC BY-SA/.test(l)||u.includes('/by-sa/'))return 'sa';
  if(/CC BY/.test(l)||u.includes('/licenses/by/'))return 'by';
  if(/Public domain|公有领域/i.test(l))return 'pd';
  return 'source'
 }
 function label(r){
  if(r.plate192)return '彗星定位';
  if(r.model193)return '反演模型';
  if(r.image193){
   if(/化合物/.test(r.kind))return '化合物';
   if(/合金/.test(r.kind))return '合金';
   if(/复原/.test(r.kind))return '复原图';
   if(/图解/.test(r.kind))return '图解';
   if(/图版/.test(r.kind))return r.kind.includes('历史')?'历史图版':'科研图版';
   if(/历史影像/.test(r.kind))return '历史影像';
   if(/翻模|复制品/.test(r.kind))return '复制品';
  }
  if(r.image192&&r.kind.includes('模型对照'))return '观测与模型';
  if(r.image192&&/翻模|复制品/.test(r.kind))return '复制品';
  if(r.image192&&r.kind.includes('骨架展陈'))return '骨架展陈';
  if(r.image192&&r.reconstruction19)return r.kind.includes('历史')?'历史图版':r.kind.includes('图版')?'科研图版':'插画与图解';
  if(r.field19)return tags[r.field19];
  if(r.reconstruction19)return /结构/.test(r.kind)?'结构图解':/插画/.test(r.kind)?'复原插画':'复原示意';
  return isArt(r)?'艺术想象图':''
 }
 function tile19(r,i){
  const tag=label(r)||(r.image191&&/系统合影|多卫星同框/.test(r.kind)?'同框观测':'');
  return `<article class="g19tile h${r.h}">
   <button class="g19pic" aria-label="查看${esc(r.n)}大图" data-gpic="${i}">${picture(r,false)}${tag?`<span>${tag}</span>`:''}</button>
   ${bm(r)}
   <div class="g19info"><a href="${detailUrl(r)}" title="查看图鉴 · ${esc(r.n)}"><h3>${esc(r.n)}</h3>${I('next',16)}</a>
    <div class="g19kind">${esc(r.c)}${r.e&&r.e!==r.n?` · <i>${esc(r.e)}</i>`:''}</div>
    ${caption(r)}
   </div>
  </article>`
 }
 let results=[],cursor=0;
 // 先轮流展示各分馆的主题影像，再展示按坐标取景的区域图。
 function mix(buckets){
  const mixed=[];
  for(const field of [false,true]){
   const parts=buckets.map(a=>a.filter(r=>!!r.field19===field));
   const max=Math.max(...parts.map(a=>a.length));
   for(let i=0;i<max;i++)for(const part of parts)if(part[i])mixed.push(part[i])
  }
  return mixed
 }
 function render(){
  document.title='影像图库 · 万象志';
  const current=halls[parseInt(state.h)]&&String(+state.h)===state.h?+state.h:-1;
  const fresh=state.fresh==='1',query=(state.q||'').trim().slice(0,100),words=/^(hip|hr|hd|ngc|ic|m)[0-9]+$/i.test(norm(query))?[norm(query)]:norm(query)?query.split(/\s+/).map(norm):[];
  const buckets=halls.map(()=>[]);
  let total=0;
  for(const r of order){
   if(!r.m||fresh&&!r.image193||state.type&&type(r)!==state.type||state.lic&&license(r)!==state.lic)continue;
   if(words.length){
    const line=norm([r.n,r.e,r.a,r.c,r.kind,r.m[1],r.artTitle,r.f.星表编号,r.f.元素符号,r.f.梅西耶编号].join('|'));
    if(!words.every(w=>line.includes(w)))continue
   }
   buckets[r.h].push(r);total++
  }
  results=current<0?mix(buckets):mix([buckets[current]]);
  if(state.type==='lasco')results.sort((a,b)=>a.plate192.rank-b.plate192.rank);
  const active=fresh||query||state.type||state.lic||current>=0;
  const info=state.type==='model'?'研究者根据小行星亮度的变化等观测推算三维外形。图中光照为模拟效果，外形可能有多个解。':state.type==='lasco'?'圆环按档案坐标标出彗星位置。点开可定位、隐藏标记或核对原始记录，暗弱目标可能难以分辨。':state.type==='sky'?'2MASS 近红外合成图以星表位置为中心，视场中的暗弱目标未必可见。':state.type==='ground'?'NASA 蓝色弹珠合成图叠加地形与水深晕渲，以地理代表点附近取景。':state.type==='art'?'含图版、插画和复原图。复原形态和色彩包含推测。':'点图片看大图，点名称读图鉴。天区图和区域图按坐标取景，部分影像需联网加载。';
  app.innerHTML=`<div class="wrap page g19">${heading('影像图库')}
    <div class="pagehead"><div><h1>影像图库</h1><p>${info}</p></div><a href="#credits" class="linebtn">${I('info',17)}署名与许可</a></div>
    <div class="g19halls" aria-label="按分馆筛选">${['全部',...halls].map((name,i)=>`<a href="${esc(routeLink({h:i?i-1:null}))}" ${current===i-1?'aria-current="true"':''}>${I(i?marks[i-1]:'grid',20)}<span>${name}<small>${num(i?buckets[i-1].length:total)}</small></span></a>`).join('')}</div>
    <div class="g19filters"><form id="g19find" role="search"><input type="search" maxlength="100" aria-label="搜索图库" placeholder="按名称、学名、编号或作者找图" value="${esc(query)}"><button aria-label="检索图库">${I('search',18)}</button></form>
    ${sel('type',types,state.type,'影像类型')}${sel('lic',terms,state.lic,'许可或来源')}
    <a class="g19new" aria-pressed="${fresh}" role="button" href="${esc(routeLink({fresh:fresh?null:1}))}"><span>${fresh?I('check',15):''}</span>仅看本次新增</a></div>
    <div class="g19line"><div class="count">${current>=0?halls[current]+' · ':''}<b>${num(results.length)}</b> 条配图记录</div>${active?'<a href="#gallery">清除筛选</a>':''}</div>
    ${results.length?pages(results,false,tile19):empty('没有符合条件的图片','换一个名称，或减少筛选条件。','#gallery','查看全部影像')}</div>`;
  $('#g19find').onsubmit=e=>{e.preventDefault();setLocation(routeLink({q:$('#g19find input').value.trim()}))}
 }
 function open(i){
  const r=results[i];if(!r)return;
  cursor=i;
  zoomEntry(r);
  const dlg=$('#zoom');
  dlg.querySelector('figcaption').insertAdjacentHTML('beforebegin',`<div class="g19nav">
   <button data-ggo="-1" aria-label="上一张" ${i===0?'disabled':''}>${I('prev',18)}</button>
   <span>${num(i+1)} / ${num(results.length)}</span>
   <button data-ggo="1" aria-label="下一张" ${i===results.length-1?'disabled':''}>${I('next',18)}</button>
   <a href="${detailUrl(r)}">${I('book',16)}查看图鉴</a></div>`);
  dlg.focus({preventScroll:true})
 }
 document.addEventListener('click',e=>{
  const el=e.target.closest('button');if(!el||route!=='gallery')return;
  if(el.dataset.gpic!=null)open(+el.dataset.gpic);
  if(el.dataset.ggo)open(cursor+Number(el.dataset.ggo))
 });
 document.addEventListener('keydown',e=>{
  if(route!=='gallery'||!$('#zoom').open||e.metaKey||e.altKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();open(cursor+(e.key==='ArrowLeft'?-1:1))
 });
 return {render,label}
})();
