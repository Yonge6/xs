const VideoProgress=(()=>{
 const T=TimePlan
 const reason={network:'网络中断',capacity:'服务繁忙',quality:'画面或旁白需核对',generation:'Gemini 未返回成片',quota:'等待生成额度',logo:'标识需核对',check:'文件校验或上传未完成'}
 const steps={generating:['生成中','等待生成'],checking:['质检中','等待质检'],failed:['生成失败','未同步'],quota:['额度不足','未同步'],review:['质检受阻','未同步'],syncing:['已生成','同步中'],syncFailed:['已生成','同步失败'],synced:['已生成','已同步']}
 const clock=t=>T.clock(t).slice(5)
 const admin=()=>XS.session.admin
 const button=(name,action,i,c='bare')=>btn(name,'VideoProgress.'+action,i,c)
 const showTime=d=>!d?'读取计划中…':d.unavailable?'时刻暂不可用':d.paused||d.enabled===false?'已暂停':!d.next?'等待排期':d.next<Date.now()?'等待执行回执':clock(d.next)
 async function fetchLog(){
  if(!XS.session.online)return {unavailable:true,rows:[]}
  try{return await XS.request('film-progress')}catch{return {unavailable:true,rows:[]}}
 }
 const info=r=>r.retry?(r.retry==='sync'?'等待本机重新上传':'下一轮优先处理'):reason[r.reason]||''
 function actions(r){
  if(r.canRetry&&admin())return button(r.canRetry==='sync'?'重试同步':'重试生成',"retry('"+r.key+"',"+r.updated+",'"+r.canRetry+"')",'rotate-ccw','outline')
  if(r.file&&!r.hidden&&r.stage==='synced')return button('看成片',"watch('"+r.file+"')",'play')
  return r.hidden?'<small>已隐藏</small>':''
 }
 const tag=(s,w)=>'<span class="vpTag '+(w?'bad':s.startsWith('已')?'ok':'')+'">'+s+'</span>'
 function badges(r){
  const [g,s]=steps[r.stage]||['待确认','待确认']
  return '<div class="vpTags">'+tag(r.retry==='generate'?'待重试生成':g,!r.retry&&['failed','quota','review'].includes(r.stage))+tag(r.retry==='sync'?'待重试同步':s,!r.retry&&r.stage==='syncFailed')+'</div>'
 }
 function line(r){
  return '<div class="vpLine"><time>'+clock(r.at)+'</time><div class="vpName"><b>'+esc(r.title)+'</b><small>'+esc(info(r)||(r.stage==='synced'?'同步于 '+clock(r.updated):'更新于 '+clock(r.updated)))+'</small></div>'+badges(r)+'<div>'+actions(r)+'</div></div>'
 }
 function panel(){return '<div class="vpPanel" id="vpDaily" aria-label="短片生成与同步"></div>'}
 let version=0
 async function pull(){
  const el=$('#vpDaily'),n=++version
  if(!el)return
  const d=await fetchLog()
  if(!el.isConnected||n!==version)return
  const target=$('#vpWhen')
  if(target)target.textContent=showTime(d)
  const expanded=el.querySelector('details')?.open
  const rows=d.rows||[]
  el.innerHTML='<div class="spRow"><strong>短片生成与同步</strong>'+button('刷新状态','pull()','refresh-cw')+'</div>'+
    (rows.slice(0,3).map(line).join('')||(d.unavailable?'暂未读取到在线记录。':'暂无短片记录。'))+
    (rows.length>3?'<details '+(expanded?'open':'')+'><summary>更早的记录 · '+(rows.length-3)+'</summary>'+rows.slice(3).map(line).join('')+'</details>':'')+
    '<div class="vpFoot">'+(admin()?'同步到成品库后，社媒发布仍需单独审核。':'仅显示已公开的短片。登录管理后台可查看失败原因并重试。'+btn('管理员登录','loginInline()','lock-keyhole','bare'))+'</div>'
  lucide.createIcons({root:el})
 }
 async function watch(file){
  if(!Portfolio.daily())await Portfolio.enter(0,-1,13)
  if(Portfolio.daily())Shelf.reveal(file,'video')
 }
 async function retry(key,updated,kind){
  if(!admin())return loginInline()
  if(!confirm(kind==='sync'?'仅重新上传已验收的成片。本机工作台在线时约一分钟内检查请求，不重新生成。':'下一轮 Gemini 制作优先重试这个选题，可能消耗一次现有额度。确认排队？'))return
  try{await XS.request('film-retry',{key,updated});inlineNotice('已加入重试队列')}catch(e){inlineNotice(e.message)}
  if(page===18)await Ops.update();else await pull()
 }
 function events(d,from,to,w,push){
  for(const r of d?.rows||[])push({w,kind:'video',time:r.at,name:r.title,record:r,state:r.retry?'queued':r.stage==='synced'?'done':r.canRetry?'blocked':'working'})
  if(!d?.next||d.next<Date.now()||!d.enabled)return
  for(let t=d.next;t<to;t+=5*3600000){
   if(t>=from)push({w,kind:'video',time:t,name:'一休创意短片',state:'forecast',note:t===d.next?'下次生成 · Gemini':'预计生成 · Gemini'})
  }
 }
 return {fetchLog,pull,panel,actions,events,showTime,badges,info,watch,retry}
})()
