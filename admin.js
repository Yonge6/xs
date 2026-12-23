const $=s=>document.querySelector(s);
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const icon=s=>'<i data-lucide="'+s+'"></i>';
const dialog=$('dialog');
let records=[],pageSize=12,filter=0,timer;
const filters=['全部作品','创意短片','每日一图','已隐藏'];
const refresh=()=>lucide.createIcons();
const note=msg=>{
  $('#toast').textContent=msg;
  clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2200);
};
function modal(title,body,submit,save){
 dialog.innerHTML='<div class="line"><h2 id="modalTitle">'+title+'</h2><button type="button" class="close" aria-label="关闭">'+icon('x')+'</button></div><form>'+body+'<div class="error" role="alert"></div><button class="primary">'+submit+'</button></form>';
 dialog.querySelector('.close').onclick=()=>dialog.close();
 dialog.querySelector('form').onsubmit=async e=>{
   e.preventDefault();
   const button=dialog.querySelector('.primary');
   if(button.disabled)return;
   button.disabled=true;
   const values=Object.fromEntries(new FormData(e.currentTarget));
   try{await save(values);dialog.close()}
   catch(error){dialog.querySelector('.error').textContent=error.message}
   finally{button.disabled=false}
 };
 refresh();
 dialog.showModal();
 dialog.querySelector('input')?.focus();
}
dialog.addEventListener('close',()=>{dialog.innerHTML=''});
function signIn(change=false){
 if(!XS.session.online){location.href='https://xs.wonderelian.com/admin.html#login';return}
 modal(change?'修改管理密码':'管理员登录',
  '<p>'+(change?'密码更新后，其他设备将退出登录。':'登录后可编辑公开作品，访问独立的云端工作区。')+'</p>'+
  '<input hidden name="username" autocomplete="username" value="admin">'+
  '<label>管理密码<input type="password" name="password" autocomplete="current-password" maxlength="160" required></label>'+
  (change?'<label>新密码<input type="password" name="next" autocomplete="new-password" placeholder="至少 14 位" minlength="14" maxlength="128" required></label><label>再次输入新密码<input type="password" name="repeat" autocomplete="new-password" required></label>':''),
  change?'确认修改':'登录管理后台',async data=>{
    if(change&&data.next!==data.repeat)throw Error('两次输入的新密码不一致。');
    await XS.request(change?'password':'login',{password:data.password,next:data.next});
    XS.announce();
    history.replaceState(null,'',location.hash==='#daily'?'admin.html#daily':'admin.html');location.reload();
  });
 dialog.querySelector('[name=password]').focus();
}
function fill(){
 const {admin,lib}=XS.session;
 const films=lib.videoArchive.map(v=>({...v,kind:1})),art=lib.dailyArtwork.map(v=>({...v,kind:2}));
 records=[...films,...art];
 const hidden=records.filter(v=>v.hidden).length;
 $('#stats').innerHTML=[
  ['gallery-horizontal-end','公开作品',records.length-hidden,'#catalog'],
  ['clapperboard','创意短片',films.filter(v=>!v.hidden).length,'#catalog'],
  ['images','每日一图',art.filter(v=>!v.hidden).length,'#catalog'],
  ...(admin?[[ 'eye-off','已隐藏',hidden,'#hidden']]:[])
 ].map(([symbol,name,n,href])=>'<a href="'+href+'"><span>'+icon(symbol)+name+'</span><b>'+n+'</b>'+icon('arrow-up-right')+'</a>').join('');
 for(const [i,el] of [...document.querySelectorAll('#stats a[href="#catalog"]')].entries())el.onclick=()=>{filter=i;$('#keyword').value='';paint()}
 const switchHidden=$('a[href="#hidden"]');
 if(switchHidden)switchHidden.onclick=e=>{e.preventDefault();filter=3;paint();$('#catalog').scrollIntoView({behavior:'smooth'})};
 $('#catalog').hidden=false;
 paint();
}
function paint(){
 const admin=XS.session.admin;
 $('#tabs').innerHTML=filters.slice(0,admin?4:3).map((name,i)=>'<button data-tab="'+i+'" aria-pressed="'+(filter===i)+'">'+name+'</button>').join('');
 const query=$('#keyword').value.trim().toLowerCase();
 const rows=records.map((v,i)=>({...v,i})).filter(v=>(!filter||v.kind===filter||filter===3&&v.hidden)&&[v.caption,v.title,v.day].join(' ').toLowerCase().includes(query));
 $('#count').textContent=rows.length+' 件';
 $('#list').innerHTML=rows.slice(0,pageSize).map(v=>`<article>
 <img src="${XS.asset((v.thumb||v.file).id)}" loading="lazy" alt="">
 <div class="text"><strong>${esc(v.title)}</strong><small>${filters[v.kind]}　·　${esc(v.day)}${v.transcript?'<span class="subtitle">　·　双语字幕</span>':''}</small></div>
 <span class="status ${v.hidden?'off':''}">${v.hidden?'已隐藏':'展示中'}</span>
 <button class="link" data-item="${v.i}">${icon(admin?'pencil-line':'eye')}${admin?'编辑':'查看'}</button></article>`).join('')||'<p class="empty">没有符合条件的作品</p>';
 $('#more').hidden=rows.length<=pageSize;
 refresh();
}
function edit(v){
 const url=XS.asset(v.file.id);
 const preview=v.kind===1?'<video src="'+url+'" controls playsinline preload="none" poster="'+XS.asset(v.thumb.id)+'"></video>':'<img src="'+url+'" alt="">';
 const tags=(v.caption.match(/#[\p{L}\p{N}_]+/gu)||[]).join(' ');
 if(!XS.session.admin){
  modal('作品详情',preview+'<h3>'+esc(v.title)+'</h3><p class="copy">'+esc(v.caption)+'</p>','关闭',async()=>{});
  return;
 }
 modal('编辑作品',preview+
  '<label>标题<input name="title" value="'+esc(v.title)+'" maxlength="140" required></label>'+
  '<label>发布文案<textarea rows="5" name="caption" maxlength="7500" required>'+esc(v.caption.replace(/#[\p{L}\p{N}_]+/gu,'').trim())+'</textarea></label>'+
  '<label>话题标签<input name="tags" value="'+esc(tags)+'" maxlength="480" placeholder="#一休冥想 #睡前" required></label>'+
  '<label class="toggle"><input type="checkbox" name="visible" '+(v.hidden?'':'checked')+'>在公开成品库展示</label>'+
  '<p>保存立即生效。隐藏仅从本站列表移除，已分享的原文件链接仍可访问。</p>','保存到成品库',async data=>{
    const parts=data.tags.trim().split(/[\s,，]+/u);
    if(!data.caption.trim()||!parts.every(t=>/^#[\p{L}\p{N}_]+$/u.test(t)))throw Error('请填写文案，标签以 # 开头，多个标签用空格分隔。');
    XS.session.lib=await XS.request('catalog',{rev:XS.session.lib.rev,id:v.file.id,title:data.title,caption:data.caption.trim()+'\n\n'+parts.join(' '),hidden:!data.visible});
    fill();flow.syncEdit();note('成品库已更新');
  });
}
$('#tabs').onclick=e=>{const tab=e.target.closest('[data-tab]');if(tab){filter=+tab.dataset.tab;pageSize=12;paint()}};
$('#keyword').oninput=()=>{pageSize=12;paint()};
$('#more').onclick=()=>{pageSize+=12;paint()};
$('#list').onclick=e=>{const item=e.target.closest('[data-item]');if(item)edit(records[+item.dataset.item])};
async function initAdmin(){
 const {admin,online}=await XS.open();
 $('#mode').textContent=admin?'管理员已登录 · 云端保存。编辑成品后会同步更新本站。':online?'访客只读 · 登录后可管理作品和云端工作区。':'静态预览 · 请前往正式站点登录。';
 $('#account').innerHTML=admin?'<button id="password">修改密码</button><button class="border" id="exit">退出登录</button>':'<button class="primary" id="login">'+icon('lock-keyhole')+(online?'管理员登录':'前往正式站')+'</button>';
 if(admin){$('#exit').onclick=XS.leave;$('#password').onclick=()=>signIn(true)}
 else $('#login').onclick=()=>signIn(false);
 $('#actions').innerHTML='<a class="border" href="./#14">'+icon('chart-no-axes-combined')+'流量增长</a><a class="border" href="./#5">'+icon('library-big')+'品牌资料</a><a class="border" href="./#3">'+icon('clipboard-check')+'内容审核</a><a class="border" href="./#7">'+icon('coins')+'积分流水</a>';
 const state=admin?(await XS.request('workspace')).state:XS.guest()
 const brand=state?.brands[state.active],proj=brand?.projects?.find(x=>x.uid===brand.currentProject&&!x.archived)
 const selected=proj||brand
 $('#actions').insertAdjacentHTML('afterbegin','<a class="border" href="./#15">'+icon('panels-top-left')+'品牌与项目</a><a class="border" href="./#16">'+icon('images')+'推广物料</a>')
 if(brand&&(state.active!==0||proj)){
   window.managedScope=brand.name+(proj?' / '+proj.name:'')
   $('#mode').textContent=window.managedScope+(admin?' · 管理员工作区':' · 本机体验')
   $('#daily').hidden=true
   $('#stats').innerHTML=[['品牌资料',brand.items.length,5],['推广物料',selected.materials?.length||0,16],['待审核',selected.jobs.filter(j=>j.s===1).length,3],['已登记发布',selected.jobs.filter(j=>j.result).length,11]].map(([t,n,k])=>'<a href="./#'+k+'"><span>'+t+'</span><b>'+n+'</b>'+icon('arrow-right')+'</a>').join('')
   $('#catalog').hidden=false
   $('#catalog').innerHTML='<h2>'+esc(window.managedScope)+' · 成品库</h2>'
   workspaceFiles(selected,true)
   refresh()
 }else{
   fill()
   workspaceFiles(selected,false)
   await flow.start()
 }
 if(location.hash==='#catalog')$('#catalog').scrollIntoView()

 if(online&&!admin&&location.hash==='#login')signIn(false);
}
const flow=createDaily($('#daily'),{dialog,modal,note,edit,signIn:()=>{location.hash='daily';signIn(false)},refresh,fill,items:()=>records});
initAdmin().catch(e=>{$('#mode').textContent=e.message});

function workspaceFiles(scope,standalone){
 const entries=(scope?.jobs||[]).flatMap(j=>(j.files||[]).filter(f=>/^[gp]-[a-f0-9-]{36}$/.test(f.id)).map(f=>({j,f})))
 if(!entries.length){
  if(standalone)$('#catalog').insertAdjacentHTML('beforeend','<p class="empty">当前项目尚无成品附件。</p>')
  return
 }
 const panel=document.createElement(standalone?'div':'details')
 panel.innerHTML=(standalone?'<p>仅当前工作区可见，点击预览或下载。</p>':'<summary>我的成品 · '+entries.length+' 份私有附件</summary>')+entries.map(({j,f},i)=>'<p><button class="border" data-proof="'+i+'">'+icon(f.type==='video/mp4'?'film':'image')+esc(j.title)+' · '+esc(['草稿','待审核','已通过','需修改'][j.s])+'</button></p>').join('')
 if(standalone)$('#catalog').append(panel);else $('#catalog .line').after(panel)
 panel.onclick=async e=>{
  const button=e.target.closest('[data-proof]');if(!button)return
  const {j,f}=entries[+button.dataset.proof]
  button.disabled=true
  try{
   let file
   if(f.id.startsWith('g-')&&!XS.session.admin){
    file=await new Promise((resolve,reject)=>{
     const req=indexedDB.open('xs-guest-assets-1',1)
     req.onupgradeneeded=()=>req.transaction.abort()
     req.onerror=()=>reject(Error('请在原浏览器中查看。'))
     req.onsuccess=()=>{
      const db=req.result,tx=db.transaction('files','readonly'),read=tx.objectStore('files').get(f.id)
      tx.oncomplete=()=>{db.close();resolve(read.result)}
      tx.onabort=()=>{db.close();reject(Error('未能读取本机文件。'))}
     }
    })
   }else if(XS.session.admin&&f.id.startsWith('p-')){
    const response=await fetch(XS.asset(f.id),{cache:'no-store'})
    if(response.ok)file=await response.blob()
   }
   if(!file)throw Error('无法读取附件，请检查当前工作区。')
   if(dialog.open)return
   const isImage=['image/png','image/jpeg','image/webp'].includes(f.type),video=f.type==='video/mp4'
   const url=URL.createObjectURL(new Blob([file],{type:video||isImage?f.type:'application/octet-stream'}))
   const preview=isImage?'<img src="'+url+'" alt="">':video?'<video controls playsinline src="'+url+'"></video>':''
   modal('我的成品',preview+'<h3>'+esc(j.title)+'</h3><p class="copy">'+esc(j.caption||j.text)+'</p><a class="border" download="'+esc(f.name)+'" href="'+url+'">'+icon('download')+'下载副本</a>','关闭',async()=>{})
   dialog.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true})
  }catch(e){note(e.message)}finally{button.disabled=false}
 }
 refresh()
}
