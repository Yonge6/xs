// The UI projects the same Shanghai clock and spacing rules as the private scheduler.
const Ops=(()=>{
 const T=TimePlan,D=T.DAY,mid=()=>T.start(T.day(Date.now())),P=Portfolio
 const formats={image:'图文',video:'视频',post:'发布'}
 const labels={planned:'已排期',waiting:'待成品',working:'执行中',published:'已核验发布',recorded:'手动登记',queued:'待执行',approval:'待审核',blocked:'受阻',uncertain:'待核对',expired:'已过期',cancelled:'已取消',done:'已入库',forecast:'预计',preview:'预览',legacy:'原任务',blockedTarget:'账号停用',scheduled_verified:'已核验排期',published_verified:'已核验发布',draft_saved_verified:'已存草稿',unverified:'未核验',asset_ready:'素材就绪'}
 const signed=()=>XS.session.admin
 const button=(s,f,i='',cls='outline')=>btn(s,'Ops.'+f,i,cls)
 const row=(a,b='')=>'<div class="oxLine">'+a+b+'</div>'
 const box=(s,cls='')=>'<div class="oxBox '+cls+'">'+s+'</div>'
 const sub=s=>'<small class="oxSub">'+esc(s)+'</small>'
 const h=s=>'<h2>'+esc(s)+'</h2>'
 const when=t=>T.clock(t).slice(11),date=t=>T.day(t).slice(5)
 const pill=(s,c='')=>'<span class="oxPill '+c+'">'+esc(s)+'</span>'
 const empty=(s,b='')=>'<div class="oxEmpty">'+esc(s)+b+'</div>'
 const choose=(label,fn,items,v)=>'<select aria-label="'+label+'" onchange="Ops.'+fn+'(this.value)">'+items.map(([id,n])=>'<option value="'+esc(id)+'" '+(String(id)===String(v)?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'
 const scopeList=()=>S.brands.flatMap((b,i)=>[b,...(b.projects||[])].map((a,z)=>({a,i,p:z-1,id:i+':'+z,main:i===0&&z===0,name:z?b.name+' / '+a.name:b.name})).filter(w=>!w.a.archived))
 const current=()=>scopeList().find(w=>w.a===B),get=id=>scopeList().find(w=>w.id===id)
 const platform=t=>T.platforms[t.platform]+' @'+t.account
 const blocked=(a,t)=>a.socialAccounts?.some(x=>T.key(x)===T.key(t)&&(x.disabled||x.until&&x.until<T.day(Date.now())))
 const plan=(w,k)=>w.a.routines?.[k]||T.defaults(k,w.main)
 const result=(j,t)=>j.publications?.find(v=>v.platformCode===t.platform&&v.account&&T.key({...t,account:v.account})===T.key(t))
 function selectReceipt(i){
  const j=B.jobs[i]
  modal('分账号发布与复盘','<div class="ox">'+h(j.title)+sub('选择实际发布的账号。登记只影响该账号的本次任务，不会取消其他账号。')+j.destinations.map((t,n)=>{
   const v=result(j,t)
   return row('<div><b>'+esc(platform(t))+'</b>'+sub(v?(v.verified?'平台已核验':'手动登记')+' · '+v.day+' · '+v.period:'未登记')+'</div>',button(v?'更新效果':'登记发布','receipt('+i+','+n+')','pencil-line'))
  }).join('')+'</div>')
 }
 function receipt(i,n){dlg.close();logResult(i,n)}
 let start=mid(),focus=start,count=7,filter='all',type='all',network='all',days=7,goal='',watch,period='all',selected,accounts=[]
 let runs={},original={},ga={},films=null,owner,epoch=0
 function stop(){epoch++;clearInterval(watch)}
 function reset(){
  if(owner!==B){filter='all';network='all';selected=current().id;goal=P.purpose();owner=B}
  runs={};original={};ga={};films=null
 }
 async function update(){
  const el=$('#oxBody'),serial=++epoch
  if(!el)return
  if(!signed()){
   if(page===18||page===0){
    const data=await VideoProgress.fetchLog()
    if(serial===epoch&&el.isConnected&&!dlg.open){films=data;draw()}
   }
   return
  }
  const request=async n=>{try{return await XS.request(n)}catch{return {unavailable:true}}}
  const data=await Promise.all([request('operations'),request('yixiu'),request('growth'),VideoProgress.fetchLog()])
  if(serial!==epoch||!el.isConnected||dlg.open)return
  ;[runs,original,ga,films]=data
  draw()
 }
 const pickScope=(v,fn,all=true)=>choose('筛选工作区',fn,[...(all?[['all','全部品牌与项目']]:[]),...scopeList().map(w=>[w.id,w.name])],v)
 function headbar(){
  const data={18:['发布日历','查看各品牌的制作和发布安排 · 北京时间'],19:['账号管理','按工作区分配发布账号与授权期限'],20:['获客看板','按推广目标比较作品、渠道和投入']}[page]
  return row('<div><h1>'+data[0]+'</h1>'+sub(data[1])+'</div>','<div class="oxActions">'+(page===19?button('添加账号','editAccount()','plus','primary'):page===20?btn('登记效果','go(11)','chart-column','outline'):btn('设置计划','go(13)','sliders-horizontal','primary'))+'</div>')
 }
 function screen(){reset();return '<div class="ox">'+headbar()+'<div id="oxBody"></div></div>'}
 async function prepare(){
  reset()
  if(!signed())return
  const n=++epoch,scope=B
  const [operations,report]=await Promise.all([XS.request('operations').catch(()=>null),XS.request('yixiu').catch(()=>null)])
  if(n!==epoch||scope!==B)return
  runs=operations||{};original=report||{}
  if(page===11&&operations?.rev>S.rev&&!$('#oxNew'))$('section').insertAdjacentHTML('afterbegin','<div class="oxNotice" id="oxNew">有新的成品或发布回执。'+btn('同步最新记录','init()','refresh-cw')+'</div>')
 }
 function mount(){draw();update();watch=setInterval(()=>{if(!document.hidden&&!dlg.open&&!$('#oxBody')?.contains(document.activeElement))update()},60000)}
 function draw(){
  const el=$('#oxBody');if(!el)return
  const note=!signed()?(page===0?'':'访客预览 · 仅本机保存，不执行发布，不展示管理员数据。'):runs.unavailable||original.unavailable?'部分执行记录暂不可用，请重新读取。':runs.rev>S.rev?'有新的任务回执或成品，请同步工作区。':''
  el.innerHTML=(note?'<div class="oxNotice">'+esc(note)+(signed()?btn('同步','init()','refresh-cw'):'')+'</div>':'')+(page===0?summary():page===18?calendar():page===19?directory():board())
  lucide.createIcons({root:el})
 }
 function fieldChange(k,v){if(k==='filter')filter=v;if(k==='type')type=v;if(k==='network')network=v;if(k==='days')days=+v;if(k==='goal')goal=v;if(k==='selected')selected=v;if(k==='period')period=v;draw()}
 function shift(n){start=n===0?mid():start+count*n*D;focus=start;draw()}
 function span(n){count=n;focus=start;draw()}
 function select(t){focus=t;draw();if(innerWidth<700)$('#oxAgenda')?.scrollIntoView({block:'start'})}
 function open(wid,n=13){const w=get(wid);if(w)return P.enter(w.i,w.p,n)}
 function timeline(from,to,replace){
  const events=[],slots=[],fixed=[],seen=new Set(),now=Date.now(),base=mid()
  const push=e=>{if(e.time>=from&&e.time<to)events.push(e)}
  const scopes=scopeList(),byUid=new Map(scopes.map(w=>[w.a.routines?.uid,w]))
  for(const w of scopes)for(const j of w.a.jobs){
   const r=j.result
   if(!r||j.destinations?.length||!r.day)continue
   push({w,kind:'post',manual:true,source:j.k>3?'video':'image',time:T.start(r.day),state:'recorded',name:workTitle(j),note:r.platform+' · '+r.period})
  }
  for(const r of runs.rows||[]){
   const w=byUid.get(r.key);if(!w)continue
   if(replace&&w.a===B&&replace.kind===r.k&&!r.targets.some(t=>['working','published','recorded'].includes(t.state)))continue
   seen.add(w.id+r.k+r.at)
   push({w,kind:r.k,time:r.at,state:r.state,name:r.title||T.names[r.k]+'制作',note:r.note})
   for(const t of r.targets){
    push({...t,w,kind:'post',name:platform(t),time:t.due,source:r.k,created:r.at})
    if(!['cancelled','expired','blocked'].includes(t.state))fixed.push({...t,due:t.ended||t.due})
   }
  }
  for(const w of scopes)for(const k of T.media){
   const p=replace&&w.a===B&&replace.kind===k?replace.plan:plan(w,k)
   if(w.main&&k==='video'&&!replace&&films)VideoProgress.events(p.mode==='legacy'?films:{...films,next:null},from,to,w,push)
   if(p.mode==='legacy'&&k==='image'){
    for(let d=Math.max(from-D,base-90*D);d<to+D;d+=D){
     const daily=original.rows?.find(x=>x.day===T.day(d))
     if(d<base&&!daily)continue
     push({w,kind:k,time:d+510*60000,state:daily?'done':'legacy',name:daily?.title||'一休每日一图'})
     const channels=daily?.channels||original.rows?.[0]?.channels
     if(!channels)push({w,kind:'post',time:d+1230*60000,state:'legacy',source:k,name:'四平台发布核验'})
     for(const [platformCode,v] of Object.entries(channels||{})){
      const t={platform:platformCode,account:v.account,due:d+1230*60000}
      fixed.push(t)
      push({...t,w,kind:'post',time:t.due,state:daily?v.status:'legacy',source:v.format||k,name:platform(t),note:daily&&v.reason==='login'?'需要登录':daily&&v.status==='published_verified'?(v.format==='video'?'Gemini 短片':'图文')+' · '+(v.checked?'核验 '+when(Date.parse(v.checked)):'已发布'):''})
     }
    }
   }
   if(p.mode!=='on')continue
   const first=Math.max(now,from-2*D)
   for(const at of T.next(p,first,Math.max(1,Math.ceil((to-first)/D)+2)*p.times.length*(p.freq==='hours'?24:1))){
    if(at>=to)break
    if(seen.has(w.id+k+at))continue
    const state=signed()?'forecast':'preview'
    push({w,kind:k,time:at,state,name:p.brief||T.names[k]+'制作'})
    if(p.publish==='archive')continue
    for(const t of p.targets){
     const due=T.publishAt(at,t.at)
     const entry={...t,w,kind:'post',source:k,created:at,requested:due,due,deadline:due+6*3600000,state,name:platform(t)}
     if(blocked(w.a,t))push({...entry,time:due,state:'blockedTarget'})
     else slots.push(entry)
    }
   }
  }
  for(const t of T.spread(slots,fixed))push({...t,time:t.due,state:t.conflict?'blocked':t.state,note:t.conflict?'时段过密，请减少频率':''})
  return events.sort((a,b)=>a.time-b.time)
 }
 function preview(kind,p,next){
  if(!p.targets.length)return []
  const near=next.filter(t=>t<next[0]+D)
  const show=timeline(T.start(T.day(next[0])),near.at(-1)+2*D,{kind,plan:p})
  return show.filter(e=>e.w.a===B&&e.source===kind&&near.includes(e.created)).map(e=>e.name+' · '+date(e.time)+' '+when(e.time)+(e.time!==e.requested?' 错峰':'')+(e.note||''))
 }
 const status=e=>pill(labels[e.state]||'待核验',['blocked','uncertain','expired','blockedTarget'].includes(e.state)?'warn':['done','recorded','published','published_verified'].includes(e.state)?'ok':'')
 function item(e){
  if(e.record){
   const r=e.record
   return '<div class="oxTask vpTask"><time>'+when(e.time)+'</time><span class="oxKind video">'+icon('clapperboard')+'</span><div><b>'+esc(r.title)+'</b>'+sub([e.w.name,VideoProgress.info(r),r.stage==='synced'?'同步于 '+T.clock(r.updated).slice(5):''].filter(Boolean).join(' · '))+'</div>'+VideoProgress.badges(r)+'<div>'+VideoProgress.actions(r)+'</div></div>'
  }
  return '<div class="oxTask"><time>'+(e.manual?'当日':when(e.time))+'</time><span class="oxKind '+e.kind+'">'+icon(({video:'clapperboard',image:'images',post:'send'})[e.kind])+'</span><div><b>'+esc(e.name)+'</b>'+sub(e.w.name+' · '+(e.kind==='post'?formats[e.source]+'发布':formats[e.kind])+(e.requested&&e.requested!==e.time?' · 从 '+when(e.requested)+' 错峰':'')+(e.note?' · '+e.note:''))+'</div>'+status(e)+(e.manual?button('复盘',"open('"+e.w.id+"',11)",'arrow-up-right','bare'):button('查看','open(\''+e.w.id+'\')','arrow-up-right','bare'))+'</div>'
 }
 function calendar(){
  const rows=timeline(start,start+count*D).filter(e=>(filter==='all'||filter===e.w.id)&&(type==='all'||e.kind===type))
  const head=row('<div class="oxActions">'+pickScope(filter,'scope')+choose('事件类型','kind',[['all','全部任务'],['image','图文制作'],['video','视频制作'],['post','发布']],type)+'</div>','<div class="oxActions">'+[7,30].map(n=>button(n+' 天','span('+n+')','',count===n?'primary':'outline')).join('')+'</div>')
  const dates=row('<div class="oxActions">'+button('上一期','shift(-1)','chevron-left','bare')+'<b>'+T.day(start)+' 至 '+date(start+(count-1)*D)+'</b>'+button('下一期','shift(1)','chevron-right','bare')+'</div>',button('今天','shift(0)','calendar-check'))
  const grid='<div class="oxDates">'+Array.from({length:count},(_,i)=>{
   const d=start+i*D,today=mid()===d,items=rows.filter(e=>e.time>=d&&e.time<d+D)
   return '<button type="button" aria-pressed="'+(d===focus)+'" class="'+(today?'oxToday':'')+'" onclick="Ops.select('+d+')"><span>'+(today?'今天':'周'+T.weekdays[new Date(d+8*3600000).getUTCDay()])+'</span><b>'+date(d).replace('-','/')+'</b><div>'+Object.keys(formats).map(k=>{const n=items.filter(e=>e.kind===k).length;return n?'<small class="'+k+'">'+formats[k]+' '+n+'</small>':''}).join('')+(items.length?'':'—')+'</div></button>'
  }).join('')+'</div>'
  const list=rows.filter(e=>e.time>=focus&&e.time<focus+D)
  const old=(type==='all'||type==='video')&&(filter==='all'||filter==='0:0')&&get('0:0')&&plan(get('0:0'),'video').mode==='legacy'
  return head+box(dates+grid+(old?'<div class="vpNext">'+icon('clapperboard')+'<span>一休 · 下次生成视频　<b>'+VideoProgress.showTime(films)+'</b></span><small>每 5 小时 · 后续为预计时刻</small></div>':'')+sub('同平台同账号错峰至少 30 分钟。预计时刻受制作、审核、登录与设备在线状态影响。'))+
   box(row(h(date(focus)+' · '+list.length+' 项安排'),button('刷新记录','update()','refresh-cw','bare'))+'<div id="oxAgenda">'+(list.map(item).join('')||empty('这一天没有符合条件的安排。',button('设置计划','open(\''+(filter==='all'?current().id:filter)+'\')','calendar-plus')) )+'</div>')+
   sub(signed()?(runs.last?'最近读取队列 '+T.clock(runs.last)+' · ':'')+'自定义计划首次启用请提前 5 小时设置，Mac 在线接入后每 15 分钟检查。':'访客只显示本机排期和一休示例。')
 }

 function directory(){
  accounts=[]
  for(const w of scopeList()){
   const map=new Map()
   const add=(t,usage,old=false)=>{
    const key=T.key(t)
    let v=map.get(key)
    if(!v){v={...t,w,uses:[],old};map.set(key,v)}
    if(usage)v.uses.push(usage)
    if(old)v.old=true
   }
   for(const t of w.a.socialAccounts||[])add(t)
   for(const k of T.media){
    const p=plan(w,k)
    if(p.mode==='legacy'&&k==='image')for(const [platform,v] of Object.entries(original.rows?.[0]?.channels||{}))add({platform,account:v.account},'一休原日图',true)
    if(p.publish!=='archive')for(const t of p.targets)add(t,T.names[k]+(p.mode==='off'?'已暂停':t.at?' '+t.at:' 就绪后'))
   }
   accounts.push(...map.values())
  }
  const visible=accounts.filter(t=>(network==='all'||t.platform===network)&&(filter==='all'||t.w.id===filter))
  const listing=visible.map(t=>{
   const id=accounts.indexOf(t),old=t.old?original.rows?.[0]?.channels[t.platform]:null
   const last=(runs.rows||[]).filter(r=>r.key===t.w.a.routines?.uid).flatMap(r=>r.targets).filter(v=>T.key(v)===T.key(t)&&v.ended).sort((a,b)=>b.ended-a.ended)[0]
   const check=t.old&&original.accountCheck?.channels?.[t.platform]
   const status=t.disabled?'自定义已停用':t.until&&t.until<T.day(Date.now())?'授权到期':last?last.note||labels[last.state]:check==='access'?'已见操作入口':check==='login'||old?.reason==='login'?'登录待核对':old?.status==='published_verified'?'上次已核验发布':'执行前核验'
   return '<article class="oxAccount"><div class="oxWho"><span class="oxKind">'+icon('at-sign')+'</span><div><b>'+esc(platform(t))+'</b>'+sub(t.w.name+(t.label?' · '+t.label:''))+'</div></div><div>'+pill(status,/登录|不匹配|停用|到期|受阻/.test(status)?'warn':'')+sub(last?'最近回执 '+T.clock(last.ended):t.old?'一休原任务 · '+(original.accountCheck?.day||original.rows?.[0]?.day||''):'未获取实时登录状态')+'</div><div>'+esc(t.uses.join(' / ')||'暂未排期')+sub(t.until?'授权截至 '+t.until:'未登记到期日')+'</div><div class="oxActions">'+button('排期','open(\''+t.w.id+'\')','calendar-days','bare')+(!t.old||t.uses.length>1?button('管理','editAccount('+id+')','settings-2'):'')+'</div></article>'
  }).join('')
  return row('<div class="oxActions">'+pickScope(filter,'scope')+choose('平台筛选','network',[['all','全部平台'],...Object.entries(T.platforms)],network)+'</div>',sub('共 '+visible.length+' 个工作区账号'))+
   box((listing||empty('当前范围还没有账号。添加后可在排期中直接选用。',button('添加发布账号','editAccount()','plus'))))+
   box(h('账号与发布权限')+sub('这里只登记账号 ID 和授权日期，不保存密码。发布前须在执行设备核对真实身份。授权到期或停用后，当前工作区的自定义任务会停止向该账号发布，不影响其他账号。')+
   sub('一休原日图沿用原账号，需在每日自动化中切换为自定义计划后调整。')+(!signed()?sub('访客无法查看管理账号或登录状态。'):''))
 }
 function editAccount(i=-1){
  const old=accounts[i],w=old?.w||get(filter)||current()
  const select=(name,values,value)=>'<select name="'+name+'">'+values.map(([k,v])=>'<option value="'+esc(k)+'" '+(k===value?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>'
  modal(old?'管理发布账号':'添加发布账号',(old?'<h3>'+esc(platform(old))+'</h3>'+sub(w.name):'<label>品牌或项目'+select('workspace',scopeList().map(x=>[x.id,x.name]),w.id)+'</label><label>平台'+select('site',Object.entries(T.platforms),network)+'</label>'+field('handle','账号 ID（与实际登录账号一致）','','text',true))+
    field('alias','备注名称',old?.label)+field('until','授权截止日（可选，北京时间当天有效）',old?.until,'date')+
    '<label><input type="checkbox" name="paused" '+(old?.disabled?'checked':'')+'> 停用此工作区的自定义发布</label><p class="muted">资料仅用于核对身份。不会登录平台，也不会自动开启排期。若账号 ID 变更，请添加新账号并修改计划。</p>'+
    (old&&!old.uses.length?button('移除账号','removeAccount('+i+')','trash','bare'):''),
    async d=>{
     const target=old?w:get(d.workspace)
     const v=T.identity(old||{platform:d.site,account:d.handle})
     const list=target.a.socialAccounts||[],duplicate=list.some(t=>T.key(t)===T.key(v))||accounts.some(t=>t.w.a===target.a&&T.key(t)===T.key(v))
     if(!old&&duplicate)throw Error('当前工作区已登记该账号。')
     if(d.alias.length>48)throw Error('备注最多 48 字。')
     if(old&&old.uses.length&&(d.paused||d.until&&d.until<T.day(Date.now()))&&!confirm('停用或过期将停止该账号未执行的自定义发布，之后不会自动补发。继续？'))throw Error('未修改')
     const saved={...v,label:d.alias.trim(),until:d.until,disabled:!!d.paused}
     await P.change(()=>{target.a.socialAccounts=[...list.filter(t=>T.key(t)!==T.key(v)),saved]})
     network='all';filter=target.id
    },signed()?'保存账号':'保存到本机')
 }
 async function removeAccount(i){
  const t=accounts[i]
  if(!t||t.uses.length||!confirm('仅移除账号登记，不影响平台账号和历史回执。继续？'))return
  try{await P.change(()=>{t.w.a.socialAccounts=t.w.a.socialAccounts.filter(v=>T.key(v)!==T.key(t))});dlg.close();go(19)}catch(e){alert(e.message)}
 }
 const fmt=n=>Number.isFinite(n)?n.toLocaleString('zh-CN',{maximumFractionDigits:2}):'—'
 const value=n=>n===''||n==null||!Number.isFinite(+n)?null:+n
 const sum=(list,k)=>list.reduce((s,v)=>v[k]==null?s:(s||0)+v[k],null)
 const ratio=(n,d)=>n!=null&&d>0?fmt(100*n/d)+'%':'—'
 const cost=(n,d)=>n!=null&&d>0?'¥'+fmt(n/d):'—'
 function workTitle(j){return (j.press?(j.press.video?'短片 · ':'海报 · '):'')+j.title}
 function metrics(ws,span,objective,window='all'){
  const from=T.day(mid()-(span-1)*D),to=T.day(mid()),lines=[],links=[]
  for(const w of ws){
   for(const [idx,job] of w.a.jobs.entries())for(const j of publicationRows([job])){
    const r=j.result
    if(!r||r.day<from||r.day>to||r.goal!==objective||window!=='all'&&r.period!==window)continue
    const observed=r.period&&r.period!=='待回填'
    lines.push({w,job:idx,title:workTitle(job),day:r.day,period:r.period,platform:(r.platform||'未分类')+(r.account?' @'+r.account:''),views:observed?value(r.views):null,clicks:observed?value(r.clicks):null,wins:observed?value(r[metricKey(objective)]):null,spend:observed?value(r.spend):null})
   }
   for(const l of w.a.growth?.links||[])if(l.result&&l.goal===objective&&l.result.from>=from&&l.result.to<=to)links.push({...l,w})
  }
  const pairs=lines.filter(r=>r.clicks!=null&&r.wins!=null),priced=lines.filter(r=>r.spend!=null&&r.wins!=null)
  const nums=[['曝光 / 播放',fmt(sum(lines,'views')),'eye'],['链接点击',fmt(sum(lines,'clicks')),'mouse-pointer-click'],[objective,fmt(sum(lines,'wins')),'target'],['点击转化率',ratio(sum(pairs,'wins'),sum(pairs,'clicks')),'chart-no-axes-combined'],['单次转化成本',cost(sum(priced,'spend'),sum(priced,'wins')),'coins']]
  return {from,to,lines,links,nums}
 }
 function tiles(nums,style=''){
  return '<div class="oxTiles '+style+'">'+nums.map(([k,n,i])=>'<div><small>'+icon(i)+esc(k)+'</small><strong>'+esc(n)+'</strong></div>').join('')+'</div>'
 }
 function chart(list,key){
  const groups=new Map()
  for(const x of list)if(x.wins!=null){const k=key(x);groups.set(k,(groups.get(k)||0)+x.wins)}
  const sorted=[...groups].sort((a,b)=>b[1]-a[1]).slice(0,6),max=sorted[0]?.[1]||1
  return sorted.map(([name,n])=>'<div class="oxBar"><div><span>'+esc(name)+'</span><b>'+fmt(n)+'</b></div><div><i style="width:'+Math.max(0,n*100/max)+'%"></i></div></div>').join('')||sub('尚无可比较的转化记录。')
 }
 function socialReport(){
  if(!signed()||!original.rows)return ''
  const from=T.day(mid()-(days-1)*D)
  const posts=new Map((original.social||[]).map(v=>[v.url,v]))
  for(const row of original.rows)for(const [platform,ch] of Object.entries(row.channels||{})){
   if(ch.status!=='published_verified'||!ch.url||posts.has(ch.url))continue
   posts.set(ch.url,{...ch,platform,day:row.day,id:row.id,title:ch.title||row.title})
  }
  const list=[...posts.values()].filter(x=>x.day>=from).sort((a,b)=>b.day.localeCompare(a.day))
  if(!list.length)return ''
  const lines=list.map(x=>{
   const tag=x.id+'_'+x.platform,hits=original.siteDays?.[x.day]?.matched?.[tag]??ga.social?.[tag]
   const label=x.format==='video'?'短片':'图文'
   const stats=[['观看',x.views],['展示',x.impressions],['点赞',x.likes],['评论',x.comments],['回应',x.reactions],['收藏',x.saves],['点击',x.clicks]].filter(([,n])=>Number.isFinite(n)).map(([s,n])=>s+' '+fmt(n)).join(' · ')
   return '<tr><td><a target="_blank" rel="noopener noreferrer" href="'+esc(x.url)+'">'+esc(T.platforms[x.platform]||x.platform)+' ↗</a>'+sub(x.day+' · '+label)+'</td><td>'+esc(x.title.replace(/ *[|] *Yixiu$/i,''))+'</td><td>'+esc(stats||'等待读数')+sub(x.observed?'采集于 '+T.clock(Date.parse(x.observed)):'已核验公开')+'</td><td>'+fmt(hits)+'</td></tr>'
  }).join('')
  const today=original.siteDays?.[T.day(Date.now())]
  const current=today?sub('今日官网 · '+fmt(today.users)+' 位访客，'+fmt(today.sessions)+' 次会话 · GA4 '+T.clock(Date.parse(today.checked)).slice(11)+' 读取。全站数据，未归因的访问不算作推广效果。'):''
  return box(row(h('一休冥想 · 平台实绩'),btn('刷新回执','Ops.update()','refresh-cw','outline'))+
   current+sub('按发布日期筛选 · '+list.length+' 条公开作品。平台显示最近采集的累计读数，独立于下方手工复盘。')+
   '<div class="oxScroll"><table><thead><tr><th>平台 / 发布日</th><th>作品</th><th>平台数据</th><th>官网会话</th></tr></thead><tbody>'+lines+'</tbody></table></div>'+
   sub((ga.from?'官网会话按 GA4 发布日追踪参数匹配，未匹配时查落地链接，后者统计期 '+ga.from+' 至 '+ga.to+'。':'')+'未返回的指标用 — 表示，不能据此推算下载或成交。'))
 }
 function siteReport(){
  if(!signed()||!ga.from)return ''
  return box(row(h('一休冥想 · 官网实绩'),sub('GA4 · '+ga.from+' 至 '+ga.to+(ga.partial?' · 部分数据':'')))+
    tiles([['访客',fmt(ga.users),'users'],['访问会话',fmt(ga.sessions),'globe'],['开始播放人数',fmt(ga.listeners),'headphones'],['有效收听人数',fmt(ga.qualified),'ear'],['下载入口点击',fmt(ga.downloads),'download']],'plain')+
    sub('官网统计单独展示，无法归因到具体作品的访问不计入上方转化。下载入口点击不等于实际安装。'))
 }
 function board(){
  const ws=scopeList().filter(w=>selected==='all'||w.id===selected)
  const m=metrics(ws,days,goal,period)
  const filters='<div class="oxActions">'+pickScope(selected,'boardScope')+choose('推广目标','goal',goals.map(g=>[g,g]),goal)+choose('统计周期','days',[[7,'近 7 天'],[30,'近 30 天'],[90,'近 90 天']],days)+choose('观察窗口','period',['全部窗口','24 小时','72 小时','7 天','30 天'].map((g,i)=>[i?g:'all',g]),period)+'</div>'
  const measured=m.lines.filter(x=>x.wins!==null)
  const top=box(row(h(signed()&&ws.some(w=>w.main)?'手工登记与转化':'作品表现'),sub(m.from+' 至 '+m.to+' · 按发布日期'))+tiles(m.nums)+sub('已回填 '+measured.length+' / '+m.lines.length+' 条发布记录。缺失显示 —。点击转化率和单次成本只计算对应两项都有数据的记录。'+(period==='all'?'含不同观察时长，可切换为同一窗口比较。':'')))
  const action=selected==='all'?current().id:selected
  const table=m.lines.length?'<div class="oxScroll"><table><thead><tr>'+['作品 / 发布日','渠道','曝光','点击',esc(goal),'成本（元）','观察窗口'].map(s=>'<th>'+s+'</th>').join('')+'</tr></thead><tbody>'+m.lines.sort((a,b)=>(b.wins??-1)-(a.wins??-1)).map(x=>'<tr><td>'+(x.w.a===B&&x.job>=0?btn(esc(x.title)+' · '+(x.period==='待回填'?'填效果':'更新'),'logResult('+x.job+')','pencil','bare'):esc(x.title))+sub(x.w.name+' · '+x.day)+'</td><td>'+esc(x.platform)+'</td><td>'+fmt(x.views)+'</td><td>'+fmt(x.clicks)+'</td><td>'+fmt(x.wins)+'</td><td>'+fmt(x.spend)+'</td><td>'+esc(x.period)+'</td></tr>').join('')+'</tbody></table></div>':empty('这个周期还没有对应的发布记录。请在发布复盘登记作品和效果。')
  return filters+(ws.some(w=>w.main)?socialReport()+siteReport():'')+top+
    (measured.length?'<div class="oxPair">'+box(h('渠道转化排行')+chart(m.lines,x=>x.platform))+box(h('高转化内容')+chart(m.lines,x=>x.w.name+' · '+x.title))+'</div>':'')+
    box(row(h('作品明细'),button('登记与回填','open(\''+action+'\',11)','pencil-line'))+table)+
    box(row(h('渠道追踪链接'),button('管理追踪链接','links(\''+action+'\')','link'))+sub('单列所选日期内完整覆盖的回填周期，不与作品数据相加。')+
    (m.links.map(x=>row('<div>'+esc(x.name+' · '+x.source)+sub(x.w.name+' · '+x.result.from+' 至 '+x.result.to)+'</div>','<b>'+fmt(x.result.wins)+' / '+fmt(x.result.visits)+' 次会话 · '+ratio(x.result.wins,x.result.visits)+'</b>')).join('')||empty('还没有该目标的渠道回填。为不同平台生成追踪链接后，可分别记录到站与转化。')))
 }

 function summary(){
  const w=current(),m=metrics([w],7,P.purpose())
  const useSite=w.main&&signed()&&ga.from
  const events=timeline(mid(),mid()+D).filter(e=>e.w.a===B)
  const next=events.find(e=>!e.manual&&e.time>=Date.now()&&!['blocked','blockedTarget','cancelled','expired'].includes(e.state))
  const attention=events.filter(e=>['blocked','uncertain','blockedTarget'].includes(e.state)).length
  const count=(w.a.jobs||[]).filter(j=>j.s===1).length
  const watchAccount=w.main&&original.accountCheck&&Object.values(original.accountCheck.channels||{}).includes('login')
  const action=(glyph,label,detail,fn)=>'<button class="todayLine" onclick="'+fn+'">'+icon(glyph)+'<span>'+label+'</span><b>'+esc(detail)+'</b>'+icon('chevron-right')+'</button>'
  const plan=watchAccount?action('contact-round','发布账号','需要登录','go(19)'):attention?action('circle-alert','发布异常',attention+' 项待核对','go(13)'):action('calendar-days','发布日历',next?when(next.time)+' '+next.name:'查看安排','go(18)')
  const delivered=w.main&&original.rows?.find(r=>r.day===T.day(Date.now()))
  const effect=delivered?'今日 '+Object.values(delivered.channels).filter(x=>x.status==='published_verified').length+'/4 已公开':useSite?'官网访客 '+fmt(ga.users)+' 人':m.lines.length?m.lines.some(x=>x.wins!==null)?'7 天 · '+P.purpose()+' '+fmt(sum(m.lines,'wins')):m.lines.length+' 条待回填':'查看数据'
  return '<div class="row"><h2>今日工作</h2>'+btn('自动化设置','go(13)','settings-2')+'</div>'+
   action('clipboard-check','审核稿件',count?count+' 份待审核':'查看稿件',count?'openFilter(1)':'go(3)')+plan+
   action('chart-no-axes-combined','推广效果',effect,'go(20)')
 }
 function home(){
  reset();selected=current().id;goal=P.purpose();period='all';days=7;filter='all';type='all';network='all';start=mid();focus=start;count=7
  mount()
 }
 async function links(id){
  if(get(id)?.a!==B)await open(id,14)
  if(get(id)?.a===B)Growth.open(3)
 }
 return {viewResults(r){owner=B;selected=current().id;goal=r.goal;period='all';const age=mid()-T.start(r.day);days=age>=30*D?90:age>=7*D?30:7},screen,mount,prepare,stop,home,open,update,links,select,shift,span,editAccount,removeAccount,blocked,preview,selectReceipt,result,receipt,
   scope:v=>fieldChange('filter',v),kind:v=>fieldChange('type',v),network:v=>fieldChange('network',v),
   boardScope:v=>{if(v!=='all'){const w=get(v);goal=w.a.growth?.goal||w.a.goal||(w.main?'免费试听':'有效咨询')}fieldChange('selected',v)},
   goal:v=>fieldChange('goal',v),days:v=>fieldChange('days',v),period:v=>fieldChange('period',v)}
})()
