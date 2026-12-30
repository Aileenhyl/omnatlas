// Public education. Courtesy of SOHO/LASCO consortium. SOHO is a project of international cooperation between ESA and NASA.
// NRL Sungrazer Project positions use a lower-left origin in the original 1024 px field.
(()=>{
 const nrl='https://sungrazer.nrl.navy.mil',lic='https://soho.nascom.nasa.gov/data/summary/copyright.html';
 let rank=1268;
 for(const [index,name,id,table,day,time,cam,x,y] of [[25968,"C/1997 H2 (SOHO)",8,"non-group","19970502","1630","c2",105.02,369.01],[25981,"C/1997 K5 (SOHO)",181,"1997","19970520","0900","c2",779.01,159.5],[25979,"C/1997 K3 (SOHO)",182,"1997","19970525","2143","c2",738.84,86.36],[25971,"C/1997 H5 (SOHO)",392,"meyer-group","19970429","0354","c2",152.0,841.6],[25956,"C/1997 B5 (SOHO)",1083,"marsden-group","19970129","1630","c2",361.5,810.0]]){
  const r=A[index];
  if(!r||r.h!==0||r.c!=='彗星'||r.e!==name||r.m)continue;
  const dir='https://soho.nascom.nasa.gov/data/REPROCESSING/Completed/'+day.slice(0,4)+'/'+cam+'/'+day+'/';
  const file=dir+day+'_'+time+'_'+cam+'_1024.jpg';
  const stamp=day.slice(0,4)+'-'+day.slice(4,6)+'-'+day.slice(6)+' '+time.slice(0,2)+':'+time.slice(2)+' UTC';
  r.plate192={x,y,stamp,id,rank:rank++,table:nrl+'/'+(/^[0-9]{4}$/.test(table)?'comets_table_':'')+table,
   log:nrl+'/sites/sungrazer/files/comet_txts/soho'+String(id).padStart(4,'0')+'_xy.txt'};
  r.m=['','SOHO (ESA & NASA) · LASCO','SOHO 教育与非商业使用说明',file,lic];
  r.kind='日冕仪观测视场 · LASCO '+cam.toUpperCase();
  r.artTitle='SOHO-'+id+' · '+name+' · '+stamp;
  r.remote=file;r.image193=true
 }
 window.OMN_LASCO193=true
})();
