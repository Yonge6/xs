let dailyView, noticeTimeout, recentDay;
function stopInlineDaily(){
 Schedules.stop()
 dailyView?.dispose();
 dailyView=null;
}
function inlineNotice(message){
 const el=$('#toast');
 el.textContent=message;el.style.display='block';
 clearTimeout(noticeTimeout);noticeTimeout=setTimeout(()=>el.style.display='none',2100)
}
function loginInline(){
 if(!XS.session.online){inlineNotice("静态版只提供演示，登录请访问 xs.wonderelian.com。");return}
 modal("管理员登录",'<input hidden name="username" autocomplete="username" value="admin"><label>管理密码<input type="password" name="password" autocomplete="current-password" required></label><p class="muted">登录后切换至云端工作区，访客草稿保留在本机。</p>',async d=>{
   await XS.request('login',{password:d.password});XS.announce();
   await init();
 },"登录");
 dlg.querySelector('[name=password]').focus()
}
function dailyScreen(){
 return Schedules.panel()+AutoLogo.card()+(!Portfolio.daily()?'':'<div class="inlineDaily"><div id="daily">正在读取每日自动化…</div><div class="row"><h2>近期每日图</h2>'+btn('查看全部图片',"go(12,'image')",'arrow-up-right','outline')+'</div><div class="dayCards"></div></div>')
}
function renderDays(){
 const target=$('.dayCards');if(!target)return;
 const rows=XS.session.lib.dailyArtwork;
 target.innerHTML=rows.slice(0,6).map((v,i)=>'<button class="dayTile" onclick="dayDetail('+i+')"><img loading="lazy" src="'+XS.asset((v.thumb||v.file).id)+'" alt=""><strong>'+esc(v.title)+'</strong><small>'+esc(v.day)+(v.hidden?' · 已隐藏':'')+'</small></button>').join('')
}
function dayDetail(i,edit=false){
 const row=XS.session.lib.dailyArtwork[i];if(!row)return;
 const photo='<img class="dailyZoom" src="'+XS.asset(row.file.id)+'" alt="">';
 if(!edit){
  modal('每日一图 · '+esc(row.day),photo+'<h3>'+esc(row.title)+'</h3><p class="pre">'+esc(row.caption)+'</p><div class="flex"><a class="outline" download="'+esc(row.file.name)+'" href="'+XS.asset(row.file.id)+'">下载图片</a>'+btn('加 Logo','BrandExport.day('+i+')','stamp','outline')+btn('复制文案','copyDailyText('+i+')','copy')+btn('生成渠道链接','dlg.close();Growth.open(3);Growth.campaign('+i+')','link')+(XS.session.admin?btn('编辑成品','dayDetail('+i+',true)','pencil'):'')+'</div>');
  return
 }
 modal('编辑成品',photo+field('title','标题',row.title,'text',true)+field('caption','发布文案及 #话题标签',row.caption,'area',true)+
  '<label><input type="checkbox" name="visible" '+(row.hidden?'':'checked')+'> 在成品库公开展示</label><p class="muted">保存会立即更新本站，已发布的社媒原帖保持不变。</p>',async data=>{
    XS.session.lib=await XS.request('catalog',{rev:XS.session.lib.rev,id:row.file.id,title:data.title,caption:data.caption,hidden:!data.visible});
    inlineNotice('成品已保存');
  },'保存到成品库');
}
async function copyDailyText(i){
 try{await navigator.clipboard.writeText(XS.session.lib.dailyArtwork[i].caption);dlg.querySelector('button[onclick^="copyDailyText"]').textContent='已复制'}catch{inlineNotice('请选中文案复制')}
}
function startInlineDaily(){
 Schedules.mount();if(!Portfolio.daily())return
 dailyView=createDaily($('#daily'),{dialog:dlg,initial:recentDay,select:day=>recentDay=day,modal:(title,body,submit,fn)=>modal(title,body,fn,submit),browse:()=>$('.dayCards').scrollIntoView({block:'start'}),note:inlineNotice,refresh:()=>lucide.createIcons(),signIn:loginInline,
 items:()=>XS.session.lib.dailyArtwork,fill:renderDays,edit:v=>dayDetail(XS.session.lib.dailyArtwork.indexOf(v),true)});
 dailyView.start();renderDays();
}
