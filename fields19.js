'use strict';
// 按需请求星表坐标或自然地理代表点的区域影像。原始星表数据、影像及服务分开署名。
const fields19=(()=>{
 const skySrc='https://alasky.cds.unistra.fr/hips-image-services/hips2fits';
 const skyProps='https://alasky.cds.unistra.fr/2MASS/Color/properties';
 const irsa='https://www.ipac.caltech.edu/project/2mass';
 const skyAuthor='2MASS · University of Massachusetts & IPAC/Caltech · HiPS © CNRS/Unistra';
 const nasa='https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/';
 const nasaUse='https://www.nasa.gov/nasa-brand-center/images-and-media/';
 const earthSrc='https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi';
 const base='BlueMarble_ShadedRelief_Bathymetry';
 const earthAuthor='NASA Earth Observatory · Reto Stöckli / NASA GSFC · GIBS';
 const extent={'岛屿':3,'群岛':10,'山脉':9,'山谷':2,'峡谷':1.4,'平原':12,'沙漠':15,'高原':11,'盆地':11,'河流':1.1,'三角洲':2.6,'湖泊':1.7,'海域':14,'海湾':4,'半岛与岬角':7,'大洋':23,'海峡':3.7,'峡湾':2.5,'湿地':2,'海岸':3,'岬角':2,'瀑布':1,'洼地':4};
 const large={'冰岛':7.5,'格陵兰':27,'马达加斯加岛':18,'澳大利亚大陆':44,'斯里兰卡岛':6.7,'新西兰北岛':9,'新西兰南岛':10,'日本列岛':22,'本州岛':15,'台湾岛':5.8,'海南岛':4.7,'巴厘岛':2.2,'西西里岛':4.5,'亚马逊河':3,'尼罗河':2.1,'长江':1.6,'鄱阳湖':2.7,'青海湖':2,'贝加尔湖':8,'里海':15,'维多利亚湖':5.7,'阿尔卑斯山':5.5,'安地斯山脉':19,'五指湖':1.5,'塞内卡湖':.85,'天山山脉':7.5,'阿拉伯半岛':25,'斯堪的纳维亚':16,'红海':21,'地中海':26,'大西洋':47,'印度洋':48,'撒哈拉沙漠':43,'喜马拉雅山脉':19,'青藏高原':23};
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),round=x=>+x.toFixed(6);
 function earth(r){
  const [lon,lat]=r.xy;
  const h=large[r.n]||extent[r.c]||3.4,w=Math.min(75,1.5*h/Math.max(.14,Math.cos(Math.PI*lat/180)));
  const left=clamp(lon-w/2,-180,180-w),bottom=clamp(lat-h/2,-90,90-h);
  return {bbox:[left,bottom,left+w,bottom+h].map(round).join(','),width:w,height:h}
 }
 function sky(r){
  const ra=15*degrees(r.f['赤经（J2000）']),dec=degrees(r.f['赤纬（J2000）']);
  if(!Number.isFinite(ra+dec)||ra<0||ra>360||Math.abs(dec)>90)return null;
  const long=parseFloat(r.f.视长轴),span=r.c==='恒星'?(+r.f.视星等<1?.55:+r.f.视星等<3?.32:.16):long?clamp(long*2.3/60,.07,8):.2;
  return {ra:round(ra),dec:round(dec),span:round(span)}
 }
 function image(r,hd=false){
  const width=hd?1080:420,height=width*2/3;
  if(r.h===6)return earthSrc+'?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&LAYERS='+base+'&STYLES=&SRS=EPSG:4326&BBOX='+earth(r).bbox+'&WIDTH='+width+'&HEIGHT='+height+'&FORMAT=image/jpeg';
  const a=sky(r);
  return skySrc+'?hips=CDS/P/2MASS/color&width='+width+'&height='+height+'&fov='+a.span+'&projection=TAN&coordsys=icrs&ra='+a.ra+'&dec='+a.dec+'&format=jpg'
 }
 function info(r){
  if(r.h===0){
   const a=sky(r);
   return '近红外 J、H、Kₛ 三波段合成 · J2000 视场中心 '+a.ra+'°，'+a.dec+'° · 横向 '+Number((a.span*60).toFixed(2))+'′。星表位置在取景中心，视场内可能还有其他天体。亮星可能饱和，暗弱目标未必可见。'
  }
  const b=earth(r);
  return '以 Natural Earth 代表点附近取景，覆盖经度约 '+b.width.toFixed(1)+'°、纬度约 '+b.height.toFixed(1)+'°。NASA 蓝色弹珠卫星合成图叠加地形与水深晕渲，非实时。小地物未必可辨，河流等仅展示其中一段。'
 }
 function handle(r){
  if(r.m||!((r.h===6&&r.xy&&r.xy.every(Number.isFinite))||(r.h===0&&r.f['赤经（J2000）']&&r.f['赤纬（J2000）']&&sky(r))))return;
  r.field19=r.h===0?'sky':'ground';r.image19=true;
  r.kind=r.h===0?'近红外巡天 · 目标天区':'卫星合成 · 区域影像';
  r.m=r.h===0?['',skyAuthor,'HiPS 数据库 · ODbL 1.0',skyProps,'https://opendatacommons.org/licenses/odbl/1-0/']:['',earthAuthor,'NASA 影像使用指引',nasa,nasaUse];
  Object.defineProperties(r,{remote:{get(){return image(this)}},hd:{get(){return image(this,true)}}})
 }
 for(const r of A)if(r.h===0||r.h===6)handle(r);
 function extra(r){
  if(r.h!==6||!r.xy||r.field19)return '';
  return `<details class="position rgField"><summary>查看卫星合成图</summary><div data-rg="${r.id}"></div></details>`
 }
 document.addEventListener('toggle',e=>{
  if(!e.target.matches?.('.rgField')||!e.target.open)return;
  const box=e.target.querySelector('[data-rg]'),r=ids.get(box.dataset.rg);
  if(box.childElementCount||!r)return;
  box.innerHTML=`<img src="${esc(image(r))}" alt="${esc(r.n)}附近卫星合成图" referrerpolicy="no-referrer"><small>${esc(info(r))} ${outside(nasa,earthAuthor)} ${outside(nasaUse,'使用指引')} ${outside(image(r,true),'高清图')}</small>`
 },true);
 return {info,image,extra,irsa,skyProps,skySrc,nasa,nasaUse}
})();
