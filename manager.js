// Administration is one of the workspace views. The older admin URL remains a valid bookmark.
const Manager=(()=>{
 let category='all',find='',limit=12,scope=''
 function changePassword(){
  modal('修改管理密码','<p class="muted">修改后，其他设备需要重新登录。</p><input hidden name="username" autocomplete="username" value="admin">'+
   '<label>当前密码<input name="password" type="password" maxlength="160" required autocomplete="current-password"></label>'+
   '<label>新密码<input name="next" type="password" minlength="14" maxlength="128" placeholder="至少 14 位" required autocomplete="new-password"></label>'+
   '<label>再次输入新密码<input name="repeat" type="password" required autocomplete="new-password"></label>',async data=>{
    if(data.next!==data.repeat)throw Error('两次输入的新密码不一致。')
    await XS.request('password',{password:data.password,next:data.next});XS.announce();inlineNotice('密码已修改')
   },'确认修改')
 }
 const entries=()=>Portfolio.daily()?[
  ...XS.session.lib.videoArchive.map((v,i)=>({...v,i,kind:'video'})),
  ...XS.session.lib.dailyArtwork.map((v,i)=>({...v,i,kind:'image'}))
 ]:[]
 const privateRows=()=>B.jobs.map((j,i)=>({...j,i,kind:'mine',file:j.files?.[0]})).filter(j=>j.file)
 function screen(){
  const admin=XS.session.admin,main=Portfolio.daily(),next=Portfolio.scopeKey()+':'+admin
  if(scope!==next){scope=next;find='';limit=12;category=main?'all':'mine'}
  const cards=[['品牌与项目',15,'layout-grid'],['推广物料',16,'images'],['内容审核',3,'clipboard-check'],['流量增长',14,'chart-no-axes-combined'],['积分流水',7,'coins']]
  return '<div class="mgPanel"><div class="pfTop"><div><h1>管理后台</h1><small>'+esc(Portfolio.fullname())+'　/　'+(admin?'管理员 · 云端保存':'访客 · 本机工作区')+'</small></div><div class="pfActions">'+
    (admin?btn('修改密码','Manager.changePassword()','key-round','outline')+btn('退出登录','XS.leave()','log-out','outline'):btn('管理员登录','loginInline()','lock-keyhole','primary'))+'</div></div>'+
    '<div class="mgTools">'+cards.map(([t,n,s])=>btn(t,'go('+n+')',s)).join('')+'</div>'+Schedules.panel(true)+AutoLogo.card()+
    (main?'<div class="inlineDaily"><div id="daily">正在读取发布状态…</div></div>':'')+
    '<div class="box mgCatalog" id="mgCatalog"><div class="pfTop"><h2>成品管理</h2><input type="search" placeholder="搜索作品、配文或标签" aria-label="搜索作品" value="'+esc(find)+'" oninput="Manager.search(this.value)"></div><div class="pfActions" id="mgTabs"></div><div id="mgList"></div><button id="mgMore" type="button" class="outline" onclick="Manager.more()">加载更多</button></div></div>'
 }
 function paint(){
  const rows=entries(),mine=privateRows(),admin=XS.session.admin
  const match=v=>category==='mine'?v.kind==='mine':category==='hidden'?v.hidden:category==='all'||category===v.kind
  const opts=[...(Portfolio.daily()?[['all','全部作品'],['video','创意短片'],['image','每日一图'],...(admin?[['hidden','已隐藏']]:[])]:[]),['mine','我的成品']]
  $('#mgTabs').innerHTML=opts.map(([id,label])=>btn(label+' · '+(id==='mine'?mine.length:rows.filter(x=>id==='all'||(id==='hidden'?x.hidden:x.kind===id)).length),"Manager.select('"+id+"')",'',category===id?'primary':'')).join('')
  const filtered=(category==='mine'?mine:rows).filter(v=>match(v)&&[v.title,v.caption,v.text,v.day].join(' ').toLowerCase().includes(find.trim().toLowerCase()))
  $('#mgList').innerHTML=filtered.slice(0,limit).map(v=>{
   const work=v.kind==='mine',photo=v.thumb||v.file
   const cover=work?icon(v.file.type==='video/mp4'?'film':'image'):'<img loading="lazy" alt="" src="'+XS.asset(photo.id)+'">'
   return '<article><div class="mgCover">'+cover+'</div><div class="pfTitle"><strong>'+esc(v.title)+'</strong><small>'+esc(work?v.time:v.day+'　·　'+(v.kind==='image'?'每日一图':'创意短片'))+'</small></div><small>'+esc(work?states[v.s]:v.hidden?'已隐藏':'展示中')+'</small>'+btn(work?'查看稿件':admin?'编辑':'查看',work?'edit('+v.i+')':"Manager.detail('"+v.kind+"',"+v.i+")",work||!admin?'eye':'pencil-line','outline')+'</article>'
  }).join('')||'<p class="muted">暂无符合条件的成品。</p>'
  $('#mgMore').hidden=filtered.length<=limit
  lucide.createIcons()
 }
 function detail(kind,i){
  if(kind==='image')return dayDetail(i,XS.session.admin)
  const v=XS.session.lib.videoArchive[i],preview='<video class="mgFilm" playsinline controls preload="metadata" src="'+XS.asset(v.file.id)+'"></video>'
  if(!XS.session.admin)return modal('创意短片',preview+'<h3>'+esc(v.title)+'</h3><p class="pre">'+esc(v.caption)+'</p>')
  modal('编辑短片',preview+field('title','标题',v.title,'text',true)+field('caption','发布文案及 #话题标签',v.caption,'area',true)+
  '<label><input name="visible" type="checkbox" '+(v.hidden?'':'checked')+'> 在成品库公开展示</label><p class="muted">保存只更新本站的公开作品。社交平台原帖保持不变。</p>',async d=>{
   XS.session.lib=await XS.request('catalog',{rev:XS.session.lib.rev,id:v.file.id,title:d.title,caption:d.caption,hidden:!d.visible})
   inlineNotice('成品已保存')
  },'保存到成品库')
 }
 function mount(){
  paint();Schedules.mount()
  if(!Portfolio.daily())return
  dailyView=createDaily($('#daily'),{dialog:dlg,initial:recentDay,select:day=>recentDay=day,
   modal:(title,body,submit,fn)=>modal(title,body,fn,submit),browse:()=>{select('image');$('#mgCatalog').scrollIntoView({block:'start'})},
   note:inlineNotice,refresh:()=>lucide.createIcons(),signIn:loginInline,items:()=>XS.session.lib.dailyArtwork,fill:paint,
   edit:v=>dayDetail(XS.session.lib.dailyArtwork.indexOf(v),true)})
  dailyView.start()
 }
 function select(k){category=k;limit=12;paint()}
 return {screen,mount,select,changePassword,detail,search(value){find=value;limit=12;paint()},more(){limit+=12;paint()}}
})()
