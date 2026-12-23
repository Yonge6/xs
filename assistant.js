// In-page retrieval assistant. Only the current tab's visible data is used. No remote prompt or analytics.
;(()=>{
'use strict'
if(document.querySelector('xs-assistant'))return
const host=document.createElement('xs-assistant'),root=host.attachShadow({mode:'open'})
const workspace=typeof Growth!=='undefined',gallery=!!document.querySelector('#viewer'),admin=!workspace&&!gallery
const one=(s,parent=document)=>parent.querySelector(s),ui=s=>one(s,root)
const icon=(path)=>'<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>'
const face='<span class="face"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="30" cy="14" r="6" fill="#ec9860"/><path fill="#92bfa6" d="M0 29Q8 28 17 14Q20 12 25 20L29 25L35 19Q37 17 48 28V49H0Z"/><path fill="#275e52" d="M-1 31Q6 29 14 22Q17 19 22 24T33 31Q41 32 49 23V49H0Z"/><path fill="#f3efd9" d="M28 28Q10 31 21 34T12 38L22 49H35Q13 40 27 37T24 33Q18 31 28 28Z"/></svg></span>'
root.innerHTML='<link rel="stylesheet" href="./assistant.css"><button class="launch" type="button" aria-label="打开溪山 AI 助手" aria-haspopup="dialog" aria-controls="xsHelp" aria-expanded="false">'+face+'<b>问问溪山 AI</b></button>'+
 '<div class="panel" hidden id="xsHelp" role="dialog" aria-label="溪山 AI 助手"><div class="head">'+face+'<b>溪山 AI 助手</b><button class="mini reset" title="重新开始" aria-label="重新开始">'+icon('M4 12a8 8 0 1 0 2-5.4M4 3v5h5')+'</button><button class="mini close" title="收起助手" aria-label="收起助手">'+icon('M6 6l12 12M18 6L6 18')+'</button></div>'+
 '<div class="body"><div class="context"></div><div class="welcome"></div><div class="chat" role="log" aria-live="polite"></div></div>'+
 '<div class="tools"><button type="button" class="more">'+icon('M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z')+'常用问题</button><button class="copy" hidden type="button">'+icon('M9 9h11v11H9zM15 6V4H4v11h2')+'复制回答</button></div>'+
 '<form><input aria-label="向溪山提问" maxlength="300" autocomplete="off" placeholder="想做什么？问问溪山…" required><button class="send" type="submit" aria-label="发送问题">'+icon('M3 10L21 3L14 21L11 13Z M11 13L21 3')+'</button></form>'+
 '<p class="note">本机智能检索 · 对话不上传，请勿输入密码或隐私</p></div>'
host.style.display='none'
ui('link').onload=()=>host.style.removeProperty('display')
document.body.append(host)
const launch=ui('.launch'),panel=ui('.panel'),body=ui('.body'),welcome=ui('.welcome'),chat=ui('.chat'),input=ui('input')
const reduce=matchMedia('(prefers-reduced-motion:reduce)'),mobile=matchMedia('(max-width:640px)')
const elem=(tag,text,cl='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cl;return e}
const button=(s,fn)=>{const b=elem('button',s);b.type='button';b.onclick=fn;return b}
const home=()=>workspace&&typeof B!=='undefined'&&B?B:null
const yixiu=()=>workspace?!!home()&&Portfolio.daily():!admin||!window.managedScope
const pageId=()=>gallery?(location.hash==='#art'?16:location.hash==='#saved'?17:12):admin?18:home()?(page===17?18:page):0
const signed=()=>!gallery&&XS.session.admin
const data=()=>!yixiu()?[]:gallery?all:[...(XS.session.lib?.videoArchive||[]).map(x=>({...x,video:true})),...(XS.session.lib?.dailyArtwork||[])].filter(x=>!x.hidden)
const days=()=>data().filter(x=>!x.video)
const videos=()=>data().filter(x=>x.video)
const visible=()=>home()?.items.filter(usable)||[]
const gd=()=>home()?Growth.state():null
const name=()=>home()?Portfolio.fullname():window.managedScope||'一休冥想'
function route(n,sub){
 if(workspace&&n===14)return Growth.open(sub??0)
 if(workspace)return go(n)
 if(admin&&n===13&&yixiu())return one('#daily').scrollIntoView({block:'start'})
 location.href='./#'+n+(n===14&&sub?'/'+sub:'')
}
const act=(title,fn)=>[title,fn]
const to=(title,n,sub)=>act(title,()=>route(n,sub))
const collect=(title,id)=>act(title,()=>{if(workspace)return go(12,id==='saved'?'saved':id==='art'?'image':'video');location.href=gallery?'#'+id:'./#12/'+(id==='art'?'image':id==='saved'?'saved':'video')})
const login=()=>act('打开登录窗口',()=>admin?signIn(false):workspace?loginInline():location.href='./admin.html#login')
const findWork=item=>act('查看「'+item.title+'」',()=>{
 if(!item.video&&workspace&&page===13){dayDetail(XS.session.lib.dailyArtwork.findIndex(x=>x.file.id===item.file.id));return}
 const category=item.video?'films':'art'
 if(workspace){Shelf.reveal(item.file.id,item.video?'video':'image');return}
 if(gallery){
  history.replaceState(null,'','gallery.html#'+category)
  activeTag='';search(false);paint();show(item.file.id)
 }else location.href='./?work='+encodeURIComponent(item.file.id)+'#'+category
})
const labels={
 calendarOps:['哪些任务需要错峰？','运营日历 未来一周 跨品牌 时间冲突 日程 任务错峰'],
 socialOps:['如何核对发布账号？','账号管理 授权过期 停用平台账号 登录身份 账号绑定'],
 dashboardOps:['怎么看获客成本？','获客看板 获客成本 点击转化率 渠道转化排行'],
 spaces:['怎么上传品牌 Logo？','logo 标志 图标 更换logo 添加项目 品牌切换 新建品牌 上传标识 创建项目 切换项目 多品牌 品牌管理'],
 materials:['怎么复用推广物料？','物料 推广素材 上传海报 项目图片 物料库 复用素材 项目材料'],
 start:['第一步做什么？','先做什么 我该先做什么 今天先做啥 开始 第一次使用 从哪里开始 新手 教程 操作 下一步 你好 你是谁 你能帮我做什么 怎么用 开始使用 帮助 今天做什么 如何使用本页'],
 growth:['怎么让内容带来客户？','流量 流量数据 下载量 访问数据 网站表现 获得流量 获取流量 获客 增长 引流 如何带来客户 怎么推广 提高曝光 增加访问量 流量来源 客户转化 数据分析 营销策略'],
 seo:['帮我选一个搜索问题','seo 搜索 搜索引擎优化 长尾词 关键词 百度 谷歌 搜索选题 推荐题目 怎么排名 选一个问题 搜索稿 写文章 落地页'],
 geo:['AI 有没有引用品牌？','geo ai引用 人工智能搜索 生成式引擎 品牌提及 大模型收录 引用官网 被回答推荐 chatgpt 豆包 deepseek gemini'],
 audit:['官网有哪些问题？','查网站 站点地图 技术问题 网站检查 收录 抓取 官网问题 SEO审计 页面检查'],
 links:['怎么追踪四个平台的效果？','utm 追踪链接 渠道链接 渠道转化 哪个平台有效 哪个渠道效果好 来源链接 咨询归因 怎么追踪数据 各平台转化率'],
 daily:['今天发出去了吗？','每日自动化 每天出图 频率 视频计划 图文计划 发布时间 添加账号 发布状态 今天发布成功了吗 定时发布 什么时候发 排期 回执 受阻 为什么没发 账号异常 四个平台发送 核验 卡住 登录失效 instagram youtube tiktok pinterest 代发'],
 art:['最新一张日图是什么？','每日一图 今日图片 日图海报 今天的图 最近一张 最新一张图 以前的图 看图片'],
 film:['帮我挑一支创意短片','创意短片 成品库 选片 找视频 推荐视频 影片 看短片 字幕 英语旁白'],
 copy:['怎样复制文案和标签？','复制文案 复制标签 复制配文 话题标签 下载字幕 保存原图 图片下载 下载成品 视频下载 配文在哪里'],
 saved:['怎么收藏喜欢的作品？','收藏 喜欢的作品 找回爱心 我的收藏 取消收藏'],
 brand:['品牌资料还缺什么？','品牌资料库 完善品牌 品牌资料要准备什么 产品与服务 卖点 证据 上传素材 品牌信息 缺什么'],
 founder:['创始人 IP 怎么录入？','创始人 人类图 ip 录入创始人 个人定位 个人档案 底色 性格 表达风格'],
 corpus:['怎么整理语料？','语料库 访谈素材 原话 问答 口语 老文章 历史作品 客户评价'],
 plan:['帮我策划下一篇','企划 策划 下一篇 下一条 新建内容 主题 选题方案 系列内容 内容计划 制作内容'],
 post:['帮我想一个图文开头','图文 小红书笔记 朋友圈 公众号 写个开头 文案 标题 配图 生成文章 文案灵感'],
 video:['给我一个视频脚本思路','视频创作 ugc 带货 口播 商品卖点 品牌展示 写个脚本 分镜 拍摄 制作视频 短视频'],
 review:['还有几份稿件待审？','审核 通过 送审 待审 稿件 重新修改 待办 草稿 内容管理 通过不了怎么办'],
 result:['发布后怎么复盘？','发布复盘 有效咨询 成交订单 登记发布 录入效果 曝光量 反馈 统计结果'],
 credits:['我的积分还剩多少？','积分 积分余额 充值 购买点数 剩余余额 扣费 花费 支付'],
 plans:['三个套餐有什么区别？','套餐 版本 基础版 进阶版 高级版 月费 报价 定价 收费 多少钱'],
 account:['资料会保存在哪里？','账号 密码 登录 登录后台 管理员权限 云端 访客 本机 数据保存 工作区设置 切换品牌 新建品牌 如何换品牌'],
 edit:['如何改配文或隐藏作品？','修改成品 改配文 隐藏 上架 下架 编辑已发布 编辑图片 成品管理'],
 revise:['再给我一个建议','换一个 再来一个 下一个 另一个 继续 然后呢 再推荐']
}
const perPage=[
 ['start','growth','daily','plan','review'],['post','brand','seo','review'],['video','film','plan','brand'],['review','result','plan','post'],
 ['founder','corpus','brand','plan'],['brand','corpus','founder','plan'],['corpus','founder','post','brand'],['credits','plans','account','plan'],
 ['plans','credits','account','growth'],['account','brand','credits','review'],['plan','brand','post','video'],['result','links','daily','growth'],
 ['film','copy','art','saved'],['daily','art','links','edit'],['growth','seo','geo','links','audit'],['spaces','materials','brand','plan'],
 gallery?['art','copy','film','saved']:['materials','spaces','post','plan'],['saved','art','film','copy'],['edit','daily','account','growth']
]
const contexts=()=>{let picks=perPage[pageId()]||perPage[0]
 if(workspace&&page===18)picks=['calendarOps','daily','socialOps','dashboardOps']
 if(workspace&&page===19)picks=['socialOps','calendarOps','daily','account']
 if(workspace&&page===20)picks=['dashboardOps','links','result','growth']
 if(admin&&!yixiu())picks=['spaces','materials','review','account']
 if(workspace&&pageId()===12&&!yixiu())picks=['review','materials','post','video']
 if(pageId()===14){const v=['获客概览','SEO 选题','GEO 引用','渠道转化','网站检查'].indexOf(one('.gTabs .on')?.textContent)
  if(v>0){const k=perPage[14][v];picks=[k,...picks.filter(t=>t!==k)]}}
 return yixiu()?picks:picks.filter(k=>!['art','film','edit','saved','copy'].includes(k)).concat('brand','plan','growth','review').filter((x,i,a)=>a.indexOf(x)===i)
}
const topicPaths=[
 'M4 19V5m0 14h16M7 14l5-6 3 3 5-6M16 5h4v4',
 'M4 5h16v15H4zM8 3v4m8-4v4M4 10h16M8 14h3m2 3h3',
 'M4 20l1-5L16 4q2-2 4 0t0 4L9 19zM14 6l4 4M5 15l4 4',
 'M5 4h14v16H5zM9 9h6M9 13h2m1 3 2 2 5-6'
]
const names={calendarOps:'运营日历',socialOps:'账号管理',dashboardOps:'获客看板',spaces:'品牌项目',materials:'推广物料',growth:'流量增长',daily:'每日发布',plan:'创作企划',review:'稿件审核',seo:'搜索选题',geo:'AI 引用',art:'每日一图',film:'创意短片',saved:'我的收藏',copy:'文案标签',brand:'品牌资料',founder:'创始人 IP',corpus:'语料整理',post:'写图文',video:'做视频',account:'账号设置',links:'渠道追踪',edit:'成品管理',audit:'网站检查',credits:'剩余积分',plans:'套餐区别',result:'发布复盘',start:'新手指南'}
const pictures={copy:'M8 8h12v13H8zM15 5V3H4v13h1M11 12h6M11 16h4',credits:'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',art:'M3 5h18v14H3zM3 16l5-5 5 5 3-3 5 5M15 9a1.3 1.3 0 1 0 .1 0',film:'M4 6h12v12H4zM16 10l5-3v10l-5-3',saved:'M12 20L4 12Q0 3 8 4L12 7L16 4Q24 3 20 12Z',seo:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',links:'M9 15l6-6M6 12L4 14a4 4 0 0 0 6 6l3-3m5-5 2-2a4 4 0 0 0-6-6l-3 3',brand:'M3 5h7l2 3h9v12H3z',account:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 20q1-10 8-8t8 8',geo:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z'}
Object.assign(pictures,{calendarOps:topicPaths[1],socialOps:topicPaths[3],dashboardOps:topicPaths[0],growth:topicPaths[0],daily:topicPaths[1],plan:topicPaths[2],review:topicPaths[3]})
// Character n-gram TF-IDF nearest-neighbour classifier; explicit mentions and the active page disambiguate short questions.
const norm=s=>String(s).toLowerCase().replace(/[\s\p{P}\p{S}]/gu,'').replace(/(请问|帮我|怎样|怎么|一下|如何|可以|什么|的|吗|呢|了|我想|我要|帮忙)/g,'')
function grams(s){
 const a=norm(s),out=new Set()
 for(let n=1;n<4;n++)for(let i=0;i<=a.length-n;i++)out.add(a.slice(i,i+n))
 return out
}
const df=new Map(),docs=[]
for(const [id,[q,train]] of Object.entries(labels))for(const t of [q,...train.split(' ')]){
 const g=grams(t);if(!g.size)continue
 for(const term of g)df.set(term,(df.get(term)||0)+1)
 docs.push({id,t:norm(t),g})
}
const weight=t=>(1+Math.log((docs.length+1)/(1+(df.get(t)||0))))*(t.length===1?.4:t.length===2?1:1.35)
const sum=g=>Array.from(g).reduce((n,t)=>n+weight(t),0)
docs.forEach(x=>x.size=sum(x.g))
function classify(q){
 const s=norm(q),g=grams(q),size=sum(g),prior=contexts(),scores={}
 for(const d of docs){
  let m=0;for(const t of d.g)if(g.has(t))m+=weight(t)
  let score=m/Math.sqrt(d.size*size||1)
  if(d.t.length>=2&&s.includes(d.t))score+=.52+Math.min(.32,d.t.length*.05)
  if(s===d.t)score+=1
  if(prior.includes(d.id))score*=1.13
  scores[d.id]=Math.max(score,scores[d.id]||0)
 }
 const [key,value]=Object.entries(scores).sort((a,b)=>b[1]-a[1])[0]
 return value>.36?key:null
}
const answer=(text,...actions)=>({text,actions:actions.filter(Boolean)})
const askNext=(title,k)=>[title,()=>ask(labels[k][0],k),true]
const pickDay=(day)=>act('查看 '+day+' 回执',()=>{
 if(!one('#pickDay'))route(13)
 let tries=0
 const select=()=>{const p=one('#pickDay');if(p&&Array.from(p.options).some(o=>o.value===day)){p.value=day;p.dispatchEvent(new Event('change'));p.scrollIntoView({block:'center'})}else if(++tries<25)setTimeout(select,120)}
 select()
})
const mkDay=d=>d.toLocaleDateString('sv-SE',{timeZone:'Asia/Shanghai'})
async function publishing(q){
 if(workspace&&(!yixiu()||!Schedules.legacy('image')||!Schedules.legacy('video')||/频率|计划|几点|添加账号|时间设置/.test(q)))return answer(name()+' · '+Schedules.summary()+'。'+(signed()?'按北京时间执行，发布前核验所选账号。':'访客计划只在本机预览。'),to('每日自动化',13),act('图文计划',()=>{go(13);Schedules.edit('image')}),act('视频计划',()=>{go(13);Schedules.edit('video')}))
 if(!yixiu())return answer('请在工作台的「每日自动化」设置图文和视频排期。',to('每日自动化',13))
 if(!signed())return answer('一休每天北京时间 08:30 制作日图，定稿后入库，20:30 核验四个平台。公开作品只能证明已入库，登录后才能确认实际发布状态。',gallery?to('查看每日自动化',13):login(),askNext('看看最新日图','art'))
 let report
 try{report=await XS.request('yixiu')}catch{return answer('暂时读不到平台回执。请刷新并确认管理账号仍在登录。',to('每日自动化',13))}
 const day=q.match(/20\d\d-\d\d-\d\d/)?.[0]||(/昨天|昨日/.test(q)?mkDay(new Date(Date.now()-86400000)):/今/.test(q)?report.today:one('#pickDay')?.value||report.today)
 const r=report.rows.find(x=>x.day===day),latest=report.rows[0]
 const check=Object.entries(report.accountCheck?.channels||{}).filter(([,v])=>v==='login').map(([k])=>({instagram:'Instagram',tiktok:'TikTok',youtube:'YouTube',pinterest:'Pinterest'}[k]||k))
 const pending=check.length?'\n最近一次账号检查中，'+check.join('、')+' 需要登录。':''
 if(!r)return answer(day+' 尚未收到日图和发布回执。'+(day===report.today?'请对照 08:30 出图、20:30 核验的时间再查。':'请检查是否在记录范围内。')+pending,latest&&pickDay(latest.day),latest&&[ '解读最近回执',()=>ask(latest.day+' 发布情况','daily'),true])
 const status={published_verified:'已核验发布',scheduled_verified:'已排期',asset_ready:'素材就绪',draft_saved_verified:'草稿已存',blocked:'受阻',paused_by_user:'暂停',queued_for_heartbeat:'等待执行',unverified:'待核验'}
 const reason={login:'需要登录',verification:'需要验证',handoff:'未完成平台核验',missing:'没有回执',conflict:'记录有差异',evidence:'缺少证据'}
 const parts=Object.entries(r.channels),success=parts.filter(([,v])=>v.status==='published_verified').length
 return answer(day+' 已核验发布 '+success+'/4\n'+parts.map(([k,v])=>({instagram:'Instagram',youtube:'YouTube',tiktok:'TikTok',pinterest:'Pinterest'}[k]||k)+' · '+(status[v.status]||'待核验')+(reason[v.reason]?'，'+reason[v.reason]:'')).join('\n')+pending+(success<4?'\n补发前先核对原帖或排期，避免重复发布。':''),pickDay(day),askNext('给日图加追踪链接','links'))
}
function findMatches(q){
 const s=norm(q),date=q.match(/20\d\d-\d\d-\d\d/)?.[0]
 const works=data().filter(v=>date?v.day===date:true)
 return works.map(x=>{
  let score=date?2:0
  const title=norm(x.title)
  for(const g of grams(s))if(g.length>1&&title.includes(g))score+=g.length
  for(const w of q.toLowerCase().match(/[a-z]{3,}/g)||[])if((x.title+' '+x.caption).toLowerCase().includes(w))score+=2
  if(title&&s.includes(title))score+=10
  return {x,score}
 }).filter(o=>o.score>=2).sort((a,b)=>b.score-a.score).slice(0,3).map(o=>o.x)
}
async function resolve(k,q,pos){
 const brand=home(),d=gd(),a=visible(),isY=yixiu()
 const goal=d?.goal||(isY?'免费试听':'有效咨询')
 const val=n=>n==null?'暂无数据':String(n)
 const library=collect('去成品库','films'),track=to('创建追踪链接',14,3)
 if(!isY&&['art','film','copy','saved','edit'].includes(k))return answer('请在当前工作区的成品库查看附件。原始素材与文案可以在推广物料中管理。',library,to('管理物料',16))
 if(k==='spaces')return answer('进入「品牌与项目」，新建品牌或编辑品牌，即可上传 PNG、JPEG、WebP 格式的 Logo。项目可以单独更换标识。在推广物料或成品预览点「加 Logo」，可调整位置、大小和透明度，视频可选全程或片尾。在「自动加 Logo」分开设置图片和视频规则，已含标识的作品跳过合成。',to('品牌与项目',15),workspace&&act('自动加 Logo',()=>AutoLogo.settings()),workspace&&act('图 / 视频加 Logo',()=>BrandExport.open()),workspace&&act('编辑当前标识',()=>Portfolio.profile()),workspace&&act('新建项目',()=>Portfolio.newProject()))
 if(k==='materials')return answer('打开推广物料，添加图片、短片、文件、文案或网址。点开物料后选择用于图文或视频。项目还可从品牌日常选用一份副本。',to('推广物料',16),workspace&&act('添加物料',()=>{go(16);Portfolio.material()}))
 if(k==='calendarOps')return answer('运营日历可按工作区和任务类型筛选。相同平台、相同账号的自定义发布至少间隔 30 分钟，点击日期可以查看原时刻和错峰安排。',to('打开运营日历',18),to('设置计划',13))
 if(k==='socialOps')return answer('先在账号管理中选择品牌或项目，登记平台、账号 ID 和授权截止日，再到发布计划中选用。登记不会代你登录，执行前仍要核对实际账号。',to('查看账号',19),to('设置计划',13))
 if(k==='dashboardOps')return answer('在发布复盘里为各账号分别填写点击量、转化量和成本。获客看板只用同时有成本和转化数据的记录计算单次转化成本。选择相同的推广目标与观察窗口再比较。',to('打开获客看板',20),to('分账号复盘',11))
 if(k==='daily')return publishing(q)
 if(k==='start'){
  if(pageId()!==0)return resolve(contexts()[0],q,0)
  const count=brand?.jobs.filter(x=>x.s===1&&!x.result).length||0
  return answer('今天可以先做两件事。'+(count?'先复核 '+count+' 份待审稿件。':'先把一个客户常问的问题写成选题。')+'再给要发布的内容加渠道链接，用「'+goal+'」判断有没有带来客户。',count?to('查待审稿件',3):to('选搜索问题',14,1),track)
 }
 if(k==='growth'){
  if(isY&&signed()){
   try{const m=await XS.request('growth')
    if(!m.unavailable)return answer('一休官网 · '+m.from+' 至 '+m.to+'\n网站用户 '+val(m.users)+'，会话 '+val(m.sessions)+'，开始试听的用户 '+val(m.listeners)+'，播放开始 '+val(m.plays)+' 次。下载入口点击 '+val(m.downloads)+'。\n同一个人可以多次播放。先用一个搜索问题、一个试听入口和四条渠道链接，观察哪个渠道带来试听。',to('看数据来源',14),askNext('先选一个问题','seo'),track)
   }catch{}
  }
  return answer('先选一个客户真正会问的问题，用官网上的一页直接回答，再引导「'+goal+'」。同一内容分平台使用不同链接，7 天后看会话与达成目标的次数。'+(isY&&!signed()?'\n管理员登录后可查一休官网的实际流量。':''),to('看增长计划',14),askNext('推荐搜索选题','seo'),track)
 }
 if(k==='seo'){
  const rows=[...(d?.search?.rows||[])].sort((x,y)=>(y.impressions-y.clicks)-(x.impressions-x.clicks))
  const r=rows[pos%rows.length],t=d?.topics[pos%(d?.topics.length||1)]
  const about=r?'建议先核对「'+r.query+'」。搜索报告有 '+r.impressions+' 次展示、'+r.clicks+' 次点击，看看现有页面的第一段是否回答了搜索问题。':t?'建议验证「'+t.q+'」\n'+t.answer+'\n这是待验证选题。先核对真实查询和官网说明，再写入稿件。':'先记录一条顾客的原话，例如「第一次用，需要准备什么？」再写直接回答、依据和下一步操作。'
  return answer(about,workspace&&r?act('用此查询建选题',()=>{Growth.open(1);Growth.topic(-1,d.search.rows.indexOf(r))}):workspace&&t?act('检查选题与证据',()=>{Growth.open(1);Growth.topic(d.topics.indexOf(t))}):to('管理搜索选题',14,1),askNext('换一个问题','revise'))
 }
 if(k==='geo'){
  const n=d?.checks.length||0,c=d?.checks.filter(x=>x.type==='引用官网').length
  return answer((n?'已录入 '+n+' 条实测回答，其中 '+c+' 条引用官网。':'当前还没有可展示的引用实测记录。')+'\n用同一个问题分别问几个 AI 搜索工具，记录日期、地区、回答摘录和被引页面。品牌被提到、官网被引用和用户点击到站要分别统计。',to('查看引用记录',14,2),workspace&&act('录入一次实测',()=>{Growth.open(2);Growth.check()}))
 }
 if(k==='audit'&&isY)try{
  const rpt=await (await fetch('./audit.json')).json(),bad=rpt.pages.filter(v=>v.issues.length)
  return answer(rpt.checked.slice(0,10)+' 的检查覆盖一休站点地图中 '+rpt.pages.length+' 个页面，有 '+bad.length+' 个需复核。'+(bad.length?'先看 '+bad[0].path+' 的'+bad[0].issues.join('、')+'。':'')+'这只反映页面可访问性和结构，收录情况要另行核实。',to('打开网站检查',14,4))
 }catch{}
 if(k==='audit')return answer('先确认页面能打开、有独立标题和清晰的主标题，再检查正文、链接和站点地图。'+(isY?'一休还需核对中英文页面里的定时选项。':'请先确认官网域名。')+'能访问的页面还需要用搜索站长工具核实收录。',to('检查官网页面',14,4))
 if(k==='links'){
  const total=d?.links.length||0,filled=d?.links.filter(x=>x.result).length||0
  return answer((total?'已建 '+total+' 条追踪链接，'+filled+' 条已回填结果。\n':'')+'把同一活动、同一素材分别标记来源，复制链接放到各平台允许的入口。只比较目标和日期一致的会话、转化数和转化率。',workspace?act('新建渠道链接',()=>{const i=page===13?XS.session.lib.dailyArtwork.findIndex(x=>x.day===one('#pickDay')?.value): -1;Growth.open(3);Growth.campaign(i)}):track,to('对比渠道',14,3))
 }
 if(k==='film'||k==='art'){
  const list=k==='film'?videos():days(),x=list[pos%list.length]
  if(!x)return answer('还没读到公开作品，稍后请再试。',library)
  const text=x.caption?.replace(/#[\p{L}\p{N}_]+/gu,'').trim().slice(0,125)
  return answer(x.day+' · '+x.title+'\n'+(text||'打开作品可查看配文和标签。')+(k==='film'&&x.subtitle?'\n含双语字幕。':''),findWork(x),askNext('换一个','revise'),collect(k==='art'?'所有日图':'所有短片',k==='art'?'art':'films'))
 }
 if(k==='works'){
  const picks=findMatches(q)
  return answer(picks.length?'在公开作品中找到 '+picks.length+' 个相关结果。打开作品可以查看文案和标签。':'没找到对应的公开作品。请试试片名、英文关键词，或用年-月-日格式搜索。',...picks.map(findWork),library)
 }
 if(k==='copy')return answer('打开作品，选择「复制文案和标签」或「只复制标签」。要保留原文件，用下载按钮。提供独立字幕的短片还可以下载字幕。',gallery&&list.length&&findWork(list[0]),collect('浏览短片','films'),collect('浏览日图','art'))
 if(k==='saved')return answer('点击作品上的爱心即可收藏，再按一次取消。收藏仅保存在当前浏览器。'+(gallery?'这里已经收藏 '+saved.size+' 件。':''),collect('我的收藏','saved'))
 if(k==='edit')return answer('在管理后台登录，按标题找到作品，编辑文案或取消公开展示。保存后本站同步更新，社媒原帖仍需到原平台处理。',admin?(signed()?act('搜索作品',()=>{one('#keyword').focus()}):login()):to('去成品管理',17),workspace&&page===13&&signed()&&act('编辑选中日图',()=>one('#editDaily')?.click()))
 if(k==='review'){
  const pending=brand?.jobs.filter(j=>j.s===1&&!j.result)||[],old=pending.filter(j=>outdated(j)).length
  const first=pending[0]
  return answer((brand?'当前待审核 '+pending.length+' 份。'+(old?'其中有 '+old+' 份资料需更新。':''):'进入内容管理筛选「待审核」。')+'\n核对事实、授权、文案和目标链接。改过标题或正文后先保存并重新送审。通过后再登记实际发布情况。',first&&act('审核「'+first.title+'」',()=>edit(brand.jobs.indexOf(first))),to('内容管理',3))
 }
 if(k==='brand'){
  const missing=['品牌定位','产品与服务','卖点与证据','目标客群','视觉规范','活动与转化'].filter(key=>!a.some(v=>v.c===key))
  return answer((brand?'已确认且未过期的品牌资料有 '+a.filter(x=>x.g===1).length+' 条。':'')+(missing.length?'建议先补齐'+missing.join('、')+'。':'基础资料已具备，请核对来源和授权期限。')+'\n每个卖点配一条可复核的依据和一个客户能实际完成的动作。',to('打开品牌资料库',5),workspace&&act('填写品牌资料',()=>{go(5);record(1)}))
 }
 if(k==='founder')return answer('先录入创始人认可的经历和原话，再补充表达偏好与禁用说法。人类图可作为本人确认的表达参考，避免把它转写成能力或健康结论。',to('打开创始人 IP',4),workspace&&act('录入人类图',()=>{go(4);chartForm()}))
 if(k==='corpus')return answer('按访谈、客户问答、历史作品分开录入。每条保留原话、场景、来源和可使用范围，去掉个人信息，确认后再引用。',to('去语料库',6),workspace&&act('新增语料',()=>{go(6);record(2)}))
 if(k==='plan')return answer((isY?'试试「读一页书，用哪种背景音？」围绕同一个场景，做一篇图文和一支短片，分别引导到试听页。':'选一个典型使用场景，做图文和短片两个版本，用同一行动按钮测试。')+'复盘时只比较「'+goal+'」。',workspace?act('开始新企划',()=>{go(10);startStudio()}):to('内容企划',10),askNext('写图文开头','post'),askNext('准备分镜','video'))
 if(k==='post'||k==='video'){
  const video=k==='video',product=a.find(x=>x.c==='产品与服务')?.t||name()
  const options=video?['0–3 秒，特写停在同一行的书页。\n3–9 秒，点开海浪声，调低音量。\n9–15 秒，镜头回到书上，翻过一页。\n旁白 “One page. One wave at a time.”\n字幕上排「一页书，一道浪。」下排放英文原句。','开场拍合上的电脑，再切到窗外雨滴。最后出现试听按钮。\n旁白 “Leave the day outside for a moment.”\n字幕上排「让今天在门外等一会儿。」下排放英文原句。']:['书翻了三次，还在同一页？\n我把海浪声调到刚好听得见，让眼睛先跟着这一行字走。读完这一页，再决定要不要继续听。','下班了，先别急着把安静填满。\n把手机放远一点，听一会儿雨。今天剩下的几分钟，留给自己。']
  const idea=isY?options[pos%options.length]:video?'拍一段「'+product+'」的真实使用过程。先拍使用前的难处，再展示一步实际操作，结尾邀请客户「'+goal+'」。':'「第一次接触'+product+'，我最想弄清楚的只有一件事。」接一条真实客户提问，再用可核实的产品细节作答。'
  return answer('创作草案 · 请核对品牌事实\n'+idea,workspace?act(video?'打开视频创作':'打开图文创作',()=>{go(video?2:1);create(video?4:0)
   const draft=one('dialog [name=brief]');if(draft)draft.value=idea
   const title=one('dialog [name=title]');if(title)title.value=product+' · '+(video?'场景演示':'使用体验')}):to('去创作',video?2:1),askNext('再来一个','revise'))
 }
 if(k==='result')return answer('内容通过审核、实际发布后，登记真实链接和发布日期。按 24 小时、7 天或 30 天回填曝光与「'+goal+'」，没有数据时先选待回填。',to('打开发布复盘',11),to('查看渠道转化',14,3))
 if(k==='credits'||k==='plans')return answer((brand?'当前为 '+plans[brand.plan]+'，可用 '+(brand.base+brand.paid)+' 积分，其中基础 '+brand.base+'、额外 '+brand.paid+'。\n':'')+'基础版、进阶版和高级版每月分别提供 300、1,200 和 3,600 体验积分。当前站点只做套餐演示，未开放真实扣款。',to('查看积分明细',7),to('对比体验套餐',8))
 if(k==='account')return answer('访客资料在当前浏览器，管理员使用独立云端工作区。登录后不会自动迁移访客内容。切换品牌用工作台左上角的品牌菜单。请只在正式站登录窗口填写密码。',!signed()&&login(),to('工作区设置',9),workspace&&act('新建品牌',()=>addBrand()))
 return answer('我还没找到能核实的答案。可以说得具体一点，例如「今天发出去了吗」「帮我找月亮的短片」或「怎么追踪获客效果」。',...contexts().slice(0,3).map(x=>askNext(names[x],x)))
}
function retrieveFAQ(q){
 if(!home()||norm(q).length<2)return null
 const questions=visible().filter(x=>x.c==='客户问答')
 const terms=grams(q),hits=questions.map(x=>{
  const t=norm(x.t.split('·').at(-1))
  let score=0
  for(const g of terms)if(g.length>=2&&t.includes(g))score+=g.length
  return {x,score}
 }).sort((a,b)=>b.score-a.score)
 if(!hits[0]?.score||hits[0].score===hits[1]?.score)return null
 const x=hits[0].x
 if(yixiu()&&/定时|分钟|多久/.test(x.t+x.v))return answer('关于免费定时，中文产品说明与英文试听页的选项不同。请先确认你使用的是哪个页面和设备，再对外答复。',to('查看官网问题',14,4),to('核对客户问答',6))
 return answer(String(x.v).slice(0,600)+'\n\n依据 · 已确认客户问答「'+x.t+'」',to('查看语料库',6))
}
let stateKey='',screenKey='',lastTopic='',lastText='',variant=0,cycle=0,requestId=0
const pageLabel=()=>gallery?formats[location.hash.slice(1)]||'创意短片':admin?'管理后台':home()?nav[page]+(page===14?' · '+(one('.gTabs .on')?.textContent||'获客概览'):''):'工作台'
function paint(){
 const picks=contexts(),first=picks[0]
 let tiles=picks.slice(0,4)
 if(pageId()===0&&yixiu())tiles=['growth','daily','plan','review']
 const title=elem('h2',pageId()===0?'你好，我是溪山小助手':first==='daily'?'一起看看今天的发布进度':gallery?'想找哪一件作品？':first==='growth'?'哪条内容带来了客户？':'这一页，想先做什么？')
 const intro=elem('p',pageId()===0?'我可以帮你找选题、核对发布进度，看看哪些内容带来了客户。':gallery?'试试输入「大象」「月亮」或一张日图的日期，直接打开作品。':first==='daily'?'我可以帮你核对日图、解读各平台回执，再给内容加上追踪链接。':first==='growth'?'从客户搜索的问题出发，看看 AI 是否引用了官网，再追踪实际转化。':'我会结合当前页面给你操作建议。也可以直接输入问题。','desc')
 const grid=elem('div','','grid'),chips=elem('div','','chips')
 for(const [i,k] of tiles.entries()){
  const b=button(names[k],()=>ask(labels[k][0],k)),pic=elem('span','')
  pic.innerHTML=icon(pictures[k]||topicPaths[i]);b.prepend(pic);grid.append(b)
 }
 for(const k of picks.slice(0,5))chips.append(button(labels[k][0],()=>ask(labels[k][0],k)))
 welcome.replaceChildren(title,intro,grid,chips)
 ui('.context').textContent=name()+'　/　'+pageLabel()
}
function reset(){
 requestId++;chat.replaceChildren();input.value='';ui('.copy').hidden=true
 lastTopic='';lastText='';variant=0;welcome.hidden=false;paint();body.scrollTop=0
}
function rotate(){
 const options=contexts().slice(0,3)
 const label=ui('.launch b')
 label.textContent=cycle%4===0?'问问溪山 AI':labels[options[(cycle%4)-1]][0]
 label.classList.remove('swap');void label.offsetWidth;label.classList.add('swap')
}
function update(){
 host.toggleAttribute('compact',workspace&&[0,11,13,17,18,19,20].includes(page))
 launch.title='打开溪山 AI 助手'
 const key=JSON.stringify([signed(),workspace&&home()?Portfolio.scopeKey():-1,name()])
 const screen=pageId()+'-'+pageLabel()
 if(stateKey!==key||screenKey!==screen){
  const fresh=stateKey!==key
  screenKey=screen;stateKey=key;cycle=0;rotate()
  if(fresh){reset();if(!panel.hidden)close()}
  else{paint();welcome.hidden=false;body.scrollTop=0}
 }
}
function close(){
 panel.hidden=true;launch.hidden=false;launch.setAttribute('aria-expanded','false')
 document.documentElement.classList.remove('xs-chat-open');launch.focus({preventScroll:true})
}
function open(){
 update();paint();panel.hidden=false;launch.hidden=true;launch.setAttribute('aria-expanded','true')
 document.documentElement.classList.add('xs-chat-open')
 ui('.close').focus({preventScroll:true});if(!mobile.matches)input.focus({preventScroll:true})
 if(welcome.hidden)body.scrollTop=body.scrollHeight
}
async function ask(q,kind){
 q=q.trim();if(!q)return
 update()
 const id=++requestId
 let k=kind||classify(q)
 if(!kind&&yixiu()&&(gallery||/帮我找|看.*(片|图)|找.*(视频|作品)|\d{4}-\d\d-\d\d/.test(q))&&!/发布|回执|受阻/.test(q)&&findMatches(q).length)k='works'
 if(!kind&&/再来|换一|还有呢|下一[个支张]|另一[个张支]/.test(q))k='revise'
 if(!kind&&/复制|下载字幕|下载原图/.test(q))k='copy'
 if(!kind&&/积分|余额/.test(q))k='credits'
 if(!kind&&/物料/.test(q))k='materials'
 if(!kind&&/logo|品牌标识|新建项目|切换项目|多品牌/i.test(q))k='spaces'
 if(!kind&&/运营日历|错峰|时间冲突/.test(q))k='calendarOps'
 if(!kind&&/账号管理|发布账号|绑定账号|账号授权/.test(q))k='socialOps'
 if(!kind&&/获客成本|获客看板|点击转化率/.test(q))k='dashboardOps'
 const recorded=!kind&&(!k||k==='corpus'||(k==='copy'&&!gallery&&!/复制|下载字幕|下载原图/.test(q)))?retrieveFAQ(q):null
 if(k==='revise'){variant++;k=lastTopic||contexts()[0]}else variant=0
 lastTopic=k
 input.value='';welcome.hidden=true
 const mine=elem('p',q,'me'),bubble=elem('p','正在核对…','answer')
 chat.append(mine,bubble);body.scrollTop=body.scrollHeight
 let reply
 try{reply=recorded||await resolve(k,q,variant)}catch{reply=answer('当前资料暂时无法读取，请刷新页面后再试。',to('返回工作台',0))}
 update();if(id!==requestId)return
 bubble.textContent=reply.text;lastText=reply.text;ui('.copy').hidden=false
 const links=elem('div','','links')
 for(const [title,fn,again] of reply.actions){
  links.append(button(title+(again?'':'  →'),()=>{if(!again)close();fn()}))
 }
 chat.append(links)
 while(chat.children.length>36)for(let i=0;i<3;i++)chat.firstChild.remove()
 body.scrollTop=body.scrollHeight
}
ui('form').onsubmit=e=>{e.preventDefault();ask(input.value)}
ui('.more').onclick=()=>{welcome.hidden=false;paint();body.scrollTop=0}
launch.onclick=open;ui('.reset').onclick=reset;ui('.close').onclick=close
ui('.copy').onclick=async()=>{
 const c=ui('.copy'),old=c.innerHTML
 try{await navigator.clipboard.writeText(lastText);c.textContent='已复制'}catch{c.textContent='请选中文字复制'}
 setTimeout(()=>{c.innerHTML=old},1600)
}
root.addEventListener('keydown',e=>{
 if(panel.hidden)return
 e.stopPropagation()
 if(e.key==='Escape'){e.preventDefault();close()}
 if(e.key==='Tab'&&mobile.matches){
  const a=Array.from(root.querySelectorAll('button,input')).filter(x=>x.getClientRects().length)
  if(e.shiftKey&&root.activeElement===a[0]){a.at(-1).focus();e.preventDefault()}
  else if(!e.shiftKey&&root.activeElement===a.at(-1)){a[0].focus();e.preventDefault()}
 }
})
document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!e.composedPath().includes(host)&&!mobile.matches)close()})
const style=document.createElement('style')
style.textContent='main{padding-bottom:110px!important}@media(max-width:640px){html.xs-chat-open{overflow:hidden}}@media print{xs-assistant{display:none!important}}'
document.head.append(style)
new MutationObserver(update).observe(document.querySelector('main'),{childList:true,subtree:true})
window.addEventListener('hashchange',update)
window.addEventListener('pagehide',()=>{close();reset()})
setInterval(()=>{if(!document.hidden&&panel.hidden&&!reduce.matches&&!launch.matches(':hover,:focus')){cycle++;rotate()}},4500)
update()
})()
