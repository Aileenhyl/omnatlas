'use strict';
// 原收藏仍以 omn1.fav 保存，文件夹只记录成员关系。
const shelf141=(()=>{
 const key='folders',box=document.querySelector('#folderBox');
 const folder=(size=18,open=false)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65" fill="none" aria-hidden="true"><path d="M3 17V6a2 2 0 0 1 2-2h5l2.5 3H19a2 2 0 0 1 2 2v1"/><path d="${open?'M3 17l2-6h17l-2.5 8H4z':'M3 17v-7h18v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z'}"/></svg>`;
 const tabUrl=id=>id?link('saved',{folder:id}):'#saved';
 let folders=[];
 const groupsFor=id=>folders.filter(f=>f.items.includes(id));
 const byId=id=>folders.find(f=>f.id===id);
 function readFolders(){
  const raw=kv(key,[]),members=new Set(fav),known=new Set();
  folders=[];
  if(!Array.isArray(raw))return;
  for(const f of raw){
   if(!f||typeof f.name!=='string'||!f.name.trim()||!Array.isArray(f.items)||typeof f.id!=='string'||!/^f[a-z0-9]+$/.test(f.id)||known.has(f.id))continue;
   known.add(f.id);folders.push({id:f.id,name:f.name,items:[...new Set(f.items.filter(i=>members.has(i)))]})
  }
 }
 function init(){
  readFolders();
  box.addEventListener('click',e=>{if(e.target===box)box.close()});
  box.addEventListener('close',()=>{if(!box.open)box.replaceChildren()});
  window.addEventListener('storage',e=>{
   if(e.key!==null&&!['omn1.fav','omn1.'+key].includes(e.key))return;
   fav=readList('fav');readFolders();
   if(box.open){box.close();tip('其他页面已更新收藏，请重新选择')}
   if(route==='saved')render();syncActions()
  });
 }
 function commit({members=false,structure=false,message,jump,manage}={}){
  if(box.open)box.close();
  const okFav=!members||save('fav',fav);
  const okFolders=!structure||save(key,folders);
  if(jump&&jump!==location.hash)setLocation(jump);
  else if(route==='saved')render();
  syncActions();
  if(okFav&&okFolders&&message)tip(message,manage)
 }
 function forget(id){
  const inFolders=groupsFor(id);
  fav=fav.filter(i=>i!==id);
  for(const f of inFolders)f.items=f.items.filter(i=>i!==id);
  commit({members:true,structure:!!inFolders.length,message:'已取消收藏'})
 }
 function toggle(id){
  const r=ids.get(id);if(!r)return;
  if(!fav.includes(id)){
   fav.unshift(id);
   commit({members:true,message:'已收藏「'+r.n+'」',manage:id});return
  }
  const n=groupsFor(id).length;
  if(!n){forget(id);return}
  modal('取消收藏',`<p>「${esc(r.n)}」也会从所在的 ${n} 个收藏夹中移除。只想调整归类，可以选择“整理收藏夹”。</p><button type="button" id="adjustFolders">${folder()}整理收藏夹</button>`,'取消收藏',()=>forget(id),true);
  $('#adjustFolders').onclick=()=>assign(id)
 }
 function modal(title,html,saveLabel,submit,destructive=false){
  clearTimeout(noticeTimer);$('#notice').className='';$('#notice').replaceChildren();
  box.innerHTML=`<form class="folderForm" autocomplete="off"><div class="sfHead"><h2 id="folderTitle">${title}</h2><button type="button" class="sfClose" aria-label="关闭">${I('close',19)}</button></div><div class="sfContent">${html}</div>
  <div class="sfError" role="alert" hidden></div><div class="sfActions"><button type="button" class="sfClose linebtn">取消</button><button class="primary ${destructive?'sfDanger':''}" type="submit">${saveLabel}</button></div></form>`;
  $$('.sfClose').forEach(b=>b.onclick=()=>box.close());
  const form=box.querySelector('form'),warn=$('.sfError');
  form.oninput=()=>{warn.hidden=true};
  form.onsubmit=e=>{
   e.preventDefault();const error=submit();
   if(error){warn.textContent=error;warn.hidden=false;$('#folderName')?.focus()}
  };
  if(!box.open)box.showModal();
  const el=box.querySelector('[data-first]')||box.querySelector('button');
  el.focus({preventScroll:true});if(el.type==='text')el.select()
 }
 function field(current='',add=false){
  return `<label class="sfField" for="folderName">${add?'新建收藏夹（选填）':'收藏夹名称'}</label><input id="folderName" type="text" maxlength="40" placeholder="例如 猫科动物、深空观测" value="${esc(current)}" ${add?'':'data-first'}>`
 }
 const canon=name=>name.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
 function check(name,except){
  if(!canon(name))return '请填写收藏夹名称';
  if(['全部收藏','未分类'].includes(canon(name))||folders.some(f=>f!==except&&canon(f.name)===canon(name)))return '该名称已使用，请换一个名字。'
 }
 function make(name,items=[]){
  const f={id:'f'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),name,items};
  folders.unshift(f);return f
 }
 function edit(f){
  modal(f?'重命名收藏夹':'新建收藏夹',field(f?.name),f?'保存':'创建',()=>{
   const name=$('#folderName').value.trim(),error=check(name,f);if(error)return error;
   if(f){f.name=name;commit({structure:true,message:'已修改名称'})}
   else{const target=make(name);commit({structure:true,jump:tabUrl(target.id),message:'已创建收藏夹'})}
  })
 }
 function drop(f){
  modal('删除收藏夹',`<p>确定删除「${esc(f.name)}」吗？其中的 ${num(f.items.length)} 条图鉴会保留在“全部收藏”中，其他收藏夹不受影响。</p>`,'删除收藏夹',()=>{
   folders=folders.filter(g=>g!==f);commit({structure:true,jump:'#saved',message:'已删除收藏夹，图鉴仍在收藏中'})
  },true)
 }
 function assign(id){
  const r=ids.get(id);if(!r)return;
  const has=fav.includes(id);
  modal(has?'整理收藏夹':'加入收藏夹',`<div class="sfObject">${smallIcon(r)}<div><b>${esc(r.n)}</b><small>${esc(sub(r))}</small></div></div>
   <p>可选多个收藏夹。不勾选时归入“未分类”。</p>
   ${folders.length?`<div class="sfOptions">${folders.map(f=>`<label><input type="checkbox" name="membership" value="${f.id}" ${f.items.includes(id)?'checked':''}>${folder()}<span>${esc(f.name)}</span><small>${num(f.items.length)}</small></label>`).join('')}</div>`:''}
   ${field('',true)}`,has?'保存':'收藏',()=>{
   const chosen=new Set($$('#folderBox [name=membership]:checked').map(el=>el.value));
   const name=$('#folderName').value.trim();
   if(name){const err=check(name);if(err)return err;chosen.add(make(name).id)}
   if(!has)fav.unshift(id);
   for(const f of folders){
    if(chosen.has(f.id)&&!f.items.includes(id))f.items.unshift(id);
    if(!chosen.has(f.id))f.items=f.items.filter(i=>i!==id)
   }
   commit({members:!has,structure:true,message:chosen.size?'已加入 '+chosen.size+' 个收藏夹':'已归入未分类'})
  });
  if(!folders.length)$('#folderName').focus()
 }
 function addItems(f){
  const existing=new Set(f.items),marked=new Set(),pool=fav.filter(id=>!existing.has(id)).map(id=>ids.get(id));
  modal('添加到「'+esc(f.name)+'」',`<div class="sfChoices"><button type="button" aria-pressed="true">从收藏中选择</button><button type="button" aria-pressed="false">搜索全馆</button></div>
   <input type="search" id="sfSearch" aria-label="查找条目" placeholder="中文名、学名或编号" maxlength="90" data-first>
   <div id="sfHits" class="sfOptions"></div><p id="sfCount" role="status"></p>`,'添加',()=>{
   if(!marked.size)return '请先选择条目。';
   const added=[...marked],newFav=added.filter(id=>!fav.includes(id));
   fav=[...newFav,...fav];f.items=[...added,...f.items];
   commit({members:!!newFav.length,structure:true,message:'已添加 '+num(added.length)+' 条图鉴',jump:tabUrl(f.id)})
  });
  const input=$('#sfSearch'),hits=$('#sfHits'),count=$('#sfCount'),tabs=$$('.sfChoices button');
  let global=!pool.length,limit=48,results=[];
  function status(){
   count.textContent='已选 '+num(marked.size)+' 条'+(global?' · 新条目会同时加入全部收藏':'');
   box.querySelector('[type=submit]').disabled=!marked.size
  }
  function show(more=false){
   const offset=more?limit:0;if(more)limit+=48;else{limit=48;hits.replaceChildren();hits.scrollTop=0}
   $('#sfMore')?.remove();
   if(!results.length){hits.innerHTML='<p>'+(global?'没有更多匹配条目':'暂无可添加的收藏，试试搜索全馆。')+'</p>';return}
   hits.insertAdjacentHTML('beforeend',results.slice(offset,limit).map(r=>`<label><input type="checkbox" value="${r.id}" ${marked.has(r.id)?'checked':''}>${smallIcon(r)}<span>${esc(r.n)}<small>${esc(sub(r))}</small></span></label>`).join('')+(results.length>limit?'<button id="sfMore" type="button">显示更多</button>':''));
   if($('#sfMore'))$('#sfMore').onclick=()=>show(true)
  }
  function refresh(){
   const q=input.value.trim();
   results=global?find(q).filter(r=>!existing.has(r.id)):find(q,pool);
   tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(!!i===global)));
   show();status()
  }
  hits.onchange=e=>{const id=e.target.value;if(e.target.checked)marked.add(id);else marked.delete(id);status()};
  input.oninput=refresh;input.onkeydown=e=>{if(e.key==='Enter')e.preventDefault()};
  tabs.forEach((b,i)=>b.onclick=()=>{global=!!i;input.value='';refresh();input.focus()});refresh()
 }
 function action(r){
  return `<button class="linebtn folderAction" data-file-to="${r.id}">${folder()}<span>${fav.includes(r.id)?'整理收藏夹':'加入收藏夹'}</span></button>`
 }
 function card(r){
  const files=groupsFor(r.id);
  return `<button class="shelfCard" data-file-to="${r.id}" aria-label="整理收藏夹 · ${esc(r.n)}" title="${esc(files.map(f=>f.name).join('、')||'未分类')}">${folder(15)}<span>${esc(files[0]?.name||'未分类')}</span>${files.length>1?`<small>+${files.length-1}</small>`:''}<em>整理</em></button>`
 }
 function sync(){
  $$('.folderAction').forEach(btn=>btn.querySelector('span').textContent=fav.includes(btn.dataset.fileTo)?'整理收藏夹':'加入收藏夹')
 }
 function render(){
  const log=state.tab==='hist',current=log?null:byId(state.folder),loose=!log&&state.folder==='loose';
  const filed=new Set(folders.flatMap(f=>f.items)),unfiled=fav.filter(id=>!filed.has(id));
  const list=log?hist:loose?unfiled:current?current.items:fav;
  const rows=list.map(id=>ids.get(id)).filter(r=>r&&(!halls[+state.h]||r.h===+state.h));
  const title=log?'浏览足迹':loose?'未分类':current?.name||'全部收藏';
  document.title=title+' · 我的收藏 · 万象志';
  const links=[{name:'全部收藏',items:fav},{id:'loose',name:'未分类',items:unfiled},...folders];
  const side=`<div class="shelfSide"><div class="shelfList" role="navigation" aria-label="收藏夹">${links.map((f,i)=>{
   const active=(current?.id||(loose?'loose':undefined))===f.id;
   return `<a href="${tabUrl(f.id)}" ${active?'aria-current="page"':''} title="${esc(f.name)}">${i===0?I('save',17):folder(18,active)}<span>${esc(f.name)}</span><small>${num(f.items.length)}</small></a>`
  }).join('')}</div></div>`;
  const tools=`<div class="shelfTools"><div class="shelfLabel"><h2>${esc(title)}</h2>
    ${current?`<button id="sfRename" aria-label="重命名收藏夹">重命名</button><button id="sfDelete" aria-label="删除收藏夹">删除</button>`:''}
    ${log&&hist.length?'<button id="clearHist" class="clear">清空足迹</button>':''}
   </div><div class="controls">${current?`<button id="sfAdd">${I('plus',15)}添加条目</button>`:''}${sel('h',[['','全部分馆'],...halls.map((n,h)=>[h,n])],state.h,'分馆')}${layout()}</div></div>`;
  const blank=rows.length?'':list.length?empty('这个分馆还没有记录','切换到其他分馆，或查看全部条目。',routeLink({h:null}),'查看全部分馆'):
   current?`<div class="empty">${folder(42,true)}<h3>收藏夹还是空的</h3><p>从已有收藏中选择，或搜索全馆添加条目。</p><button class="linebtn" id="sfEmpty">${I('plus',17)}添加条目</button></div>`:
   loose&&fav.length?empty('所有收藏都已归类','新收藏的图鉴会先放在这里。','#saved','查看全部收藏'):
   empty(log?'还没有浏览足迹':'还没有收藏',log?'打开图鉴后，最近浏览的条目会出现在这里。':'点击图鉴上的书签即可收藏，随后可以选择收藏夹。');
  app.innerHTML=`<div class="wrap page shelfPage">${heading('我的图鉴')}
   <div class="pagehead"><div><h1>我的图鉴</h1><p>收藏夹和最近 100 条浏览足迹保存在当前浏览器中。</p></div>${log?'':`<button class="linebtn" id="sfCreate">${I('plus',17)}新建收藏夹</button>`}</div>
   <div class="tabs"><a href="#saved" class="${!log?'active':''}">我的收藏 · ${num(fav.length)}</a><a href="#saved?tab=hist" class="${log?'active':''}">浏览足迹 · ${num(hist.length)}</a></div>
   <div class="shelfLayout ${log?'sfHistory':''}">${log?'':side}<section class="shelfMain">${tools}${rows.length?pages(rows):blank}</section></div></div>`;
  if(!log){
   $('#sfCreate').onclick=()=>edit(null);
   const active=$('.shelfList [aria-current]'),bar=$('.shelfList');
   if(active)bar.scrollLeft=active.offsetLeft-(bar.clientWidth-active.offsetWidth)/2;
   if(current){
    $('#sfRename').onclick=()=>edit(current);$('#sfDelete').onclick=()=>drop(current);
    $('#sfAdd').onclick=()=>addItems(current);
    if($('#sfEmpty'))$('#sfEmpty').onclick=()=>addItems(current)
   }
  }
 }
 return {init,render,action,card,sync,toggle,assign}
})();
