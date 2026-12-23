// One plan per medium and workspace. A project starts with no publication authority.
const Schedules=(()=>{
 const T=TimePlan, P=Portfolio
 const freq={daily:'每天',weekly:'每周指定日',gap:'每隔几天',hours:'每隔几小时'}
 const policy={archive:'仅存成品库',review:'审核通过后发布',auto:'自动发布'}
 const labels={recorded:'手动登记',queued:'待执行',working:'执行中',waiting:'待成品',planned:'等待发布',approval:'等待审核',published:'已核验发布',expired:'已过期',done:'已入库',blocked:'受阻',cancelled:'已取消',uncertain:'待人工核验'}
 const iconFor=k=>k==='image'?'images':'clapperboard'
 const get=k=>B.routines?.[k]||T.defaults(k,P.daily())
 const legacy=k=>get(k).mode==='legacy'
 const signed=()=>XS.session.admin
 const option=(v,label,sel)=>'<option value="'+esc(v)+'" '+(v===sel?'selected':'')+'>'+esc(label)+'</option>'
 const opts=(obj,sel)=>Object.entries(obj).map(([v,t])=>option(v,t,sel)).join('')
 const name=(t)=>T.platforms[t.platform]+' @'+t.account
 const brief=(k,p=get(k))=>p.mode==='legacy'?(k==='image'?'每天 08:30':'每 5 小时'):p.mode==='off'?'已关闭':T.summary(p)
 const accounts=(k,p=get(k))=>p.mode==='legacy'?k==='image'?'四平台 · 20:30 核验':'Gemini · 质检后同步成品库':p.mode==='off'?'未启用':p.publish==='archive'?policy.archive:p.targets.length+' 个账号 · '+policy[p.publish]
 const short=t=>T.clock(t).slice(5)
 let timer
 function stop(){clearInterval(timer)}
 function summary(){return T.media.map(k=>T.names[k]+' '+brief(k)+'，'+accounts(k)).join('。')}
 function home(){
  return '<button class="workflowRow" type="button" onclick="go(13)"><span class="dailyIcon">'+icon('calendar-clock')+'</span><div class="dailyTitle"><strong>每日自动化</strong><small>'+esc(P.fullname())+' · 北京时间</small></div><div class="dailyFlow">'+T.media.map(k=>'<span><b>'+T.names[k]+'</b> '+esc(brief(k,get(k)))+'</span>').join('')+'</div><div class="dailyCount"><span>查看计划'+icon('arrow-right')+'</span><small>仅当前工作区</small></div></button>'
 }
 function card(k){
  const p=get(k),mode=p.mode,on=mode==='on',old=mode==='legacy',image=k==='image'
  const upcoming=on?T.next(p,Date.now(),3):[]
  const target=on&&p.publish!=='archive'?p.targets:[]
  return '<article class="spCard"><div class="spRow"><span class="spIcon">'+icon(iconFor(k))+'</span><strong>'+T.names[k]+'计划</strong><small class="spPill '+(mode==='off'?'paused':'')+'">'+(old?'原有任务':on?signed()?'已启用':'本机预览':'已关闭')+'</small></div>'+
   '<div class="spMain">'+esc(mode==='off'?'暂未启用':brief(k,p))+'</div><div class="spMeta">'+esc(mode==='off'?'设置频率、时间与平台账号':accounts(k,p))+'</div>'+
   (target.length?'<ul class="spTargets">'+target.map(t=>'<li><span>'+esc(name(t))+'</span><small>'+esc(t.at||'就绪后')+'</small></li>').join('')+'</ul>':'')+
   '<div class="spNext">'+(on?'接下来　'+upcoming.map(t=>'<time>'+short(t)+'</time>').join(' '):old?image?'按现有一休日图流程执行':'下次生成　<time id="vpWhen">读取计划中…</time>':image?'可设置每天多个出图时间':'支持按小时循环和每周指定日')+'</div>'+
   '<div class="pfActions">'+btn((mode==='off'?'设置':'编辑')+T.names[k]+'计划',"Schedules.edit('"+k+"')",'sliders-horizontal','outline')+(mode!=='off'?btn(signed()?'暂停':'模拟暂停',"Schedules.pause('"+k+"')",'pause','bare'):'')+'</div></article>'
 }
 function panel(compact=false){
  const title=compact?'<h2>每日自动化</h2>':'<h1>每日自动化</h1>'
  return '<div class="spPanel"><div class="pfTop"><div>'+title+'<small>'+esc(P.fullname())+'　/　北京时间 · UTC+8</small></div><div class="pfActions">'+
   (compact?btn('运营日历','go(18)','calendar-days','outline')+btn('账号管理','go(19)','contact-round','outline')+btn('全部计划','go(13)','calendar-days','outline'):btn('品牌与项目','go(15)','layout-grid','outline'))+
   (!signed()&&!P.daily()?btn('管理员登录','loginInline()','lock-keyhole','primary'):'')+'</div></div>'+
   '<div class="spPair">'+T.media.map(card).join('')+'</div>'+
   '<p class="spHelp">'+(signed()?'云端按北京时间排队。首次启用自定义计划请提前 5 小时设置，Mac 在线接入后每 15 分钟检查。账号不符会停止，超过计划时间 6 小时不补发。':'访客计划只在当前浏览器预览，不会触发制作或发布。登录管理员账号后可设置云端计划。')+'</p>'+
   (P.daily()&&legacy('video')&&!compact?VideoProgress.panel():'')+
   (signed()||!P.daily()?'<div class="spLog box"><div class="spRow"><strong>计划执行记录</strong>'+btn('刷新','Schedules.pull()','refresh-cw','bare')+'</div><div id="spLogRows"></div></div>':'')+'</div>'
 }
 function status(state){return '<span class="spPill '+(['blocked','uncertain'].includes(state)?'warn':['queued','waiting','expired','cancelled','approval'].includes(state)?'paused':'')+'">'+esc(labels[state]||'待核对')+'</span>'}
 function display(data){
  const el=$('#spLogRows');if(!el)return
  const rows=data.rows||[]
  el.innerHTML=(data.rev>S.rev?'<div class="spRow"><strong>工作区有更新</strong>'+btn('同步最新成品','init()','refresh-cw','outline')+'</div>':'')+(rows.length?rows.map(r=>{
   const ix=B.jobs.findIndex(j=>j.automation===r.id)
   const cancel=['queued','working'].includes(r.state)||r.targets.some(t=>['planned','waiting','approval','queued'].includes(t.state))
   return '<div class="spEntry"><div class="spRow"><small>'+short(r.at)+'</small><strong>'+esc(r.title||T.names[r.k]+'制作')+'</strong>'+status(r.state)+
    (ix>=0?btn('查看稿件','edit('+ix+')','file-text','bare'):'')+
    (cancel?btn('取消任务',"Schedules.cancel('"+r.id+"')",'x','bare'):'')+'</div>'+
    (r.note?'<p>'+esc(r.note)+'</p>':'')+
    r.targets.map(t=>'<div class="spRow spReceipt"><span>'+esc(name(t))+'</span><small>'+esc(t.at?short(t.due)+(t.requested?' · 错峰':''):t.requested?short(t.due)+' · 错峰':'成品就绪后')+'</small>'+status(t.state)+(t.note?'<small>'+esc(t.note)+'</small>':'')+(t.url?'<button type="button" onclick="Schedules.copyLink(this)" data-link="'+esc(t.url)+'">复制原帖链接</button>':'')+'</div>').join('')+'</div>'
  }).join(''):'<p class="spHelp">'+(!signed()?'本机预览不会产生执行记录。':P.daily()?'自定义任务执行后会显示在这里。原有日图的回执保留在下方。':'计划生效后，在这里查看每个账号的执行结果。')+'</p>')
 }
 async function copyLink(el){
  try{await navigator.clipboard.writeText(el.dataset.link);inlineNotice('原帖链接已复制')}catch{prompt('原帖链接',el.dataset.link)}
 }
 async function pull(){
  VideoProgress.pull()
  const el=$('#spLogRows');if(!el)return
  const scope=B
  if(!signed()||!B.routines?.uid){display({rows:[]});return}
  try{
   const data=await XS.request('plans/'+B.routines.uid)
   if(el.isConnected&&B===scope)display(data)
  }catch{if(el.isConnected)el.textContent='读取记录失败，请检查管理登录状态。'}
 }
 function mount(){
  clearInterval(timer);pull()
  timer=setInterval(()=>{if(!document.hidden&&!dlg.open)pull()},60000)
 }
 async function cancel(id){
  if(!signed()||!confirm('取消此任务和本次未执行的发布？已提交到平台的内容不会撤回。'))return
  try{await XS.request('plans/cancel',{key:B.routines.uid,id});await pull()}catch(e){alert(e.message)}
 }
 function targetRow(t={}){
  return '<div class="spTarget"><label>发布平台<select aria-label="发布平台" class="spNet">'+opts(T.platforms,t.platform||'instagram')+'</select></label>'+
   '<label>账号 ID<input class="spAccount" maxlength="80" autocomplete="off" value="'+esc(t.account||'')+'" placeholder="@名称或账号 ID"></label>'+
   '<label>发布时间<input class="spAt" aria-label="发布时间" type="time" value="'+esc(t.at||'')+'"></label>'+
   '<button type="button" aria-label="移除账号" class="spRemove">'+icon('x')+'</button></div>'
 }
 function timeRow(t){
  return '<div class="spTime"><input type="time" aria-label="生成时间" value="'+esc(t)+'"><button type="button" class="spRemove" aria-label="删除时间">'+icon('x')+'</button></div>'
 }
 async function store(k,p){
  const scope=B
  await P.change(()=>{
   if(B!==scope)throw Error('工作区已切换。')
   const routines=B.routines??={uid:crypto.randomUUID()}
   routines[k]=p
  })
  inlineNotice(signed()?'当前工作区计划已保存':'已保存在本机，仅供预览')
 }
 async function pause(k){
  if(busy||!confirm('暂停「'+P.fullname()+'」的'+T.names[k]+'计划？未执行的任务将取消，平台已排期的内容需在原平台处理。'))return
  busy=true
  try{await store(k,{...get(k),mode:'off'});go(page)}catch(e){alert(e.message)}finally{busy=false}
 }
 async function edit(k){
  const scope=B,main=P.daily(),current=get(k),wasOld=current.mode==='legacy',video=k==='video',title=T.names[k]
  const p=structuredClone(current)
  if(wasOld){
   p.start=T.day(Date.now()+(video?0:T.DAY))
   if(!video&&signed()){
    try{
     const report=await XS.request('yixiu')
     if(B!==scope||![13,17].includes(page))return
     p.targets=Object.entries(report.rows[0]?.channels||{}).map(([platform,t])=>({platform,account:t.account,at:'20:30'}))
     if(p.targets.length)p.publish='auto'
    }catch{inlineNotice('未读取到原平台账号，请检查登录状态。');return}
   }
  }
  const inherited=[...(B.socialAccounts||[]),...T.media.flatMap(v=>get(v).targets||[])].filter(t=>!Ops.blocked(B,t))
  const reuse=[...new Map(inherited.map(t=>[T.key(t),t])).values()]
  modal(title+'计划','<div class="spEditor"><div class="spRow"><strong>'+esc(P.fullname())+'</strong><small>北京时间</small></div>'+
   '<label>运行方式<select name="mode">'+opts({on:'按以下计划执行',off:'关闭',...(main?{legacy:'沿用一休原有任务'}:{})},'on')+'</select></label>'+
   '<div id="spCustom"><div class="grid two"><label>频率<select name="freq">'+opts(freq,p.freq)+'</select></label><label>开始日期<input type="date" name="start" value="'+esc(p.start)+'"></label></div>'+
   '<label id="spGap"><span>间隔</span><input type="number" step="1" name="interval" min="1" value="'+p.interval+'"></label>'+
   '<div id="spDays">'+[1,2,3,4,5,6,0].map(d=>'<label><input type="checkbox" value="'+d+'" '+(p.days.includes(d)?'checked':'')+'><span>周'+T.weekdays[d]+'</span></label>').join('')+'</div>'+
   '<div class="spRow"><strong id="spTimeTitle">生成时间</strong><button type="button" id="spAddTime">'+icon('plus')+'添加时间</button></div><div id="spTimes">'+p.times.map(timeRow).join('')+'</div>'+
   '<label>创作方向（可提供给生成模型）<textarea name="brief" rows="2" maxlength="500" placeholder="本期主题、产品、风格或行动引导">'+esc(p.brief)+'</textarea></label>'+
   '<label>发布方式<select name="publish">'+opts(policy,p.publish)+'</select></label>'+
   '<div id="spWhere"><div id="spTargets">'+p.targets.map(targetRow).join('')+'</div><div class="pfActions"><button type="button" class="outline" id="spAddAccount">'+icon('plus')+'添加账号</button>'+
   (reuse.length?'<select id="spReuse"><option value="">从本工作区选用</option>'+reuse.map((t,i)=>option(''+i,name(t),'')).join('')+'</select>':'')+'</div>'+
   '<p class="spHelp">时间留空时就绪后发布。若发布时间早于生成时间，顺延至次日。同平台可绑定多个账号，只填可核验的账号名或 ID。填写账号不会自动登录平台。同平台同账号按至少 30 分钟错峰，跨品牌共享。</p>'+
   '<label class="spConsent"><input type="checkbox" name="consent"> '+(signed()?'确认已授权以上账号按本计划发布，执行时须核对登录身份。':'我了解访客计划只做预览，不会实际发布。')+'</label></div>'+
   '<div id="spPreview" role="status"></div></div><p class="spHelp" id="spNotice"></p></div>',async()=>{
    const mode=q('mode').value
    let rule
    if(mode==='legacy')rule=T.defaults(k,true)
    else if(mode==='off')rule={...current,mode:'off'}
    else{
     rule=read()
     if(rule.targets.some(t=>Ops.blocked(B,t)))throw Error('账号已停用或授权到期，请先到账号管理核对。')
     if(rule.publish!=='archive'&&!q('consent').checked)throw Error('请核对发布账号和授权。')
     if(rule.publish==='auto'&&signed()&&!confirm('确认将「'+P.fullname()+'」的新'+title+'自动发布至 '+rule.targets.map(name).join('、')+'？发布前不再逐篇审批。'))throw Error('尚未确认自动发布。')
    }
    if(scope!==B)throw Error('当前工作区已切换。')
    await store(k,rule)
   },signed()?'保存计划':'保存本机预览')
  dlg.classList.add('spDialog')
  dlg.querySelector('.row button')?.setAttribute('aria-label','关闭计划编辑')
  dlg.addEventListener('close',()=>dlg.classList.remove('spDialog'),{once:true})
  const q=n=>dlg.querySelector('[name="'+n+'"]'),id=n=>dlg.querySelector('#sp'+n),all=s=>[...dlg.querySelectorAll(s)]
  function read(){
   const f=q('freq').value
   return T.checked({mode:'on',freq:f,start:q('start').value,interval:['gap','hours'].includes(f)?+q('interval').value:1,
    times:all('#spTimes input').map(x=>x.value).slice(0,f==='hours'?1:undefined),days:all('#spDays input:checked').map(x=>+x.value),
    brief:q('brief').value,publish:q('publish').value,targets:q('publish').value==='archive'?[]:all('.spTarget').map(el=>({platform:el.querySelector('.spNet').value,account:el.querySelector('.spAccount').value,at:el.querySelector('.spAt').value}))
   },main)
  }
  function draw(){
   const f=q('freq').value,m=q('mode').value,external=q('publish').value!=='archive'
   id('Custom').hidden=m!=='on';id('Where').hidden=!external
   id('Gap').hidden=!['gap','hours'].includes(f);q('interval').disabled=id('Gap').hidden||m!=='on';id('Days').hidden=f!=='weekly'
   id('Gap').querySelector('span').textContent=f==='gap'?'间隔天数':'间隔小时'
   id('TimeTitle').textContent=f==='hours'?'首次生成时间':'生成时间'
   id('AddTime').hidden=f==='hours'
   all('.spTime').forEach((el,i)=>{el.hidden=f==='hours'&&i>0;el.querySelector('button').hidden=f==='hours'||all('.spTime').length===1})
   if(external&&!all('.spTarget').length&&q('publish').value!== 'archive')id('Targets').innerHTML=targetRow()
   id('Notice').textContent=!signed()?'访客修改仅供本机预览，不影响线上排期。':m==='off'?'关闭后停止新任务，平台已排期内容不会撤回。':m==='legacy'?'恢复原任务和原账号，已排期内容不会撤回。':(wasOld?'保存后立即停用该类型的原任务，已在平台排期的内容不受影响。':'')+'只执行保存后的时点，不补发旧内容。修改计划会取消未执行的旧任务。'
   try{
    const plan=read()
    const next=T.next(plan,Date.now()+1)
    const assignments=Ops.preview(k,plan,next)
    id('Preview').textContent='接下来生成　'+next.map(short).join('　/　')+(assignments.length?'\n发布预览　'+assignments.join('　/　'):'')
   }catch(e){id('Preview').textContent=e.message}
   lucide.createIcons({root:dlg})
  }
  const editor=dlg.querySelector('.spEditor')
  editor.oninput=e=>{if(e.target!==q('consent')&&e.target.closest('#spWhere,[name=publish]'))q('consent').checked=false;draw()}
  editor.onclick=e=>{
   const remove=e.target.closest('.spRemove')
   if(remove){remove.parentElement.remove();if(!all('.spTarget').length)q('publish').value='archive';q('consent').checked=false;draw()}
  }
  id('AddTime').onclick=()=>{if(all('.spTime').length<24){id('Times').insertAdjacentHTML('beforeend',timeRow(''));draw()}}
  function addTarget(t){id('Targets').insertAdjacentHTML('beforeend',targetRow(t));q('consent').checked=false;draw()}
  id('AddAccount').onclick=()=>addTarget()
  if(id('Reuse'))id('Reuse').onchange=e=>{if(e.target.value!==''){const first=dlg.querySelector('.spAccount');if(first&&!first.value)first.closest('.spTarget').remove();addTarget(reuse[+e.target.value]);e.target.value=''}}
  draw()
 }
 return {get,legacy,home,panel,mount,stop,pull,cancel,edit,pause,summary,copyLink}
})()
