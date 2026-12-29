'use strict';
// 本站原创结构示意。仅用矢量路径与程序纹理表现结构，不依赖外部图片。
const cells170=(()=>{
 const src={
  eu:['OpenStax · 真核细胞','https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells'],
  endo:['OpenStax · 内膜系统','https://openstax.org/books/biology-2e/pages/4-4-the-endomembrane-system-and-proteins'],
  pro:['OpenStax · 原核细胞','https://openstax.org/books/biology-2e/pages/4-2-prokaryotic-cells'],
  pro2:['OpenStax · 原核生物的结构','https://openstax.org/books/microbiology/pages/3-3-unique-characteristics-of-prokaryotic-cells'],
  fun:['OpenStax · 真菌','https://openstax.org/books/biology-2e/pages/24-1-characteristics-of-fungi'],
  pr:['OpenStax · 原生生物','https://openstax.org/books/biology-2e/pages/23-3-groups-of-protists'],
  yeast:['加州大学戴维斯分校 · 酵母','https://phaffcollection.ucdavis.edu/sites/g/files/dgvnsk7181/files/inline-files/Yeast%20cell%20to%20color%20Kyria%202020.pdf'],
  amoeba:['日本国立环境研究所 · 变形虫','https://www.nies.go.jp/chiiki1/protoz/morpho/flagella/amoeba.htm'],
  chlam:['日本国立环境研究所 · 衣藻','https://www.nies.go.jp/chiiki1/protoz/morpho/flagella/chla-nas.htm'],
  chlam2:['新罕布什尔大学 · 衣藻','https://cfb.unh.edu/phycokey/Choices/Chlorophyceae/unicells/flagellated/CHLAMYDOMONAS/Chlamydomonas_key.html'],
  para:['新罕布什尔大学 · 草履虫','https://cfb.unh.edu/phycokey/Choices/Amoebae_Flagellates_Ciliates/Ciliates/PARAMECIUM/Paramecium_key.html'],
  diatom:['北美硅藻数据库 · 硅藻结构','https://diatoms.org/practitioners/what-are-diatoms-technical-details'],
  diatom2:['北美硅藻数据库 · 壳孔','https://diatoms.org/glossary/areola'],
  diatom3:['加州大学圣迭戈分校 · 硅藻内部','https://earthguide.ucsd.edu/diatom/d3a.html']
 };
 const nucleus=['细胞核','浅紫色的双层核膜围出一个独立空间，细胞的大部分遗传信息保存在这里。核孔控制着许多大分子进出。'],
 mito=['线粒体','观察橙色轮廓内的曲折细线。线粒体内膜向内折成嵴，增大了膜的面积。细胞利用这层膜上的蛋白质合成 ATP。'],
 mem=['细胞膜','这道薄膜隔开细胞与周围环境。不同分子通过它的难易程度各异，膜上的蛋白质也参与物质的进出。'],
 golgi=['高尔基体','一层层扁平膜囊叠在一起。它们接收来自内质网的蛋白质等物质，加工和分选之后，由小囊泡送往不同位置。'],
 cyto=['细胞质','细胞膜内、细胞核外的区域。图中透亮的部分表示细胞质中的液态环境，其中分布着细胞器和许多溶解的物质。'],
 contract=['伸缩泡','淡水中的水分会不断进入细胞。伸缩泡收集多余的水，再周期性地将水排出，帮助维持细胞内的水分平衡。'],
 food=['食物泡','细胞摄入的食物颗粒被膜包围起来，形成食物泡。食物在泡内分解，细胞吸收其中的营养物质。'];
 // [结构名称与解说，图内定位点，外侧编号锚点]
 const cards={
  animal:['动物细胞','典型真核细胞','没有细胞壁包围，轮廓可以多种多样。这里选取一个具有细胞核和丰富内膜的例子。','细胞膜','无细胞壁','有细胞核','无叶绿体',['eu','endo'],[
   [nucleus,344,235,219,46],[['核仁','核中颜色较深的小体。核糖体 RNA 在这里加工，并和蛋白质组装成核糖体的大小亚基。'],378,271,443,40],
   [mito,539,160,654,85],[golgi,563,298,736,258],[['溶酶体','这类小囊泡内部含有多种消化酶，能分解进入细胞的物质，也参与回收受损的细胞成分。'],495,380,633,453],
   [['粗面内质网','弯曲的膜囊沿着细胞核延伸。表面附着的核糖体合成多种分泌蛋白和膜蛋白，形成了“粗面”的外观。'],301,361,316,480],
   [cyto,191,300,84,393],[mem,156,164,75,137]]],
  plant:['植物细胞','成熟的绿色叶肉细胞','中央液泡把细胞质挤向外围，叶绿体分布在周边。植物根部的许多细胞并没有叶绿体。','纤维素为主的细胞壁','有细胞壁','有细胞核','有叶绿体',['eu','endo'],[
   [['中央液泡','中央液泡内的细胞液含有水、离子及其他溶质。充盈的液泡产生膨压，和细胞壁一起支撑植物的柔软组织。'],418,245,373,38],
   [['叶绿体','绿色椭圆中一摞摞小片表示类囊体。它们膜上的光合色素吸收光能，为合成有机物提供能量。'],548,129,612,41],
   [['细胞壁','细胞膜外较厚的外层，由纤维素等成分构成。它抵抗内部压力，为细胞提供支撑和保护。'],684,219,752,190],
   [mem,662,330,752,372],[mito,526,391,563,483],[golgi,300,386,256,481],[nucleus,210,229,56,269],[cyto,174,173,84,58]]],
  bacterium:['细菌','原核细胞 · 杆状示例','细菌的形状和外部结构差异很大。图中选取一种有细胞壁和单根鞭毛的杆状细菌，突出拟核与细胞核的区别。','细胞壁与细胞膜','此例有细胞壁','无细胞核','无叶绿体',['pro','pro2'],[
   [['拟核','弯曲的细线表示集中的染色体 DNA。这里没有核膜把 DNA 与周围细胞质隔开，和动物或植物细胞的细胞核明显不同。'],352,261,344,58],
   [['核糖体','散落的小颗粒示意核糖体。核糖体读取信使 RNA 携带的信息，把氨基酸连接成多肽链。原核细胞和真核细胞都具有核糖体。'],482,204,557,84],
   [['鞭毛','从细胞一端伸出的长丝状附属结构。部分细菌借助旋转的鞭毛移动。细菌鞭毛和真核生物的鞭毛在构造上差异很大。'],694,303,711,410],
   [['细胞质','细胞膜以内的区域，含有水、盐类、蛋白质和核糖体等。许多化学反应在这里进行。'],399,350,402,449],
   [mem,202,353,107,422],[['细胞壁','位于细胞膜外，帮助保持形状。多数细菌的细胞壁含有肽聚糖，和植物细胞壁的主要成分不同。'],152,181,69,119]]],
  paramecium:['大草履虫','Paramecium caudatum','体表密布细毛。沿着体侧的凹槽向内看，还能看到食物进入细胞的路径。','纤毛摆动','纤毛','摄取食物颗粒','两类细胞核',['para','pr'],[
   [['纤毛','许多短小的纤毛沿着体表成排分布，协调摆动时像一阵波浪，推动身体游动，也把食物带到口沟。'],229,124,126,58],
   [contract,538,198,617,61],[['大核','较大的细胞核与细胞日常的基因表达有关。草履虫还有较小的小核，主要负责在有性过程中传递遗传信息。'],388,206,384,43],
   [['口沟','体侧向内凹进的沟。这里的纤毛搅动水流，水中的食物颗粒随之进入，随后被包入食物泡。'],492,306,590,457],[food,302,329,221,460]]],
  amoeba:['大变形虫','Amoeba proteus','没有固定的外形。细胞质在不同方向流动，细胞轮廓随之伸展或回缩。','伪足伸展','伪足','包围食物颗粒','轮廓持续变化',['amoeba','pr'],[
   [['伪足','暂时向外突出的部分叫作伪足。细胞质流入突起，身体随之向前移动。伸展的伪足还能围住食物颗粒。'],251,110,156,54],
   [nucleus,393,235,437,42],[contract,545,227,730,180],[food,408,365,538,461],[cyto,217,295,88,348]]],
  yeast:['酿酒酵母','Saccharomyces cerevisiae','这种单细胞真菌有细胞核和细胞壁。右上方较小的突起是一个正在形成的芽体。','出芽','无游动附属结构','吸收有机物','芽体与芽痕',['yeast','fun','eu'],[
   [['芽体','出芽时，母细胞表面出现局部突起，逐渐长大。母细胞和子细胞的大小通常不同。'],550,134,664,51],
   [['芽痕','曾经连接芽体的地方，在母细胞表面留下一圈增厚的细胞壁。可在图中找到两个浅色环形痕迹。'],485,326,672,366],
   [['液泡','图中较大的浅蓝色囊状结构。酵母的液泡既能储存某些物质，也参与分解和回收细胞中的成分。'],387,318,362,483],
   [nucleus,288,232,107,165],[mito,352,136,310,40],[['细胞壁','酵母也有细胞壁，含有葡聚糖和几丁质等成分。它在细胞膜外形成支撑层。'],191,336,104,415]]],
  chlamydomonas:['莱茵衣藻','Chlamydomonas reinhardtii','一枚绿色的单细胞，游动时伸出两根鞭毛。杯状叶绿体沿边缘延伸，中央能看到细胞核。','双鞭毛','两根鞭毛','可光合作用','杯状叶绿体',['chlam','chlam2','pr'],[
   [['鞭毛','两根长鞭毛从细胞前端伸出。它们协调摆动，推动整个细胞在水中游动。'],563,100,680,49],
   [['眼点','靠近细胞边缘的橙红色小斑，与感光系统配合，帮助细胞辨别光照方向。眼点不能像眼睛一样成像。'],520,230,697,212],
   [['杯状叶绿体','叶绿体沿着细胞内侧展开，形状像一只杯子。叶绿体内含光合色素，是衣藻进行光合作用的场所。'],507,356,668,416],
   [nucleus,387,278,155,275],[contract,365,177,143,128]]],
  diatom:['硅藻','Diatoms · 羽纹型示例','硅藻的外壳形态丰富。这里选取两侧对称的羽纹型，透过壳面观察内部的金褐色叶绿体。','硅质壳纹','部分种类能滑行','多可光合作用','两半硅质壳',['diatom','diatom2','diatom3'],[
   [['硅质壳','硅藻的细胞壁富含二氧化硅，通常由两半彼此套合。图中为正视壳面的透明示意。'],162,197,98,92],
   [['壳孔','壳面放射状排列的细小孔室可组成规则的纹路。孔的大小、形状和排列方式是区分不同硅藻的线索。'],529,178,586,58],
   [['叶绿体','金褐色的结构是叶绿体，能利用光能合成有机物。不同硅藻的叶绿体在形状和数量上差异很大。'],546,321,685,422],
   [nucleus,403,260,396,463]]]
 };
 const models=['animal','plant','bacterium'];
 const as=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const escNum=n=>Math.round(n*10)/10;
 const fill=k=>'url(#c17-'+k+')';
 const path=(d,f='none',s='none',w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const oval=(x,y,r,h,c,s='none',w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
 const dot=(x,y,r,c,s,w)=>oval(x,y,r,r,c,s,w);
 const place=(x,y,a,m,b)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${m})">${b}</g>`;
 const grad={teal:['#619ca5','#226174','#0a283b'],mint:['#6ebf9b','#286f65','#11363a'],gold:['#e0aa68','#945935','#3b2940'],blue:['#619cd3','#305c96','#141f4b'],water:['#b5edf4','#6abfda','#26607c'],purple:['#dac7ff','#9573cb','#493374'],pink:['#f3b6da','#be63a0','#643059'],pearl:['#fff7ca','#d6a75d','#7e512e'],rust:['#ffcb8c','#e88052','#803b42'],leaf:['#d3ef82','#8dc54d','#2a8049'],aqua:['#96dcd2','#54978f','#164552']};
 const gradientDefs=Object.entries(grad).map(([k,s])=>`<radialGradient id="c17-${k}" cx="36%" cy="24%" r="84%"><stop stop-color="${s[0]}"/><stop offset=".69" stop-color="${s[1]}"/><stop offset="1" stop-color="${s[2]}"/></radialGradient>`).join('');

 function diagram(key){
  let seed=123;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const flecks=(x,y,rx,ry,n,r=1.5,colors=['#d8f3fa61','#e0fbca59','#1a24364a','#e6fff85a'])=>as(n,i=>{
   const a=rnd()*6.283,f=Math.sqrt(rnd());
   return dot(escNum(x+rx*f*Math.cos(a)),escNum(y+ry*f*Math.sin(a)),escNum(r*(.24+rnd())),colors[i%colors.length])
  });
  const nucleusAt=(x,y,r,n=true)=>place(x,y,0,r/72,
   dot(1,3,75,'#13233955')+dot(0,0,72,fill('purple'),'#e9d7ff',3)+dot(0,0,66,'none','#c3a6ed',2)+
   as(24,i=>place(0,0,i*15,1,oval(0,68,3,5,'#77549d','#ead2ff',1.4)))+
   as(12,i=>place(0,0,i*30,1,path(`M-45 -15 q ${i+11} ${i*3} 17 -2 t 18 -15 q -12 7 -1 -14`,'none',i%2?'#49357742':'#f6dcff68',2.7)))+
   flecks(0,0,64,64,100,2.4,['#46215e81','#f3cfff87'])+
   (n?dot(13,9,25,fill('pink'),'#ffbcdb',2)+flecks(13,9,22,22,65,1.4,['#f8dcea87','#723a66a8']):''));
  const mt=(x,y,a,m=1)=>place(x,y,a,m,
   path('M-52 1C-50 -38 18 -30 43 -14C65 2 46 34 21 24Q-4 12 -29 22Q-52 24 -52 1Z',fill('rust'),'#ffbe84',3)+
   path('M-42 7C-44 -5 -36 -16 -28 -13Q-22 -11 -26 2T-16 4Q-12 -20 -8 -17Q-3 -19 -6 1T3 4Q8 -17 12 -13Q17 -13 15 7T25 7Q25 -8 31 -6Q43 -4 38 10','none','#7e3e4b',7)+
   path('M-42 6C-44 -5 -36 -16 -28 -13Q-22 -11 -26 2T-16 4Q-12 -20 -8 -17Q-3 -19 -6 1T3 4Q8 -17 12 -13Q17 -13 15 7T25 7Q25 -8 31 -6Q43 -4 38 10','none','#ffd494',3));
  const leaf=(x,y,a,m=1)=>place(x,y,a,m,
   oval(0,0,65,32,fill('leaf'),'#d3ee92',3)+oval(0,0,59,28,'none','#428547',2)+
   path('M-53 0Q-35 5 -8 0T48 1M-38 11Q0 -6 15 10T50 -3','none','#34774e',3)+
   as(5,i=>place((i-2)*21,[1,-2,5,-4,1][i],0,.94,as(i%2?7:5,j=>oval(0,(j-(i%2?3:2))*5,8.5,4,'#388052','#b1d765',1.4)))));
  const gol=(x,y,a,m=1)=>place(x,y,a,m,
   as(5,i=>place(0,(i-2)*13,0,1-i*.05,path('M-58 0C-76 22 -27 -5 0 -4C30 -4 76 15 58 -1Q50 -8 20 -9Q-49 -16 -58 0Z',fill('pearl'),'#ffce84',1.2)))+
   as(10,i=>dot((i%2?1:-1)*(52+rnd()*17),(rnd()-.5)*88,2.1+rnd()*4.7,fill('pearl'),'#ffe2a8')));
  const rER=(x,y)=>place(x,y,0,1,as(4,i=>place(0,0,0,1+i*.139,
   path('M-51 -71Q-98 -45 -88 4T-40 78Q-18 85 2 85C26 85 44 94 44 88C44 79 34 76 4 76Q-39 77 -62 45Q-102 -11 -51 -71Z','#7dcddf','#89d3f0',1.4)+
   as(17,j=>{let t=-.93+j*.163;return dot(-Math.cos(t)*90,Math.sin(t)*90,1.75,'#333b67','#b0e2fc',.6)})
  )));
  const vac=(x,y,r,ray=false)=>place(x,y,0,r/34,
   (ray?as(7,i=>place(0,0,i*360/7,1,path('M-6 -29Q-7 -66 1 -73Q8 -64 6 -29Z',fill('water'),'#b6f6ef',2))):'')+
   dot(0,0,34,fill('water'),'#c5f8ff',2.5)+dot(0,0,29,'none','#7fd5e6',1.3)+oval(-12,-15,9,5,'#f4ffff85'));
  const foodAt=(x,y,r)=>place(x,y,0,r/37,dot(0,0,37,fill('aqua'),'#93dcc2',2.3)+
   as(10,i=>place(0,0,i*36,1,oval(7,6+rnd()*20,5+rnd()*4,3+rnd()*4,fill(['pearl','leaf','gold'][i%3]),'#f1d2a070',1.3))));
  const vesicles=points=>points.map(([x,y,r,c='water'])=>dot(x,y,r,fill(c),'#def9ff80',1.5)+dot(x-r*.3,y-r*.32,r*.16,'#ffffff61')).join('');
  const base=(d,f,edge,w=7,inside='')=>{
   return `<defs><clipPath id="c17-interior">${path(d,'#fff')}</clipPath></defs>`+
    path(d,'none',edge+'0f',w+22)+path(d,'none',edge+'29',w+8)+path(d,fill(f),edge,w)+
    `<g clip-path="url(#c17-interior)">${path(d,'none','#10292e58',w+20)}${flecks(400,260,409,272,1300,2.5)}${inside}${path(d,'none',edge+'8f',w+3)}${path(d,'none','#effffb95',2)}</g>`
  };
  let art='';
  if(key==='animal'){
   const d='M127 230C160 96 281 115 365 89S558 79 619 148Q723 251 633 338C579 399 568 396 508 408C412 439 307 445 220 393S99 328 127 230Z';
   art=base(d,'teal','#79cfd8',7,as(48,i=>place(342,255,.41+i*137.5,1,path('M82 0Q156 -4 197 45T358 30','none',i%2?'#7cd5df25':'#95cbd62b',2))))+
    rER(364,262)+nucleusAt(364,262,73)+gol(561,289,56,1.03)+mt(536,158,22,1.05)+mt(235,156,-18,.82)+mt(207,342,42,.76)+mt(422,393,-14,.79)+
    place(478,229,-33,.83,as(2,i=>place(i*22,-i*16,i*90,1,as(6,j=>path(`M${j*3-7} -17v34`,'none',j%2?'#5ec6ac':'#b2e4ba',3)))))+
    vesicles([[495,380,20,'pink'],[597,219,15,'pink'],[466,317,14,'purple'],[469,364,8],[620,268,11],[422,151,12,'leaf'],[170,266,14,'pink'],[198,221,11],[565,351,10],[315,135,12,'pearl']])+
    flecks(193,256,36,51,28,3,['#dcf0f5aa','#263d60bf']);
  }
  if(key==='plant'){
   let d='M129 146Q129 86 193 86H609Q684 86 684 165V367Q684 432 600 432H188Q129 432 129 371Z';
   let inner='M151 155Q151 110 191 110H613Q662 110 662 165V365Q662 409 608 409H190Q151 409 151 370Z';
   art=base(d,'mint','#93c77c',14)+path(inner,'#6ead897e','#cde29c',5)+path('M271 251C257 174 346 133 434 155S625 180 614 279Q617 367 517 354Q376 376 316 343Q279 325 271 251Z',fill('water'),'#b1edf3',5)+
    path('M302 223Q363 141 468 177T581 218','none','#ddffff96',5)+
    flecks(442,257,148,78,99,2,['#e0f5ff3b','#397c9f37'])+
    nucleusAt(215,240,50)+leaf(545,137,8,.81)+leaf(324,131,-6,.74)+leaf(193,341,66,.76)+leaf(635,280,86,.78)+leaf(415,383,3,.78)+
    mt(528,384,-6,.77)+mt(233,137,-11,.59)+mt(636,189,77,.62)+gol(298,378,15,.65)+
    vesicles([[266,326,9],[271,357,6,'pearl'],[605,372,10,'rust'],[230,322,10,'purple'],[316,186,7],[477,138,9,'purple']]);
  }
  if(key==='bacterium'){
   const d='M252 132H427C636 132 636 388 427 388H252C61 388 61 132 252 132Z';
   const flag='M575 260C635 243 605 383 674 337Q720 238 743 261';
   art=path(flag,'none','#419a9d',10)+path(flag,'none','#87e0d4',4)+base(d,'mint','#81ccab',17,path(d,'none','#234864',42)+path(d,'none','#a9eee2',35)+path(d,'none','#347064',28)+path(d,'none','#95cda8',20))+
    as(4,i=>{
     const points=as(145,j=>{let t=j*6.283/145+i*.62;return (j?'L':'M')+escNum(336+114*Math.cos(t)+24*Math.cos(13*t+i*1.6))+' '+escNum(263+43*Math.sin(t*3)+20*Math.sin(t*12+2*i))});
     return path(points+'Z','none',['#fbd080','#f5b681','#e48d78','#ffda99'][i],3)
    })+
    flecks(195,251,43,63,27,5,['#c8dbfc','#8699da','#d1baf8'])+flecks(486,245,46,69,23,5,['#ddc6ff','#99b4fc'])+dot(482,204,5.3,'#dec8ff')+
    flecks(356,178,118,18,21,4,['#dec8ff','#9fbcfc'])+flecks(353,348,116,15,20,4.6,['#9eb7fc','#c5b4f4']);
  }

  if(key==='paramecium'){
   const d='M103 262C89 149 232 126 360 114C519 103 647 117 691 174Q728 234 641 315C531 421 243 455 135 350Q109 327 103 262Z';
   const rim=document.createElementNS('http://www.w3.org/2000/svg','path');
   rim.setAttribute('d',d);
   const length=rim.getTotalLength();
   const hairs=as(170,i=>{
    const t=length*i/170,p=rim.getPointAtLength(t),q=rim.getPointAtLength(t+2);
    if(p.x>=486&&p.x<=558&&p.y>315)return '';
    return place(escNum(p.x),escNum(p.y),escNum(Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI-90),1,path(`M0 0Q9 0 ${escNum(17+rnd()*10)} -11`,'none','#88ceda',2.1))
   });
   art=hairs+base(d,'blue','#a3edf1',8,as(11,i=>path(`M101 ${189+i*19}Q300 ${55+26*i} 682 ${150+i*15}`,'none','#9bc4eb35',1.8)))+
    path('M376 177Q427 153 446 187C477 256 369 267 339 223Q320 188 376 177Z',fill('purple'),'#c7adf3',3)+
    flecks(392,208,51,29,69,2.5,['#f7e5ff83','#604693b0'])+dot(423,258,15,fill('pink'),'#edc1f3',2)+
    vac(219,240,31,true)+vac(537,198,28,true)+foodAt(298,326,33)+foodAt(305,185,25)+foodAt(580,286,23)+foodAt(612,168,15)+
    path('M554 375Q522 260 402 288Q386 297 423 309Q491 307 497 382Z','#0d253e','#84bfd8',4)+
    as(21,i=>place(435+i*4.4,286+i*i*.128,18+i*2,1,path('M-9 16 L-2 0','none','#cdedfc',2.2)))+
    vesicles([[258,176,7],[279,205,11],[392,346,12,'pearl'],[639,212,11],[281,260,12,'gold'],[480,234,7],[205,331,11],[164,256,10,'pearl']]);
  }
  if(key==='amoeba'){
   const d='M133 267Q108 203 199 220C241 229 221 185 196 141Q171 89 229 81Q274 67 312 142C349 211 407 170 465 132Q508 102 562 116Q618 123 652 87C712 34 726 131 654 150Q607 169 641 229C658 246 695 241 667 290Q650 320 605 302Q544 278 555 340C580 398 511 394 473 395Q417 396 364 445C308 508 242 435 286 409Q317 372 257 360Q225 348 179 382C128 432 64 409 110 349C157 310 192 326 133 267Z';
   art=base(d,'teal','#a7e3e1',5,path(d,'none','#96d9d734',55)+flecks(395,262,246,128,580,4.3,['#ffdf927c','#91dfe0ac','#0b405ca5','#64bcaa91']))+
    nucleusAt(398,242,47,false)+vac(546,229,41)+foodAt(405,356,32)+foodAt(278,236,25)+foodAt(228,126,13)+foodAt(291,315,19)+
    vesicles([[484,304,10,'pink'],[546,154,8],[481,188,13,'gold'],[361,331,11],[235,258,7,'pearl'],[309,285,10],[341,202,7],[600,242,12,'pearl'],[329,415,13],[493,345,19],[195,258,9],[249,278,10,'rust']]);
  }
  if(key==='yeast'){
   const d='M176 293C178 170 240 79 360 80Q433 78 478 134C491 55 584 29 635 107Q677 195 586 232Q555 244 533 224C578 340 461 441 333 442Q167 434 176 293Z';
   art=base(d,'gold','#f2c594',15,path(d,'none','#ffda9e74',43)+path(d,'none','#673c4a',35)+path(d,'none','#f8de92',26))+
    nucleusAt(288,231,64)+vac(387,317,80)+mt(352,137,12,.88)+mt(272,360,33,.76)+mt(436,209,-58,.71)+mt(565,119,19,.61)+
    vac(569,180,28)+place(508,180,52,1,oval(0,0,54,12,'#e9b87285','#ffe1ab',5))+
    as(2,i=>place(488-i*9,323-i*58,-57+i*3,1,oval(0,0,23,12,'#ae6e49','#f6cf91',6)+oval(0,0,18,7,'#825548','#da8753',3)))+
    vesicles([[328,318,13,'pearl'],[228,310,11,'purple'],[425,157,19,'gold'],[375,220,12],[404,398,8],[286,127,6,'pearl'],[389,182,8],[334,402,9,'pink'],[611,149,7,'pearl']]);
  }
  if(key==='chlamydomonas'){
   let d='M402 100C465 110 539 179 550 276C573 519 216 529 250 274Q267 161 402 100Z';
   const flag='M412 140C415 29 459 31 567 102Q665 183 736 113 M390 133C386 40 350 28 249 91Q132 148 87 72';
   art=path(flag,'none','#73af94',8)+path(flag,'none','#d2ef9a',3)+base(d,'mint','#89ce88',6)+
    path('M318 187Q302 290 342 352C389 420 523 380 476 184C699 509 115 543 318 187Z',fill('leaf'),'#b4e97f',3)+
    as(11,i=>path(`M${314-i*3.1} ${197+i*6} Q${273-i*4} ${364+i*5} 399 ${375+i*6.8}Q${538+i*4} ${372+i*3.8} ${480+i*3.4} ${200+i*6}`,'none',i%2?'#5f9d50':'#c9dd729a',3))+
    nucleusAt(391,276,54)+vac(364,174,18)+vac(436,174,18)+mt(465,301,-80,.54)+mt(327,256,82,.45)+
    dot(397,391,33,fill('leaf'),'#e9ef90',7)+flecks(397,391,33,33,59,3,['#d0e46c','#40703e'])+
    place(516,226,69,1,oval(0,0,27,12,'#ff6536','#ffc463',2)+flecks(0,0,22,10,20,3,['#bf3422','#ffe780']));
  }
  if(key==='diatom'){
   const d='M69 260Q72 247 122 221C240 128 533 68 708 245Q739 261 705 277C493 463 196 379 69 260Z';
   art=base(d,'teal','#ffdd98',11,
    oval(403,260,236,95,'#3464677d','#bcd6c950',3)+
    as(2,i=>place(400,260,i*180,1,path('M-224 -29Q-113 -152 121 -83Q252 -58 191 -27Q93 -25 54 -48Q-100 -70 -175 -18Q-221 11 -224 -29Z',fill('pearl'),'#efd096',4)+flecks(0,-63,147,20,143,3,['#925230b2','#f1b057ee'])))+
    nucleusAt(400,260,42,false)+
    as(56,i=>{
     const x=11*i+92;return `<path d="M${x} 246L${x+(x-400)*.24} 128 M${x} 274L${x+(x-400)*.24} 392" stroke="#ffe4a08c" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 8"/>`
    })+
    path('M77 260L346 260M455 260H733','none','#e3d8a978',10)+path('M77 260L346 260M455 260H733','none','#493628ad',2.5)+path(d,'none','#eedfb4a8',33)+path(d,'none','#43332285',18));
  }
  return `<svg class="c17pic" viewBox="0 0 800 520" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>${gradientDefs}</defs>${art}${cards[key][8].map(([[n],x,y,b,c],i)=>`<g data-c17p="${i}" class="c17leader"><path d="M${b} ${c}L${x} ${y}" fill="none"/><circle cx="${x}" cy="${y}" r="5.5"/><circle cx="${x}" cy="${y}" r="15"/><title>${n}</title></g>`).join('')}</svg>`
 }

 function render(root,mode){
  const cell=mode==='cells',keys=Object.keys(cards).filter(k=>models.includes(k)===cell);
  const opts=new URLSearchParams(location.hash.split('?')[1]);
  let key=keys.includes(opts.get('object'))?opts.get('object'):keys[0],active=0,labels=true;
  const query=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s));
  const compHead=cell?['示例','细胞壁','细胞核','叶绿体']:['示例','运动特征','营养方式','辨认要点'];
  const comp=keys.map(k=>`<tr data-c17row="${k}"><th scope="row">${cards[k][0]}</th>${cards[k].slice(4,7).map(t=>`<td>${t}</td>`).join('')}</tr>`).join('');
  root.innerHTML=`<section class="c17" aria-label="${cell?'细胞结构':'微生物'}">
   <div class="c17top"><div class="c17tabs" role="group" aria-label="切换对象">${keys.map(k=>`<button data-c17obj="${k}">${cards[k][0]}</button>`).join('')}</div><label><input type="checkbox" checked>显示标号</label></div>
   <div class="c17wrap"><figure class="c17fig"><div class="c17board"></div><figcaption><span>结构示意 · 未按比例</span><span>点选标号或结构名称</span></figcaption></figure>
    <div class="c17info"><div class="c17header"></div><div class="c17focus" aria-live="polite"></div><div class="c17nav" role="group" aria-label="选择结构"></div></div>
   </div>
   <div class="c17sources"></div>
   <details class="c17compare"><summary>${cell?'三类细胞':'五种微生物'}特征对照</summary><div class="c17scroll"><table><thead><tr>${compHead.map(t=>`<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${comp}</tbody></table></div><p>只比较图示例子，具体特征随种类和细胞状态而异。图中的颜色用来区分结构，标出的部位仅为代表。</p></details>
  </section>`;
  function select(i,save=true){
   const parts=cards[key][8];
   active=Number.isInteger(i)&&parts[i]?i:0;
   for(const b of all('[data-c17p]')){
    const cur=Number(b.dataset.c17p)===active;
    b.classList.toggle('is17',cur);
    if(b.matches('button'))b.setAttribute('aria-pressed',String(cur));
   }
   const [[name,note]]=parts[active];
   query('.c17focus').innerHTML=`<h3><b>${active+1}</b>${name}</h3><p>${note}</p>`;
   if(save)history.replaceState(history.state,'',`#atlas?mode=${mode}&object=${key}&part=${active+1}`);
  }
  function loadObject(next,i=0,save=true){
   key=next;
   const [name,tag,about,,,,,sources,parts]=cards[key];
   for(const b of all('[data-c17obj]'))b.setAttribute('aria-pressed',String(b.dataset.c17obj===key));
   for(const b of all('[data-c17row]'))b.classList.toggle('is17',b.dataset.c17row===key);
   query('.c17board').innerHTML=diagram(key)+parts.map(([[n],x,y,b,c],j)=>`<button class="c17pin" data-c17p="${j}" style="left:${b/8}%;top:${c/5.2}%" title="${n}" aria-label="${j+1} · ${n}">${j+1}</button><span class="c17tap" aria-hidden="true" data-c17p="${j}" style="left:${x/8}%;top:${y/5.2}%" title="${n}"></span>`).join('');
   const record=!cell&&byName.get(name);
   query('.c17header').innerHTML=`<div><h2>${name}</h2>${record?`<a href="${detailUrl(record)}">图鉴 ${I('next',14)}</a>`:''}</div><i>${tag}</i><p>${about}</p>`;
   query('.c17nav').innerHTML=parts.map(([[n]],j)=>`<button data-c17p="${j}"><b>${j+1}</b>${n}</button>`).join('');
   query('.c17sources').innerHTML='<span>参考资料</span>'+sources.map(s=>outside(src[s][1],src[s][0])).join('');
   select(i,save)
  }
  const click=e=>{
   const target=e.target.closest('[data-c17obj],[data-c17p]');
   if(!target){
    if(!labels||!e.target.closest('.c17pic'))return;
    const r=query('.c17pic').getBoundingClientRect(),x=(e.clientX-r.left)*800/r.width,y=(e.clientY-r.top)*520/r.height;
    const hit=cards[key][8].map(([[n],u,v],j)=>({j,d:Math.hypot(u-x,v-y),limit:n==='中央液泡'?105:/细胞核|拟核|芽体|液泡|高尔基体|大核/.test(n)?57:35})).filter(p=>p.d<p.limit).sort((a,b)=>a.d-b.d)[0];
    if(hit)select(hit.j);
    return
   }
   if(target.dataset.c17obj)loadObject(target.dataset.c17obj);
   else select(Number(target.dataset.c17p))
  };
  root.addEventListener('click',click);
  query('.c17top input').onchange=e=>{
   labels=e.target.checked;
   query('.c17board').classList.toggle('c17plain',!labels)
  };
  loadObject(key,Number(opts.get('part'))-1,false);
  return ()=>root.removeEventListener('click',click)
 }
 return {render}
})();

