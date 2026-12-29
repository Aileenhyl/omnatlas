'use strict';
const era160=(()=>{
 const nasa='https://science.nasa.gov/';
 const refs=[
 ['NASA · 大爆炸与早期宇宙',nasa+'mission/hubble/science/science-behind-the-discoveries/hubble-big-bang/'],
 ['NASA · 宇宙微波背景',nasa+'astrophysics/programs/physics-of-the-cosmos/big-bang-and-the-evolution-of-the-universe/'],
 ['NASA · 第一代恒星',nasa+'mission/webb/science-overview/science-explainers/what-were-the-first-stars-like/'],
 ['NASA · 韦伯观测 MoM-z14',nasa+'missions/webb/nasa-webb-pushes-boundaries-of-observable-universe-closer-to-big-bang/'],
 ['NASA · 宇宙再电离',nasa+'mission/webb/early-universe/'],
 ['NASA · 宇宙学红移',nasa+'mission/hubble/science/science-behind-the-discoveries/hubble-cosmological-redshift/'],
 ['NASA · 太阳的形成',nasa+'sun/facts/'],
 ['NASA · 地球',nasa+'earth/facts/'],
 ['NASA · 月球的形成',nasa+'moon/formation/'],
 ['NASA · 皮尔巴拉地层',nasa+'photojournal/pilbara-nw-australia/'],
 ['史密森尼学会 · 智人','https://humanorigins.si.edu/evidence/human-fossils/species/homo-sapiens'],
 ['NASA · 早期宇宙时间图',nasa+'asset/webb/first-stars-timeline-of-the-universe/']
 ];
 const groups=[['炽热开端',0,'#ffbc8a'],['星光初现',4,'#abc7ff'],['日月与地球',9,'#8fdcc1'],['生命至今',11,'#efd195']];
 const moments=[
 ['早期宇宙','约 138 亿年前','距今约 138 亿年','高温、高密度的早期宇宙随空间膨胀而逐渐冷却。暴胀模型提出，宇宙曾经历极短暂的急速膨胀。早期微小的密度差异，为后来的星系和星系团留下了种子。',[0,1],[]],
 ['粒子之海','约 1 秒','大爆炸后约 1 秒','物质与光充满整个空间，温度高到普通原子无法存留。此时宇宙各处非常相似。继续膨胀和冷却，才使粒子有机会结合成更复杂的结构。',[0],[]],
 ['原初核合成','最初几分钟','大爆炸后最初几分钟','一些质子和中子结合成氦原子核，大量质子则以氢核的形式留存。此时电子仍然游离，要让它们和原子核稳定结合，宇宙还得继续冷却数十万年。',[0],['氢','氦']],
 ['宇宙变透明','约 38 万年','大爆炸后约 38 万年','电子逐渐被原子核俘获，中性原子大量形成。散射光子的自由电子迅速减少，光开始在宇宙中长距离传播。这批光的波长随空间膨胀而伸长，今天仍能在微波波段观测到。',[1,11],['氢']],
 ['黑暗时代','38 万年后','大爆炸后约 38 万年至第一代恒星点亮之前','第一代恒星还没有发光，宇宙已经有了氢、氦和来自更早时期的背景辐射。在引力作用下，略微致密的区域聚集起越来越多的气体。',[2,11],[]],
 ['第一代恒星','或早至 1 亿年','模型推测最早可在大爆炸后约 1 亿年','当气体团在引力作用下收缩，内部的压力和温度随之升高，最初的恒星可能就此点燃。它们何时出现、通常有多重，仍是研究中的问题。',[2,4],[]],
 ['早期星系','约 2.8 亿年','大爆炸后约 2.8 亿年，已有观测实例','韦布空间望远镜看见的星系 MoM-z14，展现了宇宙年龄仅约 2.8 亿年时的样貌。那时星系已经存在，最早的星系可能在更早时就已形成。',[3],['银河系']],
 ['再电离时期','约 10 亿年内','从最初的星光出现到大爆炸后约 10 亿年','早期恒星等光源发出高能紫外光，把星系之间的中性氢再次分解成质子和电子。这一过程持续了很长时间，与星系的成长相互交叠。',[4],['氢']],
 ['加速膨胀','约 50 亿年前','距今约 50 亿年','引力曾使宇宙膨胀放缓。远方天体的观测表明，宇宙后来进入加速膨胀阶段。天文学家用“暗能量”描述与这一现象相关的未知成分，其物理本质仍待解释。',[5],['仙女座星系']],
 ['太阳系形成','约 46 亿年前','距今约 46 亿年','一团旋转的气体与尘埃在引力作用下收缩，逐渐铺展成盘。大部分物质汇聚在中心，形成太阳。盘中剩余物质继续碰撞聚集，成为行星以及许多较小的天体。',[6],['太阳','木星','土星']],
 ['地球与月球','约 45 亿年前','距今约 45 亿年','年轻地球由大量岩石物质聚集而成。主流月球形成模型认为，早期地球经历过巨大的碰撞，抛到周围空间的物质逐渐聚成月球。碰撞的具体过程仍有多种假说。',[7,8],['地球','月球']],
 ['早期生命痕迹','约 34.5 亿年前','距今约 34.5 亿年，地质证据之一','澳大利亚西北部的皮尔巴拉地区保存着古老的叠层石。微生物群落的活动可以让沉积物一层层积累。这些岩石为早期生命提供了线索，生命起源的确切时间仍不清楚。',[9],['地球']],
 ['智人出现','约 30 万年前','距今约 30 万年','目前的化石证据将智人的早期历史追溯到约 30 万年前的非洲。与漫长的恒星演化和行星形成过程相比，我们这个物种只占据宇宙历史末尾的一小段。',[10],['智人']],
 ['今天的宇宙','约 138 亿年','宇宙年龄约 138 亿年','光在传播途中需要时间。抬头看向不同距离的天体，我们便同时看见了许多年代的宇宙。越遥远的星系，展现在望远镜中的往往是越早的模样。',[0,3,5],['太阳','银河系','仙女座星系']]
 ];
 const grp=i=>i>=11?3:i>=9?2:i>=4?1:0;
 function picture(canvas,i){
  const t=canvas.getContext('2d'),w=800,h=500;
  let seed=78407+i;const rn=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const point=(x,y,r,c)=>{t.fillStyle=c;t.beginPath();t.arc(x,y,r,0,Math.PI*2);t.fill()};
  function glow(x,y,r,c){
   let g=t.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');point(x,y,r,g)
  }
  function star(x,y,r){
   glow(x,y,r*13,'#a6bffe66');glow(x,y,r*4,'#cffaffcc');point(x,y,r,'#fffdf3');
   t.fillStyle='#f6fcff88';t.fillRect(x-1,y-r*6,2,r*12);t.fillRect(x-r*6,y-1,r*12,2)
  }
  t.fillStyle='#07101e';t.fillRect(0,0,w,h);
  const haze=['#fa7424','#e85131','#cb5039','#5577a3','#18335d','#164480','#0f3368','#41487e','#382b69','#a05331','#086d84','#1b695f','#286460','#3e3867'][i];
  glow(410,236,550,haze+'99');
  if(i<=4){
   for(let j=0;j<(i===0?18:395);j++)glow(rn()*w,rn()*h,30+rn()*110,(rn()>.56?'#fb923b':'#732a65')+(i===4?'05':i===3?'24':'14'));
   if(i===0){glow(400,247,310,'#fa982add');glow(400,247,205,'#fff298ee');glow(400,247,110,'#ffeecdee')}
   if(i===1||i===2)for(let j=0;j<138;j++){
    const x=rn()*w,y=rn()*h,r=2+rn()**2*12,n=i===2&&rn()<.48?4:1;
    glow(x,y,6*r,'#ffb25a55');
    for(let a=0;a<n;a++)point(x+(n>1?Math.cos(a*1.57)*r:0),y+(n>1?Math.sin(a*1.57)*r:0),r,a%2?'#9cccf1':'#f8b16f')
   }
   if(i===3)for(let j=0;j<4700;j++)glow(rn()*w,rn()*h,3+rn()*18,rn()>.45?'#ffd08055':'#2186c655');
   if(i===4)for(let j=0;j<2800;j++)point(rn()*w,rn()*h,rn()*1.65,'#90c8fc30')
  }else{
   for(let j=0;j<1080;j++)point(rn()*w,rn()*h,.25+rn()**5*1.8,'#d0e5ff'+(38+~~(rn()*176)).toString(16));
   if(i===5||i===7)for(let j=0;j<8;j++){
    const x=rn()*670+65,y=rn()*355+65;
    if(i===7){glow(x,y,140,'#5eacec66');t.strokeStyle='#81c6f953';t.lineWidth=2;t.beginPath();t.arc(x,y,123,0,Math.PI*2);t.stroke()}
    star(x,y,3+rn()*8)
   }
   if(i===6||i===8||i===13)for(let j=0;j<(i===8?24:i===6?4:70);j++){
    const s=j===0&&i===13?1.45:rn()*.60+.08;
    t.save();t.translate(j===0?400:rn()*w,j===0?250:rn()*h);t.rotate(rn()*3-1.5);t.scale(s,s*(.34+rn()*.51));
    glow(0,0,175,'#9fbfff77');glow(0,0,74,'#ffdb9ecc');
    for(let p=0;p<830;p++){
     const r=rn()**.8*157,a=(i===6?rn()*6.28:r*.026+p%3*2.094)+rn()*.49;
     point(Math.cos(a)*r+rn()*18,Math.sin(a)*r+rn()*17,rn()*2.8,rn()>.45?'#ffecc88a':'#a9cdfe99')
    }
    t.restore()
   }
   if(i===9){
    t.save();t.translate(387,249);t.rotate(-.33);t.scale(1,.36);
    for(let j=0;j<22000;j++){let r=rn()*385+52,a=rn()*6.28;point(r*Math.cos(a),r*Math.sin(a),.6+rn()*1.3,Math.sin(r*.17)>.78?'#150f1433':'#edb37370')}
    t.restore();glow(387,249,205,'#ed7735');glow(387,249,98,'#ffe58f');point(387,249,34,'#fff6cb')
   }
   if(i===10){
    glow(332,286,252,'#5984a0a6');let g=t.createRadialGradient(435,154,5,331,283,178);
    g.addColorStop(0,'#ffe2a6');g.addColorStop(.44,'#ac542f');g.addColorStop(1,'#170f20');point(331,283,173,g);
    point(623,138,42,'#ccc0aa');point(614,146,37,'#665c59')
   }
   if(i===11||i===12){
    if(i===12){for(let j=0;j<10;j++)star(56+rn()*689,29+rn()*248,2+rn()*2.6);glow(568,391,161,'#ff975c');point(568,392,62,'#ffd997')}
    for(let j=i===11?0:27;j<47;j++){
     t.beginPath();t.moveTo(-5,510);
     for(let x=-5;x<=810;x+=5)t.lineTo(x,105+j*9+Math.cos(x*.023+j*.02)*32+Math.sin(x*.046+j*.045)*6+rn()*2);
     t.lineTo(810,510);t.closePath();t.fillStyle=i===11?['#7c603b','#8e734b','#b19e6f','#664d34','#473c30'][j%5]:'hsl(212 43% '+(43-j*.8)+'%)';t.fill()
    }
   }
  }
 }
 function render(root){
  let active=Number(new URLSearchParams(location.hash.split('?')[1]).get('event'));
  if(!Number.isInteger(active)||active<0||active>=moments.length)active=0;
  const el=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s)),no=i=>String(i+1).padStart(2,'0');
  const previous=()=>active-1,next=()=>active+1;
  root.innerHTML=`<section class="era16" aria-label="宇宙演化时间轴">
  <div class="er16-top"><div class="er16-groups" role="group" aria-label="按时期跳转">${groups.map(([n,k,c])=>`<button data-jump="${k}" style="--tone:${c}">${n}</button>`).join('')}</div><a href="#life?mode=time">${I('clock',16)}地质年代轴${I('next',14)}</a></div>
  <div class="er16-frame">
   <div class="er16-art"><canvas width="800" height="500" aria-hidden="true"></canvas><small>演化示意</small></div>
   <article aria-live="polite"></article>
   <div class="er16-turn"><button data-dir="-1">${I('prev',17)}上一幕</button><span></span><button data-dir="1">下一幕${I('next',17)}</button></div>
  </div>
  <div class="er16-rail" aria-label="宇宙演化节点，可左右滑动" role="group">
   ${moments.map(([n,s],i)=>`<button data-stop="${i}" style="--tone:${groups[grp(i)][2]}"><small>${i>0&&i<=7?'大爆炸后':i===13?'宇宙年龄':'回望'}</small><i></i><b>${n}</b><span>${s}</span></button>`).join('')}
  </div>
  <p class="er16-note">横向拖动或使用方向键切换节点。各段等宽，实际时长不同。年代为约数，部分阶段重叠，插图只作概念说明。</p>
  </section>`;
  const stops=all('[data-stop]'),rail=el('.er16-rail');
  function center(){
   const b=stops[active];
   rail.scrollLeft=b.offsetLeft-(rail.clientWidth-b.offsetWidth)/2
  }
  function go(i,write=true){
   if(i<0||i>=moments.length)return;
   active=i;
   if(write){
    const [p,q]=location.hash.split('?'),params=new URLSearchParams(q);
    params.set('event',String(i));history.replaceState({...history.state},'',p+'?'+params)
   }
   const [name,,time,desc,refsI,entries]=moments[i];
   el('.era16').style.setProperty('--tint16',groups[grp(i)][2]);
   all('[data-jump]').forEach((b,j)=>b.setAttribute('aria-pressed',grp(i)===j));
   stops.forEach((b,j)=>{b.setAttribute('aria-current',i===j?'step':'false');b.tabIndex=i===j?0:-1});
   el('article').innerHTML=`<div class="er16-stamp">${time}</div><h2>${name}</h2><p>${desc}</p><div class="er16-links">${refsI.map(j=>outside(refs[j][1],refs[j][0])).join('')}${entries.map(n=>byName.get(n)).filter(Boolean).map(r=>`<a href="${detailUrl(r)}">${I('book',14)}${esc(r.n)}</a>`).join('')}</div>`;
   el('[data-dir="-1"]').disabled=!i;el('[data-dir="1"]').disabled=i===moments.length-1;
   el('.er16-turn span').textContent=no(i)+' / '+moments.length;
   picture(el('canvas'),i);center()
  }
  let drag=null,suppress=false;
  rail.onpointerdown=e=>{
   suppress=false;
   if(e.pointerType==='mouse'&&e.button===0)drag={x:e.clientX,left:rail.scrollLeft,id:e.pointerId}
  };
  rail.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId||!(e.buttons&1))return;
   const dx=e.clientX-drag.x;
   if(!suppress&&Math.abs(dx)<5)return;
   if(!suppress){suppress=true;rail.setPointerCapture(e.pointerId)}
   rail.scrollLeft=drag.left-dx
  };
  rail.onpointercancel=rail.onpointerup=rail.onlostpointercapture=()=>{drag=null};
  rail.onkeydown=e=>{
   if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight'&&e.key!=='Home'&&e.key!=='End')return;
   e.preventDefault();go(e.key==='ArrowLeft'?previous():e.key==='ArrowRight'?next():e.key==='Home'?0:moments.length-1);
   stops[active].focus({preventScroll:true})
  };
  const section=el('.era16');
  section.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(suppress&&b.hasAttribute('data-stop')&&e.detail){suppress=false;return}
   const {jump,stop,dir}=b.dataset;
   go(dir?active+Number(dir):Number(jump??stop))
  };
  const observer=new ResizeObserver(center);observer.observe(rail);go(active,false);
  return ()=>observer.disconnect()
 }
 return {render}
})();
