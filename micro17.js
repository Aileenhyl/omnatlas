'use strict';
// 万象志 · 微观世界。坐标均在本地旋转，物理量按原始三维坐标计算。
const micro17=(()=>{
 const tabs=[['atoms','原子结构'],['molecules','分子模型'],['crystals','矿物晶体'],['cells','细胞结构'],['microbes','微生物'],['elements','元素周期表']];
 const modes=tabs.map(t=>t[0]),bar=k=>'<div class="uTabs miTabs" role="navigation" aria-label="微观世界">'+tabs.map(([m,n])=>`<a href="#atlas?mode=${m}" ${k===m?'aria-current="page"':''}>${n}</a>`).join('')+'</div>';
 const PI=Math.PI,tau=2*PI,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),len=p=>Math.hypot(...p),sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0);
 const names={大草履虫:'paramecium',大变形虫:'amoeba',酿酒酵母:'yeast',莱茵衣藻:'chlamydomonas',硅藻:'diatom'};
 const minerals={'氯化钠':'Halite','二氧化硅':'Quartz','碳酸钙':'Calcite','氧化铝':'Corundum','氧化铁':'Hematite'};
 const has=(obj,k)=>Object.hasOwn(obj,k);
 function target(r){
  if(r.h===7&&r.shells)return ['atoms',r.f.元素符号];
  if(r.h===7&&has(molecules17,r.struct))return ['molecules',r.struct];
  if(r.h===7&&has(minerals,r.n)&&has(crystals17,minerals[r.n]))return ['crystals',minerals[r.n]];
  if(r.h===4&&has(crystals17,r.e))return ['crystals',r.e];
  if([2,3].includes(r.h)&&has(names,r.n))return ['microbes',names[r.n]]
 }
 const url=(mode,object)=>link('atlas',{mode,object});
 function anchor(r){
  const t=target(r);return t?`<a href="${url(...t)}">${I(t[0]==='crystals'?'gem':'atom',16)}${t[0]==='crystals'&&r.h===7?'查看代表晶体':tabs.find(i=>i[0]===t[0])[1]+(t[0]==='microbes'?'图解':' · 3D')} ${I('next',14)}</a>`:''
 }
 function entry(r){const a=anchor(r);return a?'<div class="atlasJumps">'+a+'</div>':''}
 const colors={H:'#eff6ff',C:'#687b93',S:'#f8ca51',N:'#548ffa',O:'#fa6459',P:'#ffa557',Ca:'#92ce69',Cl:'#65d69a',F:'#68efd3',Na:'#b998f8',K:'#c386ff',Pb:'#99a0ba',Zn:'#98b7dc',Mg:'#a7db7c',Fe:'#e59463',Si:'#d8a06d',Al:'#becad8',Cu:'#e57f44',Au:'#ffca50',Ag:'#dde3e9',Pt:'#e4d7be',Ti:'#80d7dc',Be:'#85d6b2',Zr:'#91adf4'};
 const paint=k=>colors[k]||'#a7cbec',layers=['#6fdcc5','#70bfff','#ffce7b','#be9cf5','#ff9279','#9cd491','#f696c5'];
 const orbitals=['1s','2s','2p_z','3d_z²','3d_xy'];
 // Hydrogen in Bohr units. Invert a radial CDF for r² |R|² and rejection-sample angles from |Y|².
 function cloud(o){
  let seed=1787;function rand(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
  const n=o===0?1:o<3?2:3,step=n*n/450,cdf=[];let total=0;
  for(let i=0;i<3200;i++){
   let r=(i+.5)*step,h=[1,2-r,r,r*r,r*r][o];
   cdf.push(total+=r*r*h*h*Math.exp(-2*r/n))
  }
  const points=[];
  for(let i=0;i<14800;i++){
   let lo=0,hi=cdf.length-1,v=rand()*total;
   while(lo<hi){let j=(lo+hi)>>1;if(cdf[j]<v)lo=j+1;else hi=j}
   const r=(lo+rand())*step;let x,y,z,t;
   do{
    z=2*rand()-1;let a=rand()*tau,b=Math.sqrt(1-z*z);
    x=Math.cos(a)*b;y=Math.sin(a)*b;
    t=[1,(2-r)<0?-1:1,z,(3*z*z-1)/2,2*x*y][o]
   }while(rand()>t*t);
   points.push([x*r,y*r,z*r,t<0?1:0])
  }
  return {points,extent:n*n*3.65}
 }
 function lattice(k,N){
  const {cell,base,cut}=crystals17[k],atoms=[],bonds=[],frame=[];
  const pos=(x,y,z)=>[0,1,2].map(i=>(x-N/2)*cell[0][i]+(y-N/2)*cell[1][i]+(z-N/2)*cell[2][i]);
  for(let x=0;x<=N;x++)for(let y=0;y<=N;y++)for(let z=0;z<=N;z++){
   const a=pos(x,y,z);
   if(x<N)frame.push([a,pos(x+1,y,z)]);if(y<N)frame.push([a,pos(x,y+1,z)]);if(z<N)frame.push([a,pos(x,y,z+1)]);
   for(let [sym,u,v,w]of base)if(x+u<=N&&y+v<=N&&z+w<=N)atoms.push([sym,...pos(x+u,y+v,z+w)])
  }
  for(let i=0;i<atoms.length;i++)for(let j=0;j<i;j++){
   const a=atoms[i],b=atoms[j],d=cut[[a[0],b[0]].sort().join('')];
   if(d&&Math.hypot(a[1]-b[1],a[2]-b[2],a[3]-b[3])<d)bonds.push([j,i,1])
  }
  return {atoms,bonds,frame}
 }
 function render(){
  const mode=state.mode;
  document.title=tabs.find(t=>t[0]===mode)[1]+' · 万象志';
  app.innerHTML=`<div class="wrap page atlas miPage">${atlasHeading("elements")}${bar(mode)}<div id="microBody"></div></div>`;
  const root=$('#microBody');
  disposeAtlas=['cells','microbes'].includes(mode)?cells170.render(root,mode):viewer(root,mode)
 }
 function viewer(root,mode){
  const atom=mode==='atoms',mol=mode==='molecules',crystal=mode==='crystals';
  const all=elements(),lookup=new Map(all.map(r=>[r.f.元素符号,r]));
  const list=atom?all:mol?groups[7].filter(r=>has(molecules17,r.struct)):Object.keys(crystals17).map(k=>groups[4].find(r=>r.e===k)).filter(Boolean);
  const key=r=>atom?r.f.元素符号:mol?r.struct:r.e;
  const formula=r=>r.f.化学式.replace(/[0-9]/g,s=>'₀₁₂₃₄₅₆₇₈₉'[s]);
  const caption=r=>atom?r.f.原子序数+' · '+r.n+'　'+key(r):r.n+'　'+formula(r);
  const preset=atom?['H','C','O','Na','Fe','Au']:mol?['962','280','297','702','241','2519']:['Diamond','Halite','Fluorite','Quartz','Pyrite','Gold'];
  const defaultKey=atom?'Na':mol?'2519':'Diamond';
  const chosen=list.find(r=>key(r)===state.object||r.id===state.id)||list.find(r=>key(r)===defaultKey)||list[0];
  let index=list.indexOf(chosen),r=chosen,view=0,orb=0,fold=1,measure=0,selected=[],layer=-1;
  let geometry,points=[],bonds=[],frame=[],extent=1,density,xy=[],labels=true,hVisible=true,lines=true;
  let rot,zoom=1,auto=false,raf=0,live=true,dirty=true,paused=false,last=0,w=0,h=0,dpr=1;
  const button=(a,k,n)=>`<button type="button" data-${a}="${k}">${n}</button>`;
  const checks=(id,n,checked=true)=>`<label><input type="checkbox" id="mi${id}" ${checked?'checked':''}>${n}</label>`;
  const modes=atom?['分层示意','氢原子云图']:mol?['球棍','空间填充','棍式']:['球棍','紧密排列'];
  root.innerHTML=`<section class="miView">
   <div class="miChoose"><div class="miSelect"><button id="miPrev" aria-label="上一个">${I('prev',16)}</button><select id="miSelect" aria-label="选择${atom?'元素':mol?'分子':'晶体'}">${list.map((r,i)=>`<option value="${i}">${esc(caption(r))}</option>`).join('')}</select><button id="miNext" aria-label="下一个">${I('next',16)}</button></div>
   <div class="miQuick">${preset.map(k=>{let i=list.findIndex(r=>key(r)===k);return i<0?'':button('quick',i,esc(list[i].n))}).join('')}</div></div>
   <div class="miColumns">
   <div class="miLeft">
   <div class="miTools"><div class="uModes">${modes.map((n,i)=>button('visual',i,n)).join('')}</div>
   ${atom?'':`<div class="uOptions">${checks('Labels','符号',false)}${mol?checks('Hydro','氢原子'):checks('Frame','晶胞边框')}</div>`}</div>
   <div class="miStage">
   <canvas id="miScene" tabindex="0" aria-label="可旋转的三维结构图。拖动或用方向键旋转，双指或滚轮缩放，按零复位。"></canvas>
   <div class="miBadge" id="miBadge"></div>
   <div class="miFloat"><button id="miAuto" aria-pressed="false">自动旋转</button><button id="miReset">复位</button></div>
   <div id="miStatus" aria-live="polite"></div></div>
   <div class="miMeasures">${atom?'<div id="miLayers"></div>':`<div class="miRow">${['点选','测距','测角'].map((v,i)=>button('measure',i,v)).join('')}<button id="miClear">清除</button></div>${crystal?'<div class="miRow">'+button('rep',1,'单晶胞')+button('rep',2,'2 × 2 × 2')+'</div>':''}`}</div>
   </div>
   <aside class="miCard" id="miInfo"></aside></div>
   <div class="miFoot">拖动旋转，<span class="gHintMouse">滚轮缩放</span><span class="gHintTouch">双指缩放</span>。${atom?'分层点位仅用于计数。氢原子云图可单独切换轨道。':'选择测距后依次点两个原子，测角时第二个点为顶点。按模型坐标计算，1 Å = 0.1 纳米。'}</div>
   <details class="uMethod"><summary>数据与方法</summary><section id="miSources"></section></details></section>`;
  const cv=$('#miScene'),ctx=cv.getContext('2d'),sel=$('#miSelect'),status=$('#miStatus');
  function mark(a,v){$$('[data-'+a+']').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset[a]===v)))}
  function saveState(){
   history.replaceState({...history.state},'',link('atlas',{mode,object:key(r),orbital:atom&&view?orb+1:null,repeat:crystal&&fold===2?2:null}))
  }
  function change(i){
   index=(i+list.length)%list.length;r=list[index];layer=-1;if(atom)view=0;reset();build();saveState()
  }
  function reset(){
   rot=[[1,0,0],[0,1,0],[0,0,1]];
   if(mol&&molecules17[key(r)][0].length===3){
    const a=molecules17[key(r)][0].map(x=>x.slice(1)),unit=p=>p.map(v=>v/len(p)),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
    const ends=[[0,1],[1,2],[2,0]].sort(([i,j],[k,l])=>len(sub(a[l],a[k]))-len(sub(a[j],a[i])))[0];
    const [i,j]=ends,u=unit(sub(a[j],a[i])),z=cross(u,sub(a[3-i-j],a[i]));
    if(len(z)>.02)rot=[u,unit(cross(z,u)),unit(z)];
    turn(.05,.07)
   }else turn(atom?.2:crystal?-.48:.21,atom?.35:crystal?-.32:.38);
   zoom=1;selected=[];dirty=true
  }
  function turn(x,y){
   const cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y);
   const [u,v,t]=rot,a=u.map((z,i)=>z*cx+sx*t[i]),b=t.map((z,i)=>z*cx-sx*u[i]);
   rot=[a,v.map((z,i)=>z*cy-sy*b[i]),b.map((z,i)=>z*cy+sy*v[i])];dirty=true
  }
  function build(){
   selected=[];xy=[];bonds=[];frame=[];points=[];density=null;
   sel.value=index;mark('quick',index);mark('visual',view);mark('measure',measure);mark('rep',fold);
   const k=key(r);let cls,info,blurb,refs,legend='',source='',head='';
   if(atom){
    cls=r.f.元素类别;const shells=r.shells;
    info=[['原子序数',r.f.原子序数],['质子数',r.f.原子序数],['中性电子数',shells.reduce((x,y)=>x+y,0)],['电子排布',r.f.电子排布],['电子分层',shells.join(' · ')]];
    if(view){
     density=cloud(orb);extent=density.extent;head='氢原子　'+orbitals[orb];
     blurb=['球对称的基态。靠近核的位置，单位体积内的概率密度最高。','内外两层之间有一个球形径向节点，那里的概率密度为零。','沿轴分成两瓣，中间的平面是节点。','两瓣之间围绕着一圈环带，两个圆锥形节点将它们分隔。','四瓣分列在两个互相垂直的节点平面之间。'][orb];
     info=[['氢原子轨道',orbitals[orb]],['主量子数',orb===0?1:orb<3?2:3],['状态',orb===0?'基态':'激发态']];
     legend='<div class="miKey"><span><i style="background:#74e1d8"></i>正相位</span>'+(orb?'<span><i style="background:#ffc585"></i>负相位</span>':'')+'</div>';
     $('#miLayers').innerHTML=orbitals.map((n,i)=>button('orb',i,n)).join('');mark('orb',orb)
    }else{
     extent=shells.length+.54;
     shells.forEach((n,j)=>{const R=j+1.03;for(let m=0;m<n;m++){
      const a=m*tau/n+j*.75,b=.35*(j%3-1);
      points.push({s:'e',p:[R*Math.cos(a),R*Math.sin(a)*Math.cos(b),R*Math.sin(a)*Math.sin(b)],l:j,rad:Math.min(.136,extent*.052),c:layers[j]})
     }});
     points.push({s:k,p:[0,0,0],rad:Math.min(.52,extent*.19),c:'#d5a363',core:true});
     head=k+'　'+shells.length+' 个电子层';
     $('#miLayers').innerHTML=button('layer',-1,'全部')+shells.map((n,i)=>button('layer',i,'KLMNOPQ'[i]+' · '+n)).join('');mark('layer',layer);
     blurb=`点选电子层可单独突出显示。最外层${shells.at(-1)} 个电子。球心标示原子核，各层的大小与间距为示意。`
    }
    refs=outside(r.url,'PubChem · '+r.n)+' '+outside('https://www.chem.uci.edu/~potma/pictures/quantum2006.pdf#page=51','UCI · 氢原子轨道');
    source='分层模式按中性原子的电子排布计数，圆圈不代表实际的运动路径。氢原子云图只展示氢，按氢原子波函数的模平方取样。点的疏密反映空间概率密度，颜色表示波函数正负，不代表电荷。不同轨道分别适配画幅。'
   }else{
    const spec=crystal?crystals17[k]:null;
    geometry=mol?{atoms:molecules17[k][0],bonds:molecules17[k][1],frame:[]}:lattice(k,fold);
    const originals=geometry.atoms,center=[0,1,2].map(i=>mol?originals.reduce((z,v)=>z+v[i+1],0)/originals.length:0);
    const tally={};const mapped=[];
    originals.forEach(([s,...pos],i)=>{
     tally[s]=(tally[s]||0)+1;if(mol&&!hVisible&&s==='H')return;
     mapped[i]=points.length;
     const vdw={H:1.2,O:1.52,C:1.7,N:1.55,P:1.8,S:1.8}[s]||1.6;
     const rad=crystal?spec.radii[s]*(view?.985:.44):view===1?vdw:view===2?.106:s==='H'?.235:.399;
     points.push({p:sub(pos,center),s,rad,c:paint(s),id:i+1})
    });
    frame=geometry.frame;
    for(const [i,j,v]of geometry.bonds)if(mapped[i]!=null&&mapped[j]!=null)bonds.push([mapped[i],mapped[j],v]);
    extent=Math.max(...points.map(a=>len(a.p)+a.rad),...frame.flat().map(len));
    head=r.n+'　'+formula(r);
    cls=crystal?'晶体结构':r.c;
    legend='<div class="miKey">'+Object.keys(tally).map(s=>`<a href="${url('atoms',s)}"><i style="background:${paint(s)}"></i>${esc(lookup.get(s)?.n||s)} ${s}${mol?' × '+tally[s]:''}</a>`).join('')+'</div>';
    info=mol?[['分子式',formula(r)],['摩尔质量',r.f.摩尔质量],['原子总数',originals.length],['PubChem CID',k]]:[['化学式',formula(r)],['空间群',spec.sg],['晶胞边长 / Å',spec.lengths.join(' · ')],['晶胞夹角 / °',spec.angles.join(' · ')],['每晶胞原子数',spec.base.length]];
    blurb=mol?'球棍图中两条、三条连线分别表示双键和三键。点击元素色标可以查看对应的原子结构。':spec.note;
    refs=mol?outside(r.url,'PubChem · '+r.n)+' '+outside('https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/'+k+'/SDF?record_type=3d','三维坐标 SDF')+' '+outside('https://pubchem.ncbi.nlm.nih.gov/docs/pubchem3d','PubChem3D')+' '+outside('https://www.chem.uwec.edu/Chem352_S18/pages/lecture_materials/unit_I/lecture-2/overheads/Chem352_lecture-2_print.pdf#page=13','原子半径参考'):spec.refs.map(([n,u])=>outside(u,n)).join(' ');
    source=mol?'以 PubChem CID 对应的三维构象绘制，包含氢原子。显示的是计算模型的一种可能构象。空间填充按元素的参考范德华半径示意，球棍和棍式半径为方便观察而缩放。隐藏氢原子不改变化学式或原子总数。':'按所列结构记录或标准晶型展开晶胞，边界共享原子会在相邻晶胞上重复出现。连线按元素对和近邻距离筛选，仅帮助辨认相邻位点。球半径按最近邻间距缩放，不能用来读出离子大小。部分晶型会随温压和样品成分改变。'
   }
   $('#miInfo').innerHTML=`<div class="miMeta">${esc(cls)}<span>${index+1} / ${list.length}</span></div><h2>${esc(r.n)}</h2><em>${esc(r.e)}</em>${legend}<dl>${info.map(([n,v])=>`<div><dt>${n}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><p>${esc(blurb)}</p><a class="primary" href="${detailUrl(r)}">${I('book',16)}查看图鉴</a>`;
   $('#miSources').innerHTML='<p>'+esc(source)+'</p>'+(crystal?'<p>'+esc(crystals17[k].cite)+'</p>':'')+refs;
   $('#miBadge').textContent=head;update();dirty=true
  }
  function update(){
   let text='';
   if(atom){
    text=view?'氢 · '+orbitals[orb]+'　概率密度示意':layer<0?'中性原子 · '+r.f.原子序数+' 个电子':'KLMNOPQ'[layer]+' 层 · '+r.shells[layer]+' 个电子';
    if(!view)mark('layer',layer)
   }else{
    const n=selected.length,picks=selected.map(i=>points[i]),p=picks.map(x=>x.p);
    const name=picks.map(a=>a.s+a.id).join(' — ');
    text=measure===0?n?name+'　'+(lookup.get(picks[0].s)?.n||'')+' · 模型编号 '+picks[0].id:'点选原子查看元素':name||'';
    if(measure&&n<=measure)text+=(name?'　':'')+'请选择第'+(n+1)+'个原子'+(measure===2&&n===1?'（顶点）':'');
    if(measure===1&&n===2)text+='　'+len(sub(p[1],p[0])).toFixed(3)+' Å';
    if(measure===2&&n===3){
     const u=sub(p[0],p[1]),v=sub(p[2],p[1]);
     text+='　'+(Math.acos(clamp(dot(u,v)/(len(u)*len(v)),-1,1))*180/PI).toFixed(1)+'°'
    }
    mark('measure',measure);$('#miClear').disabled=!n
   }
   status.textContent=text;dirty=true
  }
  function choose(i){
   if(atom){if(!view){layer=points[i]?.l??-1;update()}return}
   if(selected.length>measure)selected=[];
   if(selected.includes(i))selected=selected.filter(j=>j!==i);else selected.push(i);
   update()
  }
  function autoSpin(on){auto=on;$('#miAuto').setAttribute('aria-pressed',on);$('#miAuto').textContent=on?'停止旋转':'自动旋转';dirty=true}
  function shade(c,f){
   let v=parseInt(c.slice(1),16);
   return 'rgb('+[v>>16,v>>8&255,v&255].map(x=>Math.min(255,Math.round(x*f))).join(',')+')'
  }
  function draw(){
   if(!w||!h||!extent)return;
   const cx=w/2,cy=h*.51,scale=Math.min(w*.445,h*(w<420?.36:.405))/extent*zoom;
   cv.dataset.zoom=zoom.toFixed(3);cv.dataset.count=points.length;cv.dataset.object=key(r);
   ctx.clearRect(0,0,w,h);
   function at(p){return [cx+dot(p,rot[0])*scale,cy-dot(p,rot[1])*scale,dot(p,rot[2])*scale]}
   if(density){
    ctx.globalCompositeOperation='lighter';
    for(const [x,y,z,s]of density.points){
     const pos=[x,y,z],[a,b,c]=at(pos);
     ctx.fillStyle=s?'#ffa55336':'#60d8ff35';
     const L=clamp(1.45+c/(90*zoom),.75,2.5);
     ctx.fillRect(a,b,L,L)
    }
    ctx.globalCompositeOperation='source-over';
    ctx.fillStyle='#fffad7';ctx.beginPath();ctx.arc(cx,cy,2,0,tau);ctx.fill();
    return
   }
   if(crystal&&lines){
    ctx.lineWidth=1;ctx.strokeStyle='#95c7df77';ctx.setLineDash([4,4]);
    ctx.beginPath();for(const [p,q]of frame){const [x,y]=at(p),[u,v]=at(q);ctx.moveTo(x,y);ctx.lineTo(u,v)}
    ctx.stroke();ctx.setLineDash([])
   }
   if(atom){
    r.shells.forEach((n,j)=>{
     const R=j+1.03,b=(j%3-1)*.35;
     ctx.beginPath();ctx.lineWidth=layer===j?2:1.1;ctx.strokeStyle=layers[j]+(layer===j?'dd':layer<0?'85':'22');
     for(let t=0;t<=140;t++){
      const a=t*tau/140,[x,y]=at([R*Math.cos(a),R*Math.sin(a)*Math.cos(b),R*Math.sin(a)*Math.sin(b)]);
      if(!t)ctx.moveTo(x,y);else ctx.lineTo(x,y)
     }
     ctx.closePath();ctx.stroke()
    })
   }
   xy=points.map((m,i)=>{const [x,y,z]=at(m.p);return {...m,i,x,y,z,R:Math.max(.9,m.rad*scale),prev:[]}});
   if(view!==1)for(const [i,j,v]of bonds){
    const a=xy[i],b=xy[j];(a.z>b.z?a:b).prev.push([a.z>b.z?b:a,v])
   }
   function rod(a,b,n){
    const dx=b.x-a.x,dy=b.y-a.y,z=Math.hypot(dx,dy);
    if(z<.01)return;
    const width=clamp(scale*(mol?(view===2?.158:n===1?.134:.079):.103),.9,18);
    const lo=Math.min(z*.49,a.R*.77),hi=z-Math.min(z*.48,b.R*.74);
    ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(dy,dx));
    for(let j=0;j<n;j++){
     const y=(j-(n-1)/2)*width*1.6;
     ctx.fillStyle=shade(a.c,.85);ctx.fillRect(lo,y-width/2,z/2-lo+.3,width);
     ctx.fillStyle=shade(b.c,.86);ctx.fillRect(z/2,y-width/2,hi-z/2,width);
     const grad=ctx.createLinearGradient(0,y-width/2,0,y+width/2);grad.addColorStop(0,'#0003');grad.addColorStop(.32,'#ffffff77');grad.addColorStop(1,'#02071299');
     ctx.fillStyle=grad;ctx.fillRect(lo,y-width/2,hi-lo,width)
    }
    ctx.restore()
   }
   const sorted=xy.slice().sort((a,b)=>a.z-b.z);
   for(let p of sorted){
    const {x,y,z,c,R,i}=p;
    for(const [q,n]of p.prev)rod(q,p,n);
    if(x+R<-40||y+R<-40||x-R>w+40||y-R>h+40)continue;
    ctx.globalAlpha=atom&&layer>=0&&p.l!==layer&&!p.core?.19:1;
    if(atom){
     const a=ctx.createRadialGradient(x,y,R*.8,x,y,R*2.4);
     a.addColorStop(0,c+'57');a.addColorStop(1,c+'00');ctx.fillStyle=a;ctx.fillRect(x-2.5*R,y-2.5*R,5*R,5*R)
    }
    const light=ctx.createRadialGradient(x-.32*R,y-.39*R,.02*R,x-.1*R,y-.1*R,1.12*R);
    light.addColorStop(0,'#ffffffe8');light.addColorStop(.21,shade(c,1.18));light.addColorStop(.54,c);light.addColorStop(.88,shade(c,.52));light.addColorStop(1,shade(c,.75));
    ctx.fillStyle=light;ctx.beginPath();ctx.arc(x,y,R,0,tau);ctx.fill();
    if(p.core||!atom&&labels&&R>=7){
     ctx.font='600 '+clamp(R*.88,9,23)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.fillStyle=['C','N','Fe'].includes(p.s)?'#fff':'#0c1524';ctx.fillText(p.s,x,y+.6)
    }
    ctx.globalAlpha=1
   }
   if(selected.length){
    ctx.lineWidth=1.7;ctx.strokeStyle='#ffe3a4';ctx.setLineDash([5,4]);ctx.beginPath();
    for(const i of selected)ctx.lineTo(xy[i].x,xy[i].y);
    ctx.stroke();ctx.setLineDash([]);
    selected.forEach((i,j)=>{
     const {x,y,R}=xy[i];
     ctx.strokeStyle='#ffda92';ctx.beginPath();ctx.arc(x,y,R+3,0,tau);ctx.stroke();
     const a=x+R*.75,b=y-R*.75;ctx.fillStyle='#ffe0a5';ctx.beginPath();ctx.arc(a,b,9,0,tau);ctx.fill();ctx.fillStyle='#111925';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(j+1),a,b+.6)
    })
   }
  }
  sel.onchange=()=>change(+sel.value);
  $('#miPrev').onclick=()=>change(index-1);$('#miNext').onclick=()=>change(index+1);
  $('#miReset').onclick=()=>{autoSpin(false);reset();layer=-1;update()};
  $('#miAuto').onclick=()=>autoSpin(!auto);
  if(!atom){
   $('#miLabels').onchange=e=>{labels=e.target.checked;dirty=true};
   $('#miClear').onclick=()=>{selected=[];update()};
   if(mol)$('#miHydro').onchange=e=>{hVisible=e.target.checked;build()};
   else $('#miFrame').onchange=e=>{lines=e.target.checked;dirty=true}
  }
  let previousAtom=index;
  root.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;const t=b.dataset;
   if(t.quick!=null)return change(+t.quick);
   if(t.visual!=null){
    if(atom&&view!==+t.visual){if(!view){previousAtom=index;index=0}else index=previousAtom;r=list[index];reset();layer=-1}
    view=+t.visual
   }else if(t.layer!=null){layer=+t.layer;update();return}
   else if(t.orb!=null){orb=+t.orb}
   else if(t.rep!=null){fold=+t.rep;zoom=1}
   else if(t.measure!=null){measure=+t.measure;selected=[];autoSpin(false);update();return}
   else return;
   build();saveState()
  };
  const pick=p=>xy.filter(a=>Math.hypot(a.x-p.x,a.y-p.y)<a.R+2).sort((a,b)=>b.z-a.z)[0]||xy.filter(a=>Math.hypot(a.x-p.x,a.y-p.y)<Math.max(13,a.R+1)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
  function resize(){w=cv.clientWidth;h=cv.clientHeight;dpr=Math.min(2,devicePixelRatio||1);cv.width=w*dpr;cv.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true}
  function magnify(k){zoom=clamp(k*zoom,.55,4);dirty=true}
  const off=omniZoom14.bind(cv,{start(){autoSpin(false)},move(a,b,k){
   if(a===b||a.d||b.d)magnify(k);else turn((b.x-a.x)*.011,(b.y-a.y)*.011);
   return true
  },tap(t){const p=pick(t);if(p)choose(p.i)},hover(t){cv.style.cursor=pick(t)?'pointer':'grab'}});
  cv.onkeydown=e=>{
   if(!['ArrowUp','ArrowDown','ArrowRight','ArrowLeft','+','-','=','0',' '].includes(e.key))return;
   e.preventDefault();
   if(e.key==='0')$('#miReset').click();else if(e.key===' ')autoSpin(!auto);else if(e.key.length===1)magnify(e.key==='-'?.8:1.25);
   else turn(e.key==='ArrowRight'?.14:e.key==='ArrowLeft'?-.14:0,e.key==='ArrowUp'?-.14:e.key==='ArrowDown'?.14:0)
  };
  const ro=new ResizeObserver(resize);ro.observe(cv);
  const io=new IntersectionObserver(([e])=>{paused=!e.isIntersecting;dirty=true;last=0});io.observe(cv);
  function tick(t){
   if(!live)return;
   if(!paused&&(dirty||auto&&t-last>32)){
    if(auto&&last)turn(Math.min(70,t-last)*.00034,0);
    draw();dirty=false;last=t
   }
   raf=requestAnimationFrame(tick)
  }
  if(atom&&+state.orbital>=1&&+state.orbital<=5&&Number.isInteger(+state.orbital)){view=1;orb=+state.orbital-1;r=list[0];index=0}
  if(crystal&&state.repeat==='2')fold=2;
  if(!atom)labels=false;
  reset();build();resize();draw();raf=requestAnimationFrame(tick);
  return ()=>{live=false;ro.disconnect();io.disconnect();off();cancelAnimationFrame(raf)}
 }
 return {render,entry,anchor,bar,modes,lattice}
})();
