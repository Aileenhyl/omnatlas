'use strict';
// 正交相机 + 球面法线、经纬纹理与逐像素光照。纹理为程序绘制的示意，不依赖第三方图像服务。
const space160=(()=>{
 const R=Math.PI/180,T=2*Math.PI,AU=149597870.7,J=Date.UTC(2000,0,1,12),day=86400000;
 const data=orbit160,keys=Object.keys(data),planets=keys.slice(1,9),dwarfs=keys.slice(9,14);
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),fmt=(v,n=2)=>Number(v).toLocaleString('en-US',{maximumFractionDigits:n});
 const meanDiameter=k=>k==='Betelgeuse'?'约 '+sig(data[k].r*2,3):fmt(data[k].r*2,data[k].r>=5000?0:2);
 const sig=(x,k=3)=>!Number.isFinite(x)?'—':Math.abs(x)>=1e7||Math.abs(x)<.001&&x!==0?x.toExponential(k-1).split('e').map((v,i)=>i?' × 10<sup>'+Number(v)+'</sup>':v).join(''):Number(x.toPrecision(k)).toLocaleString('en-US',{maximumSignificantDigits:k});
 const dates=t=>new Date(Math.round(J+t*day)).toISOString().slice(0,10);
 let records;
 function setup(){
  if(records)return;
  records={};
  for(const r of groups[0])if(Object.hasOwn(data,r.e)&&!records[r.e])records[r.e]=r
 }
 const name=k=>records[k]?.n||k,kind=k=>data[k].host?'天然卫星':planets.includes(k)?'行星':dwarfs.includes(k)?'矮行星':'恒星';
 const url=(mode,q={})=>link('atlas',{mode,...q});
 const resources=[
  ['太阳系 · 轨道','八大行星取 JPL 近似轨道公式表 1，按儒略世纪更新六根数并迭代求解开普勒方程。地球使用地月质心。时间用 UTC 近似动力学时间，适用 1800 至 2050 年，不能用来作精密观测预报。','https://ssd.jpl.nasa.gov/planets/approx_pos.html','JPL 行星位置公式','https://ssd.jpl.nasa.gov/astro_par.html','天文常数'],
  ['矮行星与卫星','矮行星用 2026-06-09（JD 2461200.5）轨道根数作二体近似。冥王星用 Horizons 系统质心，其他四颗取 SBDB。卫星采用 JPL 平均根数，各自参考平面在局部视图中叠放。卫星自转按同步近似，未计摄动、进动或不同参考平面的精确方位。小行星带及柯伊伯带为分布示意。','https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html','JPL SBDB','https://ssd.jpl.nasa.gov/horizons/','Horizons','https://ssd.jpl.nasa.gov/sats/elem/','卫星轨道','https://science.nasa.gov/solar-system/kuiper-belt/facts/','柯伊伯带'],
  ['天体物理量','平均半径、质量、自转与公转周期取 JPL 表列值。卫星用 GM 换算质量，以 GM/R² 估算球面引力。太阳采用名义半径 695,700 千米和约 25 天的赤道自转周期。温度为岩石行星表面或巨行星大气参考层的均值、恒星光球层的近似值。','https://ssd.jpl.nasa.gov/planets/phys_par.html','行星参数','https://ssd.jpl.nasa.gov/sats/phys_par/','卫星参数','https://science.nasa.gov/sun/facts/','太阳','https://science.nasa.gov/solar-system/temperatures-across-our-solar-system/','NASA 温度资料'],
  ['参宿四与模型说明','参宿四采用 Joyce 等（2020）的演化模型估计，半径约为太阳的 764 倍（下限 702、上限 880），当前质量估计为太阳的 16.5 到 19 倍。恒星半径会随观测方法而异。自转起始方向、轴向、天体表面纹理、云层、光照和星空背景为本站程序绘制的示意，地球轮廓据 Natural Earth。','https://arxiv.org/abs/2006.09837','Joyce 等（2020）','https://science.nasa.gov/universe/what-is-betelgeuse-inside-the-strange-volatile-star/','NASA 参宿四','https://www.naturalearthdata.com/about/terms-of-use/','Natural Earth']
 ];
 function source(indices=[0,1,2,3]){
  return `<details class="uMethod"><summary>数据与方法</summary>${indices.map(i=>{const [n,t,...l]=resources[i];return `<section><b>${n}</b><p>${t}</p>${l.map((s,j)=>j%2?'':outside(s,l[j+1])).join(' ')}</section>`}).join('')}</details>`
 }
 const canvas=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 function generator(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
 const textures=new Map(),grids=new Map();
 const colors={Sun:'#ffb44c',Mercury:'#a8a4a1',Venus:'#e4b57e',Earth:'#5399dc',Mars:'#d77b54',Jupiter:'#f0c398',Saturn:'#dec48c',Uranus:'#88e2ee',Neptune:'#4479e6',Pluto:'#dbc1a5',Io:'#e7c156',Europa:'#ded1b0',Titan:'#dfa756',Eris:'#eeeaf1',Betelgeuse:'#f2673a'};
 const color=k=>colors[k]||'#bab4aa';
 const tilt={Earth:23.44,Mars:25.2,Jupiter:3.1,Saturn:26.7,Uranus:82.2,Neptune:28.3,Pluto:57.5,Venus:2.6,Sun:7.25};
 function tex(k){
  if(textures.has(k))return textures.get(k);
  const w=512,h=256,pix=new Uint8ClampedArray(w*h*3),rnd=generator(1030+keys.indexOf(k));
  const f=canvas(w,h),g=f.getContext('2d');g.scale(w/1800,h/900);g.fillStyle='#fff';g.fill(new Path2D(world));const coast=k==='Earth'?g.getImageData(0,0,w,h).data:null;
  const c=parseInt(color(k).slice(1),16),base=[c>>16,c>>8&255,c&255],noise=Float32Array.from({length:65536},()=>rnd()-.5);
  function mix(a,b,v){return a+(b-a)*v}
  function n(x,y){const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,z=(i&255)+((j&255)<<8);return mix(mix(noise[z],noise[(z+1)&65535],a),mix(noise[(z+256)&65535],noise[(z+257)&65535],a),b)}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const t=(j-h/2)/128,idx=j*w+i,gr=rnd()-.5,coarse=n(i/32,j/32),fine=n(i/8,j/8),cloud=.55*coarse+.3*fine+.15*n(i/4,j/4),u=i*T/w;
   let v=1+.72*cloud+.14*gr,a=base[0],b=base[1],d=base[2];
   if(k==='Earth'){
    if(coast[idx*4+3]>120){const s=Math.abs(t)>.14&&Math.abs(t)<.42?1:0;a=110+s*75+cloud*60;b=142+s*18+fine*15;d=90+s*15}
    else{a=23;b=93;d=169;v+=cloud*.34}
    const fog=Math.max(.0,Math.min(.95,(n(i/27,j/10+2*Math.sin(u*3+t*13))+fine*.6+gr*.14-.12)*1.9));
    a=mix(a,251,fog);b=mix(b,252,fog);d=mix(d,255,fog);
    if(Math.abs(t)+cloud*.16>.85){a=234;b=241;d=251}
   }else if(k==='Sun'||k==='Betelgeuse'){
    v=1+cloud*.3+gr*.17+n(i/3,j/3)*.22;b+=35*cloud;d+=45*cloud
   }else if(['Jupiter','Saturn','Venus','Neptune','Uranus'].includes(k)){
    const jov=k==='Jupiter',s=t+(.012*Math.sin(u*3+t*19)+.025*cloud+.006*fine)*(jov?1:.55);
    const strip=Math.sin(s*48)+.4*Math.cos(s*83)+.32*Math.sin(s*175)+.2*Math.sin(s*355);
    v=1+strip*(jov?.056:k==='Uranus'?.012:.032)+cloud*.09+gr*.024;
    if(jov){
     let belt=Math.exp(-(((Math.abs(s)-.18)/.07)**2));
     a=240-53*belt-Math.abs(t)*56;b=222-95*belt-Math.abs(t)*60;d=200-108*belt-Math.abs(t)*55;
     const oval=Math.hypot((i-320)/21,(j-155)/9);if(oval<1.3){a=233;b=oval<1?128:199;d=oval<1?84:160;v+=.1*Math.sin(oval*18)}
    }
    if(k==='Venus')v+=.11*Math.sin(7*u+5*Math.sin(t*3)+cloud);
   }else if(k==='Mars'){
    if(cloud<-.07)v*=.7;if(Math.abs(t)+.16*cloud>.88){a=230;b=222;d=218}
   }else if(k==='Europa'){if(Math.sin(u*9+t*25+cloud)>.994)v*=.6}
   pix[idx*3]=a*v;pix[idx*3+1]=b*v;pix[idx*3+2]=d*v
  }
  textures.set(k,pix);return pix
 }
 function globe(ctx,k,x,y,r,angle=0,light=[-.5,.38,.73],quality=1){
  const sun=k==='Sun'||k==='Betelgeuse',col=color(k);
  if(!isFinite(x+y+r)||r<=0)return;
  if(r<2.4){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,Math.max(.42,r),0,T);ctx.fill();return}
  ctx.save();ctx.translate(x,y);ctx.rotate((tilt[k]||0)*R);
  const ring=k==='Saturn'||k==='Uranus';
  function rings(front){
   ctx.save();ctx.scale(1,.29);
   for(let i=0;i<65;i++){
    const d=1.23+i/65*1.02;
    if(i>40&&i<46)continue;
    ctx.globalAlpha=(k==='Uranus'?.2:.88)*(.57+.24*Math.sin(i*.29)+.13*Math.sin(i*6)+(i>11&&i<39?.11:0));
    ctx.strokeStyle=i%5===0?'#fff1c8':k==='Uranus'?'#bdeefa':'#e3c899';ctx.lineWidth=r*.02;
    ctx.beginPath();ctx.arc(0,0,r*d,front?0:Math.PI,front?Math.PI:T);ctx.stroke()
   }
   ctx.restore()
  }
  if(ring)rings(false);
  if(sun||k==='Earth'||k==='Uranus'){
   const rad=r*(sun?2.35:1.2),gr=ctx.createRadialGradient(0,0,r*.92,0,0,rad);
   gr.addColorStop(0,sun?'#ffb54eef':col+'99');gr.addColorStop(.22,sun?'#fc852c4a':col+'25');gr.addColorStop(1,col+'00');
   ctx.fillStyle=gr;ctx.fillRect(-rad,-rad,rad*2,rad*2)
  }
  const D=clamp(Math.ceil(r*quality*2.2/8)*8,16,320);
  if(!grids.has(D)){
   const s=canvas(D),sc=s.getContext('2d'),im=sc.createImageData(D,D),m=[];
   for(let j=0;j<D;j++)for(let i=0;i<D;i++){
    const a=(i+.5)*2/D-1,b=1-(j+.5)*2/D,dd=1-a*a-b*b;
    if(dd<0)continue;
    const z=Math.sqrt(dd);m.push(4*(j*D+i),a,b,z,Math.atan2(a,z)*512/T,clamp(Math.floor(128-256*Math.asin(b)/Math.PI),0,255)*512)
   }
   if(grids.size>=11)grids.delete(grids.keys().next().value);
   grids.set(D,{s,sc,im,m:new Float32Array(m)})
  }
  const {s,sc,im,m}=grids.get(D),pixels=im.data,p=tex(k),offset=(angle/T*512)%512+1280;
  const L=(tilt[k]||0)*R,fx=light[0]*Math.cos(L)-light[1]*Math.sin(L),fy=light[0]*Math.sin(L)+light[1]*Math.cos(L);
  for(let i=0;i<m.length;i+=6){
   const a=m[i],z=m[i+3],u=(m[i+5]+((m[i+4]-offset+2048)&511))*3;
   const dot=m[i+1]*fx+m[i+2]*fy+z*light[2],e=sun?.72+.39*z:.21+.87*Math.sqrt(Math.max(0,dot*.82+z*.18)),haze=(1-z)**3*(sun?29:k==='Earth'?118:36);
   pixels[a]=p[u]*e+haze*.48;pixels[a+1]=p[u+1]*e+haze*.75;pixels[a+2]=p[u+2]*e+haze;pixels[a+3]=Math.min(255,z*z*D*110)
  }
  sc.putImageData(im,0,0);ctx.drawImage(s,-r,-r,2*r,2*r);
  if(ring)rings(true);ctx.restore()
 }
 function starField(w,h,dpr){
  const cv=canvas(w*dpr,h*dpr),c=cv.getContext('2d'),u=generator(17);c.scale(dpr,dpr);
  c.fillStyle='#050b16';c.fillRect(0,0,w,h);
  for(let j=0;j<9;j++){
   const x=(j/8)*w,y=(.84-j*.082)*h,r=w*.32,g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,j%3?'#23528618':'#64447c18');g.addColorStop(1,'#14253800');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
  }
  for(let j=0;j<w*h/320;j++){
   c.fillStyle=u()>.84?'#f8ddaa':'#b9d4ff';c.globalAlpha=.16+.75*u();c.beginPath();c.arc(w*u(),h*u(),.18+u()**6*1.04,0,T);c.fill()
  }
  return cv
 }

 // 以 J2000 为原点，求轨道平面基向量，再旋转到对应参考系。
 function orbit(k,t){
  const b=data[k],T0=t/36525,[a,e,i,l,p,o]=b.el.map((v,j)=>v+(b.rate?T0*b.rate[j]:0));
  const M=(((l-p)+(b.rate?0:(t-(b.host?0:9655.5))*b.n))%360)*R;
  let E=M;
  for(let j=0;j<8;j++)E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));
  const w=(p-o)*R,c=Math.cos(w),s=Math.sin(w),C=Math.cos(o*R),S=Math.sin(o*R),ci=Math.cos(i*R),si=Math.sin(i*R);
  const k1=[C*c-S*s*ci,S*c+C*s*ci,s*si],k2=[-C*s-S*c*ci,-S*s+C*c*ci,c*si];
  const at=u=>{
   const x=a*(Math.cos(u)-e),y=a*Math.sqrt(1-e*e)*Math.sin(u);
   return [x*k1[0]+y*k2[0],x*k1[1]+y*k2[1],x*k1[2]+y*k2[2]]
  };
  return {at,a,i,e,pos:at(E),dist:a*(1-e*Math.cos(E))}
 }
 function opts(allowStars=false){
  return ['恒星','行星','矮行星','天然卫星'].map(label=>`<optgroup label="${label}">${keys.filter(k=>kind(k)===label&&(allowStars||k!=='Betelgeuse')).map(k=>`<option value="${k}">${esc(name(k))}${data[k].host?' · '+esc(k):''}</option>`).join('')}</optgroup>`).join('')
 }
 function spin(k,t){const b=data[k];return T*((t/(b.d||b.p||1))%1)}
 const relative=k=>keys.filter(id=>data[id].host===k);
 function solar(root){
  const target=ids.get(state.id)?.e||state.body;
  let selected=Object.hasOwn(data,target)&&target!=='Betelgeuse'?target:'Earth';
  const limitL=(Date.UTC(1800,0,1)-J)/day,limitR=(Date.UTC(2051,0,1)-J)/day-.000012;
  const start=state.date&&/^\d{4}-\d\d-\d\d$/.test(state.date)&&Date.parse(state.date);
  let time=clamp(((Number.isFinite(start)?start:Date.now())-J)/day,limitL,limitR);
  let mode=['size','distance'].includes(state.model)?state.model:'art',host=data[selected].host||'',focus=target&&(!host||host!==selected)?selected:'';
  let dwarf=dwarfs.includes(selected)||dwarfs.includes(host),playing=!Number.isFinite(start)&&!matchMedia('(prefers-reduced-motion: reduce)').matches,dir=1,rate=1;
  let yaw=-.58,pitch=.61,mag=1,dx=0,dy=0,over=null,scores=[],frame,sky=null,w=0,h=0,pixel=1,paused=false,last=0,dirty=true,dead=false;
  const rnd=generator(160),stones=Array.from({length:2400},(_,i)=>{
   const a=i<1150?2.1+rnd()*1.2:30+rnd()*20;
   return [a,rnd()*T,(rnd()-.5)*(rnd()+.03)*a*.21,.35+.8*rnd(),.22+.47*rnd()]
  });
  root.innerHTML=`<div class="uMain">
  <div class="uTop"><div class="uModes" role="group" aria-label="太阳系显示模式"><button data-model="art">观赏模式</button><button data-model="size">真实大小</button><button data-model="distance">真实距离</button></div>
  <div class="uOptions"><label><input id="uOrbit" type="checkbox" checked>轨道</label><label><input id="uLabel" type="checkbox" checked>名称</label><label><input id="uDwarf" type="checkbox" ${dwarf?'checked':''}>矮行星</label><label><input id="uDust" type="checkbox" checked>小天体带</label></div></div>
  <div class="uGrid"><section class="uScene"><div class="uViewport">
   <canvas id="uBoard" tabindex="0" aria-label="三维太阳系。拖动旋转，双指或滚轮缩放。可以用方向键旋转，加减键缩放，数字零复位。"></canvas>
   <div class="uOsd"><span id="uLabelTop"></span><output id="uScale"></output></div>
   <div class="uFloat"><button id="uUp" aria-label="俯视">俯视</button><button id="uDrag" aria-pressed="false">平移</button><button id="uMin" aria-label="缩小">−</button><button id="uMax" aria-label="放大">+</button><button id="uHome">复位</button></div>
   <button id="uReturn" hidden>${I('prev',14)}太阳系全景</button></div>
   <div class="uTime"><div class="uClock"><input type="date" id="uDate" min="1800-01-01" max="2050-12-31" aria-label="模拟日期 UTC"><span id="uStamp"></span><button id="uNow">今天</button></div>
   <div class="uPlay"><button id="uDir" aria-label="切换时间方向">正向</button><button id="uRun"></button>
   <select id="uSpeed" aria-label="时间流速">${[[1/24,'1 小时 / 秒'],[.25,'6 小时 / 秒'],[1,'1 天 / 秒'],[7,'7 天 / 秒'],[30,'30 天 / 秒'],[365.25,'1 年 / 秒']].map(([v,n])=>`<option value="${v}" ${v===1?'selected':''}>${n}</option>`).join('')}</select></div></div></section>
  <aside class="uCard"><select id="uBody" aria-label="选择天体">${opts()}</select><div id="uBrief"></div></aside></div>
  <div class="uUnder"><p class="uHint" id="uExplain"></p><p class="uHint">拖动旋转，点选天体。<span class="gHintMouse">滚轮缩放，可按住 Shift 拖动平移。</span><span class="gHintTouch">双指缩放，开启“平移”后单指拖动。</span>模拟日期范围为 1800 至 2050 年。</p></div>
  ${source([0,1,2])}</div>`;
  const cv=$('#uBoard'),ctx=cv.getContext('2d'),pick=$('#uBody'),date=$('#uDate'),dwarfC=$('#uDwarf'),run=$('#uRun'),speed=$('#uSpeed'),drag=$('#uDrag');
  const orbitC=$('#uOrbit'),labelC=$('#uLabel'),dustC=$('#uDust'),back=$('#uReturn');
  let portrait,diameter,periodEl,stamp=-1;
  function labels(){
   const b=data[selected],set=relative(selected),match=host&&host!==selected;
   pick.value=selected;dwarfC.checked=dwarf;
   $('#uBrief').innerHTML=`<div class="uIdentity"><canvas id="uPortrait" width="282" height="212" aria-hidden="true"></canvas><div><small>${kind(selected)}${b.host?' · '+name(b.host)+'系':''}</small><h2>${esc(name(selected))}</h2><i>${selected}</i></div></div>
    <dl>${[['平均直径',meanDiameter(selected)+' km'],[b.host?'距'+name(b.host):'距太阳','<span id="uRange"></span>'],['公转周期',b.p?(b.p>730?fmt(b.p/365.25)+' 年':fmt(b.p,4)+' 天'):'—'],['自转周期',b.d?fmt(Math.abs(b.d)*24,3)+' 小时'+(b.d<0?' · 逆行':''):'—'],['轨道倾角','<span id="uAngle"></span>']].filter(([k,v],i)=>v!=='—'&&(b.el||i!==1&&i!==4)).map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    <div class="uCardActions"><button class="linebtn" id="uFocus">${I('compass',16)}${focus===selected?'全景':'跟随'}</button>${set.length?`<button class="linebtn" id="uSys">${host?'返回太阳系':'卫星 · '+set.length}</button>`:match?`<button class="linebtn" id="uParent">${name(host)}</button>`:''}</div>
    ${records[selected]?`<a class="primary" href="${detailUrl(records[selected])}">${I('book',16)}查看图鉴</a>`:''}
    <a class="uCompare" href="${url('size',{set:selected==='Earth'?'Earth,Jupiter,Sun':'Earth,'+selected})}">与${selected==='Earth'?'木星、太阳':'地球'}比大小 ${I('next',14)}</a>`;
   diameter=$('#uRange');periodEl=$('#uAngle');portrait=$('#uPortrait').getContext('2d');
   $('#uFocus').onclick=()=>{if(focus===selected)reset();else{focus=selected;mag=Math.max(2.6,mag);dx=dy=0}labels()};
   if($('#uSys'))$('#uSys').onclick=()=>{host=host?'':selected;reset();if(host){rate=1/24;speed.value=String(rate)}labels();saveView()};
   if($('#uParent'))$('#uParent').onclick=()=>choose(host,false);
   back.hidden=!host;
   $('#uLabelTop').textContent=host?name(host)+'卫星系统':'日心视图';
   for(const c of [dustC,dwarfC])c.parentElement.hidden=!!host;
   $$('[data-model]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.model===mode));
   $('#uExplain').textContent=(mode==='art'?'观赏模式 · 轨道间距经压缩，天体适度放大。':mode==='size'?'真实大小 · 天体直径使用统一比例，轨道仍有压缩。直径不足三个像素的天体以定位点标明。':'真实距离 · 同一系统内的轨道按统一比例投影，天体放大显示。俯视可减少投影缩短。')+(host?' 卫星按局部参考面和平均轨道演示，位置仅供示意。':' 行星位置按 JPL 公式近似计算。')+' 球面纹理与明暗为示意。';
   dirty=true
  }
  function saveView(){
   history.replaceState({...history.state},'',url('solar',{body:selected,model:mode,date:dates(time),system:host||null}))
  }
  function choose(k,center){
   if(data[k].host&&host!==data[k].host){host=data[k].host;reset();rate=1/24;speed.value=String(rate)}
   else if(host&&!data[k].host&&host!==k){host='';reset()}
   selected=k;
   if(dwarfs.includes(host||k))dwarf=true;
   if(center||focus){focus=k;dx=dy=0;mag=mode==='distance'&&!host?clamp(6/Math.max(.4,data[k].el?.[0]||1),1.4,30):1.75}
   labels();saveView()
  }
  function reset(){mag=1;dx=dy=0;focus='';yaw=-.58;pitch=.61;dirty=true}
  function playText(){run.innerHTML=playing?'Ⅱ 暂停':'▶ 播放';run.setAttribute('aria-pressed',playing);$('#uDir').textContent=dir===1?'正向':'倒放';dirty=true}
  back.onclick=()=>{selected=host;host='';reset();labels();saveView()};
  pick.onchange=()=>choose(pick.value,true);
  for(const b of $$('[data-model]'))b.onclick=()=>{mode=b.dataset.model;mag=1;dx=dy=0;labels();saveView()};
  dwarfC.onchange=()=>{dwarf=dwarfC.checked;if(!dwarf&&dwarfs.includes(selected)){selected='Earth';focus=''}reset();labels();saveView()};
  for(const b of [orbitC,labelC,dustC])b.onchange=()=>dirty=true;
  speed.onchange=()=>rate=+speed.value;
  run.onclick=()=>{playing=!playing;playText();saveView()};
  $('#uDir').onclick=()=>{dir=-dir;playText()};
  $('#uNow').onclick=()=>{time=clamp((Date.now()-J)/day,limitL,limitR);dirty=true;saveView()};
  date.onfocus=()=>{playing=false;playText()};
  date.onchange=()=>{if(!date.value||!date.validity.valid){date.value=dates(time);return}time=(Date.parse(date.value)-J)/day;playing=false;playText();saveView()};
  drag.onclick=()=>drag.setAttribute('aria-pressed',drag.getAttribute('aria-pressed')!=='true');
  $('#uUp').onclick=()=>{pitch=Math.PI/2;dirty=true};
  $('#uHome').onclick=()=>{reset();labels()};
  function scale(k,x=w/2,y=h/2){
   const next=clamp(mag*k,.42,mode==='distance'?1200:140);
   dx=(dx-x+w/2)*next/mag+x-w/2;dy=(dy-y+h/2)*next/mag+y-h/2;mag=next;dirty=true
  }
  $('#uMin').onclick=()=>scale(1/1.55);$('#uMax').onclick=()=>scale(1.55);
  let pan=false;
  const hit=(x,y)=>scores.find(v=>v.rect&&x>v.rect[0]&&x<v.rect[2]&&y>v.rect[1]&&y<v.rect[3])||scores.filter(v=>Math.hypot(x-v.x,y-v.y)<Math.max(13,v.r+3)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
  cv.addEventListener('pointerdown',e=>pan=e.shiftKey);
  const unbind=omniZoom14.bind(cv,{
   move(a,b,k){
    if(a===b||a.d||b.d){scale(k,a.x,a.y);dx+=b.x-a.x;dy+=b.y-a.y}
    else if(pan||drag.getAttribute('aria-pressed')==='true'){dx+=b.x-a.x;dy+=b.y-a.y}
    else{yaw+=(b.x-a.x)*.008;pitch=clamp(pitch-(b.y-a.y)*.008,-Math.PI/2,Math.PI/2)}
    dirty=true;return true
   },
   tap(p){const r=hit(p.x,p.y);if(r)choose(r.k,false)},
   hover(p){const r=hit(p.x,p.y);over=r?.k;cv.style.cursor=r?'pointer':'grab';dirty=true}
  });
  cv.onpointerleave=()=>{over=null;dirty=true};
  cv.onkeydown=e=>{
   if(!['+','=','-','0','ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))return;
   e.preventDefault();if(e.key===' ')run.click();else if(e.key==='0')$('#uHome').click();else if(e.key.length===1)scale(e.key==='-'?1/1.4:1.4);
   else{yaw+=(e.key==='ArrowRight'?.15:e.key==='ArrowLeft'?-.15:0);pitch=clamp(pitch+(e.key==='ArrowUp'?.15:e.key==='ArrowDown'?-.15:0),-Math.PI/2,Math.PI/2);dirty=true}
  };

  function render(){
   if(!w||!h)return;
   ctx.setTransform(pixel,0,0,pixel,0,0);ctx.drawImage(sky,0,0,w,h);
   let orbiters=host?relative(host):planets.concat(dwarf?dwarfs:[]),center=host||'Sun';
   const list=orbiters.map(k=>({k,...orbit(k,time)})),maxA=Math.max(...list.map(q=>q.a*(1+q.e)));
   const unit=Math.min(w*.455,h*.418/Math.max(.56,Math.abs(Math.sin(pitch)))),s=unit*mag;
   const sy=Math.sin(yaw),cy=Math.cos(yaw),st=Math.sin(pitch),ct=Math.cos(pitch);
   let centerX=w/2+dx,centerY=h/2+dy;
   function project(q,f){
    const u=q[0]*cy-q[1]*sy,v=q[0]*sy+q[1]*cy;
    return [centerX+s*u*f,centerY-s*(v*st+q[2]*ct)*f,(q[2]*st-v*ct)*s*f]
   }
   const normal=a=>mode==='distance'?a/maxA:host?.29+.63*(a/maxA)**.59:(.13+.183*Math.log1p(a*3.1))/(dwarf?1.25:1);
   list.forEach(b=>b.f=normal(b.a)/b.a);
   const tracked=list.find(b=>b.k===focus);
   if(tracked){const v=project(tracked.pos,tracked.f);centerX+=centerX-v[0];centerY+=centerY-v[1]}
   if(!host&&dustC.checked){
    for(let i=0;i<stones.length;i++){
     const [a,l,y,r,A]=stones[i],th=l+T*(time/365.25)/(a**1.5),[X,Y]=project([a*Math.cos(th),a*Math.sin(th),y],normal(a)/a);
     if(X<0||X>w||Y<0||Y>h)continue;
     ctx.globalAlpha=A;ctx.fillStyle=i>=1150?'#8099b6':'#ceb899';
     const size=r*clamp(mag**.45,.78,3);ctx.fillRect(X,Y,size,size)
    }
    ctx.globalAlpha=1
   }
   if(orbitC.checked)for(const q of list){
    const on=q.k===selected,small=dwarfs.includes(q.k);ctx.beginPath();
    const count=Math.min(950,Math.ceil(128*Math.sqrt(Math.max(1,mag))));
    for(let j=0;j<=count;j++){
     const pt=project(q.at(j*T/count),q.f);if(!j)ctx.moveTo(pt[0],pt[1]);else ctx.lineTo(pt[0],pt[1])
    }
    ctx.lineWidth=on?1.35:.88;ctx.strokeStyle=on?'#efd196ba':small?'#aab0cc5a':'#97b7da5a';if(small)ctx.setLineDash([4,5]);ctx.stroke();if(small)ctx.setLineDash([])
   }
   const bodySize={Mercury:4.6,Venus:7.5,Earth:8,Mars:6.1,Jupiter:21,Saturn:14.5,Uranus:11.5,Neptune:11,Sun:29};
   const radiusFor=k=>{
    if(mode==='size')return data[k].r/data[center].r*unit*.145*mag;
    const px=host?(k===host?32:5+7*Math.sqrt(data[k].r/2600)):bodySize[k]||4.3;
    return px*clamp(w/850,.59,1.27)*clamp(mag**.45,.63,4)
   };
   const marks=list.map(b=>{const [x,y,z]=project(b.pos,b.f);return {x,y,z,k:b.k,r:radiusFor(b.k)}});
   marks.push({k:center,x:centerX,y:centerY,z:0,r:radiusFor(center)});
   scores=[];
   for(const m of marks.sort((a,b)=>a.z-b.z)){
    const {k,x,y,r,z}=m;
    if(x<-r*2-30||x>w+r*2+30||y<-r*2-30||y>h+r*2+30)continue;
    const d=Math.hypot(centerX-x,centerY-y,z)||1;
    const light=host?[-.47,.4,.76]:[(centerX-x)/d,(y-centerY)/d,clamp(-z/d+.19,-.48,.94)];
    globe(ctx,k,x,y,r,spin(k,time),light,pixel);
    if(r<1.45){ctx.fillStyle=color(k);ctx.beginPath();ctx.arc(x,y,1.45,0,T);ctx.fill()}
    if(k===selected||k===over){
     ctx.strokeStyle=k===selected?'#f3d399':'#d4e9ff';ctx.lineWidth=1.2;ctx.setLineDash([5,3]);ctx.beginPath();ctx.arc(x,y,Math.max(9,r+5),0,T);ctx.stroke();ctx.setLineDash([])
    }
    scores.unshift(m)
   }
   if(labelC.checked){
    const occupied=[];ctx.textAlign='center';ctx.textBaseline='middle';
    for(const m of [...scores].sort((a,b)=>Number(b.k===selected)-Number(a.k===selected)||b.r-a.r)){
     const {x,y,k,r}=m,on=k===selected;
     if(x<0||x>w||y<0||y>h)continue;
     const size=w<480?11:13;ctx.font=`${on?600:500} ${size}px system-ui,sans-serif`;
     const str=name(k),W=ctx.measureText(str).width+13,H=size+9;
     let dest;
     for(const [X,Y] of [[x,y+r+H*.75+4],[x,y-r-H*.75-4],[x+r+W*.5+9,y],[x-r-W*.5-9,y]]){
      const l=clamp(X-W/2,4,w-W-4),a=Y-H/2;
      if(a<3||a+H>h-4||occupied.some(b=>b[0]<l+W+3&&b[2]>l-3&&b[1]<a+H+2&&b[3]>a-2))continue;
      if(scores.some(z=>z.k!==k&&z.x+z.r>l&&z.x-z.r<l+W&&z.y+z.r>a&&z.y-z.r<a+H))continue;
      dest=[l,a,l+W,a+H];break
     }
     if(!dest)continue;
     m.rect=dest;occupied.push(dest);
     ctx.fillStyle=on?'#ecd098':'#07101fbd';ctx.beginPath();ctx.roundRect(dest[0],dest[1],W,H,6);ctx.fill();
     ctx.fillStyle=on?'#152435':'#d6e3f5';ctx.fillText(str,dest[0]+W/2,dest[1]+H/2+.6)
    }
   }
   const item=list.find(z=>z.k===selected)||data[selected].el&&orbit(selected,time);
   if(item&&diameter){
    diameter.textContent=data[selected].host?fmt(item.dist,0)+' km':fmt(item.dist,4)+' AU';
    periodEl.textContent=fmt(Math.abs(item.i),3)+'°'
   }
   portrait.clearRect(0,0,282,212);
   globe(portrait,selected,141,106,selected==='Saturn'?58:selected==='Uranus'?64:selected==='Sun'?67:87,spin(selected,time),[-.57,.43,.69],1.1);
   $('#uScale').textContent=mag.toFixed(1)+'×';
   if(Math.floor(time*1440)!==stamp){
    stamp=Math.floor(time*1440);
    if(document.activeElement!==date)date.value=dates(time);
    $('#uStamp').textContent=new Date(J+time*day).toISOString().slice(11,16)+' UTC'
   }
   cv.dataset.zoom=mag.toFixed(3);cv.dataset.bodies=scores.length;cv.dataset.selected=selected;
  }
  function resize(){
   w=cv.clientWidth;h=cv.clientHeight;pixel=Math.min(2,devicePixelRatio||1);
   if(!w||!h)return;
   cv.width=w*pixel;cv.height=h*pixel;sky=starField(w,h,pixel);dirty=true
  }
  let drawn=0;
  function tick(now){
   if(dead)return;
   if(!paused&&playing&&last&&document.activeElement!==date){
    const next=time+Math.min(.15,(now-last)/1000)*dir*rate;
    time=clamp(next,limitL,limitR);
    if(next!==time){playing=false;playText()}
   }
   last=now;
   if(!paused&&(dirty||playing&&now-drawn>=45)){render();dirty=false;drawn=now}
   frame=requestAnimationFrame(tick)
  }
  if(state.system===selected&&relative(selected).length)host=selected;
  if(host){rate=1/24;speed.value=String(rate)}
  if(focus)mag=1.6;
  const obs=new ResizeObserver(resize);obs.observe(cv);
  const vis=new IntersectionObserver(([e])=>{paused=!e.isIntersecting;last=0;dirty=true});vis.observe(cv);
  labels();playText();resize();render();frame=requestAnimationFrame(tick);
  return ()=>{dead=true;cancelAnimationFrame(frame);obs.disconnect();vis.disconnect();unbind();sky=null}
 }

 function compare(root){
  let list=[...new Set(String(state.set||'').split(',').filter(x=>Object.hasOwn(data,x)))].slice(0,4);
  if(list.length<2)list=['Earth','Mars','Jupiter','Sun'];
  let equal=false;
  root.innerHTML=`<div class="uSize"><div class="uTop"><div class="uModes"><button data-ratio="actual" aria-pressed="true">同比例</button><button data-ratio="equal" aria-pressed="false">等大看细节</button></div><div class="uModes uSets"><button data-preset="Mercury,Venus,Earth,Mars">岩石行星</button><button data-preset="Jupiter,Saturn,Uranus,Neptune">巨行星</button><button data-preset="Earth,Jupiter,Sun,Betelgeuse">地球到红超巨星</button></div></div><div id="uPicks"></div>
  <div class="uLineup"><canvas id="uBodies" aria-label="天体大小对比示意图"></canvas><div id="uNames"></div></div>
  <p id="uText"></p><div class="uMatrix"></div><p class="uHint">直径与体积按平均半径和球形近似计算，体积比以第一列为基准。行星温度的参考层位不同，详见下方资料。横线表示所用资料未提供可比值。</p>${source([2,3])}</div>`;
  const cv=$('#uBodies'),ctx=cv.getContext('2d');
  function draw(){
   const w=cv.clientWidth,h=cv.clientHeight;
   if(!w||!h)return;
   const dpr=Math.min(2,devicePixelRatio||1);cv.width=w*dpr;cv.height=h*dpr;
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.drawImage(starField(w,h,dpr),0,0,w,h);
   const unit=w/list.length,max=Math.max(...list.map(k=>data[k].r));
   const maxR=Math.min(.405*h,...list.map(k=>unit*(k==='Saturn'||k==='Uranus'?.224:.435)/(equal?1:data[k].r/max)));
   list.forEach((k,i)=>{
    const x=(i+.5)*unit,r=maxR*(equal?1:data[k].r/max),y=h*.52;
    ctx.fillStyle='#c1d9ef22';if(i)ctx.fillRect(x-unit/2,h*.16,1,h*.75);
    if(r<2.6){
     ctx.strokeStyle='#c4ceda';ctx.setLineDash([2,3]);ctx.beginPath();ctx.arc(x,y,7,0,T);ctx.stroke();ctx.setLineDash([]);
     if(r<.5){ctx.fillStyle='#d5deea';ctx.font='11px system-ui';ctx.textAlign='center';ctx.fillText('＜1 像素',x,y+27);ctx.fillRect(x-.5,y-.5,1,1)}
     else globe(ctx,k,x,y,r)
    }else globe(ctx,k,x,y,r,k==='Earth'?-1.5:k==='Jupiter'?-Math.PI/4:.25,[-.3,.35,.89],dpr)
   })
  }
  function refresh(){
   root.style.setProperty('--uN',list.length);
   $('#uPicks').innerHTML=list.map((k,i)=>`<div><select aria-label="天体 ${i+1}" data-index="${i}">${opts(true)}</select>${list.length>2?`<button data-delete="${i}" aria-label="移除${name(k)}">${I('close',15)}</button>`:''}</div>`).join('')+(list.length<4?' <button id="uAdd">'+I('plus',16)+'添加天体</button>':'');
   $$('#uPicks select').forEach((el,i)=>el.value=list[i]);
   $('#uNames').innerHTML=list.map(k=>`<a href="${detailUrl(records[k])}">${name(k)}<small>${sig(data[k].r/data[list[0]].r)} 倍</small></a>`).join('');
   const small=list.reduce((a,b)=>data[a].r<data[b].r?a:b),big=list.reduce((a,b)=>data[a].r>data[b].r?a:b);
   $('#uText').innerHTML=`${equal?'等大示意，纹理仅用于辨认。':'直径按比例绘制，虚线小圈用来定位较小的天体。'}${name(big)}的直径约是${name(small)}的 <b>${sig(data[big].r/data[small].r)}</b> 倍。`;
   const rows=[['平均直径 / km',meanDiameter],['相对体积',k=>sig((data[k].r/data[list[0]].r)**3)+' 倍'],['质量 / kg',k=>k==='Betelgeuse'?'约 3.28–3.78 × 10<sup>31</sup>':sig(data[k].m,4)],['重力 / m·s⁻²',k=>sig(data[k].g)],['参考温度 / °C',k=>data[k].t!=null?'约 '+num(data[k].t):'—']];
   $('.uMatrix').innerHTML=`<table><thead><tr><th>物理量</th>${list.map(k=>`<th><a href="${detailUrl(records[k])}">${name(k)}</a></th>`).join('')}</tr></thead><tbody>${rows.map(([n,f])=>`<tr><th>${n}</th>${list.map(k=>`<td>${f(k)}</td>`).join('')}</tr>`).join('')}</tbody></table>`+(list.includes('Betelgeuse')?'<p>参宿四的半径采用约 764 个太阳半径的模型估计，估计区间为 702 至 880 个太阳半径。</p>':'');
   $$('[data-ratio]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.ratio==='equal')===equal));
   $$('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.preset===list.join(',')));
   history.replaceState({...history.state},'',url('size',{set:list.join(',')}));
   draw()
  }
  root.onchange=e=>{
   if(e.target.dataset.index==null)return;
   const i=Number(e.target.dataset.index),k=e.target.value,old=list.indexOf(k);
   if(old!==-1)list[old]=list[i];list[i]=k;refresh();$$('#uPicks select')[i].focus({preventScroll:true})
  };
  root.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.ratio)equal=b.dataset.ratio==='equal';
   else if(b.dataset.preset){list=b.dataset.preset.split(',');equal=false}
   else if(b.id==='uAdd')list.push(['Earth','Jupiter','Sun','Moon'].find(k=>!list.includes(k)));
   else if(b.dataset.delete!=null)list.splice(Number(b.dataset.delete),1);else return;
   refresh()
  };
  const obs=new ResizeObserver(draw);obs.observe(cv);refresh();return ()=>obs.disconnect()
 }
 function entry(r){
  if(r.h!==0||!Object.hasOwn(data,r.e))return '';
  return `<div class="atlasJumps">${r.e==='Betelgeuse'?'':`<a href="${url('solar',{body:r.e})}">${I('orbit',16)}太阳系中定位</a>`}<a href="${url('size',{set:r.e==='Earth'?'Earth,Jupiter,Sun':'Earth,'+r.e})}">${I('compare',16)}天体大小对比</a></div>`
 }
 function jump(b){
  if(!b.length||b.some(r=>r.h!==0||!Object.hasOwn(data,r.e)))return '';
  return `<div class="atlasJumps"><a href="${url('size',{set:b.map(r=>r.e).join(',')+(b.length===1?(b[0].e==='Earth'?',Jupiter':',Earth'):'')})}">${I('orbit',17)}按真实直径比大小 ${I('next',15)}</a></div>`
 }
 const tabs=[['solar','三维太阳系'],['sky','天球星图'],['size','天体对比'],['scale','尺度尺'],['era','宇宙时间轴']];
 const bar=active=>`<div class="uTabs" role="navigation" aria-label="宇宙探索">${tabs.map(([key,title])=>`<a href="${url(key)}" ${key===active?'aria-current="page"':''}>${title}</a>`).join('')}</div>`;
 function render(){
  setup();const mode=state.mode||'solar';
  document.title=tabs.find(([k])=>k===mode)[1]+' · 万象志';
  app.innerHTML=`<div class="wrap page atlas uPage">${atlasHeading('sky')}${bar(mode)}<div id="universeBody"></div></div>`;
  const root=$('#universeBody');
  disposeAtlas=(mode==='solar'?solar:mode==='size'?compare:mode==='scale'?scale160.render:era160.render)(root);
 }
 return {render,entry,jump,bar,resources,orbit}
})();

