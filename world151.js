'use strict';
// 共用同一套等距经纬坐标。地图数据只在首次选中相应图层时载入。
const world151=(()=>{
 const sources=[
 ['地形与海底','GEBCO Compilation Group (2025) GEBCO 2025 Grid。采用 GMT 滤波至 6′ 的冰面高程版，重采样并量化为 10′ 着色网格。等值线另经平滑及简化，低于海平面的陆地也可能呈蓝色。格网只反映区域起伏，无法表示山峰最高点或海沟最深处。本站制作的示意图仅供科普，不得用于航海或海上安全。','https://doi.org/10.5285/37c52e96-24ea-67ce-e063-7086abc05f29','GEBCO 2025','https://www.generic-mapping-tools.org/remote-datasets/earth-gebco.html','GMT 网格','https://www.gebco.net/data-products/gridded-bathymetry/terms-of-use','使用条款'],
 ['气温与等温线','Data provided by NOAA PSL, Boulder, Colorado, USA. 采用 NCEP/NCAR Reanalysis 1 的 1991–2020 年距地表 2 米气温月气候平均值。全年取十二个月的等权平均，原高斯网格约 1.9°，本站插值到 0.5° 并绘制等温线。图中为再分析资料的长期平均值，无法表示实时天气或局地小气候。本站独立制图。','https://psl.noaa.gov/data/gridded/data.ncep.reanalysis.html','NOAA PSL','https://downloads.psl.noaa.gov/Datasets/ncep.reanalysis.derived/surface_gauss/air.2m.mon.ltm.1991-2020.nc','原始数据','https://psl.noaa.gov/data/obs/download/Citation.html','使用说明'],
 ['五带与水系','五带按太阳直射和极昼极夜现象的纬度范围划分，回归线与极圈采用教学近似值 23.5° 和 66.5°。水系取自 Natural Earth 1∶5000 万河流、湖泊与水库 v5.0.0，按制图等级筛选并简化，粗细仅表达制图层次。','https://www.sinomaps.com/files/webfile/28e78dbd-3765-461c-b467-7b64172caeb8.pdf','五带划分','https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-rivers-lake-centerlines/','河流','https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-lakes-reservoirs/','湖泊与水库','https://www.naturalearthdata.com/about/terms-of-use/','公有领域']
 ];
 const choices={standard:['标准','globe','grid,places'],relief:['地形','mount','land,sea'],belts:['温度带','orbit','zones'],climate:['气温','atom','iso'],hydro:['水系','drop','water']};
 const lineNames={land:'等高线',sea:'等深线',zones:'五带界线',iso:'等温线',water:'河流湖泊',grid:'经纬网',places:'地名标记'};
 const periods={annual:'全年',jan:'1 月',jul:'7 月'};
 const ramps={
 relief:[[-10500,'#040e24'],[-6000,'#0d274a'],[-4000,'#124267'],[-2000,'#21668a'],[-200,'#489eac'],[-1,'#81c6c4'],[0,'#447e60'],[200,'#81aa68'],[1000,'#d4c880'],[2000,'#c39159'],[4000,'#a36646'],[5000,'#dfc3a9'],[6300,'#fff6e8']],
 climate:[[-75,'#282450'],[-40,'#644b98'],[-30,'#5466b1'],[-20,'#497fbe'],[-10,'#52b5d1'],[0,'#9edadb'],[10,'#e3d999'],[20,'#f0a05a'],[30,'#d05b46'],[40,'#7c2b42']]};
 const band=[[90,66.5,'北寒带','#7eb6df'],[66.5,23.5,'北温带','#68b9a5'],[23.5,-23.5,'热带','#e5a757'],[-23.5,-66.5,'南温带','#68b9a5'],[-66.5,-90,'南寒带','#7eb6df']];
 const parallels=[[66.5,'北极圈'],[23.5,'北回归线'],[0,'赤道'],[-23.5,'南回归线'],[-66.5,'南极圈']];
 const assets={},pending={},payload={},config={base:'standard',lines:new Set(['grid','places']),month:'annual'};
 const add=(key,v)=>{payload[key]=v};
 const active=k=>config.lines.has(k);
 const defaults=(k,places)=>new Set(choices[k][2].split(',').filter(n=>places||n!=='places'));
 function rgb(stops,val){
  const j=stops.findIndex(([v])=>v>=val),i=j<0?stops.length-1:Math.max(1,j);
  const [v1,c1]=stops[i-1],[v2,c2]=stops[i],f=Math.max(0,Math.min(1,(val-v1)/(v2-v1)));
  return [1,3,5].map(p=>Math.round(parseInt(c1.slice(p,p+2),16)*(1-f)+parseInt(c2.slice(p,p+2),16)*f))
 }
 // 从无损单通道编码还原高程或气温的分区值，局部坡度只用于晕渲。
 async function decode(row,key){
  const img=new Image();img.src='data:image/png;base64,'+row.src;await img.decode();
  const w=img.naturalWidth,h=img.naturalHeight,cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
  const frame=ctx.getImageData(0,0,w,h),px=frame.data,rel=key==='relief',values=new Float32Array(256),bins=new Uint8Array(w*h);
  const lut=Array.from({length:256},(_,i)=>{
   values[i]=rel?Math.sign(i-144)*((i-144)/(i<144?1.4:1.37))**2:i/2-80;
   return rgb(ramps[key],values[i])
  });
  for(let i=0;i<bins.length;i++)bins[i]=px[i*4];
  for(let i=0;i<bins.length;i++){
   const c=lut[bins[i]];
   let f=1;
   if(rel&&i>=w&&i<bins.length-w&&i%w!==0&&i%w<w-1){
    const dx=values[bins[i+1]]-values[bins[i-1]],dy=values[bins[i+w]]-values[bins[i-w]];
    f=1+.36*Math.tanh((dx+dy)/780)
   }
   const k=i*4;px[k]=c[0]*f;px[k+1]=c[1]*f;px[k+2]=c[2]*f
  }
  ctx.putImageData(frame,0,0);
  return {cv,read:(x,y)=>values[bins[Math.min(h-1,Math.floor(y*h))*w+Math.min(w-1,Math.floor(x*w))]],lines:Object.entries(row.lines).map(([n,d])=>[Number(n),new Path2D(d)])}
 }
 function ensure(k){
  if(assets[k])return Promise.resolve();
  if(pending[k])return pending[k];
  pending[k]=new Promise((resolve,reject)=>{
   const s=document.createElement('script');s.src=k+'151.js?v=151';
   s.onload=()=>{s.remove();payload[k]?resolve(payload[k]):reject(Error(k))};
   s.onerror=()=>{s.remove();reject(Error(k))};document.head.append(s)
  }).then(async data=>{
   if(k==='hydro')assets[k]=Object.fromEntries(Object.entries(data).map(([id,d])=>[id,new Path2D(d)]));
   else if(k==='relief')assets[k]=await decode(data,k);
   else assets[k]=Object.fromEntries(await Promise.all(Object.keys(periods).map(async m=>[m,await decode(data[m],k)])));
   delete payload[k]
  }).finally(()=>delete pending[k]);
  return pending[k]
 }
 const thermal=()=>assets.climate?.[config.month];
 const needs=()=>[...new Set([config.base,active('land')||active('sea')?'relief':'',active('iso')?'climate':'',active('water')?'hydro':''].filter(n=>['relief','climate','hydro'].includes(n)))];
 const params=()=>({view:config.base,lines:[...config.lines].filter(n=>n!=='places'||state.mode!=='range').join(',')||'none',month:config.month!=='annual'?config.month:null});
 function tools(range=false){
  return `<div class="cartTools" data-distribution="${range}"><div class="cartBases" role="group" aria-label="地图版本">${Object.entries(choices).map(([k,[name,icon]])=>`<button type="button" data-base="${k}">${k==='hydro'?'<svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.6"><path d="M2 7q3-4 7 0t7 0q3-4 6 0M2 13q3-4 7 0t7 0q3-4 6 0M2 19q3-4 7 0t7 0q3-4 6 0"/></svg>':k==='climate'?'<svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7"><path d="M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0ZM12 8v10M18 5h4M18 9h3M18 13h4"/></svg>':I(icon,17)}${name}</button>`).join('')}</div>
   <div class="cartLines" role="group" aria-label="叠加图层">${Object.entries(lineNames).filter(([k])=>!range||k!=='places').map(([k,n])=>`<label><input type="checkbox" data-overlay="${k}"><span>${n}</span></label>`).join('')}</div>
   <div class="cartPeriod" hidden><span>1991–2020 年均温</span><div>${Object.entries(periods).map(([k,n])=>`<button type="button" data-period="${k}">${n}</button>`).join('')}</div></div></div>`
 }
 const keyHtml=()=>'<div class="cartKey"><div class="cartNotice" role="status" hidden></div><div class="cartScale"></div><div class="cartCaption"></div></div>';
 function legend(){
  const k=config.base;
  let label='',scale='',desc=[];
  if(k==='relief'||k==='climate'){
   const isRel=k==='relief',ticks=isRel?[-6000,-4000,-2000,0,200,1000,2000,4000,6000]:[-40,-30,-20,-10,0,10,20,30,40];
   label=isRel?'高程 / 米':'气温 / °C';
   const ramp=ramps[k].filter(([t])=>t>=ticks[0]&&t<=ticks.at(-1)).map(([t,color])=>{
    const j=Math.max(1,ticks.findIndex(a=>a>=t)),f=(t-ticks[j-1])/(ticks[j]-ticks[j-1]);
    return color+' '+(100*(j-1+f)/(ticks.length-1)).toFixed(2)+'%'
   });
   scale=`<div class="cartRamp"><div style="background:linear-gradient(90deg,${ramp.join(',')})"></div><div>${ticks.map(t=>`<span>${t}</span>`).join('')}</div></div>`
  }else if(k==='belts'){
   scale=band.map(([, ,n,col])=>`<span class="cartSwatch" style="--ink:${col}">${n}</span>`).join('');
   desc.push('地球五带按纬度划分，回归线与极圈采用教学近似值。')
  }else if(active('water')){
   scale='<span class="cartSwatch" style="--ink:#71e4f9">主要河流</span><span class="cartSwatch" style="--ink:#59a7cc">支流与其他河流</span><span class="cartSwatch" style="--ink:#2e88b1">湖泊与水库</span>'
  }
  if(active('land'))desc.push('等高线为 200、1,000、2,000、4,000 米。');
  if(active('sea'))desc.push('等深线为 200、2,000、4,000、6,000 米。');
  if(active('iso'))desc.push('等温线间隔 10 °C，加粗线为 0 °C。');
  if(needs().includes('climate'))desc.push('NOAA PSL · 2 米气温多年平均值。');
  if(needs().includes('relief'))desc.push('GEBCO 2025 · 区域高程示意，严禁用于航海或海上安全。');
  if(active('water'))desc.push('Natural Earth · 水系经简化。');
  $('.cartScale').innerHTML=(label?'<b>'+label+'</b>':'')+scale;
  $('.cartCaption').textContent=desc.join(' ')
 }

 function paint(ctx,{x=0,y=0,w,h},ratio=1){
  const base=config.base,terrain=base==='relief'&&assets.relief,heat=base==='climate'&&thermal(),tinted=heat||terrain;
  const land=mapPath??=new Path2D(world);
  ctx.save();ctx.translate(x,y);ctx.scale(w/1800,h/900);
  const unit=1800/(w*ratio);
  ctx.fillStyle=base==='hydro'?'#091d33':'#0b1d2d';ctx.fillRect(0,0,1800,900);
  if(tinted)ctx.drawImage(tinted.cv,0,0,1800,900);
  else if(base==='belts'){
   for(const [a,b,,color] of band){
    ctx.fillStyle=color;ctx.globalAlpha=.36;ctx.fillRect(0,(90-a)*5,1800,(a-b)*5+.3);
    ctx.save();ctx.clip(land);ctx.globalAlpha=.8;ctx.fillRect(0,(90-a)*5,1800,(a-b)*5+.3);ctx.restore()
   }
   ctx.globalAlpha=1
  }else{ctx.fillStyle=base==='hydro'?'#23494b':'#234653';ctx.fill(land)}
  function stroke(path,color,lw){ctx.strokeStyle=color;ctx.lineWidth=lw*unit;ctx.stroke(path)}
  if(!terrain)stroke(land,heat?'#172539b0':base==='belts'?'#eef6e3a6':'#63a3ad',.8);
  ctx.lineCap='round';ctx.lineJoin='round';
  if(assets.relief)for(const [v,p]of assets.relief.lines){
   if(v>0&&active('land'))stroke(p,tinted?'#462e20ab':'#f1d190c9',v===1000?.9:.6);
   if(v<0&&active('sea'))stroke(p,heat?'#23446ea6':'#82dafc88',v===-2000?.88:.55)
  }
  if(active('water')&&assets.hydro){
   const a=assets.hydro;ctx.fillStyle='#2e88b1';ctx.fill(a.lakes,'evenodd');stroke(a.lakes,'#70c6de',.46);
   stroke(a.minor,tinted?'#196b9e':'#59a7cc',.68);
   if(tinted)stroke(a.rivers,'#154977',1.85);
   stroke(a.rivers,'#71e4f9',1.05)
  }
  if(active('iso')&&thermal()){
   for(const [t,p]of thermal().lines){
    if(t===0)stroke(p,'#132c49cc',2.9);
    stroke(p,t===0?'#fffdeb':tinted?'#25294597':'#ffdcaaad',t===0?1.6:.72)
   }
  }
  ctx.restore();
 }
 function latitudes(ctx,{x,y,w,h},left=0,right=w,ratio=1){
  if(!active('zones'))return;
  ctx.save();
  const small=(right-left)<475,spacing=h*23.5/180;
  ctx.font=`500 ${(small?10:12)/ratio}px system-ui,sans-serif`;ctx.textBaseline='middle';ctx.textAlign='left';
  for(const [a,n] of parallels){
   const Y=y+h*(90-a)/180;
   ctx.setLineDash(a?[5/ratio,4/ratio]:[]);ctx.strokeStyle='#fdf5dcd9';ctx.lineWidth=1/ratio;
   ctx.beginPath();ctx.moveTo(x,Y);ctx.lineTo(x+w,Y);ctx.stroke();
   const t=n+' '+Math.abs(a)+'°'+(a?(a>0?'N':'S'):'');
   const box=ctx.measureText(t).width+10/ratio,bh=(small?15:19)/ratio;
   if(spacing<bh+1)continue;
   ctx.fillStyle='#0a1b2cea';ctx.beginPath();ctx.roundRect(left+4/ratio,Y-bh/2,box,bh,3/ratio);ctx.fill();
   ctx.fillStyle='#ffefd3';ctx.fillText(t,left+9/ratio,Y+.4/ratio)
  }
  ctx.restore()
 }
 function sample(x,y){
  if(x<0||y<0||x>1||y>1)return '';
  const lat=90-y*180,lon=x*360-180;
  const fields=[Math.abs(lat).toFixed(1)+'°'+(lat>0?'N':lat<0?'S':''),Math.abs(lon).toFixed(1)+'°'+(lon>0?'E':lon<0?'W':'')];
  if(active('zones')||config.base==='belts')fields.push(band.find(([a,b])=>lat<=a&&lat>=b)[2]);
  if(needs().includes('relief')&&assets.relief)fields.push('高程约 '+Math.round(assets.relief.read(x,y)/10)*10+' m');
  if(needs().includes('climate')&&thermal())fields.push(periods[config.month]+'约 '+Math.round(thermal().read(x,y))+' °C');
  return fields.join('  ')
 }
 const guides={
  standard:['地理底图','打开地名标记，可点选岛屿、山脉、河湖等地理条目。',['冰岛','长江','阿尔卑斯山']],
  relief:['地形与海深','绿色至棕白色表示由低到高的地形，蓝色表示海平面以下。等高线越密，坡度通常越大。',['青藏高原','华北平原','马里亚纳海沟']],
  belts:['地球五带','回归线和极圈划分出热带、南北温带和南北寒带。可叠加等温线，对照同纬度的气温差异。',['亚马逊盆地','华北平原','南极高原']],
  climate:['多年平均气温','蓝紫色区域较冷，橙红色区域较暖。点选位置，再切换 1 月和 7 月，可比较同一地区的季节变化。',['撒哈拉沙漠','格陵兰','南极半岛']],
  hydro:['河流与湖泊','线条表示河道，蓝色面表示湖泊与水库。叠加等高线，可以对照河流和两侧山地的位置。',['长江','亚马逊河','尼罗河']]
 };
 function panel(point){
  const [name,intro,examples]=guides[config.base],rows=[];
  if(point){
   const {x,y}=point,lon=x*360-180,lat=90-y*180;
   rows.push(['经度',Math.abs(lon).toFixed(1)+'°'+(lon>0?' E':lon<0?' W':'')],['纬度',Math.abs(lat).toFixed(1)+'°'+(lat>0?' N':lat<0?' S':'')],['温度带',band.find(([a,b])=>lat<=a&&lat>=b)[2]]);
   if(needs().includes('relief')&&assets.relief)rows.push(['区域高程','约 '+num(Math.round(assets.relief.read(x,y)/10)*10||0)+' 米']);
   if(needs().includes('climate')&&thermal())for(const [m,n]of Object.entries(periods))rows.push([n+'均温','约 '+Math.round(assets.climate[m].read(x,y))+' °C'])
  }
  const links=examples.map(n=>byName.get(n)).filter(r=>r?.xy);
  return `<div class="cartHeading">${I('globe',23)}<h2>${name}</h2></div><p>${intro}</p>${point?`<dl>${rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><button id="clearPoint">清除选点</button>`:`<div class="cartHelp">${I('compass',19)}点选地图读取位置数据</div>`}
  ${!point&&links.length?`<div class="cartTrials"><small>试着定位</small>${links.map(r=>`<button data-locate="${r.id}">${esc(r.n)}${I('next',15)}</button>`).join('')}</div>`:''}`
 }

 function attach(redraw,range=false){
  let off=false,rev=0;
  const controls=$('.cartTools'),notice=$('.cartNotice');
  config.base=Object.hasOwn(choices,state.view)?state.view:'standard';
  config.lines=state.lines?new Set(state.lines.split(',').filter(k=>Object.hasOwn(lineNames,k))):defaults(config.base,!range);
  if(range)config.lines.delete('places');
  config.month=Object.hasOwn(periods,state.month)?state.month:'annual';
  function sync(write=true){
   const token=++rev,items=needs();
   controls.querySelectorAll('[data-base]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.base===config.base));
   controls.querySelectorAll('[data-overlay]').forEach(b=>b.checked=active(b.dataset.overlay));
   controls.querySelectorAll('[data-period]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.period===config.month));
   $('.cartPeriod').hidden=!items.includes('climate');
   const p=params();
   for(const el of $$('.geoModes a,.geoExamples a')){
    const dest=new URL(el.href),opts=Object.fromEntries(new URLSearchParams(dest.hash.split('?')[1]));
    const lines=new Set(config.lines);
    if(opts.mode==='range')lines.delete('places');
    else if(config.base==='standard'&&range)lines.add('places');
    el.href=link('atlas',{...opts,...p,lines:[...lines].join(',')||'none'})
   }
   if(write){
    const current=Object.fromEntries(new URLSearchParams(location.hash.split('?')[1]));
    history.replaceState({...history.state},'',link('atlas',{...current,...p}))
   }
   const page=controls.closest('.atlas');page.dataset.basemap=config.base;page.classList.toggle('noPlaces',!active('places'));
   legend();redraw();
   const missing=items.filter(k=>!assets[k]);
   notice.hidden=!missing.length;
   if(!missing.length){page.dataset.ready='true';return}
   page.dataset.ready='loading';notice.textContent='正在加载地图数据…';
   Promise.allSettled(missing.map(ensure)).then(result=>{
    if(off||token!==rev)return;
    const ok=result.every(r=>r.status==='fulfilled');
    notice.hidden=ok;page.dataset.ready=ok?'true':'failed';
    if(!ok)notice.innerHTML='部分图层未加载，暂时只显示可用资料。 <button type="button">重试</button>';
    redraw()
   })
  }
  controls.onchange=e=>{const k=e.target.dataset.overlay;if(k){e.target.checked?config.lines.add(k):config.lines.delete(k);sync()}};
  controls.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.base){
    config.base=b.dataset.base;config.lines=defaults(config.base,!range);
   }else if(b.dataset.period)config.month=b.dataset.period;
   sync()
  };
  notice.onclick=e=>{if(e.target.closest('button'))sync(false)};
  sync(false);
  return ()=>{off=true;rev++}
 }
 // 物种图可与地理图切换至相同底图，缩放沿用原有图钉坐标。
 function distribution(){
  const canvas=$('#rangeBase'),ctx=canvas.getContext('2d'),view=$('#geoView');
  function repaint(){
   const w=view.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
   const px=Math.max(2,Math.min(3,devicePixelRatio||1));
   canvas.width=Math.round(w*px);canvas.height=Math.round(h*px);
   ctx.setTransform(px,0,0,px,0,0);
   const rect={x:0,y:0,w,h};
   paint(ctx,rect);
   if(active('grid')){
    ctx.fillStyle='#e7f5ff2b';
    for(let j=1;j<12;j++)ctx.fillRect(j*w/12,0,.8,h);
    for(let j=1;j<6;j++)ctx.fillRect(0,j*h/6,w,.8)
   }
   latitudes(ctx,rect)
  }
  const obs=new ResizeObserver(repaint);obs.observe(view);
  const dispose=attach(repaint,true);
  return ()=>{dispose();obs.disconnect()}
 }
 return {add,panel,active,attach,tools,paint,latitudes,sample,keyHtml,sources,distribution,params,get base(){return config.base}}
})();

