'use strict';
// 限定在图面内的手势。视图之间不共享触点、倍率或平移状态。
window.omniZoom14=(()=>{
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 function bind(el,{move,tap,hover,start}){
  const fingers=new Map(),ctrl=new AbortController();
  const listen=(name,fn,opts={})=>el.addEventListener(name,fn,{...opts,signal:ctrl.signal});
  let drag=false,multi=false,last=null,blockClick=false;
  const point=e=>{
   const r=el.getBoundingClientRect();
   return {x:e.clientX-r.left-el.clientLeft,y:e.clientY-r.top-el.clientTop}
  };
  function midpoint(){
   const [a,b]=fingers.values();
   if(!b)return a||null;
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(4,Math.hypot(b.x-a.x,b.y-a.y))}
  }
  el.classList.add('g14-input');
  listen('pointerdown',e=>{
   if(e.button!==0)return;
   if(!fingers.size){drag=false;multi=false;blockClick=false}
   const p=point(e);
   fingers.set(e.pointerId,p);
   if(fingers.size>1){multi=true;drag=true;blockClick=true}
   last=midpoint();start?.();
   // 捕获在原始元素上，轻触按钮或链接仍然能走原有的点击事件。
   try{e.target.setPointerCapture(e.pointerId)}catch{}
  });
  listen('pointermove',e=>{
   if(!fingers.has(e.pointerId)){
    if(!fingers.size&&e.pointerType!=='touch')hover?.(point(e));return
   }
   fingers.set(e.pointerId,point(e));
   const p=midpoint();
   if(!drag&&Math.hypot(p.x-last.x,p.y-last.y)<=5)return;
   blockClick=drag=true;
   const ratio=last.d&&p.d?p.d/last.d:1;
   const canPan=move(last,p,ratio);
   if(!canPan&&!multi&&e.pointerType==='touch'){
    const box=el.closest('dialog');
    if(!box){
     window.scrollBy(0,last.y-p.y);
     // 页面随手指滚动后，重算触点相对于图面的坐标。
     Object.assign(p,point(e))
    }
   }
   last=p;
   if(e.cancelable)e.preventDefault()
  });
  const end=e=>{
   if(!fingers.delete(e.pointerId))return;
   const p=point(e);
   if(e.type==='pointerup'&&!drag&&!multi&&last&&Math.hypot(last.x-p.x,last.y-p.y)<=5)tap?.(p);
   else blockClick=true;
   last=midpoint()
  };
  listen('pointerup',end);listen('pointercancel',end);listen('lostpointercapture',end);
  listen('click',e=>{if(blockClick&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation()}},{capture:true});
  listen('dragstart',e=>e.preventDefault());
  listen('wheel',e=>{
   if(fingers.size||e.ctrlKey||e.metaKey||!e.deltaY)return;
   const p=point(e),delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?el.clientHeight:1);
   if(move(p,p,Math.exp(clamp(-delta/450,-.65,.65))))e.preventDefault()
  },{passive:false});
  const clear=()=>{fingers.clear();last=null;multi=drag=false};
  window.addEventListener('blur',clear,{signal:ctrl.signal});
  return ()=>{ctrl.abort();clear();el.classList.remove('g14-input')}
 }
 function frame(view,content,{max=5,onChange}={}){
  let z=1,x=0,y=0;
  const origin=content.style.transformOrigin,initial=content.style.transform;
  content.style.transformOrigin='0 0';view.classList.add('g14-frame');
  function measure(){
   const v=view.getBoundingClientRect(),r=content.getBoundingClientRect();
   return {w:r.width/z,h:r.height/z,left:r.left-v.left-view.clientLeft-x,top:r.top-v.top-view.clientTop-y}
  }
  function render(g,n,dx,dy){
   if(!g.w||!g.h)return;
   const spanX=g.w*n-view.clientWidth,spanY=g.h*n-view.clientHeight;
   x=spanX>0?clamp(dx,-spanX-g.left,-g.left):-spanX/2-g.left;
   y=spanY>0?clamp(dy,-spanY-g.top,-g.top):-spanY/2-g.top;
   if(Math.abs(x)<.02)x=0;if(Math.abs(y)<.02)y=0;
   z=n;
   content.style.transform='translate('+x+'px,'+y+'px) scale('+n+')';
   view.classList.toggle('g14-enlarged',z>1.001);
   view.dataset.zoom=String(+z.toFixed(3));onChange?.(z)
  }
  function move(from,to,k){
   if(k<1&&z===1&&from===to)return false;
   const g=measure(),n=z*k<1.00001?1:clamp(z*k,1,max);
   render(g,n,(from.x-g.left)*(1-n/z)+x*n/z+to.x-from.x,(from.y-g.top)*(1-n/z)+y*n/z+to.y-from.y);
   return z>1||g.h>view.clientHeight+1||k!==1
  }
  function zoomBy(k){
   if(!Number.isFinite(k)||k<=0)return;
   const c={x:view.clientWidth/2,y:view.clientHeight/2};move(c,c,k)
  }
  function reset(){render(measure(),1,0,0)}
  function focus(target){
   if(!target||!view.contains(target))return;
   const v=view.getBoundingClientRect(),t=target.getBoundingClientRect();
   render(measure(),z,x+v.left+v.width/2-t.left-t.width/2,y+v.top+v.height/2-t.top-t.height/2)
  }
  const reveal=e=>{
   if(!e.target.matches(':focus-visible'))return;
   const v=view.getBoundingClientRect(),t=e.target.getBoundingClientRect();
   if(t.left<v.left||t.right>v.right||t.top<v.top||t.bottom>v.bottom)focus(e.target)
  };
  view.addEventListener('focusin',reveal);
  const off=bind(view,{move});
  const obs=new ResizeObserver(()=>render(measure(),z,x,y));
  obs.observe(view);obs.observe(content);reset();
  return {reset,focus,zoomBy,get scale(){return z},dispose(){
   off();obs.disconnect();view.removeEventListener('focusin',reveal);
   view.classList.remove('g14-frame','g14-enlarged');delete view.dataset.zoom;
   content.style.transform=initial;content.style.transformOrigin=origin
  }}
 }
 const mounted=new WeakMap();
 function dialog(dlg){
  mounted.get(dlg)?.();
  const media=dlg.querySelector(':scope > img,:scope > .wideDiagram');
  if(!media)return;
  dlg.classList.add('g14-dialog');
  const box=document.createElement('div'),inner=document.createElement('div'),bar=document.createElement('div');
  box.className='g14-media';inner.className='g14-inner';bar.className='g14-bar';
  media.before(bar,box);box.append(inner);inner.append(media);
  bar.innerHTML='<button type="button" aria-label="缩小大图">−</button><output>100%</output><button type="button" aria-label="放大大图">+</button><button type="button">还原</button><span><i class="gHintTouch">双指缩放</i><i class="gHintMouse">滚轮缩放</i>，拖动平移</span>';
  const [minus,plus,reset]=bar.querySelectorAll('button'),label=bar.querySelector('output');
  const controls=frame(box,inner,{max:8,onChange(z){
   minus.disabled=reset.disabled=z<=1;plus.disabled=z>=8;label.textContent=Math.round(z*100)+'%'
  }});
  minus.onclick=()=>controls.zoomBy(1/1.45);plus.onclick=()=>controls.zoomBy(1.45);reset.onclick=controls.reset;
  function keys(e){
   if(e.ctrlKey||e.altKey||e.metaKey||!['0','-','+','='].includes(e.key))return;
   e.preventDefault();if(e.key==='0')controls.reset();else controls.zoomBy(e.key==='-'?1/1.45:1.45)
  }
  function cleanup(){
   controls.dispose();mounted.delete(dlg);dlg.classList.remove('g14-dialog');
   dlg.removeEventListener('close',close);dlg.removeEventListener('keydown',keys)
  }
  function close(){if(!dlg.open)cleanup()}
  mounted.set(dlg,cleanup);dlg.addEventListener('close',close);dlg.addEventListener('keydown',keys);
  return controls
 }
 return {bind,frame,dialog}
})();
