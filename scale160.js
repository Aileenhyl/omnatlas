'use strict';
// Illustrative silhouettes. Frame and measured reference share a linear scale; navigation uses log10(m).
const scale160=(()=>{
 const ly=9.4607304725808e15,au=149597870700, nasa='https://science.nasa.gov/',cosmic='https://imagine.gsfc.nasa.gov/features/cosmic/',nit='https://physics.nist.gov/cuu/pdf/RevModPhys.97.025002.pdf#page=',sizes=nasa+'solar-system/planets/planet-sizes-and-locations-in-our-solar-system/';
 const raw=[
 ['proton','质子',1.6815e-15,'1.68 飞米','电荷半径的两倍','用质子电荷分布的均方根半径乘以二，作为比较长度。图中的光晕示意分布，边缘没有硬壳。','NIST · CODATA 2022',nit+'21'],
 ['hydrogen','氢原子',1.05835e-10,'0.106 纳米','两个玻尔半径','用两个玻尔半径表示原子的典型尺度。核外的点云表示电子出现的概率，云团没有清晰的外边界。','NIST · CODATA 2022',nit+'45','氢'],
 ['dna','DNA 双螺旋',2e-9,'2 纳米','螺旋直径','两条链缠绕成双螺旋。这里沿横向测量它的宽度，一条分子完全展开后的长度可以远远超过这个数字。','美国国家人类基因组研究所','https://www.genome.gov/2007-national-dna-day-online-chatroom-transcript'],
 ['ribo','核糖体',2.5e-8,'25 纳米','哺乳动物细胞中的典型直径','大小两个亚基在细胞中配合工作。图中用不同颜色区分两个亚基，实际尺寸因生物而异。','Harvard · BioNumbers','https://bionumbers.hms.harvard.edu/bionumber.aspx?id=100483&s=n&v=6'],
 ['coli','大肠杆菌',2e-6,'2 微米','典型细胞长度','这类细胞像一根两端圆润的小短棒。这里比较菌体的长轴，忽略伸到菌体以外的结构。','Harvard · BioNumbers','https://bionumbers.hms.harvard.edu/Includes/KeyNumbersLinks.pdf'],
 ['blood','人的红细胞',8e-6,'8 微米','圆盘直径','从正面看，红细胞像一张中间颜色较浅的小圆盘。侧面才容易看清它两面向内凹陷的形状。','布朗大学 · 红细胞模型','https://www.cfm.brown.edu/dpd-workshop/pdf/3Dmitry_fedosov.pdf#page=7'],
 ['hair','一根头发',7e-5,'70 微米','发丝直径示例','把头发横着切开，就能量它的粗细。这里取一个常见的近似值，同一个人的不同发丝也有粗细之别。','美国环境保护署','https://www.epa.gov/pm-pollution/particulate-matter-pm-basics'],
 ['ant','木匠蚁',.006,'6 毫米','小型工蚁体长','同一个蚁群里的工蚁也有不同体型。这里选取小型工蚁，从头到腹部末端计算，触角和足不计入。','得州农工大学','https://urbanentomology.tamu.edu/urban-pests/ants/carpenter/'],
 ['person','人的身高',1.7,'1.70 米','假设身高','想象一个身高 1.70 米的人站在尺度尺旁。这个设定方便换算日常距离，不代表全人类的平均身高。','米的定义 · 国际计量局','https://www.bipm.org/en/measurement-units/si-base-units','智人'],
 ['whale','蓝鲸',31,'31 米','大型个体体长','从吻端到尾部，大型蓝鲸的体长可以达到一座篮球场的长度。幼鲸和大多数成年个体都比图中的例子短。','NOAA Fisheries','https://www.fisheries.noaa.gov/national/outreach-and-education/fun-facts-about-wonderful-whales'],
 ['tree','谢尔曼将军树',83.8,'83.8 米','树基至树顶','巨杉的树干可以高耸入云。这里量的是美国红杉国家公园内这株巨杉从基部到顶端的高度。','美国国家公园管理局','https://www.nps.gov/seki/learn/nature/sherman.htm','巨杉'],
 ['peak','珠穆朗玛峰',8848.86,'8,848.86 米','峰顶雪面海拔','2020 年中尼两国联合公布了这个数值。高度的起点是全球高程基准，从不同山脚攀登的实际高差会不同。','中尼联合公布的高程','https://www.mod.gov.cn/gfbw/qwfb/4875221.html'],
 ['phobos','火卫一',27000,'27 千米','最长轴','这颗形状不规则的火星卫星，三个方向的跨度约为 27、22 和 18 千米。这里选用最大值。','NASA · Phobos',nasa+'mars/moons/phobos/'],
 ['ceres','谷神星',940000,'940 千米','直径','谷神星在火星和木星之间绕太阳运行。它的体形接近球形，在小行星带中格外醒目。','NASA · Dawn',nasa+'mission/dawn/science/ceres/'],
 ['moon','月球',3475000,'3,475 千米','直径','把月球和地球并排，几乎要排上四个月球，才能横跨地球的赤道直径。','NASA · Moon',nasa+'wp-content/uploads/2024/01/62217main-moon-lithograph.pdf#page=2'],
 ['earth','地球',12756000,'12,756 千米','赤道直径','地球自转使赤道附近略微隆起。穿过地心连接赤道两端的直线，比南北两极间的直线略长。','NASA · 行星尺度',sizes],
 ['jupiter','木星',142984000,'142,984 千米','赤道直径','在木星明暗相间的云带上沿赤道量直径，可以横着排下十一颗多一点的地球。','NASA · 行星尺度',sizes],
 ['sun','太阳',1.4e9,'140 万千米','直径','太阳是一团炽热的等离子体。通常把可见光主要发出的那一层，也就是光球，看作它的表面。','NASA · Sun',nasa+'sun/facts/'],
 ['au','日地距离',au,'1 天文单位','日地平均距离的近似','天文单位的长度已定为 149,597,870,700 米。地球在椭圆轨道上运行，实际日地距离随时间变化。','NASA · 测量单位',nasa+'learn/basics-of-space-flight/units/','地球'],
 ['neptune','太阳至海王星',4.5e12,'45 亿千米','平均日心距离','在这段距离上，光要走四个多小时才能抵达。这里比较的是从太阳到海王星的距离，图中的星体符号经过放大。','NASA · Neptune',nasa+'neptune/neptune-facts/','海王星'],
 ['oort','奥尔特云',100000*au,'10 万天文单位','假说外缘距离示例','科学家从长周期彗星的轨道推测，在行星之外可能存在一个遥远的冰质天体群。这里选取外缘估计范围的高值。','NASA · Oort Cloud',nasa+'solar-system/oort-cloud/facts/'],
 ['proxima','太阳至比邻星',4.2*ly,'4.2 光年','恒星间距离','离太阳最近的其他恒星是比邻星。光从那里出发，穿过星际空间抵达太阳附近要用四年多。','NASA · Hubble',nasa+'asset/hubble/hubble-image-of-proxima-centauri/','比邻星'],
 ['orion','猎户座大星云',24*ly,'24 光年','星云跨度示例','一团发光的气体和尘埃孕育着新恒星。不同波段和亮度阈值描出的星云轮廓会有差异。','NASA · 夜空观察指南','https://nightsky.jpl.nasa.gov/media/documents/resources/DiscoveryFebruary.pdf#page=3'],
 ['galaxy','银河系',1e5*ly,'10 万光年','恒星盘直径量级','从上方看，银河系的旋臂环绕着明亮的中心。恒星盘边缘渐渐变稀，更外面还有范围更广的晕。','NASA · Hubble',nasa+'asset/hubble/milky-way-compared-to-galaxy-leda-1313424-artists-concept/'],
 ['group','本星系群',1e7*ly,'1,000 万光年','星系群跨度','银河系和仙女座星系等组成了本星系群。这个尺度包含成员星系之间大片的稀疏空间。','NASA · Local Group',cosmic+'local_group_info.html'],
 ['virgo','本超星系团',1e8*ly,'1 亿光年','传统划分下的直径量级','从更远处看，银河系所在的星系群也是更大结构的一部分。这里采用以室女座星系团为中心的传统范围。','NASA · Local Supercluster',cosmic+'local_supercluster_info.html'],
 ['cosmos','可观测宇宙',9.2e10*ly,'920 亿光年','现今直径估计','远方的光在途中经历了空间膨胀。今天可观测区域的直径，远大于用宇宙年龄乘两倍光速得到的长度。图中的圆只标出观测范围。','NASA · How Big Is Space?','https://www.nasa.gov/science-research/astrophysics/how-big-is-space-we-asked-a-nasa-expert-episode-61/']
 ];
 const rows=raw.map(([key,name,m,value,unit,story,source,url,title])=>({key,name,m,value,unit,story,source,url,title:title||name,p:Math.log10(m)}));
 const groups=[['微粒',0,0],['细胞',3,5],['生命',7,9],['山峰',11,11],['星球',12,15],['星际',18,21],['宇宙',23,26]];

 function illustration(key,id){
  let seed=21113;const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  const gen=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const f=x=>+x.toFixed(2),ref=t=>'url(#s16'+id+t+')';
  let defs=`<clipPath id="s16${id}c"><circle r="100"/></clipPath>`;
  function grad(k,c,center=false){
   defs+=`<radialGradient id="s16${id}${k}" cx="${center?.5:.32}" cy="${center?.5:.27}" r="${center?.5:.79}">${c.split(' ').map((x,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${x}"/>`).join('')}</radialGradient>`;
   return ref(k)
  }
  const dot=(x,y,r,color,alpha=1)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${color}" opacity="${f(alpha)}"/>`;
  const line=(d,color,w)=>`<path d="${d}" stroke="${color}" fill="none" stroke-width="${w}" stroke-linecap="round"/>`;
  const body=(c,extra='')=>dot(0,0,100,grad('g',c))+`<g clip-path="${ref('c')}">${extra}</g>`;
  const texture=(n,color='white')=>gen(n,()=>dot(random()*200-100,random()*200-100,.1+random()*1.3,color,random()*.34));
  const ball=grad('b','fff7d9 eed3a5 b57d55 3c2636');
  const blue=grad('u','cffff6 6bcad9 1d6a9b 0c1833');
  const shade=grad('s','ffffff20 00193200 07143317 040c1ee6');
  const halo=grad('h','ffe6afc0 f2c87456 e8b35500',true);
  const spray=(n,r,c,a=1)=>gen(n,()=>{const t=random()*6.283,l=random()**a*95;return dot(l*Math.cos(t),l*Math.sin(t),random()*r,c,random()*.8+.2)});
  let v='';
  switch(key){
   case 'proton':case 'hydrogen':
    v=dot(0,0,100,grad('o',key==='proton'?'fff2cc fbb55daa ce65462e 89454400':'242b91 bbcaff6c 289bff46 2999ff00',true))+spray(1150,1.1,key==='proton'?'#f8ce86':'#b0effb',1.32)+(key==='proton'?'':dot(0,0,7,ball));break;
   case 'dna':
    for(let i=0;i<33;i++){
     const y=-96+6*i,x=Math.sin(i*Math.PI/12)*93;
     v+=line(`M${x} ${y}H${-x}`,i%3===0?'#fad9a3':'#5bc3ae',2)+dot(x,y,6.8,blue)+dot(-x,y,6.8,ball)
    }break;
   case 'ribo':
    v=gen(120,i=>{let t=i*2.39,r=75*Math.sqrt(random());return dot(r*Math.cos(t),r*Math.sin(t)*.58+(i<75?-38:45),9+random()*17,i<75?blue:ball)});break;
   case 'coli':
    v=`<rect x="-100" y="-41" width="200" height="82" rx="41" fill="#24665b" stroke="#5acfb0" stroke-width="3"/><rect x="-94" y="-35" width="188" height="70" rx="35" fill="#89ffb922" stroke="#a5f4cb"/>`+gen(68,()=>dot(random()*144-72,random()*56-28,1.6,'#a5f2de',.6))+line('M-65 4Q-55 -24 -40 6T-15 -6T11 8T42 2T65 -8','#ffd890',2.4);break;
   case 'blood':
    v=dot(0,0,100,grad('r','943538 b5393c f27568 f8483e 740d27',true))+dot(0,0,100,shade);break;
   case 'hair':
    v=body('a7794f 78452f 311922',gen(160,i=>{let t=i*2.4,r=random()*89;return dot(Math.cos(t)*r,Math.sin(t)*r,1+random()*7,'#dfa26c',.28)})+dot(0,0,22,'#251722',.89));break;
   case 'ant':
    v=gen(2,i=>`<g transform="scale(1 ${i?-1:1})">${line('M-72 -9 -86 -39 -110 -51 M-24 -3 -41 -43 -70 -49 -80 -56 M-12 0 -9 -55 -38 -66 M1 -9 42 -48 81 -52 93 -61','#bb7f52',3)}</g>`)+dot(-73,0,26,ball)+dot(-24,0,22,ball)+dot(3,0,11,ball)+`<ellipse cx="58" cy="0" rx="42" ry="29" fill="${ball}"/>`+dot(-78,-12,5,'#281c27');break;
   case 'person':
    v=dot(0,-87,13,ball)+`<path fill="#d1b68a" d="M-7 -75L-10 -69 -28 -62 -35 -4 -28 0 -19 -43 -16 -14 -20 11 -16 100 -4 100 -1 14 5 100 17 100 20 9 16 -15 19 -43 28 0 35 -4 28 -62 9 -69 7 -75Z"/>`;break;
   case 'whale':
    v=`<path fill="${blue}" d="M-100 -4C-95 -24 -29 -36 8 -22L13 -28 20 -21Q60 -15 82 -2Q84 -16 100 -20L91 -1 99 18Q86 12 81 3Q53 7 0 18Q-56 31 -94 7Z"/><path fill="#a4dce5" d="M-99 -1Q-75 20 -13 20Q-80 25 -99 -1"/><path fill="#224872" d="M-47 7Q-20 13 -6 37Q-43 23 -47 7"/>`+dot(-66,1,2,'#071428');break;
   case 'tree':
    v=`<path fill="#b17b4e" d="M-11 100Q-4 84 0 -96L6 75 11 100Z"/>`+gen(18,i=>{const y=-100+i*8,a=7+random()*i*2;return `<path fill="${['#447b67','#6ea583','#2c6864'][i%3]}" d="M0 ${y}l${-a} 29 ${a} -8 ${a*.95} 7Z"/>`});break;
   case 'peak':
    v=`<path fill="#587898" d="M-112 100L-68 11 -56 24 -10 -100 40 -41 53 -47 113 100Z"/><path fill="#224564" d="M-10 -100L40 -41 53 -47 113 100 -20 100 10 7Z"/><path fill="#e4eef3" d="M-10 -100L40 -41 53 -47 68 -11 43 -26 40 -10 16 -37 20 -13 -8 -59 -29 3 -23 -35 -41 -15Z"/>`+line('M-110 100H110','#8fccec',2);break;
   case 'phobos':case 'ceres':case 'moon':
    v=body('edeadf aeaba8 7a7680 292935',gen(64,()=>{const x=random()*200-100,y=random()*200-100,r=random()**3*18+2;return dot(x,y+1,r,'#fffced',.38)+dot(x,y,r,'#464354',.42)})+texture(180)+dot(0,0,100,shade));
    if(key==='phobos')v=`<g transform="scale(1 .74)">${v}</g>`;break;
   case 'earth':
    v=body('65d5e5 227eb3 0b3c74 081c43',`<path transform="scale(.23) translate(-1270 -435)" d="${world}" fill="#91b492"/>`+gen(80,()=>{const y=random()*190-95,x=random()*186-98,d=random()*28+7,v=random()*9-5,a=random()*7-2;return line(`M${x} ${y}q${d*.5} ${a} ${d} ${v}t${d*.56} ${v*.85}`,'#f2ffff45',.7+random()*2.8)})+dot(0,0,100,shade))+`<circle r="99" stroke="#94e3ff99" fill="none" stroke-width="2"/>`;break;
   case 'jupiter':
    v=`<g transform="scale(1 .935)">`+body('ffedcd d0a073 623f3d',gen(40,i=>line(`M-120 ${-100+i*5}q80 8 140 3t105 -6`,['#c68c60ce','#f4dbbbbe','#ece1ccaa','#8a503d94'][Math.floor(random()*4)],2+random()*6))+`<ellipse cx="36" cy="35" rx="18" ry="10" fill="#a34d35"/>`+texture(250)+dot(0,0,100,shade))+'</g>';break;
   case 'sun':v=dot(0,0,127,halo)+body('fffeca ffd445 ff882a ff6108',texture(960,'#ff5925')+texture(480,'#fff6b3'));break;
   case 'au':case 'neptune':case 'proxima':case 'oort':
    v=(key==='oort'?spray(550,1.25,'#d3e7fe',.54):'')+line('M-100 0H100','#f1d8a7',1)+dot(-100,0,28,halo)+dot(-100,0,7,'#ffce70')+dot(100,0,6,key==='proxima'?'#ec926c':blue)
    if(key==='oort')v=gen(460,()=>{const a=(random()-.5)*1.04,r=30+random()*165;return dot(-100+r*Math.cos(a),r*Math.sin(a),random()*1.3,'#bde0fa',.7)})+line('M-100 0H100','#ffdfb7',1)+dot(-100,0,23,halo)+dot(-100,0,6,'#ffd495')+line('M73 -100A200 200 0 0 1 73 100','#99c4dd99',1);break;
   case 'galaxy':
    v=`<g transform="rotate(-22) scale(.94 .73)">`+gen(900,i=>{const r=96*random(),t=i%4*Math.PI/2+.05*r+random()*.6;return dot(r*Math.cos(t),r*Math.sin(t),.4+random()*2,i%7?'#9ec2fc':'#fecc81',random()*.9+.1)})+dot(0,0,70,halo)+dot(0,0,23,halo)+'</g>';break;
   case 'orion':
    v=gen(110,i=>{const t=random()*6.28,r=75*random();return dot(r*Math.cos(t),r*Math.sin(t),16+random()*19,i%3?halo:blue,.16)})+spray(200,1.8,'#ffece1');break;
   case 'group':case 'virgo':case 'cosmos':
    v=dot(0,0,99,grad('x','3b4d6047 2f547062 6ba8de2c',true))+gen(key==='group'?20:key==='virgo'?130:460,()=>{const t=random()*6.283,l=Math.sqrt(random())*94,x=l*Math.cos(t),y=l*Math.sin(t),a=random()*6;return dot(x,y,key==='group'?12:6,halo)+dot(x,y,.7+random()*1.3,a>3?'#e9c28b':'#c3e4fc')})+`<circle r="100" fill="none" stroke="#b2d8fe70"/>`;break;
  }
  return `<svg aria-hidden="true" viewBox="-100 -100 200 200"><defs>${defs}</defs>${v}</svg>`
 }

 function render(root){
  const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
  const logMin=rows[0].p,logMax=rows.at(-1).p,clamp=v=>Math.max(logMin,Math.min(logMax,v));
  const opts=new URLSearchParams(location.hash.split('?')[1]),first=rows.find(r=>r.key===opts.get('object'))||rows[15];
  let p=first.p,current=-1,base=-1,raf=0,mode='';
  const percent=v=>(v-logMin)/(logMax-logMin)*100;
  const sci=n=>{let i=Math.floor(Math.log10(n)),m=+(n/10**i).toPrecision(3);if(m>=10){i++;m/=10}return `${m===1?'':m+' × '}10<sup>${i}</sup>`};
  root.innerHTML=`<section class="s16" aria-label="宇宙尺度尺">
    <div class="s16nav"><div>${groups.map(([n,,i])=>`<button data-s16jump="${i}">${n}</button>`).join('')}</div>
     <select class="s16list" aria-label="选择尺度对象">${rows.map((r,i)=>`<option value="${i}">${String(i+1).padStart(2,'0')}　${r.name}</option>`).join('')}</select></div>
    <div class="s16body">
     <div class="s16left">
      <div class="s16field">
       <div class="s16top"><span>同比例示意</span><span id="s16exp"></span></div>
       <div class="s16scene"><button id="s16a" aria-label="定位较小对象"></button><button id="s16b" aria-label="居中主对象"></button></div>
       <div class="s16labels"><button id="s16la"></button><button id="s16lb"></button></div>
      </div>
      <div class="s16rail">
       <div class="s16controls"><button id="s16in" aria-label="向微观放大">${I('plus',16)}</button>
       <div class="s16track"><div>${rows.map(r=>`<i style="left:${percent(r.p)}%"></i>`).join('')}</div>
       <input type="range" min="${logMin}" max="${logMax}" step="any" aria-label="尺度对数，以米为单位" id="s16range">
       <div class="s16ticks">${[-14,-6,2,10,18,26].map(n=>`<span style="left:${percent(n)}%">10<sup>${n}</sup></span>`).join('')}</div></div>
       <button id="s16out" aria-label="向宏观缩小">−</button></div>
       <div class="s16hint"><span>微观</span><span>拖动标尺 · <i>滚轮</i><em>双指</em>缩放</span><span>宏观</span></div>
      </div>
     </div>
     <aside class="s16card">
      <div class="s16walk"><button id="s16prev" aria-label="上一个对象">${I('prev',17)}</button><span></span><button id="s16next" aria-label="下一个对象">${I('next',17)}</button></div>
      <div id="s16info" aria-live="polite"></div>
      <div class="s16ref"><label>同比例参照<select aria-label="选取较小对象作参照"></select></label><p></p></div>
     </aside>
    </div>
    <p class="s16note">标尺按米的十次幂排列，滑动时展示最近的代表物并自动适配画幅。左右两件示意图按所列长度等比绘制，比例只比较线性尺寸。小于一像素的参照物以虚圈标位。示意图中的色彩、内部细节和距离端点符号仅作说明。地球轮廓据 ${outside('https://www.naturalearthdata.com/','Natural Earth')} 简化。</p>
   </section>`;
  const range=q('#s16range'),a=q('#s16a'),b=q('#s16b'),sel=q('.s16ref select'),field=q('.s16field'),scene=q('.s16scene');
  const label=r=>`<b>${esc(r.name)}</b><small>${r.value}</small>`;
  function update(){
   const ix=rows.reduce((best,r,i)=>Math.abs(p-r.p)<Math.abs(p-rows[best].p)?i:best,0),r=rows[ix];
   if(ix!==current){
    current=ix;base=ix-1;const match=byName.get(r.title);
    q('.s16list').value=String(ix);
    q('.s16walk span').textContent=String(ix+1).padStart(2,'0')+' / '+rows.length;
    q('#s16prev').disabled=!ix;q('#s16next').disabled=ix===rows.length-1;
    all('[data-s16jump]').forEach((el,n)=>el.setAttribute('aria-pressed',String(ix>=groups[n][1]&&ix<(groups[n+1]?.[1]??rows.length))));
    q('#s16info').innerHTML=`<h2>${r.name}</h2><div class="s16value">${r.value} <small>${r.unit}</small></div><p>${r.story}</p>
     <div class="s16sources">${outside(r.url,r.source)}${match?`<a href="${detailUrl(match)}">${I('book',15)}图鉴</a>`:''}</div>`;
    sel.innerHTML=rows.slice(0,ix).map((t,i)=>`<option value="${i}">${t.name}</option>`).join('');
    sel.value=String(base);q('.s16ref').hidden=ix===0;
    b.innerHTML=illustration(r.key,'b');q('#s16lb').innerHTML=label(r);
    q('.s16field').classList.toggle('s16solo',ix===0);
    if(opts.get('object')!==r.key){opts.set('object',r.key);if(opts.get('mode')==='scale')history.replaceState(history.state,'','#atlas?'+opts)}
   }
   const t=rows[base],ratio=t?t.m/r.m:0;
   if(mode!==ix+'_'+base){
    mode=ix+'_'+base;
    a.innerHTML=t&&ratio>.001?illustration(t.key,'a'):'';
    q('#s16la').innerHTML=t?label(t):'';
    if(t){
     const factor=1/ratio,plural=factor>=10000?sci(factor):Number(factor.toPrecision(3)).toLocaleString('zh-CN');
     q('.s16ref p').innerHTML=`${r.name}的所列长度约为${t.name}的 <strong>${plural} 倍</strong>。`
    }
   }
   range.value=String(p);range.setAttribute('aria-valuetext',r.name+'，'+r.value);
   q('#s16exp').innerHTML='游标　'+sci(10**p)+' m';
   q('#s16in').disabled=p<=logMin+1e-9;q('#s16out').disabled=p>=logMax-1e-9;
   const width=scene.clientWidth,height=scene.clientHeight;
   const max=Math.min(height*.96,width*(ix?.53:.74)),delta=p-r.p;
   const size=max*(.86-.14*Math.tanh(delta*4));
   b.style.width=size+'px';a.style.width=size*ratio+'px';
   a.classList.toggle('s16tiny',size*ratio<1);a.title=t?t.name:'';
  }
  function change(value){p=clamp(value);if(!raf)raf=requestAnimationFrame(()=>{raf=0;update()})}
  function jump(i){if(rows[i])change(rows[i].p)}
  all('[data-s16jump]').forEach(el=>el.onclick=()=>jump(+el.dataset.s16jump));
  q('.s16list').onchange=e=>jump(+e.target.value);
  sel.onchange=()=>{base=+sel.value;update()};
  q('#s16la').onclick=a.onclick=()=>jump(base);
  q('#s16lb').onclick=b.onclick=()=>jump(current);
  q('#s16next').onclick=()=>jump(current+1);q('#s16prev').onclick=()=>jump(current-1);
  q('#s16in').onclick=()=>change(p-.5);q('#s16out').onclick=()=>change(p+.5);
  range.oninput=()=>change(+range.value);
  const off=omniZoom14.bind(field,{move(from,to,k){
   if(k!==1){
    const val=clamp(p-Math.log10(k)*(from===to?2.1:3.6));
    if(val===p&&from===to)return false;
    change(val);return true
   }
   const d=to.x-from.x;if(Math.abs(d)<=Math.abs(to.y-from.y))return false;
   change(p-d/field.clientWidth*4);return true
  }});
  const obs=new ResizeObserver(update);obs.observe(scene);update();
  return ()=>{off();obs.disconnect();cancelAnimationFrame(raf)}
 }
 return {render};
})();

