// Pure recurrence and validation. All calendar arithmetic is Shanghai local time.
globalThis.TimePlan=(()=>{
 const DAY=86400000,HOUR=3600000,offset=8*HOUR
 const media=['image','video'],names={image:'图文',video:'视频'}
 const platforms={instagram:'Instagram',pinterest:'Pinterest',tiktok:'TikTok',youtube:'YouTube',xiaohongshu:'小红书',douyin:'抖音',channels:'微信视频号',wechat:'微信公众号',bilibili:'哔哩哔哩',weibo:'微博',facebook:'Facebook',linkedin:'LinkedIn'}
 const clock=ms=>new Date(ms+offset).toISOString().slice(0,16).replace('T',' ')
 const day=ms=>clock(ms).slice(0,10)
 const start=date=>Date.parse(date+'T00:00:00+08:00')
 const proper=t=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t)
 const minute=t=>+t.slice(0,2)*60+ +t.slice(3)
 const weekdays=['日','一','二','三','四','五','六']
 const kind=k=>media.includes(k)
 const account=str=>typeof str==='string'?str.trim().replace(/^@/,''):''
 const defaults=(k,primary=false,now=Date.now())=>({mode:primary?'legacy':'off',freq:primary&&k==='video'?'hours':'daily',interval:primary&&k==='video'?5:2,days:[1,2,3,4,5],start:day(now),times:[k==='image'?'08:30':'10:00'],publish:'archive',targets:[],brief:''})
 function checked(p,primary=false){
  const need=(ok,msg)=>{if(!ok)throw Object.assign(Error(msg),{status:400})}
  need(p&&['on','off',...(primary?['legacy']:[])].includes(p.mode),'请选择有效的计划状态。')
  need(['daily','weekly','hours','gap'].includes(p.freq),'请选择执行频率。')
  need(typeof p.start==='string'&&/^20\d\d-\d\d-\d\d$/.test(p.start)&&isFinite(start(p.start))&&day(start(p.start))===p.start,'请检查开始日期。')
  need(Number.isInteger(p.interval)&&p.interval>0&&p.interval<=(p.freq==='hours'?168:365),'间隔应为正整数，最多 168 小时或 365 天。')
  need(Array.isArray(p.days)&&p.days.every(i=>Number.isInteger(i)&&i>=0&&i<=6)&&(p.days.length||p.freq!=='weekly'),'每周至少选择一天。')
  need(Array.isArray(p.times)&&p.times.length>0&&p.times.length<=24&&p.times.every(proper)&&new Set(p.times).size===p.times.length,'请填写不重复的有效时间，每天最多 24 个时点。')
  need(p.freq!=='hours'||p.times.length===1,'小时循环只需一个起始时间。')
  need(['archive','review','auto'].includes(p.publish),'请选择发布方式。')
  need(Array.isArray(p.targets)&&p.targets.length<=40&&(!(p.mode==='on'&&p.publish!=='archive')||p.targets.length>0),'请选择发布平台并填写账号。')
  const seen=new Set()
  const targets=p.targets.map(v=>{
   const handle=account(v?.account)
   need(v&&Object.hasOwn(platforms,v.platform)&&/^[\p{L}\p{M}\p{N}._\-· ()（）]{1,80}$/u.test(handle)&&/[\p{L}\p{N}]/u.test(handle),'请填写真实账号 ID 或可核验的账号名，不填网址、密码或登录凭证。')
   const key=v.platform+'/'+handle.normalize('NFKC').toLowerCase()
   need(!seen.has(key),'同一个平台账号只能选一次。');seen.add(key)
   need(v.at===''||proper(v.at),'请检查账号的发布时间。')
   return {account:handle,platform:v.platform,at:v.at}
  })
  need(typeof p.brief==='string'&&p.brief.length<=500,'创作方向最多 500 字。')
  return {mode:p.mode,freq:p.freq,days:[...new Set(p.days)].sort(),interval:p.interval,start:p.start,times:[...p.times].sort(),publish:p.publish,targets,brief:p.brief.trim()}
 }
 function next(p,from=Date.now(),count=3){
  if(!p||p.mode!=='on')return []
  const anchor=start(p.start),times=p.times.map(minute).sort((a,b)=>a-b),out=[]
  if(p.freq==='hours'){
   const step=p.interval*HOUR,base=anchor+times[0]*60000
   const a=base+Math.max(0,Math.ceil((from-base)/step))*step
   return Array.from({length:count},(_,i)=>a+i*step)
  }
  const gap=(p.freq==='gap'?p.interval:1)*DAY
  let t=anchor+Math.max(0,Math.floor((from-anchor)/gap))*gap
  for(let d=0;d<=count*8+1&&out.length<count;d++,t+=gap){
   if(p.freq==='weekly'&&!p.days.includes(new Date(t+offset).getUTCDay()))continue
   for(const m of times){const v=t+m*60000;if(v>=from)out.push(v);if(out.length===count)break}
  }
  return out
 }
 function publishAt(ts,at){
  if(!at)return ts
  const slot=start(day(ts))+minute(at)*60000
  return slot<ts?slot+DAY:slot
 }
 function summary(p){
  const prefix=p.freq==='weekly'?'每周'+p.days.slice().sort((a,b)=>(a||7)-(b||7)).map(i=>weekdays[i]).join('、'):p.freq==='hours'?'每 '+p.interval+' 小时':p.freq==='gap'?'每 '+p.interval+' 天':'每天'
  return prefix+' · '+p.times.join('、')+(p.freq==='hours'?' 起':'')
 }
 const separation=30*60000
 const key=t=>t.platform+'/'+account(t.account).normalize('NFKC').toLowerCase()
 function identity(t){
  const a=account(t?.account)
  if(!Object.hasOwn(platforms,t?.platform)||!/^[(（）)\p{L}\p{M}\p{N}._ ·-]{1,80}$/u.test(a)||!/[\p{L}\p{N}]/u.test(a))throw Object.assign(Error('请核对平台和账号 ID。'),{status:400})
  return {platform:t.platform,account:a}
 }
 // Keep already submitted times fixed. Resolve later collisions in chronological order.
 function spread(entries,fixed=[]){
  const slots=new Map(),last=new Map()
  for(const f of fixed){
   const id=key(f)
   if(!slots.has(id))slots.set(id,[])
   slots.get(id).push(f.due)
  }
  for(const times of slots.values())times.sort((a,b)=>a-b)
  for(const t of entries.slice().sort((a,b)=>a.due-b.due||a.created-b.created)){
   const id=key(t)
   let due=Math.max(t.due,(last.get(id)??-Infinity)+separation)
   for(const v of slots.get(id)||[]){
    if(v>=due+separation)break
    if(v+separation>due)due=v+separation
   }
   if(t.deadline&&due>=t.deadline){t.conflict=true;continue}
   last.set(id,due);t.due=due
  }
  return entries
 }
 return {key,identity,spread,separation,day,start,clock,proper,weekdays,media,names,platforms,defaults,kind,checked,next,publishAt,summary,DAY}
})()
