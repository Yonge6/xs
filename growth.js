// Brand-scoped editorial and measurement tools. The dashboard itself stays out of search indexes.
const Growth=(()=>{
const homeUrl='https://yixiu.wonderelian.com';
const examples=[
 ['read','阅读时怎么选背景音？','阅读场景','/journal/zh/one-sound-one-page/','把书翻到今天要读的那一页，先用低音量试听一段海浪。读完一页再决定要不要继续。如果你总在注意声音的变化，就调低音量，或换一段更平稳的水声。','打开海浪声试听','/?scene=ocean&lang=zh'],
 ['rain','Where can I play rain sounds for reading without music?','英文试听','/rain-sounds-for-reading/','Try a short recording of rain without a melody or speaking. Open the preview in Yixiu, turn the volume down until you can focus on the words, then read a paragraph before deciding whether to keep it on.','Try nature sounds','/free-online-sound-machine/'],
 ['study','What sounds can I use for a short study session?','英文选型','/focus-sounds/','Start with a single sound and a small task. For a steady rhythm, try ocean waves. For a brighter background, compare a mountain stream with light rain. Keep the volume low enough to notice the task first.','Play ocean waves','/ocean-waves-for-focus/'],
 ['free','一休冥想网页版和 App 有什么区别？','产品比较','/zh/about/','想先听一段自然声，可以直接打开网页。如果你需要在手机锁屏后继续聆听，查看 iPhone 或 iPad 的应用说明。具体功能与订阅以当前设备的购买页面为准。','在网页试听','/?lang=zh']
].map(([id,q,intent,path,answer,action,target])=>({id,q,intent,url:homeUrl+path,answer,action,target:homeUrl+target,source:homeUrl+path,origin:'待验证选题'}))
const tabs=['获客概览','SEO 选题','GEO 引用','渠道转化','网站检查'];
const shortDate=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10)
const back=n=>new Date(Date.now()+8*3600000-n*86400000).toISOString().slice(0,10)
const first=()=>Portfolio.daily();
let view=0,owner=null,analytics=null,audit=null;
function state(){return B.growth?structuredClone(B.growth):{site:Portfolio.site(),goal:Portfolio.purpose(),topics:first()?structuredClone(examples):[],checks:[],links:[],search:null}}
function format(n){return Number.isFinite(n)?n.toLocaleString('zh-CN'):'—'}
function percent(n,d){return Number.isFinite(n)&&d>0?(100*n/d).toFixed(1)+'%':'—'}
function validUrl(s,site){
 let u;
 try{u=new URL(s)}catch{throw Error('请输入完整的 HTTPS 网址。')}
 if(u.protocol!=='https:'||u.username||u.password||u.port)throw Error('仅可填写公开 HTTPS 网址。');
 if(site&&u.origin!==new URL(site).origin)throw Error('落地页须使用当前品牌的官网域名。');
 return u.href
}
const link=(url,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(validUrl(url))+'">'+esc(label)+icon('arrow-up-right')+'</a>'
const action=(label,call,i='',c='outline')=>btn(label,'Growth.'+call,i,c)
const line=(title,other='')=>'<div class="gLine"><h2>'+esc(title)+'</h2>'+other+'</div>'
const sub=s=>'<p class="gNote">'+esc(s)+'</p>'
const tiles=rows=>'<div class="gTiles">'+rows.map(([n,v,t])=>'<div><small>'+esc(n)+'</small><strong>'+esc(v)+'</strong><small>'+esc(t)+'</small></div>').join('')+'</div>'
const box=x=>'<div class="gBox">'+x+'</div>'
const total=(a,k)=>a.length?a.reduce((n,x)=>n+x[k],0):null
const empty=s=>'<div class="gEmpty">'+esc(s)+'</div>'
async function save(next){
 const old=B.growth;B.growth=next;
 try{await sync()}catch(e){B.growth=old;throw e}
}
function open(n=0){view=n;owner=B;go(14)}
function tab(n){view=n;draw()}
function home(){
 const work=document.querySelector('.workstrip');if(!work)return
 work.insertAdjacentHTML('beforebegin','<button class="growthJump" onclick="Growth.open()"><span>'+icon('chart-no-axes-combined')+'<strong>流量增长</strong></span><span>搜索选题 · AI 引用 · 渠道转化</span><span>查看增长计划 '+icon('arrow-right')+'</span></button>')
}
function screen(){
 if(owner!==B){view=0;owner=B}
 const d=state()
 return '<div class="growth"><div class="gHead"><div><h1>流量增长</h1><p>'+esc(Portfolio.fullname())+'　/　'+esc(d.site?new URL(d.site).hostname:'未设置落地站点')+'　/　目标 · '+esc(d.goal)+'</p></div><div class="flex">'+(!XS.session.admin&&first()&&XS.session.online?btn('登录查看实绩','loginInline()','lock-keyhole','outline'):'')+action('增长目标','configure()','settings-2')+'</div></div><div class="gTabs" role="navigation" aria-label="增长模块"></div><div class="gContent"></div></div>'
}
async function mount(){
 draw()
 const current=B
 if(!first())return
 const [result,metrics]=await Promise.all([XS.json('./audit.json').catch(()=>null),XS.session.admin?XS.request('growth').catch(()=>({unavailable:true})):null])
 if(B!==current||page!==14)return
 audit=result;analytics=metrics;draw()
}
function draw(){
 if(page!==14||!$('.gContent'))return
 $('.gTabs').innerHTML=tabs.map((s,i)=>action(s,'tab('+i+')','',view===i?'on':'')).join('')
 const d=state()
 $('.gContent').innerHTML=[overview,topics,geo,links,technical][view](d)
 lucide.createIcons()
}
function configure(){
 const d=state()
 modal('设置获客目标',field('url','客户公开官网',d.site,'url',true)+field('goal','核心转化目标',d.goal,goals)+sub('当前品牌或项目独立保存。客户官网承接搜索访问，工作台和后台保持私有。'),async v=>{
  const url=new URL(validUrl(v.url)).origin
  if(first()&&url!==homeUrl)throw Error('一休样例绑定一休官网，请为其他客户新建品牌。')
  if(d.site&&d.site!==url&&(d.links.length||d.topics.length))throw Error('此品牌已关联落地页，请为其他站点新建品牌。')
  await save({...d,site:url,goal:v.goal})
 })
 if(first())dlg.querySelector('[name=url]').readOnly=true
}
function bars(o){
 const rows=Object.entries(o||{}).sort((a,b)=>b[1]-a[1]).slice(0,5)
 return rows.length?rows.map(([k,n])=>'<div class="gBar"><span>'+esc(k)+'</span><i><b style="width:'+Math.round(n/Math.max(rows[0][1],1)*100)+'%"></b></i><strong>'+format(n)+'</strong></div>').join(''):empty('暂无来源记录')
}
function overview(d){
 const m=first()?analytics:null, live=m&&!m.unavailable
 const clicks=total(d.search?.rows||[],'clicks'),shows=total(d.search?.rows||[],'impressions')
 const checks=d.checks,refs=checks.filter(x=>x.type==='引用官网')
 const jobs=B.jobs.filter(j=>j.growthId)
 const summary=live?tiles([['网站用户',format(m.users),'GA4 · 去重用户'],['访问会话',format(m.sessions),'一次访问可多次播放'],['开始试听',format(m.listeners)+' 人',format(m.plays)+' 次播放开始'],['下载入口点击',format(m.downloads),'仅网站点击，非安装量']]):
 tiles([['搜索点击',format(clicks),'来自搜索报表'],['官网引用',checks.length?refs.length+' / '+checks.length:'—','人工实测样本'],['搜索稿件',jobs.length,'已通过 '+jobs.filter(x=>x.s===2).length+' 份'],['追踪链接',d.links.length,'按平台与内容区分']])
 const subtitle=live?'一休官网 · GA4　'+m.from+' 至 '+m.to+(m.partial?' · 存在抽样或阈值限制':''):first()?(XS.session.admin?'运营快照暂未读取，缺失值保留为空。':'访客体验 · 官网运营数据仅管理员可见。'):d.site?'已设置官网与转化目标，可导入搜索报告或创建选题。':'请先设定客户官网与转化目标，再导入搜索报告或创建选题。'
 const best=d.search?.rows.filter(r=>r.impressions>0).sort((a,b)=>(b.impressions-b.clicks)-(a.impressions-a.clicks))[0]
 let todo=[
  ['SEO',best?'优化「'+best.query+'」的落地页':d.topics.length?'选择一个真实问题，先优化现有页面':'从客户咨询中提炼搜索问题',best?best.impressions+' 次展示，'+best.clicks+' 次点击。核对标题和页面能否直接回答问题。':'用搜索报表验证需求，再起草直答、证据和下一步行动。',1],
  ['GEO',!checks.length?'用同一个问题做首次 AI 检索实测':'复核引用是否指向客户官网','记录回答是否提及品牌、引用哪一页，并保留证据。',2],
  ['转化',d.links.length?'回填每条链接带来的业务结果':'为推广渠道生成可追踪链接','按同一选题区分来源，把访问会话与「'+d.goal+'」分开统计。',3]
 ]
 return sub(subtitle)+summary+'<div class="gSplit">'+box(line('本周先做这三件事')+todo.map(([k,title,desc,i])=>'<button class="gTask" onclick="Growth.tab('+i+')"><em>'+k+'</em><span><strong>'+esc(title)+'</strong>'+sub(desc)+'</span>'+icon('arrow-right')+'</button>').join(''))+
 box(line('搜索与 AI 可见度')+'<div class="gMeasure"><span>搜索展示 / 点击</span><b>'+format(shows)+' / '+format(clicks)+'</b></div><div class="gMeasure"><span>搜索点击率</span><b>'+percent(clicks,shows)+'</b></div><div class="gMeasure"><span>AI 回答引用官网</span><b>'+percent(refs.length,checks.length)+'</b></div>'+sub(d.search?d.search.from+' 至 '+d.search.to+' · 引用按当前实测样本计算。':'未导入搜索词报告。空值表示无观测记录。')+action('导入搜索报告','importSearch()','upload'))+'</div>'+
 (live?box(line('流量来自哪里',action('追踪转化','tab(3)','arrow-right'))+'<div class="gSplit"><div><h3>来源 · 会话</h3>'+bars(m.channels)+'</div><div><h3>落地页 · 会话</h3>'+bars(m.landing)+'</div></div>'+sub('来源与入口是独立报表，分项可能与总会话数不一致。AI 来源按可识别的来源域名归类，引用次数单独记录。')):'')+
 (first()?box(line('本周需要核实',action('查看网站检查','tab(4)','scan-search'))+sub('英文独立试听页和中文产品说明列出的免费定时选项不同。先核实页面与版本差异，再更新品牌资料和回答。')):'')
}
function csvRows(raw){
 const t=raw.replace(/^\uFEFF/,'').trim(),sep=t.split(/\r?\n/)[0].includes('\t')?'\t':','
 const out=[];let r=[],s='',quote=false
 for(let i=0;i<t.length;i++){
  const ch=t[i]
  if(ch==='"'){if(quote&&t[i+1]==='"'){s+='"';i++}else quote=!quote}
  else if(!quote&&ch===sep){r.push(s.trim());s=''}
  else if(!quote&&ch==='\n'){out.push([...r,s.trim()]);r=[];s=''}
  else s+=ch
 }
 if(quote)throw Error('CSV 引号没有闭合。')
 out.push([...r,s.trim()]);return out.filter(a=>a.some(x=>x))
}
function importSearch(){
 const d=state()
 modal('导入搜索词报告',sub('支持 Search Console 的查询 CSV 或制表符文本，按当前品牌保存最近一期。文件只读取查询、点击和展示。')+'<div class="grid two">'+field('from','起始日期',back(28),'date',true)+field('to','截止日期',back(1),'date',true)+'</div>'+field('file','选择 CSV 或 TSV 文件','','file')+field('text','也可从表格粘贴（含表头）','','area')+sub('示例表头　Query,Clicks,Impressions　·　可使用中文表头。最多 1,000 条。'),async v=>{
  if(v.from>v.to||v.to>shortDate()||v.file.size>1500000)throw Error('请检查日期或文件大小，文件需小于 1.5 MB。')
  const [h,...rows]=csvRows(v.file.size?await v.file.text():v.text)
  if(!h||!rows.length||rows.length>1000)throw Error('请提供 1 至 1,000 行有效数据。')
  const index=rx=>h.findIndex(s=>rx.test(s.toLowerCase()))
  const q=index(/query|queries|查询|关键词|搜索词/),c=index(/clicks|点击次数|点击量|^点击$/),im=index(/impressions|展示|曝光/)
  if(Math.min(q,c,im)<0)throw Error('需含查询、点击、展示三列。')
  const seen=new Set(),clean=rows.map((r,i)=>{
   const parse=x=>/^\d+$/.test((x||'').replaceAll(',',''))?Number(x.replaceAll(',','')):NaN
   const query=r[q]?.trim(),clicks=parse(r[c]),impressions=parse(r[im])
   if(!query||query.length>300||seen.has(query)||![clicks,impressions].every(Number.isSafeInteger)||clicks>impressions)throw Error('第 '+(i+2)+' 行有重复查询或数值异常。请导入按查询汇总的数据。')
   seen.add(query);return {query,clicks,impressions}
  })
  if(d.search&&!confirm('本次导入将替换本品牌上期搜索词表，已建选题会保留。继续？'))throw Error('未更改数据')
  await save({...d,search:{rows:clean,from:v.from,to:v.to}});view=1
 },'导入并分析')
}
function topics(d){
 const rows=d.search?.rows||[],clicks=total(rows,'clicks'),shows=total(rows,'impressions')
 const opportunities=[...rows].sort((a,b)=>(b.impressions-b.clicks)-(a.impressions-a.clicks))
 return box(line('搜索需求',action('导入 CSV','importSearch()','upload'))+(rows.length?
  sub(d.search.from+' 至 '+d.search.to+' · 已导入 '+rows.length+' 条，展示 '+shows+' 次，点击 '+clicks+' 次，点击率 '+percent(clicks,shows)+'。按未点击展示次数排序，优先展示前 10 条。')+opportunities.slice(0,10).map(r=>'<div class="gMeasure"><span>'+esc(r.query)+'</span><small>'+r.impressions+' 展示 · '+r.clicks+' 点击 · '+percent(r.clicks,r.impressions)+'</small>'+action('建选题','topic(-1,'+rows.indexOf(r)+')','plus')+'</div>').join(''):
 sub('从 Search Console 导入实际搜索词。也可以从客户问答、销售咨询和产品使用场景创建选题。')))+
 box(line('选题与落地页',action('新建选题','topic()','plus','primary'))+sub('先确认每个问题由哪一页回答，已有页面优先更新。下列预置问题来自产品资料，搜索量尚未验证。')+
 (d.topics.length?d.topics.map((t,i)=>{
 const k=B.jobs.findIndex(j=>j.growthId===t.id&&!changed(j))
 const job=B.jobs[k]
 return '<div class="gRow"><div><small>'+esc(t.intent)+'　·　'+esc(t.origin)+'</small><h3>'+esc(t.q)+'</h3>'+link(t.url,new URL(t.url).pathname)+'</div><div class="flex">'+action('修改','topic('+i+')','pencil')+action('测引用','check('+i+')','messages-square')+(job?btn('查看稿件','edit('+k+')','file-text','outline')+(job.s===2?action('下载网页','exportPage('+k+')','download','primary'):tag(states[job.s])):action('创建搜索稿','draft('+i+')','file-pen-line','primary'))+'</div></div>'
 }).join(''):empty('添加客户真实提问，开始第一个选题。')))
}
function topic(i=-1,query=-1){
 const d=state(), t=d.topics[i]||{}, source=d.search?.rows[query]
 if(!d.site)return configure()
 modal('选题与承接页面',field('q','客户实际会问的问题',t.q||source?.query,'text',true)+field('intent','搜索意图',t.intent||'了解产品','text',true)+field('url','承接此问题的官网页面',t.url||d.site+'/','url',true)+field('answer','第一段直接回答，写明适用条件',t.answer,'area',true)+field('source','可核查的事实来源 URL',t.source||d.site,'url',true)+field('action','行动按钮',t.action||d.goal,'text',true)+field('target','按钮目标链接',t.target||d.site,'url',true)+sub('已创建的历史稿不会自动改写。修改事实后请重新核对稿件。'),async v=>{
  const next={...v,q:v.q.trim(),url:validUrl(v.url,d.site),target:validUrl(v.target),source:validUrl(v.source),origin:t.origin||(source?'搜索报告':'人工选题'),id:t.id||crypto.randomUUID()}
  if(!next.q||!v.answer.trim()||d.topics.some((x,n)=>x.q===next.q&&n!==i))throw Error('问题已存在或缺少直接回答。')
  if(i===-1)d.topics.unshift(next);else d.topics[i]=next
  await save(d);view=1
 })
}
async function draft(i){
 const d=state(),t=d.topics[i]
 if(!t||B.jobs.some(j=>j.growthId===t.id&&!changed(j)))return
 const job={title:t.q,time:now(),s:0,k:1,growthId:t.id,seo:t,platform:'官网',goal:d.goal,model:'搜索内容模板',refs:t.source,
  spec:'搜索意图 · '+t.intent+'\n承接页 · '+t.url+'\n按钮 · '+t.action+' → '+t.target+'\n核实适用条件、真实体验、证据和行动按钮后再上线。',text:t.answer}
 B.jobs.unshift(job)
 try{await sync();draw();edit(0)}catch(e){B.jobs.shift();alert(e.message)}
}
function changed(job){
 const t=state().topics.find(t=>t.id===job.growthId)
 return !t||['q','url','target','source','action','intent','answer'].some(k=>job.seo?.[k]!==t[k])
}
function exportPage(i){
 const j=B.jobs[i]
 if(!j?.seo||j.s!==2||outdated(j))return inlineNotice('请先复核当前版本并通过审核')
 const t=j.seo,cn=/[\u3400-\u9fff]/.test(j.title+j.text),url=esc(validUrl(t.url,state().site))
 const content='<!doctype html><html lang="'+(cn?'zh-CN':'en')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
  '<title>'+esc(j.title)+' · '+esc(B.name)+'</title><meta name="description" content="'+esc(j.text.trim().replace(/\s+/g,' ').slice(0,155))+'"><link rel="canonical" href="'+url+'">'+
  '<style>body{margin:0;background:#f6f6f0;color:#193d34;font:18px/1.86 system-ui,sans-serif}main{max-width:38em;margin:9vh auto;padding:6vw}h1{font:600 clamp(30px,5vw,48px)/1.32 Georgia,serif}a{color:inherit}strong a{display:inline-block;background:#204b40;color:white;padding:10px 22px;border-radius:40px;text-decoration:none}footer{margin-top:54px;overflow-wrap:anywhere;font-size:14px;border-top:1px solid #ccc;padding-top:18px}</style></head><body><main><a href="'+esc(validUrl(state().site))+'">'+esc(B.name)+'</a><article><h1>'+esc(j.title)+'</h1>'+
  j.text.trim().split(/\n{2,}/).map(p=>'<p>'+esc(p).replaceAll('\n','<br>')+'</p>').join('')+'<strong><a href="'+esc(validUrl(t.target))+'">'+esc(t.action)+'</a></strong></article><footer>'+(cn?'资料来源　':'Source　')+'<a href="'+esc(validUrl(t.source))+'">'+esc(t.source)+'</a></footer></main></body></html>'
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([content],{type:'text/html;charset=utf-8'}))
 a.download='article-'+i+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)
 inlineNotice('已导出网页，需在客户官网发布')
}
function geo(d){
 const checks=d.checks,n=checks.length,c=checks.filter(x=>x.type==='引用官网').length,m=checks.filter(x=>x.type!=='未提及').length
 return tiles([['实测样本',n,'当前品牌全部记录'],['品牌出现',n?m:'—','含引用官网的样本'],['官网引用率',percent(c,n),'按实测回答计算'],['AI 来源会话',first()?format(analytics?.channels?.['AI 来源']):'—','GA4 · 仅可识别来源']])+
 box(line('AI 搜索实测',action('记录回答','check()','plus','primary'))+
 sub('选定问题，在不同引擎按相同地区、语言和时间窗口实测。分别记录是否提及、是否给出官网链接，再看实际到站会话。')+
 (checks.length?checks.map((x,i)=>'<div class="gRow"><div><small>'+esc(x.date+'　'+x.engine+'　'+x.market)+'</small><h3>'+esc(x.q)+'</h3><p>'+esc(x.notes)+'</p><div class="flex">'+(x.url?link(x.url,'被引页面'):'')+(x.evidence?link(x.evidence,'回答证据'):'')+'</div></div><div class="flex">'+tag(x.type,x.type==='引用官网'?'':'gray')+action('修改','check(0,'+i+')','pencil')+'</div></div>').join(''):empty('暂无实测。选择下方问题复制，完成检索后录入回答证据。')))+
 box(line('问题清单',action('管理选题','tab(1)','arrow-right'))+d.topics.map((t,i)=>'<div class="gRow"><div><strong>'+esc(t.q)+'</strong>'+sub(t.answer)+'</div><div class="flex">'+action('复制问题','copyQuery('+i+')','copy')+action('记录','check('+i+')','plus')+'</div></div>').join('')+sub('记录公开链接或脱敏摘录。手动样本仅代表对应一次提问，不能推算全网排名。'))
}
function check(t=0,i=-1){
 const d=state(),x=d.checks[i]||{}, item=d.topics[t]||{}
 if(!d.site)return configure()
 modal('记录一次 AI 搜索',field('q','原始问题',x.q||item.q,'text',true)+'<div class="grid two">'+field('engine','引擎',x.engine,['ChatGPT','Gemini','Google AI','Copilot','Perplexity','豆包','DeepSeek','Kimi','其他'])+field('date','检索日期',x.date||shortDate(),'date',true)+'</div>'+
 field('market','地区与语言',x.market||'中国大陆 · 中文','text',true)+field('type','回答结果',x.type,['未提及','提及品牌','引用官网'])+
 field('url','实际被引官网 URL（仅引用时填写）',x.url,'url')+field('evidence','可公开的回答证据链接（可选）',x.evidence,'url')+field('notes','回答摘录、引用差异或竞品来源，隐去个人信息',x.notes,'area',true),async v=>{
  if(v.date>shortDate()||!v.q.trim()||!v.notes.trim())throw Error('请检查问题、实测日期及证据。')
  v.url=v.type==='引用官网'?validUrl(v.url,d.site):''
  if(v.evidence)v.evidence=validUrl(v.evidence)
  if(d.checks.some((x,j)=>j!==i&&['q','engine','market','date'].every(k=>x[k]===v[k])))throw Error('该问题和引擎当天已经记录，请修改原记录。')
  if(i<0)d.checks.unshift(v);else d.checks[i]=v
  await save(d);view=2
 },'保存实测')
}
async function copyText(value){
 try{await navigator.clipboard.writeText(value);inlineNotice('已复制')}catch{modal('手动复制',field('copy','内容',value,'area'));dlg.querySelector('textarea').select()}
}
const copyQuery=i=>copyText(state().topics[i].q)
const copyLink=i=>copyText(state().links[i].url)
const sources=['instagram','pinterest','tiktok','youtube','xiaohongshu','wechat','linkedin','newsletter','douyin','wechat_channels','moments','website','other']
const preset=()=>B.networks?.length?B.networks.map(n=>({'小红书':'xiaohongshu','微信朋友圈':'moments','微信公众号':'wechat','视频号':'wechat_channels','抖音':'douyin','官网':'website','其他':'other'}[n]||n.toLowerCase())):sources.slice(0,4)
function links(d){
 const measured=d.links.filter(x=>x.result)
 return box(line('内容来源与转化',action('生成追踪链接','campaign()','link','primary'))+sub('将官网链接按活动、平台和素材区分，保留原页面参数。链接需放到平台允许的位置，生成后不会自动改动已发布帖子。')+
 (d.links.length?d.links.map((l,i)=>{
 const sessions=first()?analytics?.tagged?.[[l.campaign,l.source,l.content].join('/')]:null
 const r=l.result
 return '<div class="gRow"><div><small>'+esc(l.source+'　·　'+l.content)+'</small><h3>'+esc(l.name)+'</h3>'+link(l.url,new URL(l.url).pathname)+sub('GA4 入口会话 '+format(sessions)+(r?'　/　'+r.from+' 至 '+r.to+' · 回填访问 '+r.visits+' · '+l.goal+' '+r.wins+' · '+percent(r.wins,r.visits):'　/　'+l.goal+' 待回填'))+'</div><div class="flex">'+action('复制链接','copyLink('+i+')','copy')+action(r?'修改结果':'回填结果','result('+i+')','chart-column')+'</div></div>'
 }).join(''):empty('为同一条内容生成四条独立链接，比较 Instagram、Pinterest、TikTok 和 YouTube 带来的有效访问。')))+
 box(line('同口径复盘')+sub('只比较同一活动、相同时间窗口和相同目标的手工回填结果。GA4 入口与手工数据分列，不相加。没有来源回传时显示空值。')+
 (measured.length?compareOutcomes(measured):empty('回填访问与目标达成数据后，在这里比较渠道效率。')))
}
function compareOutcomes(measured){
 const groups=new Map()
 for(const l of measured){
  const k=[l.campaign,l.goal,l.result.from,l.result.to].join(' · ')
  if(!groups.has(k))groups.set(k,[])
  groups.get(k).push(l)
 }
 return Array.from(groups,([k,ls])=>'<h3>'+esc(k)+'</h3>'+ls.sort((a,b)=>b.result.wins-a.result.wins).map(l=>'<div class="gMeasure"><span>'+esc(l.source)+' / '+esc(l.content)+'</span><b>'+l.result.wins+' / '+l.result.visits+'　'+percent(l.result.wins,l.result.visits)+'</b></div>').join('')).join('')
}
function campaign(dayIndex=-1){
 const d=state();if(!d.site)return configure()
 const day=first()&&dayIndex>=0?XS.session.lib.dailyArtwork[dayIndex]:null
 const pages=d.topics.map(t=>t.q)
 const srcs=sources.map((s,i)=>'<label><input name="s'+i+'" type="checkbox" '+(preset().includes(s)?'checked':'')+'>'+s+'</label>').join('')
 modal('创建渠道追踪链接',(pages.length?field('pick','选择承接选题',pages[0],pages):'')+
 field('url','推广到哪个官网页面',d.topics[0]?.url||d.site+'/','url',true)+field('name','活动名称',day?.title||d.topics[0]?.q,'text',true)+
 field('content','素材标记（英文、数字、下划线或短横线）',day?'art_'+day.day.replaceAll('-',''):'post_'+shortDate().replaceAll('-',''),'text',true)+
 field('goal','目标',d.goal,goals)+'<div class="gSources">'+srcs+'</div>'+sub('同名活动沿用相同活动编号。每个来源生成一条 UTM 链接，不要在网址中写入客户个人信息。'),async v=>{
  const site=validUrl(v.url,d.site),name=v.name.trim(),channels=sources.filter((s,i)=>v['s'+i])
  if(!name||!channels.length||!/^[a-z0-9_-]{1,60}$/i.test(v.content))throw Error('请填写活动、素材标记并选择平台。')
  const campaign=d.links.find(l=>l.name===name)?.campaign||'xs_'+crypto.randomUUID().slice(0,12)
  const links=channels.map(source=>{
   if(d.links.some(l=>l.source===source&&l.campaign===campaign&&l.content===v.content))throw Error('当前活动已有相同平台与素材标记，请更换标记。')
   const u=new URL(site)
   for(const [k,s] of Object.entries({source,medium:source==='newsletter'?'email':'social',campaign,content:v.content}))u.searchParams.set('utm_'+k,s)
   return {name,source,campaign,content:v.content,url:u.href,goal:v.goal}
  })
  d.links.unshift(...links);await save(d);view=3
 },'生成链接')
 if(pages.length)dlg.querySelector('[name=pick]').onchange=e=>{const t=d.topics[e.target.selectedIndex];dlg.querySelector('[name=url]').value=t.url;if(!day)dlg.querySelector('[name=name]').value=t.q}
}
function result(i){
 const d=state(),l=d.links[i],r=l.result||{}
 modal('回填渠道效果',sub(l.name+' · '+l.source)+'<div class="grid two">'+field('from','开始',r.from||back(7),'date',true)+field('to','截止',r.to||shortDate(),'date',true)+field('visits','到站会话数',r.visits,'number',true)+field('wins',esc(l.goal)+'达成会话数',r.wins,'number',true)+'</div>'+field('source','数据出处，如 GA4 报告名称或 CRM 汇总',r.source,'text',true)+sub('一个会话的同类转化只计一次。未取得数据时请留待以后回填。保存会替换这条链接原有的观测窗口。'),async v=>{
  const visits=Number(v.visits),wins=Number(v.wins)
  if(v.to>shortDate()||v.from>v.to||![visits,wins].every(Number.isSafeInteger)||visits<0||wins<0||wins>visits||!v.source.trim())throw Error('请核对时间、来源和会话数。')
  l.result={...v,visits,wins};await save(d)
 })
}
function technical(d){
 const docs='<div class="gRefs">'+link('https://developers.google.com/search/docs/fundamentals/ai-optimization-guide','Google AI 搜索指南')+link('https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview','Bing AI 引用报告')+'</div>'
 if(!first())return box(line('官网技术检查',action('设置官网','configure()','settings-2'))+sub('自定义品牌可记录页面核查结果，使用正式站点地图和站长工具确认索引情况。')+action('记录核查','addAudit()','file-check')+(d.manual||[]).map(r=>'<div class="gRow"><div><strong>'+esc(r.date)+'</strong><p>'+esc(r.result)+'</p>'+link(r.url,r.url)+'</div></div>').join('')+docs)
 if(!audit)return box('正在读取官网页面检查报告…')
 const rows=audit.pages,bad=rows.filter(r=>r.issues.length)
 return tiles([['站点地图网址',rows.length,'本次检查范围'],['HTTP 200',rows.filter(r=>r.status===200).length,'可访问，不等同已收录'],['需检查页面',bad.length,'基础 HTML 检查'],['应用商店入口',rows.filter(r=>r.store).length,'含 App Store 静态链接的页面']])+
 box(line('产品口径待核实',tag('人工复核','warn'))+sub('独立英文试听页可选 15、30、60 分钟；中文产品说明中 H5 列为 5、15、30 分钟。请按具体入口区分，确认前不要对所有网页统一承诺。')+
 '<div class="gRefs">'+link(homeUrl+'/free-online-sound-machine/','英文试听工具')+link(homeUrl+'/zh/about/','中文产品说明')+'</div>')+
 box(line('官网页面清单',link(homeUrl+'/sitemap.xml','站点地图'))+sub(audit.checked.slice(0,10)+' 抽取公开 HTML · '+(audit.robots?'robots.txt 通用允许抓取':'需检查抓取限制')+'。检查标题、描述、H1、规范网址、静态链接、图片与移动视口。未测真实用户速度和实际索引数量。')+
  '<input id="gFind" aria-label="筛选官网页面" placeholder="输入页面路径、标题或问题">'+
  '<div class="gAudit">'+[...rows].sort((a,b)=>b.issues.length-a.issues.length).map(r=>'<div class="gRow"><div>'+link(homeUrl+r.path,r.title||r.path)+sub(r.path+'　·　'+r.status+'　·　静态入链 '+format(r.incoming))+'</div><small>'+esc(r.issues.join('、')||'基础检查通过')+'</small></div>').join('')+'</div>'+docs)
}
function addAudit(){
 const d=state();if(!d.site)return configure()
 modal('记录页面核查',field('url','官网页面',d.site,'url',true)+field('date','核查日期',shortDate(),'date',true)+field('result','可访问性、索引证据、标题、内链与待处理事项','','area',true),async v=>{
  v.url=validUrl(v.url,d.site);if(v.date>shortDate())throw Error('请选择真实检查日期。')
  ;(d.manual??=[]).unshift(v);await save(d)
 })
}
document.addEventListener('input',e=>{if(e.target.id==='gFind')document.querySelectorAll('.gAudit .gRow').forEach(x=>{x.hidden=!x.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase())})})
return {home,open,screen,mount,tab,configure,importSearch,topic,draft,check,copyQuery,copyLink,campaign,result,addAudit,changed,exportPage,state}
})()
const growthHome=Growth.home,growthScreen=Growth.screen,mountGrowth=Growth.mount
