'use strict';
const nature15=(()=>{
 const sources=[
  ['V1.5 · 自然万象','新增物种按 iNaturalist 的物种编号、学名和上级分类核对。中英文名称采用名录所列常用名。自然札记为依据各条目所列资料独立编写的观察短文。新增照片来自 iNaturalist 开放影像库，仅选用标注 CC0、CC BY 或 CC BY-SA 且署名明确的记录。','https://www.inaturalist.org/taxa/inaturalist-taxonomy.dwca.zip','物种名录','https://help.inaturalist.org/en/support/solutions/articles/151000169918','iNaturalist 图片许可'],
  ['植物分布与生活型','Govaerts R (ed.). 2026. WCVP: World Checklist of Vascular Plants. Royal Botanic Gardens, Kew（2026 年 6 月 4 日快照）。按接受种名和科名匹配，筛选、翻译并转为分区示意。排除标记为存疑或当地已灭绝的分区。生活型与典型生境为概括信息。','https://doi.org/10.34885/egs6-cp24','WCVP','https://sftp.kew.org/pub/data-repositories/WCVP/','邱园数据包','https://creativecommons.org/licenses/by/3.0/','CC BY 3.0'],
  ['分区与观测','底图据 Natural Earth。植物分区采用 TDWG《World Geographical Scheme for Recording Plant Distributions》第二版三级单元，依据 Justin Moat / Royal Botanic Gardens, Kew 的资料提取概略代表位置。动物分布采用各物种参考资料中部分地区的示意位置。观测样本通过 GBIF.org 获取，限人工观测、存在记录、含坐标且无已标注空间问题的 CC0 数据。按学名、界和科复核，每个 5° 网格取一条记录，点位移至网格中心。每条均可查 GBIF 编号和发布数据集。','https://www.tdwg.org/standards/wgsrpd/','TDWG · WGSRPD','https://creativecommons.org/licenses/by/4.0/','CC BY 4.0','https://www.gbif.org/','GBIF.org','https://creativecommons.org/publicdomain/zero/1.0/','观测数据 CC0'],
  ['动物生活资料','Wilman、Belmaker、Simpson、de la Rosa、Rivadeneira 和 Jetz（2014）EltonTraits 1.0。按种名、科名匹配，译为中文。食性和鸟类觅食层按估计比例最高的类别归纳。活动时段指觅食时段，部分哺乳类数据参照近缘种估计。参考体重仅采用种级数据，换算并取约值，主要依据 Dunning《CRC Handbook of Avian Body Masses》第二版、Smith 等（2003）和 Jones 等（2009）。','https://esapubs.org/archive/ecol/E095/178/default.php','EltonTraits 1.0','https://esapubs.org/archive/ecol/E095/178/metadata.php','方法与文献','https://doi.org/10.6084/m9.figshare.c.3306933.v1','数据存档','https://creativecommons.org/licenses/by/4.0/','CC BY 4.0'],
  ['动物寿命','HAGR · AnAge Build 15（2023 年 7 月 3 日），© João Pedro de Magalhães。按种名和科名核对，筛选并翻译。仅列该版本收录的个体最大寿命，区分野外和圈养，不能据此推断平均寿命。','https://genomics.senescence.info/species/index.html','AnAge','https://genomics.senescence.info/legal.html','使用说明','https://creativecommons.org/licenses/by/3.0/','CC BY 3.0'],
  ['矿物鉴别','精选条目参考 J. W. Anthony、R. A. Bideaux、K. W. Bladh 和 M. C. Nichols 编《Handbook of Mineralogy》等逐条列明的资料。部分矿物符号、硬度和条痕来自 Wikidata 有参考来源的结构化声明，按矿物学名和已有符号核对。代表产地仅列举有记录的地点。','https://handbookofmineralogy.org/','矿物学手册','https://www.wikidata.org/','Wikidata','https://creativecommons.org/publicdomain/zero/1.0/','结构化数据 CC0']
 ];
 const url=(r,layer)=>link('atlas',{mode:'range',id:r?.id,layer});
 const switcher=on=>`<div class="geoModes" role="navigation" aria-label="世界地图内容"><a href="#atlas?mode=earth" ${on?'':'aria-current="page"'}>自然地理</a><a href="#atlas?mode=range" ${on?'aria-current="page"':''}>物种分布</a></div>`;
 const note=r=>r.note15?`<section class="fieldNote"><h3>${I('book',17)}自然札记</h3><p>${esc(r.note15)}</p>${r.refs15.slice(0,2).map(([t,u])=>outside(u,t)).join(' ')}</section>`:'';
 function context(r){
  const lines=[];
  if(r.elton15)lines.push('觅食资料为主要类别的概括，部分数据由近缘种估算。参考体重为物种层面的约值。');
  if(r.age15)lines.push('最长寿命记录是 AnAge 收录的个体纪录，不能用于估算平均寿命。');
  if(r.kew15)lines.push('分区沿用邱园的植物地理单元。原生分区与引入分区分列，点击区名可筛选同一分区的植物。');
  if(r.rock15)lines.push('莫氏硬度可能随样品和方向变化。条痕指矿物粉末的颜色，比条痕板硬的矿物可能只留下划痕。');
  return lines.length?`<p class="fieldFoot">${lines.join('')}</p>`:''
 }
 function cite(r){
  const refs=[...(r.refs15||[])];
  if(r.kew15)refs.push(['Kew · POWO','https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:'+encodeURIComponent(r.kew15)],['WCVP · 植物分区','https://doi.org/10.34885/egs6-cp24']);
  if(r.elton15)refs.push(['EltonTraits · 觅食与体重',sources[3][3]]);
  if(r.age15)refs.push(['AnAge · 寿命记录','https://genomics.senescence.info/species/entry.php?species='+encodeURIComponent(r.e.replaceAll(' ','_'))]);
  return refs.map(([t,u])=>outside(u,t)).join(' ')
 }
 const geoNames=s=>(s?.match(/.../g)||[]).map(c=>window.OMN_GEO15?.[c]).filter(Boolean);
 const baseSets=r=>[r.areas15||geoNames(r.native15),geoNames(r.intro15),r.obs15||[]];
 const endpoint='https://api.gbif.org/v1/occurrence/search';
 const gbPage=r=>'https://www.gbif.org/occurrence/search?'+new URLSearchParams({scientific_name:r.e,basis_of_record:'HUMAN_OBSERVATION',has_coordinate:'true'});
 function parse(rows,r){
  const seen=new Set(),out=[];
  for(const z of rows){
   if(z.basisOfRecord!=='HUMAN_OBSERVATION'||!['PRESENT','DETECTED'].includes(z.occurrenceStatus)||z.species!==r.e||z.kingdom!==r.f.界.split(' · ').at(-1)||z.family!==r.f.科?.split(' · ').at(-1)||z.hasGeospatialIssues||!z.license?.includes('creativecommons.org/publicdomain/zero/1.0')||!z.datasetName)continue;
   const x=z.decimalLongitude,y=z.decimalLatitude;
   if(!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(x)>180||Math.abs(y)>90||(!x&&!y)||z.coordinateUncertaintyInMeters>300000||!Number.isInteger(z.year)||z.year<1950||z.year>new Date().getFullYear()||!/^\d+$/.test(z.key)||!/^[a-z0-9-]+$/i.test(z.datasetKey))continue;
   const gx=Math.min(177.5,Math.floor(x/5)*5+2.5),gy=Math.min(87.5,Math.floor(y/5)*5+2.5);
   if(seen.has(gx+','+gy))continue;
   seen.add(gx+','+gy);out.push([gx,gy,String(z.key),z.year,z.countryCode||'',z.datasetKey,z.datasetName]);
   if(out.length>=18)break
  }
  return out
 }
 const layerNames=['原生分布','引入分布','观测记录'],keys=['native','introduced','observed'],cache=new Map();
 let regions;
 function label(cc){
  if(!cc)return '海域或未标地区';
  try{return (regions??=new Intl.DisplayNames(['zh-Hans'],{type:'region'})).of(cc)||cc}catch{return cc}
 }
 function render(){
  const inputRecord=ids.get(state.id),r=life14.valid(inputRecord)?inputRecord:byName.get('银杏');
  const sets=baseSets(r);
  if(cache.has(r.id))sets[2]=cache.get(r.id);
  const wanted=keys.indexOf(state.layer);
  let layer=wanted===2||wanted>=0&&sets[wanted].length?wanted:sets[0].length?0:sets[1].length?1:2;
  let current=0,zoom=null,ctrl=null,pending=false,problem='',closed=false;
  document.title=r.n+' · 物种分布 · 万象志';
  app.innerHTML=`<div class="wrap page atlas geoPage">${atlasHeading('earth')}${switcher(true)}
   <div class="geoSearch"><form autocomplete="off" role="search"><label>${I('search',18)}<input id="gsInput" placeholder="搜索物种中文名或学名" maxlength="80" type="search" aria-label="搜索分布图物种"></label><div id="gsResults" hidden></div></form>
    <div class="geoExamples">${['银杏','大熊猫','向日葵','虎','捕蝇草','蓝鲸'].map(n=>byName.get(n)).filter(Boolean).map(m=>`<a href="${url(m)}" class="${m===r?'isChosen':''}">${esc(m.n)}</a>`).join('')}</div></div>
   <div class="geoLayout"><section class="geoMap"><div class="geoTop"><div id="geoTabs" aria-label="分布资料类型"></div><div class="geoZoom"><button aria-label="缩小地图">−</button><button aria-label="放大地图">+</button><button>全图</button></div></div>
    <div id="geoView"><div id="geoCanvas"><svg preserveAspectRatio="none" viewBox="0 0 1800 900" aria-hidden="true"><defs><pattern id="geoGrid" width="150" height="150" patternUnits="userSpaceOnUse"><path d="M150 0H0V150" fill="none" stroke="#2c4b60" stroke-width="2" opacity=".48"/></pattern></defs><rect width="1800" height="900" fill="url(#geoGrid)"/><path d="${world}" fill="#224756" stroke="#518091" stroke-width="1.6"/><path d="M0 450H1800" stroke="#81b5c5" stroke-dasharray="11 12" opacity=".5"/></svg><div id="geoDots"></div></div></div>
    <div id="geoLegend"></div><div id="geoAreas"></div></section>
    <aside class="geoCard"><div class="geoSpecies"><a href="${detailUrl(r)}">${smallIcon(r)}<span><b>${esc(r.n)}</b><small>${esc(r.e)}</small></span></a>${bm(r)}</div>
     <div id="geoSummary" aria-live="polite"></div>
     <a href="${detailUrl(r)}" class="linebtn">${I('book',16)}查看图鉴</a>
    </aside></div>
    <p class="geoNote">底图由 Natural Earth 数据绘制。原生与引入图层标出代表地区，区域内的分布可能不连续。观测样本受采集时间、采集地点及报告习惯影响，无法据此确定原生范围或当地种群规模。 <a href="#about">数据与方法</a></p></div>`;
  const input=$('#gsInput'),results=$('#gsResults'),view=$('#geoView'),dots=$('#geoDots'),list=$('#geoAreas'),info=$('#geoSummary'),tabs=$('#geoTabs'),legend=$('#geoLegend');
  const search=()=>{
   const t=input.value.trim();results.hidden=!t;if(!t)return;
   const matches=find(t).filter(life14.valid).slice(0,7);
   results.innerHTML=matches.map(it=>`<a href="${url(it)}">${smallIcon(it)}<span>${esc(it.n)}<small>${esc(it.e)}</small></span><em>${it.native15||it.areas15?'原生分布':it.intro15?'引入分布':it.obs15?'观测样本':'查观测'}</em></a>`).join('')||'<p>未找到对应物种。试试其他中文名或学名。</p>'
  };
  input.oninput=input.onfocus=search;
  results.addEventListener('click',e=>{if(e.target.closest('a')){results.hidden=true;input.value='';input.blur()}});
  input.form.onsubmit=e=>{e.preventDefault();if(!results.hidden&&input.value.trim())results.querySelector('a')?.click()};
  input.onkeydown=e=>{if(e.key==='Escape'){results.hidden=true;input.blur()}else if(e.key==='ArrowDown'&&!results.hidden){e.preventDefault();results.querySelector('a')?.focus()}};
  const hide=e=>{if(!input.form.contains(e.target))results.hidden=true};
  document.addEventListener('pointerdown',hide);
  input.form.onfocusout=e=>{if(e.relatedTarget&&!input.form.contains(e.relatedTarget))results.hidden=true};
  const zoomButtons=$$('.geoZoom button');
  zoom=omniZoom14.frame(view,$('#geoCanvas'),{max:8,onChange(z){
   zoomButtons[0].disabled=zoomButtons[2].disabled=z<=1.001;zoomButtons[1].disabled=z>=7.99;
   dots.style.setProperty('--invZoom',Math.max(.24,1/z))
  }});
  zoomButtons[0].onclick=()=>zoom.zoomBy(.72);zoomButtons[1].onclick=()=>{zoom.zoomBy(1.55);zoom.focus(dots.children[current])};zoomButtons[2].onclick=zoom.reset;
  function short(pt){return layer===2?pt[3]+' · '+label(pt[4]):pt[0]}
  function select(i,center){
   current=i;
   [list,dots].forEach(el=>[...el.querySelectorAll('[data-point]')].forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j?'true':'false')));
   const point=sets[layer][i];
   if(!point)return;
   if(center&&zoom.scale>1)zoom.focus(dots.children[i]);
   const btn=list.querySelector('[data-point="'+i+'"]');
   if(btn)list.scrollTop=Math.max(0,btn.offsetTop-list.clientHeight/2+btn.clientHeight/2);
   info.innerHTML=layer===2?`<small>GBIF · 人工观测</small><h2>${esc(short(point))}</h2><p>位置已概化至 5° × 5° 网格中心。圈养、栽培或引入环境中也可能有观测。</p>
    ${outside('https://www.gbif.org/occurrence/'+encodeURIComponent(point[2]),'记录 #'+point[2])}${outside('https://www.gbif.org/dataset/'+encodeURIComponent(point[5]),point[6])}${outside('https://creativecommons.org/publicdomain/zero/1.0/','CC0 1.0')}`:
    `<small>${layerNames[layer]} · ${r.kew15?'植物地理分区':'代表区域'}</small><h2>${esc(point[0])}</h2><p>${layer?'此处记录为人为引入的地区。图中仅标出名录收录的引入分区。':esc(r.f.自然分布||'此物种在所选植物地理分区有原生分布记录。标记位于分区内的示意位置。')}</p>${r.kew15?outside('https://powo.science.kew.org/taxon/urn:lsid:ipni.org:names:'+encodeURIComponent(r.kew15),'邱园 · POWO'):r.refs15.map(([n,u])=>outside(u,n)).join(' ')}`
  }
  function draw(){
   const rows=sets[layer];
   $('.geoLayout').dataset.layer=keys[layer];
   tabs.innerHTML=layerNames.map((name,i)=>i!==2&&!sets[i].length?'':`<button data-layer="${i}" aria-pressed="${i===layer}">${name}${sets[i].length?`<small>${sets[i].length}</small>`:''}</button>`).join('');
   dots.innerHTML=rows.map((v,i)=>{
    const [x,y]=layer===2?v:v.slice(1);
    return `<button data-point="${i}" title="${esc(short(v))}" aria-label="${esc(short(v))}" tabindex="-1" style="left:${(x+180)/3.6}%;top:${(90-y)/1.8}%"></button>`
   }).join('');
   legend.innerHTML=`<span>${layer===2?rows.length?'观测网格中心 · 抽样展示':'公开观测查询':r.kew15?'植物分区代表点':'代表地区示意点'}</span>${layer===2?`<button id="geoFetch" ${pending?'disabled':''}>${pending?'正在查询…':rows.length?'更新样本':'查询 GBIF'}</button>`:'<small>选择地区查看来源</small>'}`;
   list.hidden=!rows.length;
   list.innerHTML=rows.map((p,i)=>`<button data-point="${i}">${esc(short(p))}${layer===2?`<span> #${p[2]}</span>`:''}</button>`).join('');
   if(rows.length)select(0,false);
   else info.innerHTML=`<small>GBIF · 人工观测</small><h2>${pending?'正在查找观测':problem?'暂无可用样本':'查询公开记录'}</h2>
   <p>${!sets[0].length?'本站暂未收录该物种的原生分布。':''}${pending?'请稍候。':problem||'点击“查询 GBIF”，使用学名查找带坐标的 CC0 人工观测。'}</p>${outside(gbPage(r),'在 GBIF 查看记录')}`;
   if(layer===2&&rows.length&&problem)info.insertAdjacentHTML('beforeend',`<p>${esc(problem)} 已保留原样本。</p>`);
   if($('#geoFetch'))$('#geoFetch').onclick=fetchRows;
   zoom.reset()
  }
  async function fetchRows(){
   if(pending)return;
   pending=true;problem='';draw();
   ctrl=new AbortController();
   const timer=setTimeout(()=>ctrl.abort(),16000);
   try{
    const query=new URLSearchParams({scientificName:r.e,basisOfRecord:'HUMAN_OBSERVATION',hasCoordinate:true,hasGeospatialIssue:false,occurrenceStatus:'PRESENT',license:'CC0_1_0',limit:50});
    const res=await fetch(endpoint+'?'+query,{signal:ctrl.signal,referrerPolicy:'no-referrer'});
    if(!res.ok)throw Error();
    const rows=parse((await res.json()).results,r);
    if(rows.length){sets[2]=rows;cache.set(r.id,rows)}
    else problem='本次未查到符合条件的样本，不能由此推断该物种在当地不存在。'
   }catch{problem='观测服务暂时无法连接，请稍后重试。'}
   finally{clearTimeout(timer);pending=false;if(!closed&&layer===2)draw()}
  }
  tabs.onclick=e=>{
   const t=e.target.closest('[data-layer]');if(!t||Number(t.dataset.layer)===layer)return;
   layer=Number(t.dataset.layer);history.replaceState({...history.state},'',url(r,keys[layer]));draw()
  };
  list.onclick=dots.onclick=e=>{const p=e.target.closest('[data-point]');if(p)select(Number(p.dataset.point),true)};
  draw();
  disposeAtlas=()=>{closed=true;ctrl?.abort();zoom.dispose();document.removeEventListener('pointerdown',hide)}
 }
 return {sources,context,note,cite,url,switcher,render}
})();
